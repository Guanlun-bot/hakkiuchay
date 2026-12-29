// {% raw %}
/* ================= 閒下來的手：站著、坐著、聽人說話、走路時的小動作 =================
   Everybody has a few ways of standing (STANCE) and small things of their own that the hands do now and then (HABIT):
   a stance for some seconds, one habit, a stance again. Who does what is in HAB_OF: standing, habits, seated habits, walking.
   A habit is f(n,i,t,w,o): i the hand it is done with, t 0–1 through it, w seconds; o.hx / o.hy / o.lean / o.turn are added to
   the head (down, aside) and the trunk. Hands are asked for with handTo() (11a-npc-hands.js).
   Nobody holds an arm up in the air, and never both hands above the chest. */
const handPocket=(n,i)=>handTo(n,i,{p:[.112,.83,-.004],n:[-1,0,0],g:[-.08,-1,-.04],sh:'flat',pole:[.9,-.6,.7]});
// a forearm lying across in front, for the other hand to do something to
const foreAcross=(n,i,y,sh='soft')=>handTo(n,i,{p:[-.045,y,-(frontOf(n)+.13)],n:[0,-.45,.9],g:[-1,.06,0],sh,pole:[.7,-1,.1]});
const STANCE={ down:()=>{}, clasp:n=>handsClasp(n), behind:n=>handsBehind(n), fold:n=>handsFold(n), hip:(n,i)=>handHip(n,i), pocket:(n,i)=>handPocket(n,i),
  // one hand round the other arm, just above the elbow
  arm:(n,i)=>handTo(n,i,{p:[-(Math.abs(n.g.userData.parts.arms[1].position.x)-.02),1.12,-.128],n:[.25,0,1],g:[-.95,.1,.27],sh:'cup',pole:[.6,-1,-.25]}),
  strap:n=>handTo(n,0,{p:[.075,1.235,-(frontOf(n)+n.g.userData.parts.bust+.02)],n:[0,-.1,1],g:[-.75,.65,0],sh:'fist',pole:[.6,-1,.1]}) };
const HABIT={
  // the phone out of the pocket, a look, the thumb going, and away again
  phone:(n,i,t,w,o)=>{ if(t<.09||t>.92){ handPocket(n,i); return; } o.hx=.36; handTo(n,i,{p:[.055,1.12,-.285],n:[-.3,.6,.74],g:[-.45,.62,-.65],sh:Math.sin(w*1.7)>.2?'phone':'under',grip:true}); handHold(n,i,npcPhone(n),hv(0,-.02,.014),hq(-.72,0,0)); n._ph=w;
    if(t>.3&&t<.62) handTo(n,1-i,{p:[-.045,1.15+.022*Math.sin(w*3.1),-.262],n:[0,-.5,-.86],g:[-.35,.55,-.4],sh:'point'}); },
  specs:(n,i,t,w,o)=>{ o.hx=.06; handTo(n,i,{head:true,p:[.03,-.066,-.146],n:[-.1,-.45,.87],g:[-.46,.78,.35],sh:'point',pole:[.5,-1,-.1]}); },
  // a strand drawn back over the ear
  hair:(n,i,t,w,o)=>{ const k=THREE.MathUtils.smoothstep(t,.25,.75); o.hx=.1; o.hy=(i?1:-1)*.14; handTo(n,i,{head:true,p:[.117+.006*Math.sin(k*Math.PI),.012-.045*k,-.062+.075*k],n:[-1,0,.12],g:[-.1,.72,.68-.3*k],sh:k<.5?'pinch':'soft',pole:[.75,-1,-.15]}); },
  scarf:(n,i,t,w,o)=>{ const k=THREE.MathUtils.smoothstep(t,.3,.7); o.hx=-.04; handTo(n,i,{p:[.03+.075*k,1.375-.015*k,-(.115-.02*k)],n:[-.2,-.1,1],g:[-.62,.78,.1],sh:k<.3?'pinch':'flat',pole:[.8,-1,0]}); },
  chin:(n,i,t,w,o)=>{ o.hx=.12; o.hy=(i?-1:1)*.12; handTo(n,i,{head:true,p:[.012,-.12-.006*Math.sin(w*3.4),-.108],n:[-.35,.35,1],g:[-.55,.8,.1],sh:Math.sin(w*1.7)>0?'pinch':'soft',pole:[.25,-1,-.1]}); STANCE.arm0(n,1-i); },
  nape:(n,i,t,w,o)=>{ o.hx=.2; o.hy=(i?1:-1)*.12; TALK.neck(n,i,1,w); },
  // kneading the other shoulder
  shoulder:(n,i,t,w,o)=>{ o.hx=.08; o.hy=(i?1:-1)*.2; o.lean=-.02; handTo(n,i,{p:[-.105,1.425,-.028],n:[.12,-1,.1],g:[-.5,-.05,.87],sh:Math.sin(w*4.6)>0?'cup':'lap',pole:[.25,-1,-.55]}); },
  // a cuff pulled straight; the watch looked at
  sleeve:(n,i,t,w,o)=>{ o.hx=.3; foreAcross(n,1-i,1.06); const q=.014*Math.max(0,Math.sin(w*4.2)); handTo(n,i,{p:[-.075+q,1.082,-(frontOf(n)+.172)],n:[0,-.45,.9],g:[-.9,-.12,.05],sh:'pinch',pole:[.6,-1,.1]}); },
  watch:(n,i,t,w,o)=>{ o.hx=.34; o.hy=.12; const s=t<.16?'fist':'soft'; handTo(n,0,{p:[-.055,1.14,-.27],n:[0,-.75,.66],g:[-1,.05,-.1],sh:s,pole:[1,-.7,0]}); if(t<.5) handTo(n,1,{p:[-.085,1.155,-.292],n:[0,-.7,.7],g:[-.9,-.1,.05],sh:'pinch',pole:[.6,-1,.1]}); },
  rubarm:(n,i,t,w,o)=>{ o.hx=.2; foreAcross(n,1-i,1.05); const q=.5+.5*Math.sin(w*3.6); handTo(n,i,{p:[-.095-.09*q,1.075,-(frontOf(n)+.16-.025*q)],n:[0,-.6,.8],g:[-.95,.12,.15],sh:'cup',pole:[.6,-1,.1]}); },
  palms:(n,i,t,w,o)=>{ o.hx=.14; handsClasp(n,1.02,.017*Math.sin(w*6.4)); },
  knuckles:(n,i,t,w,o)=>{ o.hx=.16; const k=Math.max(0,Math.sin(w*2.6)), z=-(frontOf(n)+.1); handTo(n,1-i,{p:[.0,1.04,z],n:[0,-.2,1],g:[-.9,-.1,0],sh:'fist'}); handTo(n,i,{p:[-.035,1.045,z-.055+.012*k],n:[0,0,1],g:[-.8,.3,.1],sh:k>.4?'fist':'cup'}); },
  // the hands wiped on the apron (or down the thighs), and one hand smoothing the cloth
  wipe:(n,i,t,w,o)=>{ o.hx=.26; o.lean=.05; const wo=n.g.userData.parts.on.o, ap=wo.apron||wo.bib; for(const j of [0,1]){ const q=Math.sin(w*7+j*2.6); handTo(n,j,ap?{p:[.09,.985+.045*q,-(frontOf(n)+.035)],n:[0,.05,1],g:[-.35,-1,-.05],sh:'flat',pole:[1,-.6,.5]}:{p:[.172,.83+.045*q,-.045],n:[-1,0,.15],g:[-.05,-1,-.1],sh:'flat',pole:[.9,-.4,.6]}); } },
  smooth:(n,i,t,w,o)=>{ const f=(t*2.6)%1, k=THREE.MathUtils.smoothstep(f,.1,.7), l=Math.sin(Math.max(0,f-.7)/.3*Math.PI); o.hx=.24; o.lean=.04; handTo(n,i,{p:[.085,1.03-.15*k,-(frontOf(n)+.022+.03*l)],n:[0,.05,1],g:[-.35,-.93,0],sh:'flat',pole:[1,-.5,.4]}); },
  // the back of the wrist over the forehead
  brow:(n,i,t,w,o)=>{ const k=THREE.MathUtils.smoothstep(t,.25,.7); o.hx=-.04; handTo(n,i,{head:true,p:[-.045+.075*k,.058,-.124],n:[0,.1,-1],g:[-.94,.3,.1],sh:'soft',pole:[1,-.35,-.1]}); },
  // the brim of the straw hat set right
  hat:(n,i,t,w,o)=>{ o.hx=.1*Math.sin(t*Math.PI); handTo(n,i,{head:true,p:[.125,.02+.007*Math.sin(w*4),-.2],n:[-.8,.1,.35],g:[-.2,.9,.12],sh:'pinch',pole:[.8,-1,-.1]}); },
  bud:(n,i,t,w,o)=>{ o.hy=(i?1:-1)*.12; handTo(n,i,{head:true,p:[.118,-.008+.003*Math.sin(w*6),-.018],n:[-1,0,-.1],g:[-.05,.9,.3],sh:'pinch',pole:[.7,-1,-.25]}); },
  lapel:(n,i,t,w,o)=>{ const k=.5-.5*Math.cos(t*Math.PI*4); o.hx=.12; handTo(n,i,{p:[.07,1.25-.05*k,-(frontOf(n)+.03)],n:[-.15,0,1],g:[-.6,.8,0],sh:'pinch',pole:[.75,-1,.05]}); },
  // the zip up or down a little; the hood's string wound round a finger
  zip:(n,i,t,w,o)=>{ const k=.5-.5*Math.cos(t*Math.PI*4); o.hx=.24; handTo(n,i,{p:[.012,1.32-.12*k,-(frontOf(n)+.028)],n:[-.35,-.1,.95],g:[-.7,.6,.1],sh:'pinch',pole:[.7,-1,.05]}); },
  string:(n,i,t,w,o)=>{ const a=w*4.4; o.hx=.24; o.hy=.1*Math.sin(w*.8); handTo(n,i,{p:[.035+.014*Math.cos(a),1.245+.014*Math.sin(a),-(frontOf(n)+.055)],n:[-.6,-.2,.75],g:[-.6,.7,-.1],sh:'point',pole:[.7,-1,.05]}); },
  // one's own hand looked at, and turned over
  nails:(n,i,t,w,o)=>{ const b=t>.5; o.hx=.32; handTo(n,i,{p:[.045,1.115,-.3],n:b?[-.1,-.55,-.83]:[-.15,.5,.85],g:[-.35,.8,b?-.45:-.4],sh:b?(Math.sin(w*2.4)>0?'flat':'open'):'cup'}); },
  // reckoning on the fingers: the left hand held low and open, the right touching one finger after another
  reckon:(n,i,t,w,o)=>{ o.hx=.32; const k=Math.floor(t*5)%4, u=Math.abs(Math.sin(t*5*Math.PI)); handTo(n,0,{p:[-.0,1.05,-.275],n:[0,.85,.52],g:[-.6,.3,-.72],sh:'open'}); handTo(n,1,{p:[.09-.012*k,1.135+.02*(1-u),-.33+.02*k],n:[-.35,-.93,.1],g:[-.72,-.42,-.3],sh:'point'}); },
  nose:(n,i,t,w,o)=>{ o.hx=.05; handTo(n,i,{head:true,p:[.045+.008*Math.sin(w*9),-.108,-.14],n:[-.3,-.2,.9],g:[-.62,.74,.0],sh:'point',pole:[.6,-1,0]}); },
  wrist:(n,i,t,w,o)=>{ const a=w*4.4; o.hx=.16; handTo(n,i,{p:[.11,1.03,-.27],n:[-.75,-.6+.35*Math.sin(a),.1],g:[-.2+.35*Math.cos(a),.1+.35*Math.sin(a),-.9],sh:'fist'}); STANCE.arm0(n,1-i); },
  // from side to side, taking in the room
  look:(n,i,t,w,o)=>{ o.hy=Math.sin(t*Math.PI*2)*.6; o.turn=o.hy*.3; } };
// the other hand lying across the belly
STANCE.arm0=(n,i)=>handTo(n,i,{p:[-.1,1.075,-(frontOf(n)+.045)],n:[0,.4,1],g:[-1,.05,.1],sh:'soft',pole:[.6,-1,.1]});
// how they stand | what the hands do now and then | seated | walking (- : the arms just swing)
const HAB_OF={ yu:['clasp clasp down','sleeve shoulder palms lapel smooth look','sleeve palms shoulder smooth','clasp - -'], xu:['behind behind clasp','watch sleeve lapel phone chin look','watch phone chin sleeve','behind - -'],
  chun:['clasp down arm fold','hair wipe nails sleeve phone smooth','hair phone nails palms','- - clasp'], shui:['behind hip pocket down','hat wipe rubarm palms brow look','rubarm palms nape nails','- - behind'],
  huo:['hip fold down clasp','reckon wipe brow rubarm chin palms','reckon chin palms rubarm','- -'], cai:['hip down fold pocket','nape bud shoulder knuckles wrist phone','phone nape knuckles bud','pocket - -'],
  li:['clasp clasp down','scarf smooth sleeve palms look rubarm','scarf palms sleeve nails','- - clasp'], he:['strap clasp down arm','hair phone nails sleeve palms smooth','hair phone nails palms','strap - strap -'],
  fu:['down behind arm','string specs nose sleeve look nails','string specs nose nails','- - behind'], lai:['down pocket hip arm','zip nape wrist rubarm knuckles nose','zip nape rubarm nails','pocket - -'],
  wu:['clasp pocket down','specs lapel sleeve chin watch palms','specs chin sleeve palms','- pocket'] };
const HAB_ANY=['clasp down behind','sleeve palms rubarm chin look','palms sleeve rubarm','- -'], HAB_L={};
// what needs a watch, a hood, an apron string … is only done with it on (HAB_IF, 11d-npc-wardrobe.js)
const habList=(n,j)=>{ const P=n.g.userData.parts, W=P.on; let c=HAB_L[n.id+j]; if(!c||c.W!==W){ const L=(HAB_OF[n.id]||HAB_ANY)[j].split(' ').filter(k=>!HAB_IF[k]||HAB_IF[k](W.o,W===P.sets.night)); c=HAB_L[n.id+j]={W,L:L.length?L:[['down','palms','palms','-'][j]]}; } return c.L; };
const HAB_MS={phone:9500,reckon:5200,look:6000,watch:3000,specs:1500,nose:1500,bud:1700,hair:1900,scarf:2200,hat:2000,brow:1900,chin:5200,nails:3800,wipe:2600,smooth:2800,lapel:2600,zip:2800,sleeve:2900};
const habPick=(L,not)=>{ let k=L[Math.floor(Math.random()*L.length)]; if(k===not) k=L[(L.indexOf(k)+1)%L.length]; return k; };
// standing (or seated: sit) with nothing to do (under an umbrella, 18r-rain.js, the hands leave it at that). What it adds to the head and trunk is left in n._hbo
function idleHands(n,w,sit){ if(n.umb&&n.umb.k>.02) return; const t=performance.now(); let c=n.hb; if(!c||c.sit!==sit||t-c.seen>1500){ c=n.hb={sit,st:null,hab:null,t0:t,ms:900+Math.random()*7000,i:1}; if(!sit) c.st=habPick(habList(n,0)); } c.seen=t;
  if(t>c.t0+c.ms){ if(c.hab){ c.last=c.hab; c.hab=null; c.ms=3500+Math.random()*(sit?9000:5500); if(!sit) c.st=habPick(habList(n,0),c.st); } else { const L=habList(n,sit?2:1); c.hab=habPick(n.tc?L.filter(k=>k!=='phone'&&k!=='watch'):L,c.last);   /* nobody looks at a phone over tea: 18u-tea-company.js */ c.ms=(HAB_MS[c.hab]||3200)*(.9+Math.random()*.3); } c.t0=t; c.i=Math.random()<.75?1:0; }
  if(!c.hab){ if(sit) NHAND_POSE_REST(n); else STANCE[c.st](n,c.i); return; }
  const u=(t-c.t0)/c.ms, o={hx:0,hy:0,lean:0,turn:0}; if(sit) NHAND_POSE_REST(n); HABIT[c.hab](n,c.i,u,w,o); const T=c.ms/1000, e=Math.min(1,u*T/.4,(1-u)*T/.4); for(const k in o) o[k]*=e; n._hbo=o; }
const NHAND_POSE_REST=n=>handsLap(n,n.pose!=='ssit'&&n.fem0);
// on the way somewhere: one of their own ways of walking, chosen as they set out
function walkHands(n,w){ if(n.umb&&n.umb.k>.02) return; const t=performance.now(); let c=n.wkh; if(!c||t-c.seen>1500) c=n.wkh={k:habPick(habList(n,3)),i:Math.random()<.6?1:0}; c.seen=t; if(c.k!=='-') STANCE[c.k](n,c.i); }
// a phone of one's own, made the first time it is wanted
function npcPhone(n){ if(n.phone1) return n.phone1; const g=new THREE.Group(), M=(c,r)=>new THREE.MeshStandardMaterial({color:c,roughness:r}), b=new THREE.Mesh(new THREE.BoxGeometry(.072,.15,.009),M(0x1b1d21,.45)), s=new THREE.Mesh(new THREE.PlaneGeometry(.065,.14),M(0xa9c3d2,.3)); s.position.z=.0052; g.add(b,s); g.traverse(o=>{ o.raycast=()=>{}; }); g.visible=false; n.g.userData.parts.hands[1].add(g); return n.phone1=g; }
// {% endraw %}

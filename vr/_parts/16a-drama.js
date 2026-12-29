// {% raw %}
/* ================= 宅裡的戲：誰知道什麼、傳話、心情、表情、雙人動作、排演 =================
   The household's old business, first knot (1996, 「缺的那一頁」). Words: the back office (npc: d.<場>.<句>, ask.<事>.<人>,
   seen.<場>, n.<事>, cue.<人>.<樣子>, do.<動作>.<人>, tell/told/heard). This part is what happens; what you see on the
   screen (the talk, the actions, listening in) is 16b-drama-ui.js.
   DR    what this browser remembers: scenes played, what you have on your mind, who has heard what, moods, trust
   SCN   the scenes: who, where, at what hours, and a generator that plays it (each yield waits: ms, or until a test is true)
   DUO   small things two people do together when nobody is acting
   To try a scene at once: ?scene=1 … 4 (or a name from 16c: rain, dish, glass …) in the address (nothing is saved then). */
const DR_LS='hkDrama1', DR_TEST=(()=>{ const v=new URLSearchParams(location.search).get('scene')||''; return /^[1-4]$/.test(v)?+v:/^[a-z]{3,7}$/.test(v)?v:0; })();   // a number: that chapter; a name: one of the scenes in 16c
const DR=(()=>{ let s=null; if(!DR_TEST) try{ s=JSON.parse(localStorage.getItem(DR_LS)||'null'); }catch{}
  return Object.assign({done:{},miss:{},tries:{},next:{},notes:{},trust:{},know:{},mood:{},seen:{},tell:[],acts:{},day:{},dayAt:0,rift:{},msgs:[],pick:{},say:{}},s||{}); })();
let drT=0; function drSave(){ if(DR_TEST||drT) return; drT=setTimeout(()=>{ drT=0; try{ localStorage.setItem(DR_LS,JSON.stringify(DR)); }catch{} },400); }
const H1=3600e3, trust=(id,k=0)=>{ if(k){ DR.trust[id]=Math.max(-3,Math.min(12,(DR.trust[id]||0)+k)); drSave(); } return DR.trust[id]||0; };
const moodOf=id=>{ if(typeof NPC!=='undefined'&&NPC[id]?.rem) return NPC[id].rmd||'calm'; const m=DR.mood[id]; return m&&m.u>Date.now()?m.k:'calm'; };
function setMood(id,k,h=20){ DR.mood[id]={k,u:Date.now()+h*H1}; drSave(); }
// ---- what you have heard or seen: it can be asked about in a talk (16b). Two things that belong together bring up a question of their own (NOTE_LINK)
function noteAdd(k,who){ if(DR.notes[k]||!NT('n.'+k)) return false; DR.notes[k]={t:Date.now(),w:who||''}; noteJoin(); drSave(); return true; }
const NOTE_LINK=[['flat','out','q1'],['flat','gap','q1'],['flat','page','q1'],['out','first','q2'],['first','car','q2'],['out','car','q2'],['tape','voice','q3'],['voice','recite','q3'],['first','been','q4'],['out','been','q4'],['car','been','q4'],['gap','tape','q5'],['page','tape','q5'],['gap','recite','q5'],['page','recite','q5']];
function noteJoin(){ for(const [a,b,q] of NOTE_LINK) if(DR.notes[a]&&DR.notes[b]&&!DR.notes[q]) DR.notes[q]={t:Date.now(),w:''}; }
// answers with a choice after them, and the tone of each choice (t 說實話, h 瞞著, a 反問, s 不說話)
const TONES={'seen.1':'tha','seen.2':'tha','seen.3':'tha','seen.4':'tha','ask.page.xu':'ats','ask.gap.xu':'tha','ask.page.chun':'ats','ask.gap.chun':'ahs','ask.page.yu':'ats','ask.gap.yu':'as','ask.out.xu':'ths','ask.first.shui':'at','ask.tape.cai':'ath','ask.voice.cai':'tas','ask.voice.he':'tha','ask.tape.fu':'tha','ask.recite.fu':'ts','ask.recite.xu':'ath','ask.car.shui':'tsa','ask.car.fu':'ah','ask.been.xu':'at','ask.q4.fu':'ths'};
// what an answer (or your own reply to it) lets you know, and how well someone must know you before they say it
const ASK_GIVE={'page.xu':'flat','gap.xu':'flat','page.chun':'out','gap.chun':'out','page.yu':'first','gap.yu':'first','tape.he':'voice','tape.cai.2':'friend'};
const ASK_NEED={'first.shui':1,'been.shui':1,'friend.shui':2,'q2.shui':2,'q4.shui':1,'friend.cai':2,'car.li':1};
const NEWS={1:'yu',2:'he',3:'huo',4:'yu'}, NEWS_GIVE={2:'voice',3:'recite',4:'been'};
// ---- word gets round: who passes things on, and to whom. Asking somebody is telling them.
const TELL={he:['chun'],fu:['xu','lai'],huo:['cai','shui'],chun:['xu'],shui:['li'],li:['shui'],cai:['lai']};
// 貞姨 says it once, only to the one it is about; 許總管 and 阿恩 pass nothing on
const ABOUT={page:'xu',gap:'xu',flat:'xu',recite:'xu',tape:'cai',voice:'he',car:'shui',been:'shui',friend:'shui',glass:'he',cat:'xu',look:'cai'};
const SECRET=new Set();   // these nobody passes on, and you do not bring them up with somebody who has no part in them
const KEEP=new Set();     // 'chun.left': this one keeps that to themselves
const tellTo=(id,k)=>SECRET.has(k)||KEEP.has(id+'.'+k)?[]:id==='yu'?(ABOUT[k]?[ABOUT[k]]:[]):TELL[id]||[];
const knows=(id,k)=>!!(DR.know[id]&&DR.know[id][k]);
function learn(id,k,from){ if(knows(id,k)) return; (DR.know[id]=DR.know[id]||{})[k]={f:from||'',t:Date.now()};
  if(from&&from!=='me') setMood(id,id==='xu'||id==='cai'?'avoid':'worry',6);
  for(const to of tellTo(id,k)) if(!knows(to,k)&&!DR.tell.some(x=>x.b===to&&x.k===k)) DR.tell.push({a:id,b:to,k,at:Date.now()+(DR_TEST?20e3:6*60e3)}); drSave(); }
// ================= faces
const NFACE={n:{by:0,br:0,mr:.1},smile:{by:.002,br:-.06,mr:.5},frown:{by:-.005,br:.4,mr:-.25},sad:{by:.003,br:-.42,mr:-.45},shock:{by:.013,br:-.12,mr:0,mo:.009},hold:{by:-.003,br:.18,mr:-.05},worry:{by:.004,br:-.32,mr:-.18}};
const NFACE_MOOD={worry:'worry',avoid:'hold',far:'hold',near:'smile'}, NFACE_OWN={huo:'smile',he:'smile'};
function npcFaceTick(n,w,dt){ const P=n.g.userData.parts; if(!P.brows) return; const f=NFACE[n.face||NFACE_MOOD[moodOf(n.id)]||(n.act==='chat'||n.act==='tea'?'smile':NFACE_OWN[n.id])||'n'], c=n._fc||(n._fc={by:0,br:0,mr:0,mo:0}), k=1-Math.exp(-dt*7);
  const say=performance.now()<(n.mouth||0), mo=say?.0025+.0075*Math.abs(Math.sin(w*9.7+n.ioff)*Math.sin(w*5.9)):(f.mo||0);
  c.by+=(f.by-c.by)*k; c.br+=(f.br-c.br)*k; c.mr+=(f.mr-c.mr)*k; c.mo+=(mo-c.mo)*(1-Math.exp(-dt*22));
  for(let i=0;i<2;i++){ const sx=i?1:-1; P.brows[i].position.y=.036+c.by; P.brows[i].rotation.z=sx*c.br; P.lips[i].rotation.z=sx*c.mr; P.lips[i].position.y=-.043+c.mo*.75; }
  P.mouthO.visible=c.mo>.0015; P.mouthO.scale.y=Math.max(.0005,c.mo); }
// ================= gestures: how the arms, head and trunk go (e: 0–1 in and out; t: 0–1 through it; w: seconds)
// H(i,{…}) asks for a hand (handTo, 11a-npc-hands.js); y(k,side): a place on the other one's body; mid(dy): between the two; dn: how far to stoop
const GEST={
  // handed over with the right hand, taken with both
  give:(o,m,t,w,H,y,n,mid)=>{ m('lean',.08); m('headX',.12); const q=mid(0); H(1,q?{at:q,off:[.035,0,0],n:[-1,.1,0],g:[-.15,0,-1],sh:'cup',grip:true}:{p:[.06,1.1,-.46],n:[-1,.25,0],g:[-.15,0,-1],sh:'cup',grip:true}); },
  take:(o,m,t,w,H,y,n,mid)=>{ m('lean',.06); m('headX',.14); const q=mid(0), k=t>.45; if(q&&!k){ H(1,{at:q,off:[.045,-.01,0],n:[-1,.1,0],g:[-.15,0,-1],sh:t>.25?'cup':'open',grip:true}); H(0,{at:q,off:[.0,-.06,.02],n:[0,1,0],g:[-.5,.05,-1],sh:'under'}); } else { H(1,{p:[.04,1.08,-.33],n:[-1,.1,0],g:[-.3,.05,-1],sh:'cup',grip:true}); H(0,{p:[-.02,1.02,-.32],n:[0,1,0],g:[-.7,.05,-.8],sh:'under'}); } },
  heavy:(o,m,t,w,H)=>{ m('lean',.2); m('headX',.2); for(const i of [0,1]) H(i,{p:[.17,.9,-.36],n:[-.75,.65,0],g:[-.15,-.1,-1],sh:'under'}); },
  pat:(o,m,t,w,H,y,n,mid,dn)=>{ m('lean',.06+dn); m('headX',.06); const q=y('shoulder',1), k=Math.max(0,Math.sin(w*8)); H(1,q?{at:q,off:[0,.012+.045*k,0],n:[0,-1,-.1],g:[-.05,-.12,-1],sh:'lap'}:{p:[.05,1.36+.03*k,-.42],n:[0,-1,0],g:[0,0,-1],sh:'lap'}); },
  patted:(o,m)=>{ m('headX',.14); m('lean',.05); },
  // the collar pulled straight, then smoothed down over the shoulders
  collar:(o,m,t,w,H,y,n,mid,dn)=>{ m('headX',.14); m('lean',.05+dn); const k=t>.62; for(const i of [0,1]){ const s=i?1:-1, q=k?y('shoulder',s):y('collar',s); H(i,q?{at:q,off:[k?-.01:.0,k?.005:.004*Math.sin(w*4+i),k?.03:.012],n:k?[-.15,-.9,-.3]:[-.45,-.1,-.9],g:k?[.05,.1,-1]:[-.3,.75,-.6],sh:k?'lap':'pinch'}:{p:[.06,1.32,-.42],n:[-.5,0,-.9],g:[-.2,.6,-.7],sh:'pinch'}); } },
  still:(o,m)=>{ m('headX',-.08); m('lean',-.02); },
  teach:(o,m,t,w,H,y,n)=>{ m('lean',.2); m('headX',.36); H(1,{p:[-.03+.05*Math.sin(w*1.7),1.0+.012*Math.sin(w*4.8),-.44],n:[-.2,-1,.1],g:[-.25,-.35,-.9],sh:'point'}); handHip(n,0); },
  study:(o,m,t,w,H)=>{ m('lean',.14); m('headX',.42); H(0,{p:[.04,1.04,-.31],n:[0,.95,.3],g:[-.5,.1,-.85],sh:'under'}); H(1,{p:[.01+.03*Math.sin(w*.9)+.004*Math.sin(w*9),1.085,-.345],n:[-.7,-.65,.1],g:[-.35,-.35,-.9],sh:'pinch'}); },
  grab:(o,m,t,w,H,y)=>{ m('lean',.12); const q=t<.5&&y('ear',1); H(1,q?{at:q,off:[.03,0,.01],n:[-1,0,-.1],g:[-.1,.35,-1],sh:t>.3?'pinch':'open',quick:t>.15}:{p:[.1,1.22,-.3],n:[-.7,.4,.3],g:[-.3,.6,-.7],sh:'pinch',quick:t<.6}); },
  ear:(o,m,t,w,H)=>{ m('headX',.1); H(1,{head:true,p:[.118,-.008,-.018],n:[-1,0,-.1],g:[-.05,.9,.3],sh:'pinch',pole:[.7,-1,-.25]}); },
  // everybody has a laugh of their own: a hand before the mouth, or on the belly
  laugh:(o,m,t,w,H,y,n)=>{ m('lean',.1+Math.sin(w*17)*.016); if(n.fem0){ m('headX',.2); H(1,{head:true,p:[-.004,-.05,-.128],n:[0,.05,1],g:[-.72,.68,.05],sh:'flat',pole:[.6,-1,0]}); H(0,{p:[-.01,1.03,-(frontOf(n)+.03)],n:[0,0,1],g:[-.95,.1,0],sh:'soft'}); } else if(n.kid){ m('headX',.1); for(const i of [0,1]) H(i,{p:[.05,1.03,-(frontOf(n)+.03)],n:[0,0,1],g:[-.95,.05,0],sh:'soft'}); } else { m('headX',-.16); if(n.id==='cai') handHip(n,0); H(1,{p:[-.01,1.05,-(frontOf(n)+.03)],n:[0,0,1],g:[-.95,.1,0],sh:'soft'}); } },
  aside:(o,m,t,w,H,y,n)=>{ m('headY',o.away*.95); m('turn',o.away*.3); m('headX',-.04); handsBehind(n); },
  whisper:(o,m,t,w,H)=>{ m('lean',.2); m('headX',.05); H(1,{head:true,p:[.062,-.04,-.125],n:[-.9,0,.4],g:[-.1,1,-.12],sh:'flat',pole:[.5,-1,0]}); },
  listen:(o,m,t,w,H,y,n)=>{ m('lean',.1); m('headY',.35); m('headX',.12); if(n.fem0) handsClasp(n); else handsBehind(n); },
  point:(o,m,t,w,H)=>{ m('lean',.12); m('headX',.26); const k=t>.2&&t<.45?Math.sin(w*9)*.02:0; H(1,{p:[.05,1.05+k,-.49],n:[-.35,-.9,0],g:[-.05,-.18,-1],sh:'point'}); },
  nod:(o,m,t)=>{ o.headX+=Math.max(0,Math.sin(t*Math.PI*4))*.28; }, shake:(o,m,t)=>{ o.headY+=Math.sin(t*Math.PI*4)*.3; },
  fold:(o,m,t,w,H,y,n)=>{ handsFold(n); m('lean',-.02); },
  hands:(o,m,t,w,H,y,n)=>{ m('headX',.22); handsClasp(n,1.0,.016*Math.sin(w*3)); },
  wipe:(o,m,t,w,H,y,n)=>{ m('headX',.3); m('lean',.08); const z=-(frontOf(n)+.04); for(const i of [0,1]){ const q=Math.sin(w*7+i*2.6); H(i,{p:[.085,.92+.05*q,z],n:[0,.05+.5*(t>.5?-.2:0),1],g:[-.35,-1,-.05],sh:'flat',pole:[1,-.6,.5]}); } },
  freeze:(o,m,t,w,H)=>{ m('headX',-.05); m('lean',-.05); H(1,{p:[.15,1.17,-.27],n:[-.25,.05,-1],g:[.05,1,-.2],sh:'open',quick:true}); },
  stare:(o,m,t,w,H,y,n)=>{ m('headX',.4); m('lean',.06); handChin(n,1); } };
// who a gesture is meant for: named, or whoever they are looking at from close by
const YARD_ACTS=new Set(['pump','spread','setdown','rinse','pound','fold','mill']);   // both hands full (18p-yard.js)
function gest(n,k,ms=2200,away=1,to){ if(YARD_ACTS.has(n.act)) return; n.dp={k,t0:performance.now(),ms,away,to:to||null}; }
function gestMate(n,d){ let q=d.to||(typeof n.lookAt==='string'?n.lookAt:null); if(q==='me') return ME; if(q==='@') return n.rme||null; let b=q&&NPC[q]; if(!b){ let r=1.15; for(const k in NPC){ const e=NPC[k], c=Math.hypot(e.x-n.x,e.z-n.z); if(e!==n&&c<r&&!e.lie){ r=c; b=e; } } } return b&&Math.hypot(b.x-n.x,b.z-n.z)<1.35?b:null; }
const _gv=[0,1,2].map(()=>new THREE.Vector3());
const lookPt=n=>n.lookAt?(n.lookAt==='me'?ME:typeof n.lookAt==='string'?NPC[n.lookAt]:n.lookAt):null;
window.__dramaPose=(n,o,w,go,posed)=>{ const now=performance.now(), dt=Math.min(.1,(now-(n._ft||now))/1000); n._ft=now; npcFaceTick(n,w,dt);
  const md=moodOf(n.id); if(md==='worry'&&!posed){ o.headX+=.1; o.lean+=.035; o.aL+=.04; o.aR+=.04; }
  if(md==='avoid'&&!n.scene&&!posed&&go<.25&&n.act==='idle'&&Math.hypot(ME.x-n.x,ME.z-n.z)<3.2&&now>n.talk){ o.headY=-Math.sign(o.headY||1)*.55; o.headX=.12; }
  if(n.scene&&!posed&&go<.25&&(n.act==='idle'||n.act==='walk')&&now<(n.mouth||0)){ o.turn=Math.sin(w*1.1)*.06; o.headX+=Math.sin(w*3.3)*.05; }
  if(n.scene&&!posed){ const q=lookPt(n); if(q){ let a=Math.atan2(-(q.x-n.x),-(q.z-n.z))-(n.vy??n.yaw); a=Math.atan2(Math.sin(a),Math.cos(a)); if(Math.abs(a)<2) o.headY=Math.max(-1,Math.min(1,a)); } }
  if(n.held&&!n.dp) holdPose(n);
  const d=n.dp; if(!d) return; const t=(now-d.t0)/d.ms; if(t>=1||t<0||posed){ n.dp=null; return; }
  const T=d.ms/1000, e0=Math.min(1,t*T/.35,(1-t)*T/.4), e=e0*e0*(3-2*e0); o.away=d.away; const m=(k,v)=>{ o[k]+=(v-o[k])*e; }; const G=GEST[d.k]; if(!G) return;
  // the hands set out at once and are let go a little before the end, so that they are back when it is over
  const on=(1-t)*T>.38, mate=gestMate(n,d); let v=0; const H=(i,q)=>{ if(on) handTo(n,i,q); }, y=(k,s)=>mate&&mate.g?bodyAt(mate,k,s,_gv[v++%3]):null,
    mid=dy=>mate?_gv[v++%3].set((n.x+mate.x)/2,(mate.g?Math.min(n.hh||1,mate.hh||1):n.hh||1)*1.1+(n.g.position.y||0)+dy,(n.z+mate.z)/2):null;
  const dn=mate&&mate.g?Math.max(0,(n.hh||1)-(mate.hh||1))*1.2:0;   // stooping to somebody smaller
  if(!on){ const a=nHands(n).map(h=>h.ask); G(o,m,t,w,H,y,n,mid,dn); nHands(n).forEach((h,i)=>{ h.ask=a[i]; }); } else G(o,m,t,w,H,y,n,mid,dn); if(n.held&&!nHands(n)[1].ask) holdPose(n); };
// something in the hand: a cup upright, a plate or a book on the open palm
const HOLD_FLAT={dish:1,ledger:1,book:1,towel:1,note:1,mush:1}, HOLD_TWO={quilt:.08,quilt2:.09,basket:.07,wood:.035,plant:.05,leaf:.01};   // these in both arms (how high the middle of it is above the palms)
function holdPose(n){ if(HOLD_TWO[n.held]){ for(const i of [0,1]) handTo(n,i,{p:[.1,1.0,-.34],n:[-.2,1,0],g:[-.35,0,-1],sh:'under'}); return; } if(HOLD_FLAT[n.held]) handTo(n,1,{p:[.06,1.03,-.33],n:[0,1,0],g:[-.35,.05,-1],sh:'under',grip:true}); else handTo(n,1,{p:[.1,1.08,-.32],n:[-1,.05,0],g:[-.2,.1,-1],sh:n.held==='bud'?'pinch':n.held==='phone'?'phone':'cup',grip:true}); }
// ================= things handed from one to another: each knows where it is (in a hand, on a table, on the way)
const DOBJ=(()=>{ const O={}, M=(c,r=.7)=>new THREE.MeshStandardMaterial({color:c,roughness:r}), mk=(k,f)=>{ const g=new THREE.Group(); f(g); g.visible=false; g.traverse(o=>o.raycast=()=>{}); scene.add(g); NPC_DYN.push(g); O[k]={g,at:null,mv:null}; };
  const cup=(c,liq)=>g=>{ const b=new THREE.Mesh(new THREE.CylinderGeometry(.034,.028,.075,18),M(c,.35)); g.add(b); const t=new THREE.Mesh(new THREE.CircleGeometry(.03,18),M(liq,.4)); t.rotation.x=-Math.PI/2; t.position.y=.0382; g.add(t); };
  mk('milk',cup(0xe9e2d3,0xfaf6ec)); mk('tea',cup(0x5d6f64,0x9a6a2c));
  mk('ledger',g=>{ const c=new THREE.Mesh(new THREE.BoxGeometry(.2,.028,.27),M(0x2c3a52)), p=new THREE.Mesh(new THREE.BoxGeometry(.19,.02,.262),M(0xd9caa4)); p.position.set(.008,0,0); c.scale.y=.99; g.add(c,p); const l=new THREE.Mesh(new THREE.PlaneGeometry(.05,.15),M(0xefe4c8)); l.rotation.x=-Math.PI/2; l.position.set(-.05,.0145,-.03); g.add(l); });
  mk('bud',g=>{ g.add(new THREE.Mesh(new THREE.SphereGeometry(.014,8,6),M(0xf2f2f0,.3))); });
  mk('dish',g=>{ g.add(new THREE.Mesh(new THREE.CylinderGeometry(.13,.1,.018,26),M(0xe8e4d8,.35))); const b=new THREE.SphereGeometry(.026,12,9), t=M(0xb79cc4,.8); for(let i=0;i<7;i++){ const s=new THREE.Mesh(b,t); const a=i*1.047; s.position.set(i?Math.cos(a)*.062:0,.03,i?Math.sin(a)*.062:0); g.add(s); } });
  mk('book',g=>{ g.add(new THREE.Mesh(new THREE.BoxGeometry(.17,.012,.23),M(0x4f7fa8))); });
  return O; })();
const _hv=new THREE.Vector3(), _hw=new THREE.Vector3();
const _hp=new THREE.Vector3();
function handPos(id,v){ if(id[0]==='@'){ const o=others.get(id.slice(1)), g=o&&o.av.g; if(!g) return v.set(0,-9,0); const y=g.rotation.y; return v.set(g.position.x-Math.sin(y)*.45+Math.cos(y)*.18,g.position.y+1.15,g.position.z-Math.cos(y)*.45-Math.sin(y)*.18); } if(id==='me'){ return v.set(ME.x-Math.sin(ME.yaw)*.45+Math.cos(ME.yaw)*.18,1.15,ME.z-Math.cos(ME.yaw)*.45-Math.sin(ME.yaw)*.18); } const n=NPC[id], h=HOLD_TWO[n.held]; if(!h) return palmPos(n,v); palmPos(n,v,0); return v.add(palmPos(n,_hp,1)).multiplyScalar(.5).setY(v.y+h); }
const objPos=(at,v)=>typeof at==='string'?handPos(at,v):v.set(at.x,at.y,at.z);
function objTo(k,at,ms=0){ const o=DOBJ[k]; if(typeof o.at==='string'&&NPC[o.at]) NPC[o.at].held=null; if(at==null){ o.at=null; o.g.visible=false; return; } o.mv=ms&&o.at?{from:o.at,t0:performance.now(),ms}:null; o.at=at; o.g.visible=true; if(typeof at==='string'&&NPC[at]) NPC[at].held=k; }
function objTick(){ const now=performance.now(); for(const k in DOBJ){ const o=DOBJ[k]; if(!o.at) continue; objPos(o.at,_hv); if(o.mv){ const t=(now-o.mv.t0)/o.mv.ms; if(t>=1) o.mv=null; else { objPos(o.mv.from,_hw); const e=t*t*(3-2*t); _hv.lerpVectors(_hw,_hv,e); _hv.y+=Math.sin(e*Math.PI)*.04; } } o.g.position.copy(_hv); if(typeof o.at==='string'&&NPC[o.at]) o.g.rotation.y=NPC[o.at].vy||0; if(o.until&&now>o.until){ o.until=0; objTo(k,null); } } }
// ================= taking people for a scene, and letting them go
const canAct=(n,bed)=>n&&n.g.visible&&!n.scene&&(bed||!n.lie)&&!n.look&&!n.follow&&!n.gather&&!n.cineW&&!n.lead&&!n.tl&&!n.away&&!n.errand&&!n.snackJob&&!n.gmJob&&!n.butler&&!n.kPoker&&n.carry!=='cake'&&!/柑仔$|麻糬$|^磨豆漿$|^洗菜$|^打坐$/.test(n.task||'');   // the yard jobs run by the clock: 18p-yard.js; nobody is called away from 打坐
function castTake(n){ leaveSpot(n); n.next=null; n.then=null; n.task=null; n.path=[]; n.carry=null; n.prop=null; n.act='idle'; n.busyUntil=Infinity; n.scene=true; n.errand=true; n.face=null; n.lookAt=null; n.pace=1.05; }
function castFree(n){ if(!n.scene) return; n.scene=false; n.errand=false; n.face=null; n.lookAt=null; n.dp=null; if(!n.follow&&!n.lead&&!n.gather){ n.busyUntil=Date.now()+600; if(n.act!=='walk'||n.path.length===0) n.act='idle'; else { n.path=[]; n.then=null; n.act='idle'; } } }
const castLost=id=>{ const n=NPC[id]; return !n||!n.scene||n.follow||n.gather||n.lead||n.lie||n.look; };
// ================= the stage
let ST=null;   // the scene now: {k, C, ph:'set'|'play'|'out', g (generator), wait, line, …}
const P2=(x,z)=>({x,z}), mDist=p=>Math.hypot(ME.x-p.x,ME.z-p.z);
function walkTo(id,p,face,pace){ const n=NPC[id], tk={done:false}; n.pace=pace||1.05; const go=()=>npcGo(n,p,m=>{ m.act='idle'; if(face) npcFace(m,typeof face==='string'?NPC[face]:face); tk.done=true; }); go(); let again=0; 
  return ()=>{ if(!tk.done&&n.act!=='walk'&&again<4&&n.scene){ again++; go(); } return tk.done; }; }   // gave the way up (someone or something in it): set out again
function speakMs(t){ return Math.max(1700,1000+t.length*165); }
// one line of a scene: whoever is in it looks at the speaker; o: {f face, g gesture, gm its length, to who is spoken to, away}
function* line(j,id,o={}){ const S=ST, t=NT('d.'+S.k+'.'+j,0); if(!t) return; const n=NPC[id], ms=speakMs(t);
  for(const c of S.C.cast) if(c!==id&&!NPC[c].noLook&&NPC[c].act!=='walk') NPC[c].lookAt=n?id:(o.at||null);
  if(n){ if(o.to){ n.lookAt=o.to; if(o.turn!==false&&n.act!=='walk') npcFace(n,NPC[o.to]||n); } if(o.f) n.face=o.f; if(o.g) gest(n,o.g,o.gm||ms,o.away||1); n.mouth=performance.now()+ms-350; }
  S.n=(S.n||0)+1; S.line={id,name:n?npcName(id):NT('d.'+id),t,c:0,at:n?null:o.at,note:o.note||null,until:performance.now()+ms}; if(S.log.push(S.line)>2) S.log.shift(); yield ms+(o.wait??260); }
const until=(f,max=25000)=>{ const t0=performance.now(); return ()=>f()||performance.now()-t0>max; };
function* hand(a,b,k){ npcFace(NPC[a],NPC[b]); npcFace(NPC[b],NPC[a]); gest(NPC[a],'give',1500,1,b); gest(NPC[b],'take',1700,1,a); yield 560; objTo(k,b,380); yield 700; }
const SCN={
 1:{cast:['xu','chun','yu'],at:P2(19.9,21.6),clear:5.9,faint:10.5,wit:'yu',win:[[1110,1325]],
  set:{xu:[P2(19.85,22.72),P2(19.9,20)],chun:[P2(24.2,9.4),P2(20,9.8)],yu:[P2(27.0,10.0),P2(20,9.8)]},
  *run(){ const xu=NPC.xu, ch=NPC.chun, yu=NPC.yu; objTo('ledger',{x:19.86,y:.9,z:22.2}); xu.face='worry'; gest(xu,'stare',9000); objTo('milk','chun'); const a=walkTo('chun',P2(19.95,21.34),'xu',.95); yield until(a); npcFace(ch,xu);
    gest(ch,'give',1500); yield 520; objTo('milk',{x:20.2,y:.94,z:22.02},400); yield 700; yield* line('01','chun',{to:'xu'}); yield* line('02','xu',{to:'chun',f:'smile',g:'point',gm:1200});
    yield* line('03','chun',{to:'xu',f:'n'}); yield 500; gest(ch,'point',5200); xu.face='worry'; yield* line('04','chun',{note:'page',f:'hold'}); yield* line('05','xu',{to:'chun',f:'shock',g:'freeze'});
    yield* line('06','chun',{to:'xu'}); yu.pace=.9; const b=walkTo('yu',P2(19.3,16.5),{x:19.9,z:22},.9); yield 700; yield* line('07','chun',{to:'xu',f:'worry',note:'page'}); yield until(b); ST.wit=true;
    yu.lookAt=null; xu.lookAt='yu'; ch.lookAt='yu'; gest(ch,'hands',9000); xu.face='hold'; npcFace(ch,{x:21.5,z:18}); yield 600;
    yield* line('08','yu',{g:'still'}); yield* line('09','xu',{f:'smile',g:'nod',gm:1400}); xu.face='hold'; yield* line('10','yu',{f:'worry'}); const c=walkTo('yu',P2(24.2,9.4),null,.9); ST.wit=false; yield 2600;
    npcFace(ch,xu); xu.lookAt={x:19.4,z:14}; yield* line('11','chun',{to:'xu',f:'worry'}); yield* line('12','xu',{f:'sad'}); gest(ch,'take',1300); yield 1500; yield until(c,9000); },
  end(){ setMood('xu','worry'); setMood('chun','worry'); learn('xu','page','me'); learn('yu','page','me'); DOBJ.milk.until=performance.now()+90e3; objTo('ledger',null); }},
 2:{cast:['cai','he','fu'],at:P2(43.7,6.6),clear:5.2,faint:11,wit:'he',win:[[510,712],[780,1070]],
  set:{cai:[P2(43.9,6.0),P2(42,8.4),'idle'],he:[P2(42.4,7.6),P2(43.9,6.0),'sweep'],fu:[P2(39.2,9.6),P2(43.9,6.0),'idle']},
  *run(){ const c=NPC.cai, h=NPC.he, f=NPC.fu; c.face='hold'; gest(c,'ear',5200); yield 2600; h.act='idle'; npcFace(h,c); yield 500; yield* line('01','he',{to:'cai',f:'worry'}); yield* line('02','cai',{to:'he',f:'smile'});
    const a=walkTo('fu',P2(44.35,6.75),'cai',1.5); yield* line('03','he',{to:'cai',f:'hold'}); yield until(a); npcFace(f,c); gest(f,'grab',1200); yield 420; objTo('bud','fu'); gest(c,'aside',900,-1); c.face='shock'; yield 700; npcFace(c,f); gest(f,'ear',9500);
    yield* line('04','fu',{f:'smile'}); yield* line('05','cai',{to:'fu',g:'give',f:'frown'}); f.face='shock'; yield* line('06','fu',{note:'tape'}); const b=walkTo('he',P2(43.75,7.15),'fu',1.4); yield* line('07','he',{f:'shock'}); yield until(b); npcFace(h,f); gest(h,'listen',5000); ST.wit=true;
    yield* line('08','he',{f:'worry',note:'voice'}); yield* hand('fu','cai','bud'); objTo('bud',null); yield* line('09','cai',{to:'he',f:'hold',g:'aside'}); yield* line('10','he',{to:'cai',f:'frown'});
    yield* line('11','cai',{to:'fu',f:'worry',g:'pat',turn:true}); yield* line('12','fu',{to:'cai',f:'n'}); yield* line('13','cai',{f:'sad'}); f.face='smile'; const d=walkTo('fu',P2(36.6,9.8),null,1.3); f.noLook=true; yield* line('14','fu',{});
    npcFace(h,c); yield* line('15','he',{to:'cai',f:'sad',g:'hands'}); c.face='hold'; const e=walkTo('cai',P2(46.2,9.4),null,1.3); yield* line('16','cai',{}); h.lookAt='cai'; gest(h,'hands',4200); yield 3600; f.noLook=false; },
  end(){ setMood('he','worry'); setMood('cai','avoid'); setMood('fu','calm'); learn('he','voice','me'); learn('fu','tape','me'); NPC.fu.noLook=false; objTo('bud',null); }},
 3:{cast:['xu','chun','huo','fu'],at:P2(29.7,9.5),clear:4.8,faint:10,wit:'chun',win:[[510,712],[780,1070]],
  set:{xu:[P2(29.0,8.6),P2(31.5,9.6),'book'],chun:[P2(28.3,10.2),P2(30.5,9.6),'idle'],huo:[P2(34.2,9.6),P2(30,9.6),'idle'],fu:[P2(31.4,8.4),P2(29,9.4),'idle']},
  *run(){ const x=NPC.xu, c=NPC.chun, h=NPC.huo, f=NPC.fu; objTo('dish','huo'); const a=walkTo('huo',P2(30.2,10.0),'chun',1.25); yield* line('01','huo',{f:'smile'}); yield until(a); npcFace(h,c); yield* line('02','chun',{to:'huo',f:'smile'}); yield* line('03','huo',{to:'chun',g:'laugh'});
    x.act='idle'; yield* line('04','xu',{to:'fu',f:'smile'}); npcFace(f,x); yield* line('05','fu',{to:'xu',f:'smile'}); x.face='shock'; gest(x,'freeze',6500); c.lookAt='xu'; yield 900; yield* line('06','xu',{note:'recite'}); yield* line('07','fu',{to:'xu',f:'n'});
    yield* line('08','chun',{to:'fu',f:'hold'}); yield* line('09','fu',{to:'chun',f:'worry',g:'hands'}); const b=walkTo('huo',P2(30.15,9.0),'fu',1.5); yield* line('10','huo',{f:'smile'}); yield until(b); npcFace(h,f); gest(h,'give',1400);
    yield* line('11','xu',{f:'frown',to:'fu'}); const d=walkTo('chun',P2(30.6,8.2),'xu',1.4); yield* line('12','chun',{f:'frown'}); yield until(d); npcFace(c,x); ST.wit=true; yield 900; yield* line('13','xu',{f:'sad',g:'nod',gm:1500}); f.face='worry';
    const e=walkTo('huo',P2(36.4,9.9),null,1.1), g=walkTo('fu',P2(36.4,9.2),null,1.1); h.noLook=f.noLook=true; yield* line('14','huo',{}); yield 1200; yield* line('15','chun',{to:'xu',f:'worry'}); yield* line('16','xu',{g:'aside',f:'hold',away:-1}); yield* line('17','chun',{to:'xu',f:'worry'}); gest(x,'hands',6500); yield* line('18','xu',{f:'sad'}); yield 1200; },
  end(){ setMood('xu','avoid'); setMood('chun','worry'); setMood('fu','worry'); learn('xu','recite','me'); learn('chun','recite','me'); NPC.huo.noLook=NPC.fu.noLook=false; objTo('dish',null); }},
 4:{cast:['yu','xu','shui','fu'],at:P2(51.3,10.2),clear:5.4,faint:11.5,wit:'shui',win:[[510,712],[780,1070]],
  set:{yu:[P2(51.4,11.6),P2(49.5,10.4),'sweep'],xu:[P2(47.4,10.4),P2(51.4,11.4),'idle'],shui:[P2(48.8,7.6),P2(48.2,6.6),'prune'],fu:[P2(44.6,9.4),P2(51,9.8),'idle']},
  *run(){ const y=NPC.yu, x=NPC.xu, s=NPC.shui, f=NPC.fu, G={x:54.8,z:9.6}; const a=walkTo('xu',P2(50.3,11.2),'yu',1); yield until(a); y.act='idle'; npcFace(y,x); s.noLook=true; yield* line('01','xu',{to:'yu',f:'smile'}); yield* line('02','yu',{to:'xu',f:'n'}); yield* line('03','xu',{to:'yu',f:'hold'});
    yield* line('04','yu',{to:'xu',g:'fold'}); yield* line('05','xu',{to:'yu',f:'worry'}); yield* line('06','yu',{to:'xu',f:'hold'}); horn(); s.act='idle'; s.face='shock'; npcFace(s,G); y.lookAt=x.lookAt=G; yield 900; const b=walkTo('fu',P2(52.1,9.0),G,1.75); yield* line('07','fu',{f:'smile'}); gest(s,'wipe',2600);
    yield 700; const c=walkTo('shui',P2(52.0,10.0),G,1.2); yield* line('08','shui',{f:'smile'}); yield until(b); yield until(c); npcFace(s,G); npcFace(f,G); ST.wit=true; for(const n of [y,x,s,f]) n.lookAt=G; yield* line('09','jfu',{at:G}); s.face='smile'; objTo('book',{x:53.6,y:1.15,z:9.6}); gest(f,'take',1500); yield 420; objTo('book','fu',420); yield 500; yield* line('10','shui',{f:'sad'});
    yield* line('11','jfu',{at:G}); yield* line('12','shui',{f:'smile'}); yield 700; s.face='sad'; yield* line('13','jfu',{at:G,note:'car'}); const d=walkTo('xu',P2(51.4,10.7),G,1.1); yield* line('14','xu',{f:'smile'}); yield until(d); yield* line('15','jfu',{at:G,note:'been'}); horn(1); yield 900; s.face='sad'; gest(s,'still',5200); x.face='shock';
    npcFace(x,y); yield* line('16','yu',{to:'xu',f:'worry'}); yield 1500; s.noLook=false; },
  end(){ setMood('xu','worry'); setMood('shui','avoid'); learn('xu','been','me'); learn('shui','car','me'); NPC.shui.noLook=false; objTo('book',null); }} };
function horn(off){ try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); const t=actx.currentTime, d=Math.max(0,1-mDist({x:55,z:9.6})/45); if(off){ noiseBurst(1.6,130,1.2,.12*d); return; } for(const dt of [0,.32]) for(const f of [392,494]){ const o=actx.createOscillator(), g=actx.createGain(); o.type='triangle'; o.frequency.value=f; g.gain.setValueAtTime(0,t+dt); g.gain.linearRampToValueAtTime(.05*d,t+dt+.02); g.gain.linearRampToValueAtTime(0,t+dt+.2); o.connect(g); g.connect(actx.destination); o.start(t+dt); o.stop(t+dt+.25); } }catch{} }
// ---- when a scene may begin: the one before it is over (and a day, or an hour and a half, has gone by), it is the right
//      time of day, no meal is near, and everybody in it is free
const dayKey=t=>new Date(t).toLocaleDateString('sv',{timeZone:'Asia/Taipei'});
// the next chapter first; then the scenes of 16c and 16d: KNOT (once each, as soon as what comes before is over) and DAILY (each at most once a day, forty minutes apart)
const KNOT=[], DAILY=[];
function pickScene(){ if(DR_TEST==='story') return 0; if(typeof DR_TEST==='string') return SCN[DR_TEST]&&!DR.done[DR_TEST]&&!DR.day[DR_TEST]?DR_TEST:0; const free=k=>sceneDue(k)&&SCN[k].cast.every(id=>DR_TEST||canAct(NPC[id],SCN[k].night));
  const k=[1,2,3,4].find(k=>!DR.done[k]); if(k&&free(k)) return k; if(DR_TEST) return 0; const q=KNOT.find(k=>!DR.done[k]&&free(k)); if(q) return q;
  if(Date.now()-DR.dayAt<40*60e3) return 0; const L=DAILY.filter(free); return L.length?L[Math.floor(Math.random()*L.length)]:0; }
function sceneDue(k){ if(DR_TEST) return true; const now=Date.now(), p=DR.done[k-1]; const C=SCN[k]; if((DR.next[k]||0)>now) return false;
  if(C.daily){ if(DR.day[k]===dayKey(now)||(C.when&&!C.when())) return false; } else if(C.knot){ if(C.when&&!C.when()) return false; if([].concat(C.after).some(a=>!DR.done[a]||dayKey(DR.done[a])===dayKey(now))) return false; } else if(k>1&&(!p||(k===3?now-p<1.5*H1:dayKey(p)===dayKey(now)))) return false;
  const m=taipeiNow().min; if(!SCN[k].win.some(([a,b])=>m>=a&&m<b)) return false; if(mealState().phase) return false; const M=nextMeal(); return !(M.at>m&&M.at-m<9); }
function sceneStart(k){ const C=SCN[k]; ST={k,C,ph:'set',t0:performance.now(),log:[],heard:0,n:0,wait:null,ready:{},called:false}; if(C.prep) C.prep(); for(const id of C.cast){ castTake(NPC[id]); const [p,f,act]=C.set[id]; const n=NPC[id], far=mDist(n)>22&&mDist(p)>22; if(far){ npcPlace(n,p); } ST.ready[id]=walkTo(id,p,f,1.35); } }
function sceneFree(){ const S=ST; if(!S) return; if(S.asking) closeChoices(); ST=null; for(const id of S.C.cast){ const n=NPC[id]; n.noLook=false; castFree(n); } for(const k in DOBJ) if(k!=='milk'&&k!=='tea') objTo(k,null); if(!DOBJ.milk.until) DOBJ.milk.until=performance.now()+30e3; }
function sceneDone(S,unseen){ if(S.C.chat) return window.__chatDone(S,unseen); if(S.void){ DR.next[S.k]=Date.now()+20*H1; drSave(); sceneFree(); return; } if(S.C.daily){ DR.day[S.k]=dayKey(Date.now()); DR.dayAt=Date.now(); if(!unseen) S.C.end(S); drSave(); sceneFree(); return; }
   DR.done[S.k]=Date.now(); S.C.end(S); if(unseen||!S.heard) DR.miss[S.k]=1; if(S.saw) DR.seen[S.k]=1; drSave(); sceneFree(); }
// you walk in on them: they stop and talk of something else; late in the scene it counts as over
function sceneBreak(){ const S=ST; if(!S||S.ph!=='play'||S.C.daily||S.C.open) return; const late=S.n/S.total>.75; S.ph='out'; S.line=null; S.log=[]; for(const id of S.C.cast) if(!NPC[id].path.length||NPC[id].act==='walk'){ const n=NPC[id]; n.path=[]; n.then=null; n.act='idle'; n.lookAt='me'; n.dp=null; if(mDist(n)<7) npcFace(n,ME); }
  S.g=(function*(){ for(const j of ['x1','x2']){ const m=XWHO[S.k][j]; yield* line(j,m,{f:'smile',g:'hands'}); NPC[m].lookAt='me'; } })(); S.wait=null; S.after=()=>{ if(late) sceneDone(S); else { DR.next[S.k]=Date.now()+(DR_TEST?0:40*60e3); for(const c of S.C.cast) if(moodOf(c)==='calm') setMood(c,'avoid',1); drSave(); sceneFree(); if(DR_TEST) drPause=performance.now()+20e3; } }; }
const XWHO={glass:{x1:'cai',x2:'chun'},cat:{x1:'xu',x2:'chun'},look:{x1:'cai',x2:'he'},1:{x1:'xu',x2:'chun'},2:{x1:'cai',x2:'fu'},3:{x1:'xu',x2:'huo'},4:{x1:'yu',x2:'xu'}};
let drNext=0, drPause=0, drBump=0;
function stageTick(dt){ if(window.__storyOn?.()) return; const now=performance.now(), S=ST;
  if(!S){ if(now<drNext) return; drNext=now+(DR_TEST?1000:4000); if(now<drPause||DU||(window.__dTalking&&window.__dTalking())) return; const s=SEATS[ME.seat]; if(s&&String(s.kind).startsWith('cine')||!(ME.x>-20&&ME.x<62)) return;
    if(DR_TEST&&!stageTick.t){ stageTick.t=1; if(typeof DR_TEST==='string') for(const i of [1,2,3,4]) DR.done[i]=1; for(let i=1;i<DR_TEST;i++) DR.done[i]=1; if(DR_TEST>1) for(const k of ['page','gap','flat','out','first']) noteAdd(k,'chun'); if(DR_TEST>2) for(const k of ['tape','voice']) noteAdd(k,'he'); if(DR_TEST>3) noteAdd('recite','xu'); }
    const k=pickScene(); if(k) sceneStart(k); return; }
  if(S.C.cast.some(castLost)){ if(S.C.chat) return window.__chatDone(S,true); DR.next[S.k]=Date.now()+(DR_TEST?0:20*60e3); drSave(); sceneFree(); return; }
  if(S.ph==='set'){ const all=S.C.cast.every(id=>S.ready[id]()); for(const id of S.C.cast) if(S.ready[id]()&&S.C.set[id][2]) NPC[id].act=S.C.set[id][2];
    if(!all){ if(now-S.t0>(S.C.chat?25e3:120e3)){ if(S.C.chat) return window.__chatDone(S,true); DR.next[S.k]=Date.now()+15*60e3; sceneFree(); } return; }
    if(!S.called){ S.called=true; S.t1=now; if(mDist(S.C.at)>S.C.clear) note(NT('d.call.'+S.k),7000); }
    if(mDist(S.C.at)<S.C.faint+2){ S.ph='play'; let c=1; while(NT('d.'+S.k+'.'+String(c).padStart(2,'0'))) c++; S.total=c-1; S.g=S.C.run(); S.after=()=>sceneDone(S); }
    else if(S.C.daily&&now-S.t1>4*60e3) sceneDone(S,true); else if(now-S.t1>8*60e3){ DR.tries[S.k]=(DR.tries[S.k]||0)+1; if(S.C.must){ S.void=true; sceneDone(S); } else if(DR.tries[S.k]>=2) sceneDone(S,true); else { DR.next[S.k]=Date.now()+H1; drSave(); sceneFree(); } } return; }
  // how clearly the line comes over from here; a line heard whole stays with you
  const L=S.line; if(L&&now<L.until+400){ const q=L.at||NPC[L.id]||S.C.at, d=mDist(q), c=d<=S.C.clear?1:d>=S.C.faint?0:1-(d-S.C.clear)/(S.C.faint-S.C.clear); if(c>L.c) L.c=c; if(L.c>.8){ if(!L.ok){ L.ok=true; S.heard++; } if(L.note&&S.ph==='play'&&noteAdd(L.note,L.id)) L.note=null; } }
  if(S.ph==='play'){ if(S.wit&&!S.saw){ const n=NPC[S.C.wit], d=mDist(n), f=(-Math.sin(n.vy)*(ME.x-n.x)-Math.cos(n.vy)*(ME.z-n.z))/Math.max(.1,d); if(d<(ME.crouch?2.4:3.6)||(f>.55&&d<(ME.crouch?4:6.5))){ S.saw=true; S.sawAt=now; n.lookAt='me'; } }
    let bump=false; for(const id of S.C.cast){ const n=NPC[id], d=mDist(n), f=(-Math.sin(n.vy)*(ME.x-n.x)-Math.cos(n.vy)*(ME.z-n.z))/Math.max(.1,d); if(d<(ME.crouch?1.1:1.7)&&f>.1) bump=true; } drBump=bump?drBump+dt:0; if(drBump>1.1&&!S.C.daily&&!S.C.open){ drBump=0; sceneBreak(); return; } }
  for(let i=0;i<8&&ST===S;i++){ if(S.wait){ if(typeof S.wait==='function'?!S.wait():now<S.wait) return; S.wait=null; } const r=S.g.next(); if(r.done){ S.line=null; S.after(); return; } S.wait=typeof r.value==='function'?r.value:now+r.value; } }
// ================= two of them, now and then: a thing handed over, a collar put straight, a laugh held in …
const DUO={give:['give','take','tea'],heavy:['heavy','heavy'],pat:['pat','patted'],collar:['collar','still'],sweep2:['',''],teach:['teach','study'],bud:['grab','aside','bud'],laugh:['laugh','laugh'],aside:['aside','aside'],whisper:['whisper','listen']};
const DUO_OF={yu_he:['sweep2','pat'],xu_chun:['aside','give'],cai_he:['bud','laugh'],cai_chun:['heavy','give'],fu_lai:['whisper','laugh'],xu_fu:['collar','teach'],he_chun:['whisper','laugh'],chun_he:['collar','teach'],shui_li:['aside','give'],shui_lai:['teach','pat'],huo_cai:['give','heavy'],li_he:['collar','laugh'],yu_xu:['give'],yu_chun:['pat','collar'],huo_fu:['give','laugh'],xu_lai:['collar'],huo_shui:['laugh'],yu_lai:['pat'],fu_huo:['laugh','whisper'],fu_shui:['give','laugh'],fu_yu:['laugh','give'],fu_chun:['whisper','laugh'],lai_shui:['heavy','give'],lai_xu:['give'],lai_chun:['give','laugh'],cai_yu:['give'],cai_xu:['aside'],cai_li:['give','laugh'],shui_yu:['give'],shui_chun:['give'],he_huo:['laugh','give'],he_li:['collar','laugh']};
let DU=null, duNext=0;
// whoever is only passing through can stop off with someone at work; those at work stay where they are
const duoPass=n=>canAct(n)&&!n.pose&&!n.seated&&n.sSi<0&&n.act==='walk'&&n.path.length>0&&!n.pushing&&!n.meal0&&!n.carry&&performance.now()>n.talk;
const duoFree=n=>canAct(n)&&!n.pose&&!n.seated&&n.sSi<0&&n.act!=='walk'&&n.act!=='steam'&&!n.meal0&&!standsStill(n)&&performance.now()>n.talk;
function duoStart(a,b,k,tell){ const A=NPC[a], B=NPC[b], D=DUO[k]; const sv=[A,B].map(n=>({n,act:n.act,busy:n.busyUntil,x:n.x,z:n.z,yaw:n.yaw,next:n.next,then:n.then,goal:n.act==='walk'?n.goal:null}));
  for(const n of [A,B]){ n.scene=true; n.busyUntil=Infinity; n.lookAt=null; } const kids=k==='collar'||k==='pat'||k==='bud'?.52:k==='heavy'?.8:k==='sweep2'?1.1:DUO[k][3]||.66;
  const g=(function*(){ const dx=A.x-B.x, dz=A.z-B.z, d=Math.hypot(dx,dz)||1; let p={x:B.x+dx/d*kids,z:B.z+dz/d*kids}; if(d>kids+.18&&walkable(p.x,p.z)){ const w=walkTo(a,p,b,1.1); yield until(w,16000); if(Math.hypot(A.x-B.x,A.z-B.z)>1.5) return; }
    if(k==='sweep2'){ A.act=B.act='sweep'; A.yaw=B.yaw; yield 9000; } else { npcFace(A,B); npcFace(B,A); A.lookAt=b; B.lookAt=a; B.act=A.act='idle'; yield 550; const o=D[2]; if(k==='sheet'){ objTo(o,{x:(A.x+B.x)/2,y:1.02,z:(A.z+B.z)/2}); DOBJ[o].g.rotation.y=A.yaw; } else if(o) objTo(o,k==='bud'?b:a);
      const ms=DUO_MS[k]||(k==='collar'?3200:k==='teach'?5200:k==='heavy'?3200:tell?3600:k==='give'?1500:2600); gest(A,D[0],ms,1,b); if(k==='aside') yield 350; gest(B,D[1],ms+(k==='give'?200:0),-1,a); if(k==='sorry') riftEnd(a,b,true); if(k==='laugh'||k==='rps'||k==='five'||k==='height') A.face=B.face='smile';
      if(tell) duoTell(tell); if(o&&k!=='sheet'&&k!=='show'){ yield 560; objTo(o,k==='bud'?a:b,380); yield 700; } yield ms*(o?.4:1)+200; if(tell){ gest(B,'nod',1500); yield 1800; } if(o) objTo(o,null); } })();
  DU={g,sv,wait:null}; }
function duoEnd(){ const D=DU; DU=null; for(const s of D.sv){ const n=s.n; if(!n.scene) continue; n.scene=false; n.lookAt=null; n.face=null; n.dp=null; if(n.follow||n.gather||n.lead||n.errand) continue; n.path=[]; n.act=s.act; n.busyUntil=s.busy===Infinity?Date.now()+500:s.busy; n.next=s.next; if(s.goal){ npcGo(n,s.goal,s.then); n.next=s.next; continue; } n.yaw=s.yaw; if(Math.hypot(n.x-s.x,n.z-s.z)>.3){ const go=s; npcGo(n,{x:s.x,z:s.z},m=>{ m.act=go.act; m.yaw=go.yaw; m.next=go.next; m.busyUntil=Math.max(Date.now()+1500,go.busy===Infinity?0:go.busy); }); } } if(!ST) for(const k in DOBJ) if(k!=='milk') objTo(k,null); }
function duoTell(x){ npcSay(x.a,NT('tell.'+x.a)+NT('tell.'+x.a,1)+'「'+NT('n.'+x.k,1)+'」。'); const r=NT('told.'+x.b); if(r) npcSay(x.b,r); }
function tellTick(){ const now=Date.now(); for(const x of [...DR.tell]){ if(now<x.at) continue; const A=NPC[x.a], B=NPC[x.b]; const here=A&&B&&Math.hypot(A.x-B.x,A.z-B.z)<4.5&&mDist(A)<12&&duoFree(A)&&duoFree(B)&&!DU&&!ST; if(!here&&now<x.at+(DR_TEST?60e3:15*60e3)) continue;
    DR.tell=DR.tell.filter(y=>y!==x); if(here) duoStart(x.a,x.b,'whisper',x); learn(x.b,x.k,x.a); return; } }
function duoTick(){ const now=performance.now(); if(DU){ const D=DU; if(D.sv.some(s=>!s.n.scene||s.n.follow||s.n.gather||s.n.lead)) return duoEnd(); for(let i=0;i<6;i++){ if(D.wait){ if(typeof D.wait==='function'?!D.wait():now<D.wait) return; D.wait=null; } const r=D.g.next(); if(r.done) return duoEnd(); D.wait=typeof r.value==='function'?r.value:now+r.value; } return; }
  if(now<duNext) return; duNext=now+5000; const mp=mealState().phase; if(ST||mp==='serve'||mp==='eat'||(window.__dTalking&&window.__dTalking())) return; tellTick(); const go=Object.values(DR.rift).some(R=>R.go); if(DU||now<(duoTick.rest||0)&&!go) return;   // making up does not wait its turn
  const L=Object.values(NPC).filter(n=>!n.ext&&mDist(n)<14), W=L.filter(duoFree), c=[]; for(const a of L) for(const b of W){ if(a===b||!(DUO_OF[a.id+'_'+b.id]||riftOf(a.id,b.id))) continue; const d=Math.hypot(a.x-b.x,a.z-b.z); if(d<3.4&&W.includes(a)||d<8&&duoPass(a)) c.push([a.id,b.id]); } if(go) for(let i=c.length-1;i>=0;i--) if(!riftOf(...c[i])?.go) c.splice(i,1); if(!c.length) return;
  const [a,b]=c[Math.floor(Math.random()*c.length)], R=riftOf(a,b); duoTick.rest=now+50e3+Math.random()*40e3; if(R){ duoStart(a,b,R.go?'sorry':'cold'); return; }
  let K=DUO_OF[a+'_'+b]; if(moodOf(b)==='worry'){ const q=K.filter(k=>DUO_SOFT.has(k)); if(q.length) K=q; } K=K.length>1?K.filter(k=>k!==duoTick.last):K; const k=duoTick.last=K[Math.floor(Math.random()*K.length)]; duoStart(a,b,k); }
// the pair lines (16-talk.js) come with a gesture, and the two look at each other
window.__dPair=(A,B)=>{ const t=performance.now()+6500; A.talkTo=B; A.talkToT=t; B.talkTo=A; B.talkToT=t; if(A.pose||B.pose||A.seated||B.seated) return; const d=Math.hypot(A.x-B.x,A.z-B.z); gest(A,d<.9?'pat':'nod',1700,1,B.id); setTimeout(()=>gest(B,Math.random()<.5?'laugh':'nod',1700),3300); };
window.__dBusy=n=>!!(ST&&!ST.C.chat&&ST.ph!=='set'&&mDist(ST.C.at)<ST.C.faint+2);
window.__dramaTick=dt=>{ if(!NPC.lai||!SEATS.length) return; stageTick(dt); duoTick(); if(window.__dDaily) window.__dDaily(dt); objTick(); if(window.__dUi) window.__dUi(dt); };
// {% endraw %}

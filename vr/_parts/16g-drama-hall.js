// {% raw %}
/* ================= 正廳那一晚：前面的線在這裡收在一起，四場戲（各隔一天） =================
   Built on 16a–16d and 16f, and written the same way.
   paper  〈那一頁〉    阿福 comes in through the gate with the page he tore out (the 1996 business)
   light  〈十二盞燈〉  貞姨 sets out twelve oil lamps; whether 頭家 asks everybody, or leaves the door open
   hall   〈正廳那一晚〉 everybody lights one and says one thing. What each says, and who only gets as far as the door, comes
                       from what 頭家 did before (DR.pick: paper, back, stove, last, own, light)
   morn   〈天光〉      what is written in the day-book the morning after
   Nothing here is a reward or a punishment, and the last lamp is left unlit. Words: the back office (npc). */
Object.assign(GEST,{
  // bent to a lamp with a spill in the right hand, the left shielding the flame
  light:(o,m,t,w,H)=>{ m('lean',.34); m('headX',.34); const k=Math.min(1,t*2.4); H(1,{p:[.04,1.0-.06*k,-.36-.16*k],n:[-.6,-.6,0],g:[-.1,-.3,-1],sh:'pinch',grip:true}); H(0,{p:[.09,.95,-.44],n:[-.9,0,.3],g:[-.1,.6,-.8],sh:'open'}); },
  // hands folded, the head down
  still2:(o,m,t,w,H,y,n)=>{ m('headX',.3); m('lean',.05); handsClasp(n,1.06,0); } });
// ================= the things
const HL={x:-8.3,z:9.8,h:.78};   // the lamp table, low and long, across the middle of the front half
const HLAMP=i=>({x:HL.x+(i<6?.085:-.085),z:HL.z-.65+(i%6)*.26});
{ const M=(c,r=.8)=>new THREE.MeshStandardMaterial({color:c,roughness:r}), mk=(k,f)=>{ const g=new THREE.Group(); f(g); g.visible=false; g.traverse(o=>o.raycast=()=>{}); scene.add(g); NPC_DYN.push(g); DOBJ[k]={g,at:null,mv:null}; return g; }, bx=(g,w,h,d,c,x=0,y=0,z=0,r)=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c,r)); b.position.set(x,y,z); g.add(b); return b; };
  // the page: a dispatch sheet of 1996, one edge torn straight
  mk('sheet',g=>{ bx(g,.15,.002,.21,0xe9dcb6); for(let i=0;i<6;i++) bx(g,.12,.001,.002,0x5a6a7c,0,.0014,-.07+i*.024); bx(g,.03,.001,.012,0xa03a30,.04,.0016,.085); });
  mk('hlamps',g=>{ bx(g,.44,.03,1.62,0x4a2f20,0,HL.h-.015,0,.5); for(const x of [-.18,.18]) for(const z of [-.74,.74]) bx(g,.04,HL.h-.03,.04,0x4a2f20,x,(HL.h-.03)/2,z,.5); bx(g,.03,.05,1.44,0x4a2f20,.18,HL.h-.06,0,.5); bx(g,.03,.05,1.44,0x4a2f20,-.18,HL.h-.06,0,.5);
    const cupG=new THREE.CylinderGeometry(.036,.026,.045,20,1,true), cupM=new THREE.MeshStandardMaterial({color:0xd9e0d6,roughness:.2,transparent:true,opacity:.55,side:THREE.DoubleSide}), oilG=new THREE.CylinderGeometry(.032,.026,.026,20), oilM=M(0xc98f2e,.25), wickG=new THREE.CylinderGeometry(.0025,.0025,.022,5), wickM=M(0xeee6d2), flG=new THREE.SphereGeometry(.009,10,8), flM=new THREE.MeshBasicMaterial({color:0xffe0a0}), F=[];
    for(let i=0;i<12;i++){ const p=HLAMP(i), c=new THREE.Group(); c.position.set(p.x-HL.x,HL.h,p.z-HL.z); const a=new THREE.Mesh(cupG,cupM), o=new THREE.Mesh(oilG,oilM), w=new THREE.Mesh(wickG,wickM); a.position.y=.0225; o.position.y=.014; w.position.y=.036; c.add(o,w,a);
      const f=new THREE.Group(), fl=new THREE.Mesh(flG,flM), gl=new THREE.Sprite(new THREE.SpriteMaterial({map:SOFT_TEX0(),color:0xffb050,transparent:true,opacity:.6,depthWrite:false,blending:THREE.AdditiveBlending})); fl.scale.set(1,2.1,1); f.position.y=.062; gl.scale.set(.34,.34,1); f.add(fl,gl); f.visible=false; c.add(f); g.add(c); F.push(f); fl.onBeforeRender=()=>{ const t=performance.now()/1000; fl.scale.y=2.1+.35*Math.sin(t*7.3+i*2.1)*Math.sin(t*3.1+i); gl.material.opacity=.55+.07*Math.sin(t*5.7+i*1.7); }; }
    g.userData.lamps=F; });
  // 阿福, from outside: he stands, turns and walks, no more than that
  mk('afu',g=>{ const b=npcFigure({mod:1,top:0x8794a0,low:0x3c4048,hair:0x1b1816,crop:0x2a2522,part:1,glasses:1,blazer:0xeceae4,shoe:0x35302b,h:1}), Q=b.userData.parts; g.add(b); window.__AFU=b; Q.arms.forEach((a,i)=>{ a.rotation.set(.1,0,(i?1:-1)*.09); Q.elbows[i].rotation.x=.24; });
    let ph=0, lt=0; Q.head.children[0].onBeforeRender=()=>{ const t=performance.now()/1000, dt=Math.min(.1,t-lt); lt=t; const go=!!DOBJ.afu.mv; ph+=go?dt*6.2:0; const k=go?1:0; Q.legs.forEach((l,i)=>{ const s=Math.sin(ph+i*Math.PI); l.rotation.x=.42*s*k; Q.knees[i].rotation.x=-.55*k*Math.max(0,Math.cos(ph+i*Math.PI)); if(!(i&&b.umb&&b.umb.k>.02)) Q.arms[i].rotation.x=.1-.3*s*k; }); Q.head.rotation.x=go?0:.08+.03*Math.sin(t*.7); }; });
  Object.assign(HOLD_FLAT,{sheet:1}); }
function lampLit(i){ const f=DOBJ.hlamps.g.userData.lamps[i]; if(f) f.visible=true; }
const lampsOut=()=>DOBJ.hlamps.g.userData.lamps.forEach(f=>{ f.visible=false; });
// ================= who comes in, and who stops at the door
// not answered before, and not asked in the day before: they come as far as the step
const HOUT=id=>DR.pick.light!=='a'&&({huo:DR.pick.stove==='c',xu:DR.pick.last!=='a',chun:DR.pick.own==='c'}[id]||false);
// near: this side of the table, by the door; far: beyond it, before the altar, facing the door
const HSPOT={yu:P2(-7.75,8.65),xu:P2(-7.2,8.05),fu:P2(-7.8,7.75),lai:P2(-7.8,10.95),huo:P2(-7.2,11.6),shui:P2(-11.5,8.95),li:P2(-11.55,8.35),cai:P2(-11.5,10.7),chun:P2(-11.55,11.25),he:P2(-11.5,11.8)}, HLATE={xu:P2(-7.2,8.05),huo:P2(-7.2,11.6),chun:P2(-7.75,11.75)}, HDOOR={xu:P2(-4.65,9.15),huo:P2(-4.65,10.5),chun:P2(-4.1,8.7)}, HMID={x:HL.x,z:HL.z};
// while it stands there the table is solid, and people go round
OBST.push({get x0(){ return DOBJ.hlamps.at?HL.x-.2:1e4; },get x1(){ return DOBJ.hlamps.at?HL.x+.2:1e4; },z0:HL.z-.8,z1:HL.z+.8});
const hAt=id=>HOUT(id)?HDOOR[id]:HSPOT[id];
// up to the table, the lamp lit, the words; then back to the place while the next one comes. by: somebody lights it for another
function* lamp(i,j,id,o={}){ const n=NPC[id], p=HLAMP(i), far=HSPOT[id].x<HL.x, q=far?P2(-8.86,Math.max(9.38,Math.min(10.24,p.z))):P2(-7.72,p.z); n.noLook=true; yield* all([walkTo(id,q,{x:HL.x,z:p.z},1)],7000); gest(n,'light',2300,1); yield 1150; lampLit(i); yield 800; n.lookAt={x:p.x,z:p.z}; yield* line(j,id,Object.assign({g:'still2'},o)); n.noLook=false; n.face=null; walkTo(id,HSPOT[id],HMID,1); }
// ================= the scenes
Object.assign(SCN,{
 paper:{knot:1,open:1,must:1,after:[4,'boat'],cast:['shui','cai','xu'],at:P2(51.4,9.8),clear:5.4,faint:11.5,win:[[870,1036]],prep(){ objTo('afu',{x:52.6,y:0,z:9.7}); DOBJ.afu.g.rotation.y=Math.PI/2; },
  set:{shui:[P2(50.9,8.9),P2(52.6,9.7)],cai:[P2(49.6,8.7),P2(52,9.7)],xu:[P2(48.2,10.6),P2(52,9.8)]},
  *run(){ const s=NPC.shui, c=NPC.cai, x=NPC.xu, F={x:52.6,z:9.7}, jfu=(j,o)=>line(j,'jfu',{at:F,...o}); this.prep(); s.lookAt=c.lookAt=x.lookAt=F; yield* line('01','shui',{f:'shock'}); s.lookAt=F; yield* jfu('02'); s.face='smile'; const w=walkTo('xu',P2(51.55,10.5),F,1.1); yield* jfu('03'); yield* all([w]); x.lookAt=F; yield* line('04','xu',{f:'hold'}); yield* jfu('05'); x.face='shock'; objTo('sheet',{x:52.35,y:1.1,z:9.95}); gest(x,'take',1500); yield 420; objTo('sheet','xu',420); yield 800; gest(x,'read',5600); yield* line('06','xu',{f:'sad',note:'sheet'});
    const v=walkTo('cai',P2(50.6,9.9),'xu',1.3); objTo('phone','cai'); yield* all([v]); yield* line('07','cai',{to:'xu',f:'hold'}); gest(c,'play',3600); yield* line('08','wen',{at:c}); s.face='sad'; objTo('phone',null); yield* line('09','cai',{f:'sad'}); yield* jfu('10',{note:'load'}); yield 700; if(!(yield* waitFor('jfu','z1',F,'shui'))){ yield* afuGo(); return; }
    yield* jfu('11'); const r=DR.pick.paper=yield* askBoss('shui',{f:'worry',ms:32000}); yield 600; s.lookAt=c.lookAt=x.lookAt=F; if(r==='a'){ yield* jfu('a1'); yield* line('a2','xu',{f:'hold'}); } else if(r==='b'){ yield* jfu('b1'); yield* line('b2','xu',{f:'n',g:'nod',gm:1200}); } else { yield* line('c1','xu',{f:'hold'}); yield* jfu('c2'); }
    yield* line('12','cai',{f:'n'}); s.lookAt=F; npcFace(s,F); yield* line('13','shui',{f:'smile'}); yield 500; yield* jfu('14'); s.face='smile'; yield* afuGo(); yield 900; },
  end(){ const r=DR.pick.paper; trust('shui',1); trust('cai',1); setMood('shui','near',60); setMood('xu','worry',36); setMood('cai','calm'); later(r==='a'?'fu':'shui','paper.'+r); phoneEvent('paper_'+r); }},
 light:{knot:1,open:1,must:1,after:['paper','back','stove','lamp'],cast:['yu','he','xu'],at:P2(-7.4,9.4),clear:6,faint:11,win:[[1110,1202],[1225,1310]],prep(){ lampsOut(); objTo('hlamps',{x:HL.x,y:0,z:HL.z}); },
  set:{yu:[P2(-7.65,9.3),P2(-8.3,9.3)],he:[P2(-8.9,10.2),P2(-8.3,10)],xu:[P2(-7.3,8.2),P2(-8.2,9.2)]},
  *run(){ const y=NPC.yu, h=NPC.he, x=NPC.xu; this.prep(); gest(y,'rummage',5200); yield* line('01','he',{to:'yu',f:'n',turn:false}); yield* line('02','yu',{f:'n'}); gest(h,'count',2600); yield* line('03','he',{to:'yu',f:'smile'}); npcFace(y,h); yield* line('04','yu',{to:'he',f:'hold'}); yield* line('05','xu',{to:'yu',f:'worry'}); npcFace(y,x); yield* line('06','yu',{to:'xu',f:'hold'}); yield 700; if(!(yield* waitBoss('yu','z1'))) return;
    npcFace(y,ME); y.lookAt='me'; yield* line('07','yu',{f:'n'}); y.lookAt='me'; yield* line('08','yu',{f:'n'}); y.lookAt='me'; const r=DR.pick.light=yield* askBoss('yu',{f:'n',ms:32000}); yield 600; if(r==='a'){ yield* line('a1','yu',{f:'smile'}); yield* line('a2','he',{f:'smile',g:'hands'}); } else if(r==='b'){ yield* line('b1','yu',{f:'smile'}); yield* line('b2','xu',{f:'n'}); } else yield* line('c1','yu',{f:'smile',g:'nod',gm:1200}); yield 1200; },
  end(){ phoneEvent('light_'+(DR.pick.light==='a'?'a':'b')); }},
 hall:{knot:1,open:1,must:1,after:'light',cast:['yu','xu','chun','he','fu','shui','lai','huo','cai','li'],at:P2(-7.2,9.8),clear:7,faint:12,win:[[1110,1202]],prep(){ lampsOut(); objTo('hlamps',{x:HL.x,y:0,z:HL.z}); },
  get set(){ const S={}; for(const id of this.cast) S[id]=[hAt(id),HMID]; return S; },
  *run(){ const P=DR.pick, y=NPC.yu, x=NPC.xu, u=NPC.huo, all10=this.cast.map(id=>NPC[id]), out=id=>HOUT(id); this.prep(); for(const n of all10) if(!out(n.id)) gest(n,'hands',3600); y.lookAt='me'; if(!(yield* waitBoss('yu','z1'))) return; if(ZT.qing) ZT.qing(); yield 1800; yield* line('01','yu',{f:'n'}); let i=0;
    if(P.paper==='a') yield* lamp(i++,'fu1','fu',{f:'hold'}); else yield* lamp(i++,'fu2','fu',{f:'worry'}); NPC.fu.lookAt=null; yield* lamp(i++,'cai1','cai',{f:'sad'}); yield* lamp(i++,'shui1','shui',{f:'smile'});
    { const l=NPC.lai; if(P.back==='b') yield* lamp(i++,'lai2','lai',{f:'n'}); else if(P.back==='c') yield* lamp(i++,'lai3','lai',{f:'smile'}); else yield* lamp(i++,'lai1','lai',{f:'n'}); humNotes(l); gest(l,'hum',6200); yield 2600; }
    yield* lamp(i++,'li1','li',{f:'hold'});
    if(out('huo')) yield* lamp(i++,'huo4','yu',{f:'n'}); else if(P.stove==='a') yield* lamp(i++,'huo1','huo',{f:'smile'}); else if(P.stove==='b') yield* lamp(i++,'huo2','huo',{f:'smile'}); else yield* lamp(i++,'huo3','huo',{f:'sad'});
    yield* lamp(i++,'he1','he',{f:'sad'}); if(out('xu')) yield* lamp(i++,'xu3','yu',{f:'hold'}); else if(P.last==='a') yield* lamp(i++,'xu1','xu',{f:'hold'}); else yield* lamp(i++,'xu2','xu',{f:'sad'});
    if(out('chun')) yield* lamp(i++,'chun3','he',{f:'n'}); else if(P.own==='a') yield* lamp(i++,'chun1','chun',{f:'smile'}); else yield* lamp(i++,'chun2','chun',{f:'sad'}); yield* lamp(i++,'yu1','yu',{f:'sad'}); yield 900;
    y.lookAt='me'; npcFace(y,ME); yield* line('02','yu',{f:'n'}); y.lookAt='me'; const r=P.hall=yield* askBoss('yu',{f:'n',ms:36000}); lampLit(i); if(ZT.qing) ZT.qing(); yield 1700;
    if(r==='a'){ x.face='shock'; if(out('xu')) yield* all([walkTo('xu',HLATE.xu,HMID,1.1)],7000); npcFace(x,ME); yield* line('a1','xu',{f:'sad'}); x.lookAt='me'; gest(x,'sorry',2400); yield* line('a2','yu',{f:'sad',g:'still2'}); }
    else if(r==='b'){ yield* line('b1','yu',{f:'n'}); npcFace(NPC.li,ME); yield* line('b2','li',{f:'smile'}); }
    else { yield* line('c1','yu',{f:'smile'}); const w=walkTo('lai',P2(-7.3,10.5),'yu',1); yield* all([w],4000); npcFace(NPC.lai,ME); yield* line('c2','lai',{f:'smile'}); }
    for(const id of ['xu','chun']) if(NPC[id].x>-5.4) walkTo(id,HLATE[id],HMID,1); yield 1200; yield* line('03','he',{f:'n',g:'point',gm:1800}); yield* line('04','yu',{f:'smile',to:'he',note:'lit'}); for(const n of all10) n.lookAt={x:HL.x,z:HL.z}; yield 2600; if(u.x>-5.4) yield* all([walkTo('huo',HLATE.huo,HMID,1.2)],6000); yield* line('05','huo',{f:'smile',g:'laugh'}); yield* line('06','fu',{f:'smile',to:'huo'}); for(const n of all10) n.face='smile'; yield 2600; },
  end(){ const r=DR.pick.hall; for(const id of this.cast){ trust(id,1); setMood(id,'near',72); } for(const k in DR.rift) DR.rift[k].go=Date.now(); if(r==='a'&&DR.pick.last!=='a'){ DR.pick.last='a'; delete DR.say.xu; } later({a:'xu',b:'li',c:'lai'}[r],'hall.'+r); phoneEvent('hall'); }},
 morn:{knot:1,open:1,must:1,after:'hall',cast:['xu','chun'],at:P2(19.9,21.2),clear:5.6,faint:10.5,win:[[530,665],[775,838]],
  set:{xu:[P2(19.85,22.72),P2(19.9,20)],chun:[P2(19.95,21.34),P2(19.9,22.6)]},
  *run(){ const x=NPC.xu, c=NPC.chun; objTo('ledger',{x:19.86,y:.9,z:22.2}); objTo('milk',{x:20.2,y:.94,z:22.02}); gest(x,'stare',5200); yield* line('01','chun',{to:'xu',f:'worry'}); yield* line('02','xu',{to:'chun',f:'n'}); yield* line('03','chun',{to:'xu',f:'smile'}); yield* line('04','xu',{to:'chun',f:'hold'}); if(!(yield* waitBoss('xu','z1'))) return; npcFace(c,ME); c.lookAt='me';
    const r=DR.pick.morn=yield* askBoss('xu',{f:'n',ms:32000}); npcFace(x,{x:19.86,z:22}); npcFace(c,x); yield 500; if(r==='a'){ gest(x,'write2',5200); yield* line('a1','xu',{f:'n'}); yield* line('a2','chun',{to:'xu',f:'smile'}); gest(x,'write2',5200); yield* line('a3','xu',{f:'smile'}); }
    else if(r==='b'){ gest(x,'write2',5200); yield* line('b1','xu',{f:'smile'}); yield* line('b2','chun',{to:'xu',f:'smile'}); } else { yield* line('c1','xu',{to:'chun',f:'smile',g:'give',gm:1800}); gest(c,'write2',6200); c.wl=1; yield* line('c2','chun',{f:'smile',g:'write2',gm:6200}); yield 1600; } yield 1500; },
  end(){ const r=DR.pick.morn; trust('xu',1); trust('chun',1); NPC.chun.wl=0; setMood('xu','near',48); setMood('chun','near',48); later(r==='c'?'chun':'xu','morn.'+r); DOBJ.milk.until=performance.now()+60e3; phoneEvent('morn_'+r); }} });
// at the day-book: writing (小穎 with the left)
GEST.write2=(o,m,t,w,H,y,n)=>{ const s=n.wl?0:1; m('headX',.42); m('lean',.26); H(s,{p:[.02+.035*Math.sin(w*1.1)+.004*Math.sin(w*13),.99,-.42],n:[-.5,-.8,.1],g:[-.3,-.35,-.9],sh:'pinch'}); H(1-s,{p:[.14,.95,-.4],n:[0,-1,0],g:[-.3,-.1,-1],sh:'flat'}); };
// somebody who is not on the stage waits for 頭家 (somebody who is looks out for him)
function* waitFor(who,j,at,id){ const near=()=>isBoss()&&mDist(at)<4.6; if(!near()){ NPC[id].lookAt='me'; yield until(near,40000); } if(near()) return true; ST.void=true; yield* line(j,who,{at}); return false; }
function* afuGo(){ const g=DOBJ.afu.g, to=function*(x,z,ms){ const a=DOBJ.afu.at; g.rotation.y=Math.atan2(-(x-a.x),-(z-a.z)); objTo('afu',{x,y:0,z},ms); yield ms; }; yield* to(54.5,9.7,1700); yield* to(54.6,2.6,6000); objTo('afu',null); }
KNOT.push('paper','light','hall','morn');
NOTE_LINK.push(['sheet','tape','q14'],['sheet','voice','q14'],['sheet','load','q14'],['load','tape','q14']);
Object.assign(ASK_NEED,{'q14.xu':1}); for(const k of ['sheet','load','q14','lit']) SECRET.add(k);
Object.assign(TONES,{'ask.sheet.xu':'at','ask.sheet.shui':'as','ask.load.cai':'as','ask.q14.xu':'ts'});
// {% endraw %}

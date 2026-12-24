// {% raw %}
/* ================= 宅裡的日常：小場面、「只看見前面那一個」、吵架與和好、手機群組、一起做事 =================
   Built on 16a (the stage, gestures, things handed over) and 16b (the talk, 心事簿).
   DAILY   small scenes of three or four people, each at most once a day; at the turn of it one of them asks 頭家, and the
           end follows the answer (a, b) — or goes its own way (c) when nobody answers. Words: d.<場>.<句>, .q .qa .qb, a1 b1 c1 …
   KNOT    glass → cat → look: 阿玲, 阿翔, 小穎, 許總管 (once each, a day apart, after chapter two)
   RIFT    two who have fallen out: they look away, change seats at table, until 頭家 speaks to one of them or time passes
   phone   the household's group on the right of 心事簿. Words: msg.<星期 0–6>.<時分>.<人>, ev.<事>.<順序>.<人>
   work    五 small steps of somebody's work done together (F, then E). Words: wk.<人>, wk.<人>.1–3 */
// ================= fifteen more things two people do
Object.assign(GEST,{
  show:(o,m,t,w,H)=>{ m('headX',.3); m('lean',.06); H(1,{p:[.02,1.13,-.38],n:[-.45,.75,.5],g:[-.2,.45,-.85],sh:'phone',grip:true}); H(0,{p:[.0,1.155+.012*Math.sin(w*4),-.395],n:[-.4,-.8,.2],g:[-.6,-.1,-.8],sh:t>.25?'point':'soft'}); },
  peek:(o,m,t,w,H,y,n)=>{ m('lean',.2); m('headX',.36); handsBehind(n); },
  // a taste: pinched up from the plate, put in the mouth
  taste:(o,m,t,w,H,y,n,mid)=>{ const q=mid(.03); if(t<.42&&q){ m('headX',.2); m('lean',.08); H(1,{at:q,n:[-.6,-.8,0],g:[-.3,-.4,-.9],sh:t>.26?'pinch':'open'}); } else { m('headX',-.02); if(t<.72) H(1,{head:true,p:[.03,-.055,-.15],n:[-.4,.1,.9],g:[-.6,.6,.4],sh:'pinch'}); else H(1,{p:[.12,1.12,-.32],n:[-.2,0,-1],g:[0,1,-.2],sh:'ok'}); H(0,{p:[-.02,1.2,-.3],n:[0,1,.1],g:[-.8,.1,-.5],sh:'under'}); } },
  // 剪刀石頭布: three beats of the fist, then what it is (each their own)
  rps:(o,m,t,w,H,y,n)=>{ m('headX',.16); m('lean',.08); const k=t<.6?Math.abs(Math.sin(t*Math.PI*5)):0, L=['two','fist','flat']; H(1,{p:[.08,1.08+.1*k,-.4],n:[-1,0,0],g:[-.05,-.02,-1],sh:t<.6?'fist':L[(n.id.charCodeAt(0)+Math.floor(n.dp.t0/997))%3],quick:true}); H(0,{p:[.0,1.0,-.25],n:[0,1,0],g:[-.8,0,-.6],sh:'soft'}); },
  height:(o,m,t,w,H,y)=>{ m('headX',.08); const q=y('top',0); H(1,q?{at:q,off:[0,.03+.01*Math.sin(w*5),0],n:[0,-1,0],g:[-.1,0,-1],sh:'flat'}:{p:[.05,1.45,-.4],n:[0,-1,0],g:[0,0,-1],sh:'flat'}); },
  tall:(o,m)=>{ m('lean',-.05); m('headX',-.08); },
  scold:(o,m,t,w,H,y,n)=>{ m('headX',.16); m('lean',.05); handHip(n,0); H(1,{p:[.1,1.22+.03*Math.sin(w*8),-.4],n:[-.8,-.5,0],g:[-.1,.35,-1],sh:'point'}); },
  sulk:(o,m,t,w,H,y,n)=>{ m('headX',.5); m('lean',.08); handsClasp(n,.95,.012*Math.sin(w*2.4)); },
  sorry:(o,m,t,w,H,y,n)=>{ const u=Math.sin(Math.min(1,t*1.25)*Math.PI); m('lean',.42*u); m('headX',.34*u); handsClasp(n,.97); },
  accept:(o,m,t,w,H,y)=>{ if(t>.45){ m('headX',.12); m('lean',.05); const q=y('shoulder',1); H(1,q?{at:q,off:[0,.012+.02*Math.max(0,Math.sin(w*7)),0],n:[0,-1,-.1],g:[-.05,-.12,-1],sh:'lap'}:{p:[.05,1.3,-.42],n:[0,-1,0],g:[0,0,-1],sh:'lap'}); } },
  cold:(o,m,t,w,H,y,n)=>{ m('headY',o.away*.95); m('turn',o.away*.4); handsFold(n); },
  // the towel to the forehead, then the neck
  mop:(o,m,t,w,H,y,n,mid)=>{ m('headX',.08); if(t<.32){ const q=mid(0); if(q) H(1,{at:q,n:[0,1,0],g:[-.15,0,-1],sh:'under'}); } else H(1,t<.68?{head:true,p:[.03+.03*Math.sin(w*6),.045,-.125],n:[-.1,0,1],g:[-.75,.6,.1],sh:'flat'}:{head:true,p:[.075,-.085,-.06+.02*Math.sin(w*6)],n:[-1,.1,.3],g:[-.2,.6,.8],sh:'soft'}); },
  sheet:(o,m,t,w,H)=>{ const q=Math.sin(w*5)*.035; m('headX',.12); m('lean',.05); for(const i of [0,1]) H(i,{p:[.36,1.06+q,-.33],n:[-.35,-1,0],g:[-.1,0,-1],sh:'pinch'}); },
  sky:(o,m,t,w,H,y,n)=>{ m('headX',-.5); m('lean',-.05); H(1,{head:true,p:[.05,.075,-.135],n:[0,-1,.25],g:[-.95,.05,0],sh:'flat',pole:[1,-.4,-.1]}); },
  skyp:(o,m,t,w,H)=>{ m('headX',-.5); H(1,{p:[.24,1.68,-.3],n:[-.6,0,-.8],g:[.05,.85,-.5],sh:'point'}); },
  stretch:(o,m,t,w,H)=>{ const u=Math.sin(t*Math.PI); H(1,{p:[.21,1.2+.6*u,-.22+.17*u],n:[-.3,0,-1],g:[0,1,.05],sh:'open',pole:[1,-.3,.1]}); m('lean',-.08*u); m('headX',-.22*u); },
  five:(o,m,t,w,H,y,n,mid)=>{ m('headX',-.05); const q=mid(.32); if(t<.3||!q) H(1,{p:[.2,1.38,-.16],n:[0,0,-1],g:[0,1,.1],sh:'open',quick:true}); else if(t<.6) H(1,{at:q,n:[0,0,-1],g:[.05,1,-.05],sh:'flat',quick:true}); else H(1,{p:[.17,1.2,-.3],n:[0,0,-1],g:[0,1,-.1],sh:'open'}); },
  poke:(o,m,t,w,H,y)=>{ m('headX',.05); m('lean',.08); const q=y('shoulder',1), k=Math.max(0,Math.sin(w*11)); H(1,q?{at:q,off:[.01,-.09,.1+.05*k],n:[-.5,-.85,0],g:[-.05,0,-1],sh:'point',quick:true}:{p:[.05,1.25,-.42],n:[-.5,-.85,0],g:[0,0,-1],sh:'point'}); },
  startle:(o,m,t,w,H)=>{ m('headY',o.away*(t<.5?.7:0)); m('lean',-.07); H(1,{p:[.16,1.17,-.25],n:[-.3,0,-1],g:[.1,1,-.15],sh:'open',quick:true}); },
  hat:(o,m,t,w,H,y,n,mid,dn)=>{ m('headX',.1); m('lean',.04+dn*.6); for(const i of [0,1]){ const q=y('ear',i?1:-1); H(i,q?{at:q,off:[.035,.085+.008*Math.sin(w*4),.02],n:[-1,-.2,0],g:[-.1,.35,-1],sh:'cup'}:{p:[.12,1.45,-.4],n:[-1,0,0],g:[0,.3,-1],sh:'cup'}); } },
  count:(o,m,t,w,H,y,n)=>{ m('headX',.36); m('lean',.04); TALK.count(n,1,1,w); },
  tug:(o,m,t,w,H)=>{ const q=.03*Math.sin(w*4); m('lean',.14); m('headX',.16); for(const i of [0,1]) H(i,{p:[.12,1.0,-.4+q],n:[-.8,-.5,0],g:[-.1,-.1,-1],sh:'fist'}); } });
const DUO_MS={show:4200,taste:2600,rps:3000,height:2800,scold:3600,sorry:3400,cold:3200,towel:2800,sheet:5200,sky:3800,stretch:3200,five:1500,poke:1700,hat:2600,count:4200}, DUO_SOFT=new Set(['pat','towel','give','sky','hat','taste']);
Object.assign(DUO,{show:['show','peek','phone'],taste:['give','taste','dish'],rps:['rps','rps',null,.95],height:['height','tall',null,.55],scold:['scold','sulk',null,.85],sorry:['sorry','accept',null,.8],cold:['cold','cold',null,1.3],towel:['give','mop','towel'],sheet:['sheet','sheet','sheet',1.32],sky:['skyp','sky',null,.8],stretch:['stretch','stretch',null,1.1],five:['five','five',null,.72],poke:['poke','startle',null,.6],hat:['hat','still',null,.5],count:['count','peek',null,.7]});
for(const [k,v] of Object.entries({yu_he:'count towel',yu_li:'count sky',yu_shui:'sky',yu_fu:'hat scold',yu_huo:'scold taste',xu_huo:'count',xu_chun:'show',xu_cai:'count',xu_shui:'sky',xu_fu:'scold height',xu_yu:'count',chun_huo:'taste',chun_cai:'towel',chun_li:'taste show',chun_shui:'give',chun_fu:'height taste',chun_lai:'taste',shui_fu:'hat teach',shui_lai:'hat sky',shui_cai:'heavy stretch',shui_huo:'give',huo_cai:'taste five',huo_he:'taste',huo_fu:'taste',huo_lai:'taste',huo_yu:'taste',cai_huo:'stretch heavy',cai_fu:'five rps height',cai_lai:'five rps',cai_he:'poke rps show',cai_chun:'show',cai_shui:'stretch',li_he:'sheet show',li_chun:'sheet',li_shui:'towel',li_yu:'sheet',he_li:'sheet show',he_cai:'poke towel',he_chun:'show sheet',he_fu:'rps poke',he_yu:'count',fu_lai:'rps height poke show',lai_fu:'five sky',lai_shui:'sky',lai_cai:'stretch',fu_cai:'poke rps',fu_he:'poke show',fu_xu:'show'})) DUO_OF[k]=[...new Set([...(DUO_OF[k]||[]),...v.split(' ')])];
// ================= the things for them
{ const M=(c,r=.8)=>new THREE.MeshStandardMaterial({color:c,roughness:r,side:THREE.DoubleSide}), mk=(k,f)=>{ const g=new THREE.Group(); f(g); g.visible=false; g.traverse(o=>o.raycast=()=>{}); scene.add(g); NPC_DYN.push(g); DOBJ[k]={g,at:null,mv:null}; }, bx=(g,w,h,d,c,x=0,y=0,z=0,r)=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c,r)); b.position.set(x,y,z); g.add(b); return b; }, cy=(g,a,b,h,c,y=0,r)=>{ const m=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,18),M(c,r)); m.position.y=y; g.add(m); return m; };
  mk('phone',g=>{ const h=new THREE.Group(); bx(h,.074,.009,.15,0x15171a,0,0,0,.3); bx(h,.066,.002,.138,0x9fc2d8,0,.0055,0,.25); h.rotation.x=.75; g.add(h); });
  mk('towel',g=>{ bx(g,.2,.03,.13,0xe9efe9); bx(g,.2,.031,.014,0x6f9a8d,0,.001,.035); });
  mk('sheet',g=>{ const G=new THREE.PlaneGeometry(.86,.92,8,8), p=G.attributes.position; for(let i=0;i<p.count;i++) p.setZ(i,-.1*(1-Math.pow(p.getY(i)/.46,2))); G.computeVertexNormals(); const m=new THREE.Mesh(G,M(0xe8e6dc)); m.rotation.x=-Math.PI/2; g.add(m); });
  mk('quilt',g=>{ bx(g,.4,.16,.3,0xc9586a); bx(g,.41,.05,.31,0xf0e4d4,0,.02,0); }); mk('quilt2',g=>{ bx(g,.4,.18,.3,0x7d9ab0); bx(g,.41,.05,.31,0xf0ece2,0,.03,0); });
  mk('glass',g=>{ const q=new THREE.Mesh(new THREE.CylinderGeometry(.036,.03,.12,20),new THREE.MeshStandardMaterial({color:0xdfe9ea,roughness:.1,transparent:true,opacity:.35})); g.add(q); cy(g,.032,.028,.03,0xf1e3c6,-.043,.5); cy(g,.034,.032,.06,0x4a2b18,.003,.4); });
  mk('note',g=>{ bx(g,.15,.004,.21,0xf4efe0); for(let i=0;i<5;i++) bx(g,.1,.001,.004,0x5a5a62,-.01,.003,-.07+i*.03); });
  mk('basket',g=>{ cy(g,.15,.11,.13,0xb08a4c); cy(g,.135,.135,.01,0x7b6a35,.062); }); mk('leaf',g=>{ for(let i=0;i<3;i++){ const b=bx(g,.055,.004,.3,[0x55753a,0x678746,0x4c6a35][i],(i-1)*.03,i*.004,0); b.rotation.y=(i-1)*.16; } });
  mk('mush',g=>{ cy(g,.13,.1,.018,0xe8e4d8,0,.35); for(let i=0;i<9;i++){ const s=new THREE.Mesh(new THREE.SphereGeometry(.03,9,7),M(i%4===3?0xf0c84a:0x9a6a38)); const a=i*.9; s.scale.set(1.2,.6,.9); s.position.set(Math.cos(a)*(i?.065:0),.026,Math.sin(a)*(i?.065:0)); g.add(s); } });
  mk('wood',g=>{ for(let i=0;i<3;i++){ const c=cy(g,.032,.032,.34,[0x8a6a45,0x9b7950,0x7a5c3b][i]); c.rotation.z=Math.PI/2; c.position.set(0,i===2?.05:0,i===2?0:(i-.5)*.066); } });
  mk('plant',g=>{ cy(g,.07,.05,.1,0xa4583a); for(let i=0;i<7;i++){ const l=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),M(i%3?0x4e7a3c:0xc8485a)); l.position.set(Math.cos(i*1.9)*.045,.09+(i%3)*.025,Math.sin(i*1.9)*.045); g.add(l); } });
  mk('shard',g=>{ for(let i=0;i<6;i++){ const b=bx(g,.09,.02,.07,i%2?0xa4583a:0x8f4a30,Math.cos(i*1.1)*.13,0,Math.sin(i*1.1)*.13); b.rotation.set(i*.5,i,i*.3); } const s=cy(g,.11,.14,.05,0x4a3626); s.position.y=.01; const l=new THREE.Mesh(new THREE.SphereGeometry(.06,8,6),M(0x4e7a3c)); l.scale.set(1.8,.5,1); l.position.set(.1,.05,.05); g.add(l); }); }
// ================= falling out and making up
const riftKey=(a,b)=>a<b?a+'_'+b:b+'_'+a, riftOf=(a,b)=>DR.rift[riftKey(a,b)]||null;
const riftsOf=id=>Object.keys(DR.rift).map(k=>k.split('_')).filter(p=>p.includes(id)).map(p=>p[0]===id?p[1]:p[0]);
function setRift(a,b,why,h=44){ DR.rift[riftKey(a,b)]={why,u:Date.now()+h*H1,go:0}; setMood(a,'avoid',h); if(moodOf(b)==='calm') setMood(b,'worry',h); phoneEvent('rift_'+why); drSave(); }
function riftEnd(a,b,seen){ const k=riftKey(a,b), R=DR.rift[k]; if(!R) return; delete DR.rift[k]; for(const i of [a,b]) if(!riftsOf(i).length) delete DR.mood[i]; if(seen){ npcSay(a,NT('rift.sorry.'+R.why+'.'+a)||NT('rift.sorry.'+a)); npcSay(b,NT('rift.ok.'+R.why+'.'+b)||NT('rift.ok.'+b)); } phoneEvent('peace_'+R.why); drSave(); }
window.__dRift=(a,b)=>!!riftOf(a,b);
let rfT=0; const rfSeen={};
function riftTick(){ const now=performance.now(), t=Date.now(); if(now<rfT) return; rfT=now+400; for(const k in DR.rift){ const R=DR.rift[k], [a,b]=k.split('_'), A=NPC[a], B=NPC[b];
    // over by itself in the end; and when 頭家 has spoken, within the hour if you are not there to see it
    if(!R.go&&t>R.u) { R.go=t; drSave(); } if(R.go&&t-R.go>H1&&!DU){ riftEnd(a,b); continue; }
    // passing close by, each looks the other way
    if(A&&B&&now>(rfSeen[k]||0)&&!A.scene&&!B.scene&&!A.seated&&!B.seated&&!A.lie&&!B.lie&&Math.hypot(A.x-B.x,A.z-B.z)<1.9){ rfSeen[k]=now+15e3; for(const [n,m] of [[A,B],[B,A]]){ const a0=Math.atan2(-(m.x-n.x),-(m.z-n.z))-(n.vy??n.yaw); gest(n,n.act==='walk'?'glance':'cold',2600,Math.sin(a0)>0?-1:1); } } } }
GEST.glance=(o,m)=>{ m('headY',o.away*.8); m('headX',.12); };
// at table the two do not sit near each other: the first changes places with whoever sits farthest from the second
window.__dSeat=id=>{ if(NPC[id].ext) return DINE_SEAT[id]; const S={}; for(const k in DINE_SEAT) if(!NPC[k].ext) S[k]=DINE_SEAT[k];   /* guests keep their own places */ for(const k in DR.rift){ const [a,b]=k.split('_'); if(!(S[a]>=0&&S[b]>=0)) continue; const P=i=>SEATS[S[i]], d=i=>Math.hypot(P(i).x-P(b).x,P(i).z-P(b).z); if(d(a)>1.25) continue; const o=Object.keys(S).filter(i=>i!==a&&i!==b&&!riftOf(i,b)).sort((x,y)=>d(y)-d(x))[0]; if(o){ const q=S[a]; S[a]=S[o]; S[o]=q; } } return S[id]; };
{ const t0=window.__dTop; window.__dTop=(id,top)=>{ t0(id,top); if(!isBoss()||NPC[id].ext) return; for(const o of riftsOf(id)){ const R=riftOf(id,o); top.unshift([NT('rift.ask').replace('{名}',npcName(o)),()=>{ npcSay(id,NT('rift.'+R.why+'.'+id)); if(R.go) return;
      npcChoices(id,[[NT('rift.go').replace('{名}',npcName(o)),()=>{ npcSay('me',NT('rift.go').replace('{名}',npcName(o)).replace(/^「|」$/g,'')); npcSay(id,NT('rift.yes.'+id)); R.go=Date.now(); trust(id,1); drSave(); }],[NT('rift.no'),()=>npcSay(id,NT('ask.lo.'+id))]]); }]); } }; }
// ================= the household's group on the phone
const phIds=()=>new Set(NPCS.filter(d=>!d.ext).map(d=>d.id));
const PH_DAY=(()=>{ const L=[], I=phIds(); for(const k in NPC_TXT){ const m=/^msg\.([0-6])\.(\d\d)(\d\d)\.(\w+)$/.exec(k); if(m&&I.has(m[4])) L.push({k,d:+m[1],min:+m[2]*60+ +m[3],id:m[4]}); } return L.sort((a,b)=>a.min-b.min); })();
function phoneEvent(ev){ const t=Date.now(), I=phIds(); let i=0, any=false; for(const k in NPC_TXT){ const p=k.split('.'); if(p[0]!=='ev'||p[1]!==ev||!I.has(p[3])||!NT(k)) continue; any=true; DR.msgs.push({t:t+(+p[2])*35e3+i++*4e3,k,id:p[3]}); } if(any){ DR.msgs=DR.msgs.slice(-40); drSave(); } }
let phT=0, phSeen=Date.now();
function phoneTick(){ const now=performance.now(); if(now<phT) return; phT=now+3000; if(!isBoss()) return; const t=Date.now(); if(DR.msgs.some(m=>m.t>phSeen&&m.t<=t)&&!ST&&!window.__dTalking()){ phSeen=t; toast(NT('ph.buzz'),3200); } }
function phoneList(){ const t=Date.now(), T=taipeiNow(), L=[]; for(const m of PH_DAY) if(m.d===T.dow&&m.min<=T.min) L.push({t:t-(T.min-m.min)*60e3,id:m.id,x:NT(m.k)}); for(const m of DR.msgs) if(m.t<=t&&t-m.t<30*H1) L.push({t:m.t,id:m.id,x:NT(m.k)}); return L.sort((a,b)=>a.t-b.t).slice(-16); }
// a message that begins with 「收回：」 can be read for a minute, and then it is gone
function phoneHtml(){ phSeen=Date.now(); const L=phoneList(); return `<div class="ph"><h4>${esc(NT('ph.title'))}</h4><div class="s">${L.map(m=>{ const r=/^收回[：:]/.test(m.x), x=m.x.replace(/^收回[：:]/,''), gone=r&&Date.now()-m.t>60e3; return `<div class="m"><small>${esc(npcName(m.id))}<i>${new Date(m.t).toLocaleTimeString('zh-TW',{timeZone:'Asia/Taipei',hour:'2-digit',minute:'2-digit',hour12:false})}</i></small><p${gone?' class="b"':''}>${esc(gone?NT('ph.back'):x)}</p></div>`; }).join('')||`<p class="b">${esc(NT('ph.none'))}</p>`}</div></div>`; }
{ const css=document.createElement('style'); css.textContent=`#dbook{gap:34px}
#dbook .ph{width:260px;height:min(560px,82vh);background:var(--hud-bg);border:8px solid #1d1b19;border-radius:26px;padding:16px 14px;display:flex;flex-direction:column;flex:none;box-sizing:border-box;box-shadow:var(--hud-sh)}
#dbook .ph h4{margin:0 0 10px;font-size:16px;font-weight:600;letter-spacing:.04em}
#dbook .ph .s{overflow:auto;flex:1}
#dbook .ph .m{margin:0 0 12px}
#dbook .ph small{font-size:12px;display:flex;justify-content:space-between}
#dbook .ph small i{font-style:normal;opacity:.75}
#dbook .ph p{margin:3px 0 0;padding:7px 11px;font-size:15px;line-height:1.6;color:var(--hud-ink);border:1px solid var(--hud-rule);border-radius:3px;width:fit-content;max-width:100%;box-sizing:border-box}
#dbook .ph p.b{color:var(--hud-soft);border-style:dashed}
@media(max-width:1120px){#dbook{gap:14px}#dbook .ph{width:220px}}`; document.head.append(css);
  const d0=bookDraw; bookDraw=()=>{ d0(); dBook.insertAdjacentHTML('beforeend',phoneHtml()); const s=dBook.querySelector('.ph .s'); s.scrollTop=s.scrollHeight; }; }
// ================= doing a piece of work together: each E is one step; something goes from your hands to theirs
const WORK={yu:['basket','heavy'],xu:['ledger','teach'],chun:['tea','give'],shui:['plant','heavy'],huo:['leaf','count'],cai:['wood','heavy'],li:['towel','count'],he:['towel','mop'],fu:['book','teach'],lai:['book','study']};
const workCan=n=>isBoss()&&WORK[n.id]&&NT('wk.'+n.id)&&!DR.acts['join'+n.id]&&n.act!=='walk'&&!n.pose&&!n.seated;
function workStart(id){ if(!CONV) return; CONV.work={n:0,t:0}; const k=dBar.querySelector('.k'); if(k) k.innerHTML=keyRow(['E','Esc'],'wk.bar'); npcSay(id,NT('wk.'+id+'.0')); }
function workStep(){ const W=CONV.work, id=CONV.id, n=NPC[id], now=performance.now(); if(now<W.t) return; W.t=now+1500; W.n++; const [o,g]=WORK[id]; n.talk=now+30000; if(ME.seat<0) try{ if(typeof myEmote!=='undefined'){ myEmote=['give',Date.now()]; pushPresence(true); } }catch{}
  objTo(o,'me'); setTimeout(()=>{ if(!CONV||CONV.id!==id){ objTo(o,null); return; } gest(n,'take',900); objTo(o,id,420); setTimeout(()=>{ gest(n,g,1500); },650); setTimeout(()=>{ if(DOBJ[o].at===id) objTo(o,null); },1400); },120);
  const say=W.n===1?1:W.n===3?2:W.n===5?3:0; if(say){ subUntil=0; npcSay(id,NT('wk.'+id+'.'+say)); } if(W.n>=5){ DR.acts['join'+id]=1; trust(id,2); n.face='smile'; setTimeout(()=>{ if(!n.scene) n.face=null; },6000); CONV.work=null; const k=dBar.querySelector('.k'); if(k) k.innerHTML=keyRow(['Q','F','J','Esc'],'tk.bar'); } }
// ================= the small scenes
// one of them turns to 頭家. Gives back 'a', 'b', or 'c' when 頭家 is not there, is a guest, or says nothing
function* askBoss(id,o={}){ const S=ST, n=NPC[id]; if(!isBoss()||mDist(n)>6.5) return 'c'; n.lookAt='me'; npcFace(n,ME); yield* line('q',id,Object.assign({f:'smile',wait:0},o)); n.lookAt='me'; let pick=null; const say=k=>()=>{ pick=k; S.asking=null; const t=NT('d.'+S.k+'.q'+k).replace(/^「|」$/g,''); S.line={id:'me',name:youName(),t,c:1,ok:true,until:performance.now()+1500}; if(S.log.push(S.line)>2) S.log.shift(); };
  S.asking=id; npcChoices(id,[[NT('d.'+S.k+'.qa'),say('a')],[NT('d.'+S.k+'.qb'),say('b')]]); const t0=performance.now(); yield ()=>pick||!npcBox._list||performance.now()-t0>(o.ms||16000); if(S.asking){ S.asking=null; closeChoices(); } if(pick) yield 1300; return pick||'c'; }
const reRun=(id,p,face,pace)=>walkTo(id,p,face,pace), all=function*(L,ms=9000){ const t0=performance.now(); yield ()=>L.every(f=>f())||performance.now()-t0>ms; };
Object.assign(SCN,{
 rain:{daily:1,when:()=>typeof DR_TEST==='string'||raining(),cast:['li','he','cai','lai'],at:P2(40,11),clear:8,faint:16,win:[[420,675],[770,838],[1020,1035]],
  set:{li:[P2(37.6,7.6),P2(39,7.6)],he:[P2(39.2,8.6),P2(38,7.6)],cai:[P2(41.6,7.4),P2(39,7.6)],lai:[P2(43.4,9.4),P2(40,8)]},
  *run(){ const l=NPC.li, h=NPC.he, c=NPC.cai, a=NPC.lai; l.face='shock'; gest(l,'skyp',1500); yield* line('01','li',{f:'shock'}); h.face='shock'; yield* line('02','he',{to:'li',g:'freeze'}); gest(l,'take',900); objTo('quilt','li'); yield* line('03','li',{f:'worry'});
    const m=walkTo('cai',P2(38.5,7.0),'li',1.9); yield* line('04','cai',{f:'smile'}); yield* all([m]); gest(c,'heavy',1200); objTo('quilt2','cai'); yield 500; yield* line('05','he',{to:'cai',f:'frown',g:'point'}); yield* line('06','cai',{f:'hold'}); yield* line('07','lai',{});
    const w=[walkTo('li',P2(39.4,13.5),P2(39.6,10),1.9),walkTo('he',P2(40.5,13.3),'li',1.9),walkTo('cai',P2(41.6,13.6),'li',1.8),walkTo('lai',P2(38.3,13.5),'li',1.8)]; yield* all(w,12000); npcFace(l,h); npcFace(c,l); yield* line('08','li',{f:'worry',g:'count'}); yield* line('09','he',{to:'li',f:'frown'}); yield* line('10','cai',{f:'smile',g:'laugh'});
    const r=ST.end=yield* askBoss('li'); if(r==='a'){ yield* line('a1','cai',{f:'smile',to:'he'}); yield* line('a2','he',{f:'frown',g:'fold'}); yield* line('a3','li',{f:'n'}); } else if(r==='b'){ c.face='sad'; yield* line('b1','cai',{f:'sad',g:'sulk'}); gest(l,'take',1200); objTo('quilt2','li'); yield* line('b2','li',{f:'smile',to:'cai'}); yield* line('b3','he',{to:'cai',f:'smile',g:'pat'}); } else { yield* line('c1','lai',{}); const q=walkTo('lai',P2(44.6,13.6),null,1.4); yield* line('c2','cai',{f:'shock',to:'lai'}); yield* all([q],4000); } yield 900; },
  end(S){ if(S.end==='a') setRift('he','cai','rain',20); phoneEvent('rain_'+(S.end||'c')); }},
 dish:{daily:1,cast:['huo','yu','he','cai'],at:P2(37.6,.9),clear:6,faint:12,win:[[540,678],[765,838],[1020,1038]],
  set:{huo:[P2(39.6,.7),P2(37.5,.9)],yu:[P2(36.2,.2),P2(38,.9)],he:[P2(37.2,2.0),P2(38.6,.8)],cai:[P2(38.6,1.9),P2(38.6,.8)]},
  *run(){ const u=NPC.huo, y=NPC.yu, h=NPC.he, c=NPC.cai; objTo('mush','huo'); const a=walkTo('huo',P2(37.9,.8),'yu',1.1); yield* line('01','huo',{f:'smile'}); yield* all([a]); yield* line('02','cai',{f:'shock',to:'huo'}); gest(h,'taste',2400); gest(u,'give',1400); yield 1500; yield* line('03','he',{f:'smile',to:'huo'}); gest(y,'taste',2400); yield 1500;
    yield* line('04','yu',{f:'hold',to:'huo'}); yield* line('05','huo',{f:'smile',to:'yu',g:'hands'}); yield* line('06','yu',{f:'frown',g:'shake',gm:1500}); gest(c,'taste',2000); yield 900; yield* line('07','cai',{f:'hold'}); yield* line('08','he',{to:'cai',f:'frown',g:'poke',gm:1500});
    const r=ST.end=yield* askBoss('huo'); if(r==='a'){ yield* line('a1','huo',{f:'smile',to:'yu',g:'five',gm:1300}); yield* line('a2','yu',{f:'hold',g:'fold'}); } else if(r==='b'){ yield* line('b1','yu',{f:'smile',to:'huo'}); yield* line('b2','huo',{f:'sad',g:'sulk'}); yield* line('b3','cai',{to:'huo',f:'smile',g:'pat'}); } else { yield* line('c1','cai',{f:'smile',g:'taste'}); yield* line('c2','huo',{to:'cai',f:'smile',g:'laugh'}); } yield 900; },
  end(S){ if(S.end==='a') setRift('yu','huo','dish',18); phoneEvent('dish_'+(S.end||'c')); }},
 pot:{daily:1,cast:['fu','lai','shui','xu'],at:P2(37,7.2),clear:6.5,faint:13,win:[[600,678],[960,1038]],
  set:{fu:[P2(37.6,7.6),P2(36.6,6.6)],lai:[P2(38.5,7.1),P2(36.6,6.6)],shui:[P2(36.4,7.9),P2(37.6,7.4)],xu:[P2(42.4,9.8),P2(38,7.4)]},
  *run(){ const f=NPC.fu, a=NPC.lai, s=NPC.shui, x=NPC.xu; objTo('shard',{x:36.8,y:.06,z:6.8}); f.face='worry'; gest(s,'point',2600); yield 1200; yield* line('01','fu',{f:'worry',to:'shui'}); yield* line('02','shui',{to:'fu',f:'hold'}); yield* line('03','fu',{g:'hands',f:'worry'}); yield* line('04','shui',{to:'fu',g:'point'}); a.face='worry'; yield* line('05','lai',{g:'sulk',f:'sad'}); yield* line('06','fu',{to:'lai',f:'shock'});
    const w=walkTo('xu',P2(38.4,8.3),'fu',1.6); yield* line('07','xu',{f:'worry'}); yield* all([w]); yield* line('08','shui',{to:'xu',f:'hold'}); yield* line('09','xu',{f:'frown',to:'fu',g:'scold'}); yield* line('10','fu',{f:'sad',g:'sulk'}); yield* line('11','lai',{f:'sad'});
    const r=ST.end=yield* askBoss('xu',{f:'hold'}); if(r==='a'){ yield* line('a1','shui',{f:'smile',to:'fu'}); objTo('plant',{x:36.8,y:.8,z:6.8},300); objTo('plant','fu',500); objTo('shard',null); yield* line('a2','fu',{f:'smile',to:'shui'}); gest(a,'nod',1300); } else if(r==='b'){ yield* line('b1','fu',{f:'shock',g:'freeze'}); yield* line('b2','lai',{to:'fu',f:'worry',g:'pat'}); } else { yield* line('c1','xu',{to:'fu',f:'hold'}); yield* line('c2','shui',{f:'smile'}); } yield 900; },
  end(S){ if(S.end==='b') setRift('fu','xu','pot',26); phoneEvent('pot_'+(S.end||'c')); }},
 money:{daily:1,cast:['xu','huo','chun','he'],at:P2(29.7,9.4),clear:5.4,faint:11,win:[[490,580],[1110,1200]],
  set:{xu:[P2(29.0,8.6),P2(30.4,9.2)],huo:[P2(30.7,9.0),P2(29,8.8)],chun:[P2(28.6,10.2),P2(30.2,9.2)],he:[P2(31.0,10.4),P2(29.6,9.2)]},
  *run(){ const x=NPC.xu, u=NPC.huo, c=NPC.chun, h=NPC.he; objTo('note','xu'); gest(x,'stare',2600); yield 900; yield* line('01','xu',{to:'huo',f:'hold'}); yield* line('02','huo',{f:'smile',g:'hands',to:'xu'}); gest(c,'peek',2600); yield* line('03','chun',{f:'n'}); yield* line('04','huo',{f:'smile'}); yield* line('05','xu',{to:'huo',f:'frown'}); yield* line('06','he',{f:'smile',g:'point'});
    yield* line('07','huo',{to:'he',f:'shock'}); yield* line('08','he',{to:'huo',f:'smile',g:'laugh'}); x.face='hold'; yield 900; yield* line('09','xu',{f:'hold',g:'aside',away:-1}); for(const n of [u,h]) gest(n,'laugh',2000); yield 1300;
    const r=ST.end=yield* askBoss('xu',{f:'hold'}); if(r==='a'){ yield* line('a1','huo',{f:'smile',g:'five',gm:1200}); yield* line('a2','xu',{to:'huo',f:'frown'}); } else if(r==='b'){ yield* line('b1','huo',{f:'sad'}); objTo('note','huo',500); yield* line('b2','chun',{to:'huo',f:'smile'}); } else { yield* line('c1','chun',{g:'count',f:'n'}); yield* line('c2','xu',{f:'smile',g:'nod',gm:1300}); } yield 900; },
  end(S){ if(S.end==='b') setRift('huo','xu','money',20); phoneEvent('money_'+(S.end||'c')); }},
 movie:{daily:1,cast:['he','cai','fu','li'],at:P2(41,10),clear:6.5,faint:13,win:[[1110,1202]],
  set:{he:[P2(40.4,9.4),P2(41.4,10.4)],cai:[P2(41.9,9.3),P2(40.8,10.2)],fu:[P2(41.6,10.9),P2(40.6,9.6)],li:[P2(40.0,10.7),P2(41.4,9.8)]},
  *run(){ const h=NPC.he, c=NPC.cai, f=NPC.fu, l=NPC.li; yield* line('01','he',{f:'smile',g:'hands'}); yield* line('02','fu',{f:'smile',g:'freeze'}); yield* line('03','li',{f:'worry',to:'fu'}); yield* line('04','cai',{f:'n'}); yield* line('05','fu',{to:'cai',f:'smile',g:'poke',gm:1500}); yield* line('06','cai',{f:'hold',to:'fu'}); yield* line('07','he',{g:'count'}); yield* line('08','li',{f:'smile',g:'laugh'});
    const r=ST.end=yield* askBoss('he'); if(r==='a'){ gest(l,'five',1200); yield* line('a1','he',{f:'smile',g:'five',gm:1200}); yield* line('a2','cai',{f:'hold',g:'stretch',gm:2600}); } else if(r==='b'){ yield* line('b1','li',{f:'worry'}); yield* line('b2','fu',{to:'li',f:'smile',g:'pat'}); } else { yield* line('c1','cai',{to:'he'}); npcFace(h,c); gest(h,'rps',2600); gest(c,'rps',2600); yield 2700; yield* line('c2','he',{to:'cai',f:'smile'}); } yield 900; },
  end(S){ phoneEvent('movie_'+(S.end||'c')); }},
 write:{daily:1,cast:['fu','lai','chun'],at:P2(31.2,7),clear:5.5,faint:11,win:[[1110,1202],[965,1035]],
  set:{fu:[P2(31.0,6.8),P2(32,6.6)],lai:[P2(32.0,6.6),P2(31,6.8)],chun:[P2(31.4,8.6),P2(31.4,7)]},
  *run(){ const f=NPC.fu, a=NPC.lai, c=NPC.chun; objTo('note','fu'); gest(f,'stare',3000); yield* line('01','fu',{f:'hold'}); yield* line('02','lai',{}); yield* line('03','fu',{g:'count'}); const w=walkTo('chun',P2(31.4,7.7),'fu',1); yield* line('04','chun',{f:'smile'}); yield* all([w]); yield* line('05','fu',{to:'chun'}); c.face='hold'; yield 1200; yield* line('06','chun',{f:'sad'}); yield* line('07','fu',{to:'chun'}); yield* line('08','lai',{to:'fu',g:'poke',gm:1200}); yield* line('09','fu',{to:'chun',f:'smile'}); c.face='smile'; yield 700;
    const r=ST.end=yield* askBoss('fu'); yield* line(r+'1','fu',{f:'smile'}); yield* line(r+'2',r==='b'?'lai':'chun',{to:'fu',f:'smile',g:'laugh'}); yield 900; },
  end(S){ trust('chun',S.end==='c'?0:1); phoneEvent('write_'+(S.end||'c')); }},
 // ---- 只看見前面那一個
 glass:{knot:1,after:2,cast:['he','cai','chun','xu'],at:P2(29.7,9.4),clear:5.4,faint:11,wit:'chun',win:[[530,678],[775,838],[1110,1200]],
  set:{he:[P2(30.4,9.0),P2(31.4,9.6)],cai:[P2(31.4,9.4),P2(30.4,9)],chun:[P2(28.0,9.8),P2(27,11)],xu:[P2(35.0,9.6),P2(30,9.6)]},
  *run(){ const h=NPC.he, c=NPC.cai, u=NPC.chun, x=NPC.xu; u.noLook=true; objTo('glass','he'); yield* line('01','he',{to:'cai',f:'smile'}); yield* hand('he','cai','glass'); yield* line('02','cai',{to:'he',f:'smile'}); const g=walkTo('he',P2(31.8,8.2),P2(33,8),1); yield* all([g]); h.act='sweep'; u.noLook=false; const w=walkTo('cai',P2(28.8,9.6),'chun',1.1); yield* all([w]); npcFace(u,c);
    yield* line('03','cai',{to:'chun',f:'smile'}); h.act='idle'; h.lookAt='cai'; yield* line('04','chun',{to:'cai'}); yield* line('05','cai',{to:'chun'}); yield* line('06','chun',{to:'cai',f:'hold'}); yield* line('07','cai',{to:'chun',f:'hold'}); yield* line('08','chun',{to:'cai',note:'glass'}); h.face='sad'; npcFace(h,c); yield* line('09','cai',{to:'chun',f:'smile'}); ST.wit=true; yield* line('10','chun',{to:'cai',f:'frown'});
    const e=walkTo('he',P2(30.0,9.1),'cai',1.2); yield* all([e]); yield* line('11','he',{to:'cai',f:'smile'}); const q=walkTo('xu',P2(30.4,10.2),'chun',1.2); yield* all([q]); yield* line('12','xu',{to:'chun',f:'smile'}); c.lookAt='xu'; yield* line('13','chun',{to:'xu',f:'smile'}); c.face='hold'; yield* line('14','cai',{to:'xu',g:'give',gm:1400}); yield* line('15','xu',{to:'cai',f:'smile'}); yield* hand('cai','he','glass'); h.face='sad'; yield* line('16','he',{note:'glass'}); const z=walkTo('he',P2(36.2,9.6),null,1.2); h.noLook=true; u.lookAt='he'; yield 1800; yield* line('17','chun',{to:'cai',f:'frown'}); yield* all([z],3000); },
  end(){ NPC.he.noLook=NPC.chun.noLook=false; setMood('he','worry',30); setMood('cai','avoid',12); learn('chun','glass','me'); phoneEvent('glass'); }},
 cat:{knot:1,after:'glass',cast:['xu','chun','he'],at:P2(29.7,9.4),clear:5.2,faint:10.5,wit:'he',win:[[1110,1202],[1225,1300]],
  set:{xu:[P2(29.0,8.8),P2(30,9.4)],chun:[P2(30.2,9.5),P2(29,8.8)],he:[P2(35.2,9.6),P2(30,9.6)]},
  *run(){ const x=NPC.xu, c=NPC.chun, h=NPC.he; h.noLook=true; objTo('phone','xu'); gest(x,'show',4200); yield 900; yield* line('01','chun',{to:'xu'}); x.face='shock'; yield* line('02','xu',{to:'chun',f:'smile'}); yield* line('03','chun',{to:'xu',f:'hold'}); yield* line('04','xu',{f:'smile',to:'chun'}); gest(c,'peek',2600); yield* line('05','chun',{f:'worry'}); x.face='shock'; yield* line('06','xu',{f:'shock',g:'freeze',to:'chun'}); yield* line('07','chun',{to:'xu',f:'hold'}); yield* line('08','xu',{f:'hold',note:'cat'}); yield* line('09','chun',{to:'xu',f:'worry'});
    x.face='sad'; yield 1700; yield* line('10','xu',{f:'sad',g:'aside',away:-1}); yield* line('11','chun',{to:'xu'}); yield* line('12','xu',{f:'sad'}); yield* line('13','chun',{f:'sad',to:'xu',note:'cat'}); h.noLook=false; const w=walkTo('he',P2(31.4,9.9),'chun',1.4); yield* all([w]); ST.wit=true; objTo('phone',null); yield* line('14','he',{to:'chun',f:'worry'}); c.face='smile'; yield* line('15','chun',{to:'he',f:'smile'}); yield* line('16','xu',{f:'smile'}); x.noLook=true; const e=walkTo('xu',P2(24.0,9.7),null,1.5); yield* line('17','he',{to:'chun'}); yield* line('18','chun',{to:'he',f:'hold'}); yield* line('19','he',{to:'chun'}); c.lookAt=P2(22,9.7); yield 1800; yield* all([e],3000); },
  end(){ NPC.xu.noLook=NPC.he.noLook=false; setMood('chun','worry',26); setMood('xu','avoid',20); learn('chun','cat','me'); phoneEvent('cat'); }},
 look:{knot:1,after:'cat',cast:['he','chun','cai','xu'],at:P2(40,10.2),clear:5.6,faint:12,wit:'cai',win:[[530,678],[775,838],[1110,1202]],
  set:{he:[P2(39.4,10.0),P2(40.6,10.2)],chun:[P2(40.5,10.2),P2(39.4,10)],cai:[P2(45.2,8.6),P2(41,10)],xu:[P2(36.4,5.8),P2(33,6)]},
  *run(){ const h=NPC.he, u=NPC.chun, c=NPC.cai, x=NPC.xu; c.noLook=x.noLook=true; yield* line('01','he',{to:'chun',f:'sad',g:'hands'}); yield* line('02','chun',{to:'he',f:'worry'}); yield* line('03','he',{to:'chun',f:'sad',note:'look'}); u.face='shock'; yield* line('04','chun',{to:'he',f:'worry',g:'pat',gm:2200}); yield* line('05','he',{to:'chun',f:'worry'}); yield 700; yield* line('06','chun',{f:'sad',to:'he'}); yield* line('07','he',{f:'sad'}); c.noLook=false; const w=walkTo('cai',P2(40.3,11.4),'he',1.4); yield* all([w]); ST.wit=true;
    yield* line('08','cai',{to:'he',f:'smile'}); yield* line('09','he',{to:'cai',f:'smile'}); yield* line('10','chun',{to:'cai',f:'hold'}); yield* line('11','cai',{to:'chun',f:'shock'}); yield* line('12','he',{to:'cai',f:'smile'}); c.face='sad'; yield 900; yield* line('13','cai',{to:'he',f:'sad'}); yield* line('14','he',{to:'cai',f:'smile',g:'nod',gm:1300}); h.noLook=true; const e=walkTo('he',P2(36.2,12.9),null,1.5); yield 1300; h.face='sad'; npcFace(c,u); yield* line('15','cai',{to:'chun',f:'hold'}); yield* line('16','chun',{to:'cai',f:'worry',note:'look'});
    x.noLook=false; const q=walkTo('xu',P2(44.6,6.6),null,1.1); u.lookAt='xu'; yield 1400; yield* line('17','cai',{to:'chun'}); u.face='shock'; yield* line('18','chun',{to:'cai',f:'hold'}); yield* line('19','cai',{f:'sad'}); yield 1500; yield* all([e,q],3000); },
  end(){ for(const i of ['he','cai','xu']) NPC[i].noLook=false; learn('chun','look','me'); setRift('he','cai','love',60); setMood('chun','worry',24); }}});
KNOT.push('glass','cat','look'); DAILY.push('rain','dish','pot','money','movie','write');
Object.assign(TONES,{'seen.glass':'tha','seen.cat':'tha','seen.look':'tha','ask.glass.he':'ath','ask.glass.cai':'tas','ask.cat.xu':'ats','ask.cat.chun':'tas','ask.look.cai':'ats','ask.look.he':'tas','ask.q6.chun':'ts'});
NOTE_LINK.push(['glass','look','q6'],['cat','look','q6'],['glass','cat','q6']);
for(const a of [['glass','chun'],['cat','he'],['look','yu']]) NEWS[a[0]]=a[1];
Object.assign(ASK_NEED,{'cat.xu':2,'look.chun':1,'q6.yu':1});
window.__dDaily=()=>{ riftTick(); phoneTick(); };
// {% endraw %}

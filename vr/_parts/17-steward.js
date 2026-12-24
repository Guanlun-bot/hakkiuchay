// {% raw %}
/* ================= 許總管：管家面板（X 鍵）、帶路、全宅導覽、集合點名、宅務、作息、待客、電影院、提醒 =================
   X anywhere opens the steward's panel and brings 許總管 to you. Six pages: 今天, 人手, 帶路, 吃喝, 宅務, 安排 (names in
   h.tabs, in that order); 燈光 (18f) opens from 宅務. A guest has 今天, 帶路, 吃喝, 安排. The places he can take you to are in PLACES (names and
   one-line introductions in the back office: pl.<id>); guests are only taken to the door of the servants' rooms, and the
   two 大房 are not offered to them nor on the tour (they are not shut); the 正廳 (the household's 佛堂) is open to all. The roll call, a film put on for a set
   time, today's changed meal and a later or earlier night are shared by everyone in the house (relay {k:'house'}); the
   rest (reminders, the reading timer, notes) are kept in this browser. */
const HT2=(k,i=0)=>String(NT(k,i)||'');
const HF=(k,fill,i)=>{ let t=i==null?npcLine(k,Object.assign(titleFill(),fill||{})):HT2(k,i); if(i!=null&&fill) t=t.replace(/\{(.+?)\}/g,(m,q)=>fill[q]!=null?fill[q]:m); return t.replace(/\{稱呼\}/g,titleFill().稱呼); };
const PLACES=[
  // id, group, where, {door: room rect for guests, boss: master only, notour}
  ['gate',1,P(50.2,9.8)],['well',1,P(44,6.6)],['dine',1,P(39.2,-.6)],['kit',1,P(44,1.2)],['bath',1,P(43.2,18.2)],['wc',1,P(39,21.6)],
  ['r22',1,P(35.35,-1.35),{door:[31.56,36.62,-4.3,4.3],notour:1}],['r26',1,P(35.35,20.95),{door:[31.56,36.62,15.3,23.9],notour:1}],
  ['gt',2,P(29.4,9.8)],['gramo',2,P(32.3,7.15)],['kids',2,P(29.4,-.6),{door:[27.24,31.56,-4.3,4.49],notour:1}],
  ['court2',3,P(20.4,9.8)],['garden',3,P(18.8,11.4)],['rl',3,P(19.6,0),{notour:1}],['rg',3,P(14.6,-.7),{notour:1}],['rp',3,P(24.6,-.5),{notour:1}],['cls',3,P(23,19.6)],['cine',3,P(14.56,20.5)],['nt',3,P(9.8,9.8)],['prep',3,P(9.8,-.6)],['store',3,P(10.4,20.4),{notour:1}],
  ['court3',4,P(.4,9.8)],['lib',4,P(0,0)],['mid3',4,P(0,19.6)],['tea',4,P(-5,19.6)],['wa',4,P(5,19.6)],
  ['zt',4,P(-10.6,9.8)],['dfE',4,P(-11,2.3),{boss:1,notour:1}],['dfB',4,P(-11.4,-.9),{boss:1,notour:1}],['dfW',4,P(-11,19.6),{boss:1,notour:1}],
  ['road',5,P(67,3.8),{notour:1}],['dock',5,P(108,3.8),{notour:1}],
].map(([id,g,p,o])=>Object.assign({id,g,x:p.x,z:p.z},o||{}));
const PL=Object.fromEntries(PLACES.map(p=>[p.id,p]));
const TOUR=['gate','well','dine','kit','bath','gt','gramo','court2','garden','cls','cine','nt','prep','court3','zt','lib','mid3','tea','wa'];
const plName=id=>HT2('pl.'+id,0)||id, plIntro=id=>HT2('pl.'+id,1);
// a walkable point near a place
function plSpot(p){ for(let r=0;r<3;r+=.2) for(let a=0;a<Math.PI*2;a+=Math.PI/8){ const x=p.x+Math.cos(a)*r, z=p.z+Math.sin(a)*r; if(walkable(x,z)) return {x,z}; } return {x:p.x,z:p.z}; }
// 帶路 to one place (or the next on the tour)
function leadTo(id,tour){ const p=PL[id]; if(!p) return; const n=NPC.xu; if(n.look){ toast(HT2('h.bath'),3000); return; }
  leaveSpot(n); n.errand=false; n.butler=0; n.follow=false; n.task=null; n.next=null; n.then=null; n.carry=null;
  const s=plSpot(p), guestDoor=p.door&&!isBoss();
  npcSay('xu',tour&&tour.i>0?HF('h.tour.next',{地:plName(id)}):HF('h.lead',{地:plName(id)}));
  leadStart({x:s.x,z:s.z,id,name:plName(id),door:guestDoor?p.door:null},tour||null); }
function tourStart(){ closePanel(); npcSay('xu',HF('h.tour.start')); setTimeout(()=>leadTo(TOUR[0],{i:0}),2600); }
function tourNext(n){ const T=n.lead&&n.lead.tour; if(!T) return; T.i++; n.lead=null; if(T.i>=TOUR.length){ npcSay('xu',HF('h.tour.end')); n.act='idle'; n.busyUntil=Date.now()+8000; return; } leadTo(TOUR[T.i],T); }

/* ---- the shared part: one state, versioned, handed to whoever comes in ---- */
const HOUSE={v:0,id:'',show:null,sched:{sl:0,slU:0,wk:0,wkU:0},movr:{},gather:null,orders:[],gmeal:null,gramo:null,kfire:0,kq:[],poker:null,inc:0,incK:0,gx:0,chant:null,zlamp:null,lset:null,mural:1,mus:null};
const DAY0={wake:DAY.wake,sleep:DAY.sleep};
const hSend=(d,to)=>{ try{ return !!(NET.bcast&&NET.bcast(Object.assign({k:'house'},d),to)); }catch{ return false; } };
const hPack=()=>({o:'st',v:HOUSE.v,id:HOUSE.id,show:HOUSE.show,sched:HOUSE.sched,movr:HOUSE.movr,gather:HOUSE.gather,orders:HOUSE.orders,gmeal:HOUSE.gmeal,gramo:HOUSE.gramo,kfire:HOUSE.kfire,kq:HOUSE.kq,poker:HOUSE.poker,inc:HOUSE.inc,incK:HOUSE.incK,gx:HOUSE.gx,chant:HOUSE.chant,zlamp:HOUSE.zlamp,lset:HOUSE.lset,mural:HOUSE.mural,mus:HOUSE.mus});
function hTake(d){ const prevG=HOUSE.gather&&HOUSE.gather.t0, prevS=HOUSE.show&&HOUSE.show.at;
  Object.assign(HOUSE,{v:d.v|0,id:d.id||'',show:d.show||null,sched:Object.assign({sl:0,slU:0,wk:0,wkU:0},d.sched||{}),movr:d.movr||{},gather:d.gather||null,orders:Array.isArray(d.orders)?d.orders.slice(0,8):[],gmeal:d.gmeal||null,gramo:d.gramo||null,kfire:+d.kfire||0,kq:Array.isArray(d.kq)?d.kq.slice(0,6):[],poker:d.poker&&Array.isArray(d.poker.seats)&&d.poker.seats.length===4?d.poker:null,inc:+d.inc||0,incK:+d.incK||0,gx:+d.gx||0,chant:d.chant&&typeof d.chant==='object'?d.chant:null,zlamp:d.zlamp&&typeof d.zlamp==='object'?d.zlamp:null,lset:d.lset&&typeof d.lset==='object'?d.lset:null,mus:d.mus&&typeof d.mus==='object'&&+d.mus.t0?d.mus:null});
  HOUSE.mural=d.mural===0?0:1;                                                         // 正廳 wall drawings: on unless someone turned them off
  if(window.__lsetTake) window.__lsetTake(HOUSE.lset);
  hApplySched(); if((HOUSE.gather&&HOUSE.gather.t0)!==prevG){ HOUSE.gather?gatherRun(HOUSE.gather):gatherEnd(); } if((HOUSE.show&&HOUSE.show.at)!==prevS&&!HOUSE.show) showEnd(); if(bIsOpen()&&!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#bpane'))) bRender(); }
function hAct(ch){ const st=Object.assign(hPack(),ch,{v:HOUSE.v+1,id:MY_PID}); hTake(st); hSend(st); }
const hRank=()=>{ const ids=[...((NET.peers&&NET.peers.keys&&NET.peers.keys())||[])].concat(MY_PID).sort(); return Math.max(0,ids.indexOf(MY_PID)); };
{ const snapFor=new Map();
  window.__houseHello=()=>hSend({o:'hi'});
  window.__houseRecv=(d,from)=>{ if(!d||d.k!=='house') return;
    if(d.o==='hi'){ if(!HOUSE.v) return; const ids=[...((NET.peers&&NET.peers.keys&&NET.peers.keys())||[])].filter(i=>i!==from).concat(MY_PID).sort(), rank=Math.max(0,ids.indexOf(MY_PID));
      clearTimeout(snapFor.get(from)); snapFor.set(from,setTimeout(()=>{ snapFor.delete(from); hSend(Object.assign(hPack(),{for:from}),from); },200+rank*400+Math.random()*120)); return; }
    if(d.o==='st'){ if(d.for&&snapFor.has(d.for)){ clearTimeout(snapFor.get(d.for)); snapFor.delete(d.for); } if(d.for&&d.for!==MY_PID) return;
      if((d.v|0)>HOUSE.v||((d.v|0)===HOUSE.v&&String(d.id||'')>HOUSE.id)) hTake(d); } }; }

/* ---- 作息: a later or earlier night, a later morning, for one night only ---- */
function hApplySched(){ const s=HOUSE.sched, now=Date.now(); DAY.sleep=DAY0.sleep+(now<s.slU?s.sl:0); DAY.wake=DAY0.wake+(now<s.wkU?s.wk:0); }
setInterval(hApplySched,5000);
// until the next getting-up time after the coming night
function untilMorning(){ const m=taipeiNow().min, w=DAY0.wake+120; const left=(m<w?w-m:1440-m+w); return Date.now()+left*60000; }

/* ---- 飲食: today's meal changed by the master ---- */
{ const base=menuOf; menuOf=(dow,k)=>{ const T=taipeiNow(), o=HOUSE.movr[T.day+k]; return o&&T.dow===dow?o:base(dow,k); }; }

/* ---- 許總管 comes to you ---- */
let bOpen=false, bTab=0, bClosedAt=0;
function xuCome(){ const n=NPC.xu; if(!n||!n.g.visible) return; if(n.look){ toast(HT2('h.bath'),3000); return; } if(n.lead) return;
  if(Math.hypot(n.x-ME.x,n.z-ME.z)<2.6&&!n.lie){ npcFace(n,ME); n.butler=Date.now(); n.errand=true; n.busyUntil=Infinity; return; }
  leaveSpot(n); n.errand=true; n.task=null; n.next=null; n.carry=null; n.butler=Date.now(); n.saidCome=false; xuGo(); }
function xuGo(){ const n=NPC.xu, t=nearMe(1.3); n.bT=t; npcGo(n,t,k=>{ npcFace(k,ME); k.act='idle'; k.busyUntil=Infinity; if(!k.saidCome){ k.saidCome=true; npcSay('xu',HF('h.come')); } }); }
setInterval(()=>{ const n=NPC.xu; if(!n||!n.butler||n.lead) return; const d=Math.hypot(n.x-ME.x,n.z-ME.z);
  if(!bOpen&&Date.now()-bClosedAt>20000){ n.butler=0; n.errand=false; n.busyUntil=0; n.act='idle'; return; }
  if(d>3.2&&(!n.bT||Math.hypot(n.bT.x-ME.x,n.bT.z-ME.z)>2.2)) xuGo(); else if(d<=3.2&&n.act!=='walk') npcFace(n,ME); },900);

/* ---- the panel ---- */
const TABS=['today','staff','lead','food','house','plan'], GUEST_TABS=['today','lead','food','plan'];   // bTab: the place in TABS; 'light' (18f) is pushed on at the end and has no tab of its own
{ const st=document.createElement('style'); st.textContent=`#panel:has(#bpane){width:min(460px,100vw)}
#panel:has(#bpane) .ph{border-bottom:0;padding:18px 24px 6px}#panel:has(#bpane) .ph h2{font-size:21px;letter-spacing:.12em}#panel:has(#bpane) .pb{padding:0 24px 36px}
.btabs{display:flex;position:sticky;top:0;z-index:2;background:var(--paper);border-bottom:1px solid var(--rule);margin:0 -24px;padding:0 16px}
.btabs button{flex:1;font:15px var(--f);letter-spacing:.06em;padding:10px 0 9px;background:none;border:0;border-bottom:2px solid transparent;margin-bottom:-1px;color:var(--ink-soft);cursor:pointer;white-space:nowrap}
.btabs button:hover{color:var(--ink)}.btabs button.on{color:var(--ink);font-weight:600;border-color:var(--seal)}
.bp{padding-top:20px;font-size:15px;line-height:1.7}.bp>div:first-child>h4:first-child,.bp>h4:first-child{margin-top:0}
.bp h4{display:flex;align-items:center;gap:12px;font-size:15px;font-weight:600;letter-spacing:.08em;margin:28px 0 10px}.bp h4::after{content:"";flex:1;height:1px;background:var(--rule)}
.bp p{margin:4px 0}.bp .meta{font-size:13.5px;color:var(--ink-soft)}
.bp a{color:inherit;text-decoration:underline;text-decoration-color:var(--rule);text-underline-offset:4px}.bp a:hover{text-decoration-color:var(--seal)}
.bp button{font:14.5px var(--f);line-height:1.5;color:var(--ink);cursor:pointer}
.bp .bl{display:grid;grid-template-columns:repeat(var(--n,2),1fr);gap:8px;margin:8px 0}.bp .bl:empty{display:none}.bp .fx .bl{display:flex}.bp .fx .bl button{flex:1 1 auto}
.bp button.b,.bp .bl button{padding:7px 10px;background:var(--card);border:1px solid var(--rule);border-radius:3px;text-align:center;transition:background .15s,border-color .15s}
.bp button.b:hover,.bp .bl button:hover{border-color:var(--ink-soft);background:#fffdf8}
.bp button.t{padding:2px 0;background:none;border:0;border-bottom:1px solid var(--rule);font-size:14px}.bp button.t:hover{border-color:var(--seal)}
.bp :is(button,a,summary,input,select,textarea):focus-visible,.btabs button:focus-visible{outline:2px solid var(--seal);outline-offset:2px}
.bp .br{display:flex;align-items:baseline;gap:12px;padding:10px 0;border-bottom:1px solid var(--rule)}.bp .br:last-child,.bp .br:has(+.fs){border-bottom:0}
.bp .br>b{font-weight:600;flex:none;width:5.1em}.bp .br>span{flex:1;min-width:0}.bp .br>i{font-style:normal;display:flex;gap:14px;flex:none}
.bp .cal{display:flex;gap:20px;align-items:center;margin-bottom:18px}
.bp .leaf{flex:none;width:118px;text-align:center;background:var(--card);border:1px solid var(--rule);border-radius:3px;overflow:hidden;line-height:1.3}
.bp .leaf>span{display:block;font-size:14px;letter-spacing:.1em;padding:4px 0;background:var(--day);color:#fffdf8}.bp .leaf>strong{display:block;font-size:58px;line-height:1.15;font-weight:600;color:var(--day);font-variant-numeric:lining-nums}.bp .leaf>em{display:block;font-style:normal;font-size:14px;padding:0 0 8px}
.bp .cal>div:last-child{flex:1;display:flex;flex-direction:column;justify-content:center}.bp .cal .tm{font-size:25px;line-height:1.3;font-weight:600;font-variant-numeric:tabular-nums}.bp .cal .tm span{font-size:15px;font-weight:400;margin-left:.7em}
.bp .who{display:flex;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--rule)}.bp .who:last-of-type{border-bottom:0}
.bp .st{flex:none;width:34px;height:34px;border-radius:50%;background:var(--c);color:#fffdf8;font-size:17px;line-height:33px;text-align:center}
.bp .who>div{flex:1;min-width:0;line-height:1.45}.bp .who>div b{display:block;font-weight:600}.bp .who>i{font-style:normal;display:flex;gap:16px}
.bp .more{margin:0 0 10px 46px;padding:2px 0 8px}.bp .pl{columns:2;column-gap:12px;font-size:14.5px}.bp .pl>span{display:block;break-inside:avoid;font-variant-numeric:tabular-nums}
.bp .jin{display:flex;gap:14px;padding:14px 0;border-top:1px solid var(--rule)}.bp .jin>b{flex:none;writing-mode:vertical-rl;font-weight:600;letter-spacing:.14em;line-height:1.4}.bp .jin .bl{flex:1;margin:0;align-content:start}
.bp .jin .bl button{padding:7px 2px}
.bp .menu{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.bp .ml{background:var(--card);border:1px solid var(--rule);border-radius:3px;padding:10px 12px 12px;min-width:0}.bp .ml.nx{border-color:var(--seal)}
.bp .ml header{display:flex;align-items:baseline;gap:8px;margin-bottom:8px}.bp .ml header b{font-weight:600}.bp .ml header span{flex:1;font-size:13.5px;color:var(--ink-soft)}
.bp .ml ul{list-style:none;margin:0;padding:0 0 2px;height:6.9em;writing-mode:vertical-rl;overflow-x:auto;overflow-y:hidden;font-size:14.5px;line-height:1.62;letter-spacing:.06em}.bp .ml.ps{opacity:.7}
.bp details{border-top:1px solid var(--rule)}.bp details:last-of-type{border-bottom:1px solid var(--rule)}.bp .fs,.bp div+details{margin-top:26px}
.bp summary{cursor:pointer;padding:11px 0;font-weight:600;letter-spacing:.08em;list-style:none;display:flex;justify-content:space-between}.bp summary::-webkit-details-marker{display:none}
.bp summary::after{content:"＋";color:var(--ink-soft);font-weight:400}.bp details[open]>summary::after{content:"－"}.bp details>div{padding:0 0 14px}.bp details h4:first-child{margin-top:4px}
.bp table{border-collapse:collapse;width:100%}.bp td{padding:3px 14px 3px 0;vertical-align:top;line-height:1.6;font-size:14.5px}.bp td:first-child{white-space:nowrap;font-variant-numeric:tabular-nums}
.bp input:not([type=range]):not([type=checkbox]),.bp select,.bp textarea{font:14.5px var(--f);padding:6px 8px;border:1px solid var(--rule);border-radius:3px;background:var(--card);color:var(--ink);max-width:100%;box-sizing:border-box}.bp textarea{width:100%}.bp :is(input,select){accent-color:var(--seal)}
.bp .bf{display:flex;gap:8px;margin:8px 0;align-items:stretch}.bp .bf .g{flex:1;min-width:0}`; document.head.append(st); }
function openButler(tab){ const boss=isBoss(), tabs=boss?TABS:GUEST_TABS; if(tab!=null&&tabs.includes(tab)) bTab=TABS.indexOf(tab); if(!tabs.includes(TABS[bTab])||TABS[bTab]==='light') bTab=0;
  bOpen=true; xuCome(); closeChoices(); bRender(); }
let bWas=-1;
function bRender(){ const boss=isBoss(), tabs=(boss?TABS:GUEST_TABS).filter(t=>t!=='light'), names=L8('h.tabs'), cur=TABS[bTab], top=bIsOpen()&&bWas===bTab?$('#pbody').scrollTop:0; bWas=bTab;
  const body=openPanel(HT2('h.title'),`<div class="btabs">${tabs.map(t=>`<button type="button" data-t="${t}" class="${t===cur||(cur==='light'&&t==='house')?'on':''}">${esc(names[TABS.indexOf(t)]||t)}</button>`).join('')}</div><div class="bp" id="bpane"></div>`);
  body.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{ bTab=TABS.indexOf(b.dataset.t); bRender(); });
  const pane=body.querySelector('#bpane'); try{ PANES[cur](pane,boss); }catch(e){ console.warn('butler',e); pane.textContent=String(e.message||e); } body.scrollTop=top; }
// the panel is ours while it is open under the steward's title
const bIsOpen=()=>panel.classList.contains('open')&&$('#ptitle').textContent===HT2('h.title');
setInterval(()=>{ const o=bIsOpen(); if(bOpen&&!o) bClosedAt=Date.now(); bOpen=o; },500);
addEventListener('keydown',e=>{ if(e.repeat||e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'||e.target.tagName==='SELECT'||!window.__entered) return; if(e.key.toLowerCase()!=='x') return;
  e.preventDefault(); if(bIsOpen()){ closePanel(); bOpen=false; bClosedAt=Date.now(); return; } openButler(); });
// n across: as many as there are up to three, unless told
const btns=(list,n)=>`<div class="bl" style="--n:${n||Math.max(1,Math.min(3,list.length))}">${list.map(([l],i)=>`<button type="button" data-b="${i}">${esc(l)}</button>`).join('')}</div>`;
const wire=(el,list)=>{ el.querySelectorAll('[data-b]').forEach(b=>{ const f=list[+b.dataset.b][1]; b.onclick=e=>{ e.preventDefault(); f(); }; }); };
// one block of buttons: returns html, wired after the pane is filled
function blk(pane,title,list,note,n){ const d=document.createElement('div'); d.innerHTML=(title?`<h4>${esc(title)}</h4>`:'')+(note?`<p class="meta">${esc(note)}</p>`:'')+btns(list,n); wire(d,list); pane.append(d); return d; }
// a line: what it is, what it says, what you can do about it ([label, fn, title] …)
function row(pane,name,html,acts=[]){ const d=document.createElement('div'); d.className='br'; d.innerHTML=(name?`<b>${esc(name)}</b>`:'')+`<span>${html}</span>`+(acts.length?`<i>${acts.map(([l],i)=>`<button type="button" class="t" data-b="${i}">${esc(l)}</button>`).join('')}</i>`:''); wire(d,acts); pane.append(d); return d; }
// something kept folded; it stays as you left it while the page is drawn again
const B_OPEN=new Set();
function fold(pane,id,title,fill){ const d=document.createElement('details'); d.open=B_OPEN.has(id); d.innerHTML=`<summary>${esc(title)}</summary><div></div>`; d.ontoggle=()=>{ d.open?B_OPEN.add(id):B_OPEN.delete(id); }; fill(d.lastChild); pane.append(d); return d; }
function para(pane,html){ const d=document.createElement('div'); d.innerHTML=html; pane.append(d); return d; }
const L8=k=>HT2(k).split(/[,，、]/);

/* ---- 報告 ---- */
function nState(n){ const S=L8('h.st'); if(n.mus) return HT2('music.st',n.mus==='play'?0:1); if(n.lie) return S[0]; if(n.look||n.pose==='ssit') return S[1]; if(n.follow) return S[2]; if(n.lead) return S[5]; if(n.errand) return S[3]; if(n.seated||n.pose==='dsit') return S[4];
  if(n.task&&TASKS[n.task]) return n.task; const z=npcZone(n); return z?NT('zone.'+z,0):placeName(n); }
const VIS=(()=>{ let o={}; try{ o=JSON.parse(localStorage.getItem('hkVisitors')||'{}'); }catch{} return o; })();
setInterval(()=>{ if(!window.__entered||typeof others==='undefined') return; const d=taipeiNow().day; if(VIS.day!==d){ VIS.day=d; VIS.names=[]; } let ch=false;
  for(const [,o] of others){ const nm=str(o.p.n,12); if(nm&&!VIS.names.includes(nm)){ VIS.names.push(nm); ch=true; } } if(ch) try{ localStorage.setItem('hkVisitors',JSON.stringify(VIS)); }catch{} },10000);
function houseStatus(){ const out=[]; try{ let dn=0; for(const b of BLINDS) if(b.k>.5) dn++; out.push(HF('h.hs.blind',{下:dn,上:BLINDS.length-dn},0)); }catch{}
  try{ const shut=Object.keys(DOORS).filter(k=>!DOORS[k].open).length; out.push(shut?HF('h.hs.door',{關:shut},0):HT2('h.hs.door',1)); }catch{}
  try{ const s=bathSlot(taipeiNow().min), L=L8('h.hs.slot'); out.push(HF('h.hs.bath',{牌:s==='f'?L[0]:s==='m'?L[1]:L[2]},0)); }catch{}
  try{ const Sa=BATH.sauna; if(Sa&&BATH.sdoor&&BATH.sdoor.locked) out.push(HF('h.hs.sauna',{度:Math.round(Sa.T)},0)); }catch{}
  try{ const C=window.__cine; out.push(C&&C.S.p?HF('h.hs.cine',{片:C.S.ti||''},0):HT2('h.hs.cine',1)); }catch{}
  return out.filter(Boolean); }
function acctHtml(){ const lines=HT2('acct.list').split(/\n+/).map(s=>s.trim()).filter(Boolean); let sum=0;
  const rows=lines.map(l=>{ const m=/^(.*?)[\s　]+([\d,，.]+)\s*$/.exec(l); if(!m) return `<tr><td colspan="2">${esc(l)}</td></tr>`; const v=+m[2].replace(/[,，]/g,''); sum+=v||0; return `<tr><td>${esc(m[1])}</td><td style="text-align:right">${esc(m[2])}</td></tr>`; }).join('');
  return `<table>${rows}<tr><td style="border-top:1px solid var(--rule,#c9bfae)">${esc(HT2('acct.list',1)||'合計')}</td><td style="text-align:right;border-top:1px solid var(--rule,#c9bfae)">${sum.toLocaleString('en-US')}</td></tr></table>`; }
const PANES={};
PANES.today=(pane,boss)=>{ const T=taipeiNow(), Lb=L8('h.r.labels'), C=calInfo(), wd='日一二三四五六'[T.dow%7]; let w=''; try{ if(WX&&WX.label) w='　'+WX.label+(WX.temp!=null?' '+Math.round(WX.temp)+'°C':''); }catch{}
  const f=festOf(0), up=[]; for(let k=1;k<=7&&!up.length;k++){ const x=festOf(k); if(x.length) up.push(HF('h.fest.soon',{天:k,節:x.join('、')},0)); }
  const red=T.dow%7===0||f.length;   // a tear-off calendar: Sundays and festivals in red
  para(pane,`<div class="cal"><div class="leaf" style="--day:${red?'var(--seal)':'#3e5873'}"><span>${C.Mo} 月</span><strong>${C.Dd}</strong><em>星期${wd}</em></div><div><div class="tm">${hhmm(Math.floor(T.min))}<span>${esc(w.trim())}</span></div><p class="meta">${esc(calLine()).replace(/・/g,'<br>')}</p>${f.length?`<p>${esc(HF('h.fest.today',{節:f.join('、')},0))}</p>`:up.length?`<p class="meta">${esc(up[0])}</p>`:''}</div></div>`);
  const G=HOUSE.gather; blk(pane,'',[[HT2('h.f.teaMe'),()=>{ teaFetch('chun'); closePanel(); }],[NT('snack.order'),()=>snackMenu('xu')]].concat(boss?[[HT2('h.g.btn',G?1:0),()=>{ G?(hAct({gather:null}),bRender()):gatherStart(); }]]:[[HT2('h.tour.btn',0),tourStart]])).className='fx';
  if(boss&&window.__music) blk(pane,'',window.__music.buttons()).className='fx';
  const M=nextMeal(); row(pane,Lb[2],`${esc(MEALN[M.k])} ${hhmm(M.at)}<br><span class="meta">${esc(menuOf(T.dow,M.k)||'')}</span>`);
  const on=[...(typeof others!=='undefined'?others.values():[])].map(o=>str(o.p.n,12)||'訪客'), seen=(VIS.day===T.day?VIS.names:[]).filter(n=>!on.includes(n));
  row(pane,Lb[5],(on.length?esc(on.join('、'))+'<span class="meta">　'+esc(HT2('h.r.online'))+'</span>':seen.length?'':esc(HT2('h.r.none')))+(seen.length?`<span class="meta">${on.length?'<br>':''}${esc(HT2('h.r.earlier'))}${esc(seen.join('、'))}</span>`:''));
  if(boss) row(pane,Lb[4],houseStatus().map(esc).join('<br>'));
  const L=newPosts().slice(0,2); if(L.length){ const d=row(pane,HT2('h.posts'),L.map(o=>`<a href="#" data-pi="${o.i}">${esc(o.p.title)}</a>`).join('<br>')); d.querySelectorAll('[data-pi]').forEach(a=>a.onclick=e=>{ e.preventDefault(); closePanel(); openReader(+a.dataset.pi); }); }
  if(!boss) return; pane=Object.assign(document.createElement('div'),{className:'fs'}); $('#bpane').append(pane);
  fold(pane,'less',Lb[6],d=>para(d,`<p>${esc(npcName('fu'))}　${esc(HT2('lesson.'+T.dow,0))}</p><p>${esc(npcName('lai'))}　${esc(HT2('lesson.'+T.dow,1))}</p>`));
  fold(pane,'acct',Lb[7],d=>para(d,acctHtml())); };

/* ---- 帶路 ---- */
// a name is enough here: he says what the place is when you get there (and it shows when the mouse rests on it)
PANES.lead=(pane,boss)=>{ const n=NPC.xu;
  blk(pane,'',[n.lead?[HT2('h.tour.btn',1),()=>{ leadEnd(true); bRender(); }]:[HT2('h.tour.btn',0),tourStart]],HT2('h.tour.note')).style.marginBottom='18px';
  for(let g=1;g<=5;g++){ const list=PLACES.filter(p=>p.g===g&&(boss||!p.boss)); if(!list.length) continue;
    const d=blk(pane,'',list.map(p=>[plName(p.id),()=>{ closePanel(); leadTo(p.id); }]),'',3); d.className='jin'; d.insertAdjacentHTML('afterbegin',`<b>${esc(HT2('pl.g'+g))}</b>`); d.querySelectorAll('[data-b]').forEach((b,i)=>{ b.title=plIntro(list[i].id); }); } };

/* ---- 人手：叫人、集合、獎賞 ---- */
function callOne(id){ const k=NPC[id]; if(!k) return; if(id==='fu'||id==='lai'){ if(!k.follow) callKid(id); return; }
  if(k.look||k.pose==='ssit'){ npcSay('xu',HF('h.call.bath',{名:npcName(id)})); return; }
  npcSay('xu',HF('h.call.go',{名:npcName(id)}));
  setTimeout(()=>doErrand(k,[{to:()=>nearMe(1.2),face:()=>ME,dur:45000,on:m=>{ sayK(m.id,'ui.o.come'); }}]),1200); }
// everyone's round stamp: a character of the name on a colour of their own (traditional ones: 梅鼠, 藍鐵, 薄紅梅 …)
const STAMP={yu:'#7d5a6d',xu:'#33454f',chun:'#b0626d',shui:'#5b7048',huo:'#a4553a',cai:'#3f6a8a',li:'#927137',he:'#3f7d74',fu:'#5d5a88',lai:'#8a6a52',wu:'#6b6e5e'};
const stampOf=id=>{ const nm=npcName(id); return `<span class="st" style="--c:${STAMP[id]||'#6e6866'}" aria-hidden="true">${esc([...nm.replace(/^[阿小老]/,'')][0]||'')}</span>`; };
let bWho=null;   // whose line is open
PANES.staff=(pane,boss)=>{ const G=HOUSE.gather;
  blk(pane,'',[[HT2('h.g.btn',G?1:0),()=>{ G?(hAct({gather:null}),bRender()):gatherStart(); }],
    [HT2('h.call.back'),()=>{ for(const x of NPCS){ const k=NPC[x.id]; if(x.id!=='xu'&&k.errand&&!k.lead&&!k.gather){ k.errand=false; k.busyUntil=0; k.prop=null; } if(k.follow&&(x.id==='fu'||x.id==='lai')) callKid(x.id); } npcSay('xu',HF('h.call.done')); bRender(); }]],G?HF('h.g.now',{人:G.by||''},0):'');
  for(const x of NPCS){ if(x.troupe) continue; const id=x.id, open=bWho===id, acts=[]; if(id!=='xu'&&!x.ext) acts.push([HT2('h.call.btn',0),()=>{ callOne(id); bRender(); }]); acts.push([HT2('h.call.btn',1),()=>{ bWho=open?null:id; bRender(); }]);
    const d=para(pane,stampOf(id)+`<div><b>${esc(npcName(id))}</b><span class="meta" data-st="${id}">${esc(nState(NPC[id]))}</span></div><i>${acts.map(([l],i)=>`<button type="button" class="t" data-b="${i}">${esc(l)}</button>`).join('')}</i>`); d.className='who'; wire(d,acts); d.querySelector('.t:last-child').setAttribute('aria-expanded',open); if(!open) continue; d.style.borderBottom=0;
    const q=RW[id]||{p:0,r:0}, plan=x.ext?'':String(NT('plan.'+id)||HT2('h.d.usual')).split(/[、\n]+/).map(l=>/^(\d[\d:]*[-–]\d[\d:]*)\s*(.+)$/.exec(l.trim())||[0,'',l.trim()]).filter(m=>m[2]);
    const m=blk(pane,'',[[HT2('h.rw.p'),()=>{ reward(id,'p'); bRender(); }],[HT2('h.rw.r'),()=>{ reward(id,'r'); bRender(); }]],q.p||q.r?HF('h.rw.count',{表揚:q.p,紅包:q.r},0):''); m.className='more'; if(plan.length) m.insertAdjacentHTML('afterbegin',`<div class="pl">${plan.map(p=>`<span>${p[1]?`<span class="meta">${esc(p[1])}</span>　`:''}${esc(p[2])}</span>`).join('')}</div>`); } };
// where everybody is, kept up to date while you look
setInterval(()=>{ if(!bOpen) return; document.querySelectorAll('#bpane [data-st]').forEach(e=>{ const n=NPC[e.dataset.st], t=n?nState(n):''; if(e.textContent!==t) e.textContent=t; }); },2000);

/* ---- 集合 ---- */
const COURTS=[39.2,19.6,0];
function gatherStart(){ const j=jinOf(ME), c=j===3?2:j===2?1:0; hAct({gather:{t0:Date.now(),c,by:myName}}); closePanel(); }
let GA=null;
function gatherRun(G){ gatherEnd(true); const cx=COURTS[G.c]||39.2, xu=NPC.xu, ids=NPCS.filter(d=>!d.ext).map(d=>d.id).filter(id=>id!=='xu');
  const present=ids.filter(id=>{ const n=NPC[id]; return n.g.visible&&!n.look&&n.pose!=='ssit'&&!n.tl; }), absent=ids.filter(id=>!present.includes(id));
  GA={G,cx,present,absent,i:-1,next:0,done:false,arrived:new Set(),start:Date.now()};
  if(xu.lead) leadEnd(false); leaveSpot(xu); xu.errand=true; xu.gather=true; xu.butler=0; xu.task=null; xu.next=null; xu.carry=null;
  // 二進的草地有樹有石頭：大家排在通兩廂的石板上，許總管站在往南廳的石板上
  npcSay('xu',HF('h.g.call')); const yard=G.c===1, xs=plSpot({x:cx-(yard?1.7:.5),z:courtAxis}); npcGo(xu,xs,k=>{ npcFace(k,{x:cx+2,z:courtAxis}); k.act='idle'; k.busyUntil=Infinity; });
  present.forEach((id,i)=>{ const n=NPC[id], z=courtAxis+(i-(present.length-1)/2)*.72, s=plSpot({x:cx+(yard?0:1.4),z}); if(n.follow){ n.follow=false; renderKidUI(); }
    leaveSpot(n); n.errand=true; n.gather=true; n.task=null; n.next=null; n.carry=null; n.prop=null;
    setTimeout(()=>{ if(!GA||!n.gather) return; npcGo(n,s,k=>{ npcFace(k,{x:cx-3,z:k.z}); k.act='idle'; k.busyUntil=Infinity; GA&&GA.arrived.add(id); }); },300+i*250); }); }
function gatherEnd(quiet){ if(!GA) return; for(const id in NPC){ const n=NPC[id]; if(n.gather){ n.gather=false; n.errand=false; n.busyUntil=0; n.act='idle'; } } if(!quiet) npcSay('xu',HF('h.g.bye')); GA=null; }
setInterval(()=>{ if(!GA) return; const now=Date.now(), xu=NPC.xu;
  if(now-GA.start>5*60000){ if(hRank()===0&&HOUSE.gather) hAct({gather:null}); else gatherEnd(); return; }
  if(GA.done) return; if(GA.i<0){ if(GA.arrived.size>=GA.present.length||now-GA.start>70000){ GA.i=0; GA.next=now+1500; } return; }
  if(now<GA.next) return;
  if(GA.i<GA.present.length){ const id=GA.present[GA.i++]; npcSay('xu',HF('h.g.name',{名:npcName(id)})); setTimeout(()=>{ const kid=id==='fu'||id==='lai'; npcSay(id,HT2(kid?'h.g.yesK':'h.g.yes',Math.random()<.5?0:1)||'有。'); },1100); GA.next=now+2600; return; }
  GA.done=true; npcSay('xu',GA.absent.length?HF('h.g.missing',{名:GA.absent.map(npcName).join('、')}):HF('h.g.all')); },400);

/* ---- 飲食 ---- */
const FOOD_EXTRA=[];   // the snacks and guest meals add their buttons here
let bMeal=null;   // the meal being changed
PANES.food=(pane,boss)=>{ const T=taipeiNow(), alt=HT2('menu.alt').split(/\n+/).map(s=>s.trim()).filter(Boolean), old=()=>Object.fromEntries(Object.entries(HOUSE.movr).filter(([k])=>k.startsWith(T.day)));
  pane.append(Object.assign(document.createElement('h4'),{textContent:HT2('dine.today')}));
  const box=para(pane,''), nx=nextMeal(); box.className='menu';   // four cards, the dishes written downwards as on a menu
  for(const M of MEALS){ const k=T.day+M.k, o=HOUSE.movr[k], can=boss&&alt.length&&M.at>T.min-10, open=can&&bMeal===M.k;
    const acts=(o&&boss?[[HT2('h.f.reset'),()=>{ const mo=old(); delete mo[k]; hAct({movr:mo}); bRender(); }]]:[]).concat(can?[[HT2('h.f.edit'),()=>{ bMeal=open?null:M.k; bRender(); }]]:[]);
    const d=para(box,`<header><b>${esc(MEALN[M.k])}</b><span>${hhmm(M.at)}</span>${acts.map(([l],i)=>`<button type="button" class="t" data-b="${i}">${esc(l)}</button>`).join('')}</header><ul>${String(menuOf(T.dow,M.k)||'').split(/[、，,]/).map(x=>x.trim()).filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`); d.className='ml'+(nx.k===M.k&&nx.at>=T.min?' nx':'')+(M.at<T.min-60?' ps':''); wire(d,acts);
    if(!open) continue; const q=para(pane,`<h4>${esc(MEALN[M.k])}・${esc(HT2('h.f.change'))}</h4><div class="bf"><select class="g" aria-label="${esc(HT2('h.f.change'))}">${alt.map((a,i)=>`<option value="${i}">${esc(a)}</option>`).join('')}</select><button type="button" class="b">${esc(HT2('h.f.set'))}</button></div>`);
    q.querySelector('button').onclick=()=>{ const mo=old(); mo[k]=alt[+q.querySelector('select').value]; bMeal=null; hAct({movr:mo}); sayK('xu','h.f.ok'); bRender(); }; }
  blk(pane,HT2('h.f.tea'),[[HT2('h.f.teaMe'),()=>{ teaFetch('chun'); closePanel(); }],[HT2('h.f.teaRoom'),teaRoom]]);
  // what has a form to fill in is kept folded under its own heading
  FOOD_EXTRA.forEach((f,i)=>{ try{ const t=document.createElement('div'); f(t,boss); const h=t.querySelector('h4'); if(h&&t.querySelector('select,input')){ const n=h.textContent; h.remove(); fold(pane,'food'+i,n,d=>d.append(t)); } else pane.append(t); }catch(e){ console.warn(e); } }); };
function teaRoom(){ errandSay('chun'); doErrand(NPC.chun,[{to:P(10.4,-2.2),face:P(10.4,-4.5),act:'load',dur:5000},{to:()=>NP.tea,act:'unload',dur:5000,on:m=>{ if(near(m,9)) sayK('chun','h.f.teaDone'); }}]); closePanel(); }

/* ---- 宅務 ---- */
window.__blindAll=on=>{ try{ BLINDS.forEach((b,i)=>{ if(b.cine&&window.__cine&&window.__cine.S.p) return; const want=on?1:0; b.on=want; b.v++; b.id=MY_PID; b.at=wallNow(); b.ok=false; NET.bcast&&NET.bcast({k:'blind',o:'set',i,on:want,v:b.v,id:b.id,at:b.at}); }); }catch(e){ console.warn(e); } };
const PATROL=[P(50.2,9.8),P(39.2,9.8),P(29.4,9.8),P(20,9.8),P(9.8,9.8),P(.4,9.8),P(-3,19.9),P(10.6,21.4),P(9.8,-.6),P(39.2,9.8)];
function patrolNow(){ const n=NPC.xu; if(n.lead) leadEnd(false); n.butler=0; npcSay('xu',HF('h.h.patrol')); doErrand(n,PATROL.map(p=>({to:p,act:'idle',dur:5000}))); }
PANES.house=(pane)=>{ const done=()=>{ sayK('xu','h.h.ok'); bRender(); };
  row(pane,HT2('h.h.blind'),'',[[HT2('h.h.up'),()=>{ window.__blindAll(0); done(); }],[HT2('h.h.down'),()=>{ window.__blindAll(1); done(); }]]);
  row(pane,HT2('h.h.doors'),'',[[HT2('h.h.open'),()=>{ for(const k in DOORS) if(!DOORS[k].open) toggleDoor(k); done(); }],[HT2('h.h.shut'),()=>{ for(const k in DOORS) if(DOORS[k].open&&k!=='dcine'&&k!=='dcls') toggleDoor(k); done(); }]]);
  if(PANES.light) row(pane,HT2('h.h.lamps',0),'',[[HT2('h.h.lamps',1),()=>{ bTab=TABS.indexOf('light'); bRender(); }]]);
  blk(pane,HT2('h.h.chores'),[
    [HT2('h.h.light'),()=>{ errandSay('fu'); doErrand(NPC.fu,TASKS.點燈.spots.map(p=>({to:p,act:'blind',dur:4000}))); }],
    [HT2('h.h.sweep'),()=>{ errandSay('he'); doErrand(NPC.he,[{to:()=>nearMe(1.6),act:'sweep',dur:40000}]); }],
    [HT2('h.h.sweepTea'),()=>{ errandSay('he'); doErrand(NPC.he,TASKS.茶室.spots.map(p=>({to:p,act:'sweep',dur:20000}))); }],
    [HT2('h.h.sweepLib'),()=>{ errandSay('fu'); doErrand(NPC.fu,TASKS.撣塵.spots.map(p=>({to:p,act:'sweep',dur:15000}))); }],
    [HT2('h.h.sheet'),()=>{ errandSay('li'); doErrand(NPC.li,TASKS.換床單.spots.map(p=>({to:p,act:'load',dur:9000}))); }],
    [HT2('h.h.flower'),()=>{ errandSay('shui'); doErrand(NPC.shui,[{to:NP.garden,act:'prune',dur:4000},{to:P(-4.5,21.5),prop:'flowers',act:'unload',drop:true,dur:3000},{to:P(3,1),act:'unload',dur:3000},{to:()=>ZT.flower,face:P(-13.275,10.8),act:'prune',dur:4000}]); }],
    [HT2('h.h.fix'),()=>{ errandSay('cai'); doErrand(NPC.cai,[{to:()=>nearMe(1.6),prop:'tools',act:'prep',dur:30000}]); }],
    [HT2('h.h.mail'),()=>{ errandSay('yu'); doErrand(NPC.yu,[{to:P(3,1),prop:'mail',act:'unload',drop:true,dur:3000},{to:NP.gate,dur:1000}]); }],
    [HT2('h.h.patrol0'),()=>{ closePanel(); patrolNow(); }],
    [HT2('h.gu.gate'),()=>{ const n=NPC.xu; if(n.lead) leadEnd(false); n.butler=0; closePanel(); npcSay('xu',HF('h.gu.go')); greeted.clear(); doErrand(n,[{to:P(50.6,10.8),face:P(55,9.8),act:'idle',dur:10*60000,on:k=>{ k.greet=Date.now()+10*60000; }}]); }]],'',2); };

/* ---- 作息 ---- */
function dayTable(pane){ pane=para(pane,`<table>`+[[HT2('h.d.wake'),DAY.wake],[MEALN.b,MEALS[0].at],[MEALN.l,MEALS[1].at],[MEALN.d,MEALS[2].at],[HT2('h.d.wf'),DAY.wf],[MEALN.n,MEALS[3].at],[HT2('h.d.wm'),DAY.wm],[HT2('h.d.sleep'),DAY.sleep]].sort((a,b)=>(a[1]-DAY.wake+1440)%1440-(b[1]-DAY.wake+1440)%1440).map(([a,m])=>`<tr><td>${esc(a)}</td><td>${hhmm(((m%1440)+1440)%1440)}</td></tr>`).join('')+`</table><p class="meta">${esc(HF('h.d.kids',{起:hhmm(KIDS.wake),睡:hhmm(KIDS.sleep)},0))}</p>`); }
// tonight only: a later or an earlier night, a later morning
function nightSet(pane){ const s=HOUSE.sched, now=Date.now(), cur=[now<s.slU&&s.sl?HF('h.d.slNote',{分:Math.abs(s.sl),早晚:s.sl>0?HT2('h.d.late',0):HT2('h.d.late',1)},0):'',now<s.wkU&&s.wk?HF('h.d.wkNote',{分:s.wk},0):''].filter(Boolean).join('');
  const set=ch=>()=>{ hAct({sched:Object.assign({},HOUSE.sched,ch)}); sayK('xu','h.d.ok'); bRender(); };
  blk(pane,HT2('h.d.change'),[[HT2('h.d.early'),set({sl:-30,slU:untilMorning()})],[HT2('h.d.sl',0),set({sl:30,slU:untilMorning()})],[HT2('h.d.sl',1),set({sl:60,slU:untilMorning()})],[HT2('h.d.wk'),set({wk:30,wkU:untilMorning()})]].concat(cur?[[HT2('h.d.reset'),set({sl:0,slU:0,wk:0,wkU:0})]]:[]),cur,2); }

/* ---- 待客 ---- */
const greeted=new Set();
setInterval(()=>{ const n=NPC.xu; if(!n||!n.greet) return; if(Date.now()>n.greet){ n.greet=0; n.errand=false; n.busyUntil=0; return; }
  for(const [,o] of (typeof others!=='undefined'?others:[])){ const p=o.av.g.position, nm=str(o.p.n,12)||'訪客'; if(!greeted.has(nm)&&Math.hypot(p.x-n.x,p.z-n.z)<4){ greeted.add(nm); npcFace(n,{x:p.x,z:p.z}); npcSay('xu',HF('h.gu.hi',{名:nm},Math.random()<.5?0:1)); } } },1000);

/* ---- 電影院: a film at a set time; the household comes to watch ---- */
let SH=null;   // this browser's run of the shared showing
function showEnd(){ if(!SH) return; for(const id of SH.ids){ const n=NPC[id]; if(n&&n.cineW){ n.cineW=false; if(n.sSi>=0) npcStand(n,SEATS[n.sSi].ap); n.errand=false; n.busyUntil=0; n.act='idle'; } } SH=null; }
setInterval(()=>{ const S=HOUSE.show, now=Date.now(); if(!S){ if(SH) showEnd(); return; } const C=window.__cine; if(!C) return;
  if(!SH||SH.at!==S.at){ showEnd(); SH={at:S.at,called:false,started:false,ids:[]}; }
  if(!SH.called&&now>=S.at-5*60000){ SH.called=true; const f=C.FILMS[S.fi]; toast(HF('h.c.soon',{片:f?f.title:''},0),6000); if(near(NPC.xu,12)) npcSay('xu',HF('h.c.soon',{片:f?f.title:''},1));
    // the household takes the back seats first and leaves one for every guest in the house and one more
    const seats=SEATS.map((s,i)=>(s.kind==='cine'||s.kind==='cine2')?i:-1).filter(i=>i>=0).reverse(); seats.length=Math.max(0,seats.length-((typeof others!=='undefined'?others.size:0)+2));
    for(const d of NPCS){ const n=NPC[d.id]; if(d.ext||n.lie||n.look||n.follow||n.lead||n.tl||n.gather||n.pose==='ssit') continue; const si=seats.find(i=>i!==ME.seat&&!occupied(i)&&!Object.values(NPC).some(m=>m.sSi===i)); if(si==null) break;
      leaveSpot(n); n.errand=true; n.cineW=true; n.task=null; n.next=null; n.carry=null; SH.ids.push(d.id); seatAt(n,si,'bedsit',Infinity); } }
  if(!SH.started&&now>=S.at){ SH.started=true; const f=C.FILMS[S.fi]; if(f&&hRank()===0&&!(C.S.p&&C.S.u===f.url)) C.act({u:f.url,ti:f.title,sb:f.subs,p:true,t:0,lt:'film',lv:1}); }
  if(SH.started&&now>S.at+90000&&!C.S.p){ if(!SH.idle) SH.idle=now; if(now-SH.idle>60000&&hRank()===0) hAct({show:null}); } else SH.idle=0;
  if(now>S.at+4*3600000&&hRank()===0) hAct({show:null}); },2000);
function cineSet(pane){ const C=window.__cine, FL=C?C.FILMS:[], S=HOUSE.show;
  pane.append(Object.assign(document.createElement('h4'),{textContent:HT2('h.c.title')}));
  if(S){ const f=FL[S.fi]; para(pane,`<p>${esc(HF('h.c.set',{片:f?f.title:'',時:hhmm(((taipeiNow().min+(S.at-Date.now())/60000)%1440+1440)%1440),人:S.by||''},0))}</p>`); blk(pane,'',[[HT2('h.c.cancel'),()=>{ hAct({show:null}); bRender(); }]]); }
  if(!FL.length){ para(pane,`<p class="meta">${esc(HT2('h.c.none'))}</p>`); return; }
  const d=para(pane,`<div class="bf"><select id="bcf" class="g" aria-label="${esc(HT2('h.c.pick'))}">${FL.map((f,i)=>`<option value="${i}">${esc(f.title)}</option>`).join('')}</select><input id="bct" type="time" aria-label="${esc(HT2('h.c.when'))}" value="${hhmm(Math.ceil((taipeiNow().min+10)/5)*5%1440)}"></div>`);
  blk(pane,'',[[HT2('h.c.go'),()=>{ const fi=+d.querySelector('#bcf').value, v=d.querySelector('#bct').value, m=/^(\d{1,2}):(\d{2})/.exec(v); if(!m) return; let dm=(+m[1]*60+ +m[2])-taipeiNow().min; if(dm<-1) dm+=1440;
      hAct({show:{fi,at:Date.now()+Math.max(0,dm)*60000,by:myName}}); sayK('xu','h.c.ok'); bRender(); }],
    [HT2('h.c.now'),()=>{ const fi=+d.querySelector('#bcf').value; hAct({show:{fi,at:Date.now()+5*60000,by:myName}}); sayK('xu','h.c.ok'); bRender(); }]]).title=HT2('h.c.note'); }

/* ---- 提醒、讀書計時、記事 (this browser only) ---- */
const REM=(()=>{ let o={}; try{ o=JSON.parse(localStorage.getItem('hkRemind')||'{}'); }catch{} o.list=o.list||[]; return o; })();
const remSave=()=>{ try{ localStorage.setItem('hkRemind',JSON.stringify(REM)); }catch{} };
function xuTell(text){ toast(npcName('xu')+'：'+text,8000); const n=NPC.xu; if(n&&!n.look&&!n.lead&&!n.gather&&Math.hypot(ME.x-n.x,ME.z-n.z)<60&&!(ME.x>53.4)){ xuCome(); setTimeout(()=>npcSay('xu',text),Math.min(9000,Math.hypot(ME.x-n.x,ME.z-n.z)*700)); } }
setInterval(()=>{ if(!window.__entered) return; const T=taipeiNow(), now=Date.now(); let ch=false;
  for(const r of REM.list){ if(r.done===T.day) continue; const [h,mi]=r.at.split(':').map(Number), m=h*60+mi; if(T.min>=m&&T.min<m+3){ r.done=T.day; ch=true; xuTell(HF('h.m.say',{事:r.t},0)); } }
  if(REM.read&&now>=REM.read){ const mins=REM.readMin||0; REM.read=0; ch=true; xuTell(HF('h.m.readDone',{分:mins},0)); }
  if(ch){ remSave(); if(bIsOpen()&&TABS[bTab]==='plan'&&!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#bpane'))) bRender(); } },10000);
PANES.plan=(pane,boss)=>{ const now=Date.now(); pane.append(Object.assign(document.createElement('h4'),{textContent:HT2('h.m.rem')}));
  REM.list.forEach((x,i)=>row(pane,x.at,esc(x.t),[[HT2('h.m.del'),()=>{ REM.list.splice(i,1); remSave(); bRender(); }]]));
  const d=para(pane,`<form class="bf"><input id="brt" type="time" aria-label="${esc(HT2('h.m.rem'))}" value="${hhmm(Math.ceil((taipeiNow().min+30)/5)*5%1440)}"><input id="brx" class="g" type="text" maxlength="40" placeholder="${esc(HT2('h.m.ph'))}"><button class="b">${esc(HT2('h.m.add'))}</button></form>`);
  d.querySelector('form').onsubmit=e=>{ e.preventDefault(); const at=d.querySelector('#brt').value, t=d.querySelector('#brx').value.trim(); if(!/^\d{1,2}:\d{2}/.test(at)||!t) return; REM.list.push({at:at.slice(0,5),t}); REM.list.sort((a,b)=>a.at<b.at?-1:1); remSave(); sayK('xu','h.m.ok'); bRender(); };
  const left=REM.read&&REM.read>now?Math.ceil((REM.read-now)/60000):0;
  blk(pane,HT2('h.m.read'),left?[[HT2('h.m.readStop'),()=>{ REM.read=0; remSave(); bRender(); }]]:[25,45,60,90].map(m=>[m+' '+HT2('h.m.min'),()=>{ REM.read=Date.now()+m*60000; REM.readMin=m; remSave(); sayK('xu','h.m.readGo'); bRender(); }]),left?HF('h.m.readLeft',{分:left},0):'',left?1:4);
  if(boss){ cineSet(pane); nightSet(pane); }
  const e=document.createElement('div'); e.className='fs'; pane.append(e); fold(e,'day',HT2('h.d.house'),dayTable);
  fold(e,'note',HT2('h.m.note'),q=>{ para(q,`<textarea id="bnote" rows="7">${esc(REM.note||'')}</textarea>`).querySelector('#bnote').oninput=ev=>{ REM.note=ev.target.value.slice(0,4000); remSave(); }; }); };
/* ---- 日曆與節慶、新文章、獎賞 (報告 and 叫人) ---- */
function calInfo(off=0){ const dt=new Date(Date.now()+MEAL_SHIFT*60000+off), [Y,Mo,Dd]=dt.toLocaleString('sv',{timeZone:'Asia/Taipei'}).split(' ')[0].split('-').map(Number); let lm=0, ld=0, leap=false, yn='';
  try{ for(const p of new Intl.DateTimeFormat('en-u-ca-chinese',{timeZone:'Asia/Taipei',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(dt)){ if(p.type==='month'){ leap=/bis|閏/i.test(p.value); lm=parseInt(p.value,10)||0; } if(p.type==='day') ld=parseInt(p.value,10)||0; }
    for(const p of new Intl.DateTimeFormat('zh-TW-u-ca-chinese',{timeZone:'Asia/Taipei',year:'numeric',month:'long',day:'numeric'}).formatToParts(dt)) if(p.type==='yearName') yn=p.value; }catch{}
  const cn='〇一二三四五六七八九十', mN=['','正','二','三','四','五','六','七','八','九','十','冬','臘'][lm]||'', dN=!ld?'':ld<=10?'初'+(ld===10?'十':cn[ld]):ld<20?'十'+cn[ld-10]:ld===20?'二十':ld<30?'廿'+cn[ld-20]:'三十';
  return {Y,Mo,Dd,lm,ld,leap,yn,roc:Y-1911,lunar:(leap?'閏':'')+mN+'月'+dN}; }
// today's festival, from the back office lists (fest.solar: "MM-DD 名稱", fest.lunar: "M-D 名稱"); 除夕 is the day before 正月初一
function festOf(dayOffset=0){ const C=calInfo(dayOffset*86400000), out=[];
  for(const l of HT2('fest.solar').split(/\n+/)){ const m=/^(\d{1,2})[-\/](\d{1,2})\s+(.+)$/.exec(l.trim()); if(m&&+m[1]===C.Mo&&+m[2]===C.Dd) out.push(m[3]); }
  if(!C.leap) for(const l of HT2('fest.lunar').split(/\n+/)){ const m=/^(\d{1,2})[-\/](\d{1,2})\s+(.+)$/.exec(l.trim()); if(m&&+m[1]===C.lm&&+m[2]===C.ld) out.push(m[3]); }
  { const c2=calInfo((dayOffset+1)*86400000); if(c2.lm===1&&c2.ld===1&&!c2.leap) out.push(HT2('fest.eve')); }
  return out; }
function calLine(){ const C=calInfo(); return HF('h.cal',{民國:C.roc,農曆:C.lunar,干支:C.yn},0); }
// the newest pieces on the site
const newPosts=()=>(Array.isArray(POSTS)?POSTS.map((p,i)=>({p,i})).filter(o=>o.p&&o.p.date&&o.p.title).sort((a,b)=>String(b.p.date).localeCompare(String(a.p.date))):[]);
// when he comes, the steward mentions a new piece once, and the day's festival once a day
{ const base=xuCome; xuCome=function(){ base.apply(this,arguments); const n=NPC.xu; if(!n||n.look) return; const T=taipeiNow(); let said=false;
    try{ const L=newPosts(); const top=L[0], seen=localStorage.getItem('hkLastPost')||''; if(top&&String(top.p.date)>seen){ localStorage.setItem('hkLastPost',String(top.p.date)); if(seen){ setTimeout(()=>npcSay('xu',HF('h.newpost',{題:top.p.title},0)),2500); said=true; } } }catch{}
    try{ const f=festOf(0); if(f.length&&localStorage.getItem('hkFestSaid')!==T.day){ localStorage.setItem('hkFestSaid',T.day); setTimeout(()=>npcSay('xu',HF('h.fest.greet',{節:f.join('、')},0)),said?6000:2500); } }catch{} }; }
// 表揚 and 紅包, from the master: the steward says it before the house, the one praised answers
const RW=(()=>{ try{ return JSON.parse(localStorage.getItem('hkReward')||'{}'); }catch{ return {}; } })();
function reward(id,kind){ const n=NPC[id]; if(!n) return; RW[id]=RW[id]||{p:0,r:0}; RW[id][kind]++; try{ localStorage.setItem('hkReward',JSON.stringify(RW)); }catch{}
  if(id!=='xu') npcSay('xu',HF(kind==='p'?'h.rw.praise':'h.rw.red',{名:npcName(id)},Math.random()<.5?0:1));
  setTimeout(()=>{ const t=NT('rw.'+id,kind==='p'?0:1); if(t) npcSay(id,String(t).replace(/\{稱呼\}/g,titleFill().稱呼)); },2600);
  if(!n.lie&&!n.look&&Math.hypot(n.x-ME.x,n.z-ME.z)<12) npcFace(n,ME); }
window.__butler={openButler,leadTo,tourStart,tourNext,HOUSE,hAct,PLACES,gatherRun,FOOD_EXTRA,PANES};

// {% endraw %}

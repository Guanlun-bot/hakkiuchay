// {% raw %}
/* ================= 許總管：選單的管家那幾頁、帶路、全宅導覽、集合點名、宅務、作息、待客、電影院、提醒 =================
   The pages of the menu (Tab, 17a-menu.js) that are his: 門窗, 人手, 吃喝, 帶路, 安排, 影音, 近況. Everyone in the house can do
   the same things, whatever name they came in with. The places he can take you to are in PLACES (names and one-line
   introductions in the back office: pl.<id>); the two 大房 and the servants' rooms are not on the tour. The roll call, a film put on for a set
   time, today's changed meal and a later or earlier night are shared by everyone in the house (relay {k:'house'}); the
   rest (reminders, the reading timer, notes) are kept in this browser. */
const HT2=(k,i=0)=>String(NT(k,i)||'');
const HF=(k,fill,i)=>{ let t=i==null?npcLine(k,Object.assign(titleFill(),fill||{})):HT2(k,i); if(i!=null&&fill) t=t.replace(/\{(.+?)\}/g,(m,q)=>fill[q]!=null?fill[q]:m); return t.replace(/\{稱呼\}/g,titleFill().稱呼); };
const PLACES=[
  // id, group, where, {notour}
  ['gate',1,P(50.2,9.8)],['well',1,P(44,6.6)],['dine',1,P(39.2,-.6)],['kit',1,P(44,1.2)],['bath',1,P(43.2,18.2)],['wc',1,P(39,21.6)],
  ['r22',1,P(35.35,-1.35),{notour:1}],['r26',1,P(35.35,20.95),{notour:1}],
  ['gt',2,P(29.4,9.8)],['kids',2,P(29.4,-.6),{notour:1}],
  ['court2',3,P(20.4,9.8)],['garden',3,P(18.8,11.4)],['rl',3,P(19.6,0),{notour:1}],['rg',3,P(14.6,-.7),{notour:1}],['rp',3,P(24.6,-.5),{notour:1}],['cls',3,P(23,19.6)],['cine',3,P(14.56,20.5)],['nt',3,P(9.8,9.8)],['prep',3,P(9.1,20.9)],['wc2',3,P(9.9,18.1),{notour:1}],['store',3,P(9.5,-.8)],
  ['court3',4,P(.4,9.8)],['lib',4,P(0,0)],['mid3',4,P(0,19.6)],['tea',4,P(-5,19.6)],['wa',4,P(5,19.6)],
  ['zt',4,P(-10.6,9.8)],['dfE',4,P(-11,2.3),{notour:1}],['dfB',4,P(-11.4,-.9),{notour:1}],['dfW',4,P(-11,19.6),{notour:1}],
  ['road',5,P(67,3.8),{notour:1}],['dock',5,P(108,3.8),{notour:1}],
].map(([id,g,p,o])=>Object.assign({id,g,x:p.x,z:p.z},o||{}));
const PL=Object.fromEntries(PLACES.map(p=>[p.id,p]));
const TOUR=['gate','well','dine','kit','bath','gt','court2','garden','cls','cine','nt','store','prep','court3','zt','lib','mid3','tea','wa'];
const plName=id=>HT2('pl.'+id,0)||id, plIntro=id=>HT2('pl.'+id,1);
// a walkable point near a place
function plSpot(p){ for(let r=0;r<3;r+=.2) for(let a=0;a<Math.PI*2;a+=Math.PI/8){ const x=p.x+Math.cos(a)*r, z=p.z+Math.sin(a)*r; if(walkable(x,z)) return {x,z}; } return {x:p.x,z:p.z}; }
// 帶路 to one place (or the next on the tour)
function leadTo(id,tour){ const p=PL[id]; if(!p) return; const n=NPC.xu; if(n.look){ toast(HT2('h.bath'),3000); return; }
  leaveSpot(n); n.errand=false; n.butler=0; n.follow=false; n.task=null; n.next=null; n.then=null; n.carry=null;
  const s=plSpot(p);
  npcSay('xu',tour&&tour.i>0?HF('h.tour.next',{地:plName(id)}):HF('h.lead',{地:plName(id)}));
  leadStart({x:s.x,z:s.z,id,name:plName(id)},tour||null); }
function tourStart(){ closePanel(); npcSay('xu',HF('h.tour.start')); setTimeout(()=>leadTo(TOUR[0],{i:0}),2600); }
function tourNext(n){ const T=n.lead&&n.lead.tour; if(!T) return; T.i++; n.lead=null; if(T.i>=TOUR.length){ npcSay('xu',HF('h.tour.end')); n.act='idle'; n.busyUntil=Date.now()+8000; return; } leadTo(TOUR[T.i],T); }

/* ---- the shared part: one state, versioned, handed to whoever comes in ---- */
const HOUSE={v:0,id:'',show:null,sched:{sl:0,slU:0,wk:0,wkU:0},movr:{},gather:null,orders:[],gmeal:null,kfire:0,kq:[],poker:null,inc:0,incK:0,gx:0,chant:null,zlamp:null,lset:null,lsw:null,zls:null,mural:1,mus:null,ds:null};   // ds: cakes taken from the 過廳 showcase today {d: day, t: how many of each} (18qa-bar.js)
const DAY0={wake:DAY.wake,sleep:DAY.sleep};
const hSend=(d,to)=>{ try{ return !!(NET.bcast&&NET.bcast(Object.assign({k:'house'},d),to)); }catch{ return false; } };
const hPack=()=>({o:'st',v:HOUSE.v,id:HOUSE.id,show:HOUSE.show,sched:HOUSE.sched,movr:HOUSE.movr,gather:HOUSE.gather,orders:HOUSE.orders,gmeal:HOUSE.gmeal,kfire:HOUSE.kfire,kq:HOUSE.kq,poker:HOUSE.poker,inc:HOUSE.inc,incK:HOUSE.incK,gx:HOUSE.gx,chant:HOUSE.chant,zlamp:HOUSE.zlamp,lset:HOUSE.lset,lsw:HOUSE.lsw,zls:HOUSE.zls,mural:HOUSE.mural,mus:HOUSE.mus,ds:HOUSE.ds});
function hTake(d){ const prevG=HOUSE.gather&&HOUSE.gather.t0, prevS=HOUSE.show&&HOUSE.show.at;
  Object.assign(HOUSE,{v:d.v|0,id:d.id||'',show:d.show||null,sched:Object.assign({sl:0,slU:0,wk:0,wkU:0},d.sched||{}),movr:d.movr||{},gather:d.gather||null,orders:Array.isArray(d.orders)?d.orders.slice(0,8):[],gmeal:d.gmeal||null,kfire:+d.kfire||0,kq:Array.isArray(d.kq)?d.kq.slice(0,6):[],poker:d.poker&&Array.isArray(d.poker.seats)&&d.poker.seats.length===4?d.poker:null,inc:+d.inc||0,incK:+d.incK||0,gx:+d.gx||0,chant:d.chant&&typeof d.chant==='object'?d.chant:null,zlamp:d.zlamp&&typeof d.zlamp==='object'?d.zlamp:null,lset:d.lset&&typeof d.lset==='object'?d.lset:null,lsw:d.lsw&&typeof d.lsw==='object'?d.lsw:null,mus:d.mus&&typeof d.mus==='object'&&+d.mus.t0?d.mus:null,ds:d.ds&&typeof d.ds==='object'&&Array.isArray(d.ds.t)?{d:+d.ds.d||0,t:d.ds.t.slice(0,15).map(x=>+x||0)}:null});
  HOUSE.zls=d.zls&&typeof d.zls==='object'&&+d.zls.at?{v:d.zls.v|0,at:+d.zls.at}:null;   // 正廳: the scene of light chosen on its panel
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
let bOpen=false, bClosedAt=0;
function xuCome(){ const n=NPC.xu; if(!n||!n.g.visible) return; if(n.look){ toast(HT2('h.bath'),3000); return; } if(n.lead) return;
  if(Math.hypot(n.x-ME.x,n.z-ME.z)<2.6&&!n.lie){ npcFace(n,ME); n.butler=Date.now(); n.errand=true; n.busyUntil=Infinity; return; }
  leaveSpot(n); n.errand=true; n.task=null; n.next=null; n.carry=null; n.butler=Date.now(); n.saidCome=false; xuGo(); }
function xuGo(){ const n=NPC.xu, t=nearMe(1.3); n.bT=t; npcGo(n,t,k=>{ npcFace(k,ME); k.act='idle'; k.busyUntil=Infinity; if(!k.saidCome){ k.saidCome=true; npcSay('xu',HF('h.come')); } }); }
setInterval(()=>{ const n=NPC.xu; if(!n||!n.butler||n.lead) return; const d=Math.hypot(n.x-ME.x,n.z-ME.z);
  if(!bOpen&&Date.now()-bClosedAt>20000){ n.butler=0; n.errand=false; n.busyUntil=0; n.act='idle'; return; }
  if(d>3.2&&(!n.bT||Math.hypot(n.bT.x-ME.x,n.bT.z-ME.z)>2.2)) xuGo(); else if(d<=3.2&&n.act!=='walk') npcFace(n,ME); },900);

/* ---- the panel ---- */
// One short list to start from; every line shows how things stand and opens a page that does one thing (at most three deep).
// Ink like the rest of what you see while walking about; its edge is a thin gold line (index.html, #panel). bDir: which way the page slides in.
// BNAV: the pages opened so far, [page, argument, scroll]; PANES[page](pane, argument) fills one.
let BNAV=[['home']]; const XU_PG=new Set(['staff','food','lead','plan']);   // pages that give him something to do: he comes over
{ const st=document.createElement('style'); st.textContent=`
#panel:has(#bpane) .ph{border-bottom:0;padding:18px 24px 6px}#panel:has(#bpane) .ph h2{font-size:21px;letter-spacing:.12em}#panel:has(#bpane) .pb{padding:0 24px 36px}
#pback{display:none;border:0;background:none;font:26px/1 var(--f);color:var(--ink-soft);cursor:pointer;padding:0 10px 4px 0;margin-left:-4px}#panel:has(#bpane[data-deep]) #pback,#panel.sub #pback{display:block}
.bp{padding-top:12px;font-size:15px;line-height:1.7}.bp>div:first-child>h4:first-child,.bp>h4:first-child{margin-top:0}
.bp h4{display:flex;align-items:center;gap:12px;font-size:15px;font-weight:600;letter-spacing:.08em;margin:28px 0 10px}.bp h4::after{content:"";flex:1;height:1px;background:var(--rule)}
.bp p{margin:4px 0}.bp .meta{font-size:13.5px;color:var(--ink-soft)}
.bp a{color:inherit;text-decoration:underline;text-decoration-color:var(--rule);text-underline-offset:4px}.bp a:hover{text-decoration-color:var(--seal)}
.bp button{font:14.5px var(--f);line-height:1.5;color:var(--ink);cursor:pointer}
.bp .bl{display:grid;grid-template-columns:repeat(var(--n,2),1fr);gap:8px;margin:8px 0}.bp .bl:empty{display:none}.bp .fx .bl{display:flex}.bp .fx .bl button{flex:1 1 auto}
.bp button.b,.bp .bl button{padding:7px 10px;background:var(--card);border:1px solid var(--rule);border-radius:3px;text-align:center;transition:background .15s,border-color .15s}
.bp button.b:hover,.bp .bl button:hover{border-color:var(--ink-edge);background:rgba(246,241,230,.13)}
.bp button.t{padding:2px 0;background:none;border:0;border-bottom:1px solid var(--rule);font-size:14px}.bp button.t:hover{border-color:var(--seal)}
.bp :is(button,a,summary,input,select,textarea):focus-visible,#pback:focus-visible{outline:2px solid var(--seal);outline-offset:2px}
.bp .br{display:flex;align-items:baseline;gap:12px;padding:10px 0;border-bottom:1px solid var(--rule)}.bp .br:last-child,.bp .br:has(+.fs){border-bottom:0}
.bp .br>b{font-weight:600;flex:none;width:5.1em}.bp .br>span{flex:1;min-width:0}.bp .br>i{font-style:normal;display:flex;gap:14px;flex:none}
.bp .now{display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 14px;margin-bottom:12px}.bp .now b{font-size:27px;line-height:1.3;font-weight:600;font-variant-numeric:tabular-nums}.bp .now span{font-size:14px;color:var(--ink-soft)}.bp .now .red{color:var(--seal)}
.bp .qk{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.bp .qk button{padding:10px 4px 8px;background:var(--card);border:0;border-radius:6px;font-size:15px;transition:background .2s}.bp .qk button:hover{background:rgba(246,241,230,.15)}.bp .qk button[aria-pressed=true]{box-shadow:inset 0 -2px 0 var(--on)}.bp .qk small{display:block;font-size:12.5px;color:var(--ink-soft);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bp .qk button:disabled{opacity:.5;cursor:default}
.bp .sec4{margin-top:17px}.bp .sec4>h4{font-size:14px;font-weight:400;letter-spacing:.14em;color:var(--ink-edge);margin:0 0 2px}.bp .sec4>h4::after{background:linear-gradient(90deg,var(--rule),transparent)}
.bp .sec4>div{display:grid;grid-template-columns:1fr 1fr;column-gap:26px}.bp .sec4 .nv{border:0}.bp .sec4 .nv>button.go{padding:6px 0;font-size:16px}.bp .sec4 .go::after{display:none}.bp .sec4 .go span.v{font-size:13px}
.bp .nv .go b{transition:transform .22s cubic-bezier(.2,.8,.3,1),color .2s}.bp .nv .go:hover b{transform:translateX(5px)}
.bp .pp{gap:12px}.bp .pp .go>span:not(.st){flex:1;min-width:0;line-height:1.45}.bp .pp .go b{display:block}.bp .pp .go small{display:block;font-size:13px;color:var(--ink-soft);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bp .pp .go::after{display:none}.bp .pp>button.c{flex:none;padding:5px 14px;background:var(--card);border:0;border-radius:6px;font-size:14px;transition:background .2s}.bp .pp>button.c:hover{background:rgba(246,241,230,.16)}.bp .pp>button.c.on{background:var(--on);color:#fff}
/* 滑動：打開時一行一行跟著滑進來；往裡走從右邊來，往回走從左邊來 */
@keyframes bpin{from{opacity:0;transform:translateX(var(--from,64px))}}
.bp.slide,#panel.sub #pbody{animation:bpin .36s cubic-bezier(.16,.84,.3,1)}.bp.back{--from:-64px}
.bp.first>*{--from:46px;animation:bpin .5s cubic-bezier(.16,.84,.3,1) both;animation-delay:calc(.1s + var(--i,0)*.055s)}
@media (prefers-reduced-motion:reduce){ .bp.slide,#panel.sub #pbody,.bp.first>*{animation:none} }
.bp .nv{display:flex;align-items:center;border-bottom:1px solid var(--rule)}.bp .nv:last-child{border-bottom:0}.bp .nv>button.go{flex:1;min-width:0;display:flex;align-items:center;gap:12px;padding:12px 0;background:none;border:0;text-align:left;font-size:15.5px}
.bp .nv .go b{font-weight:500;flex:none}.bp .nv .go span.v{flex:1;min-width:0;text-align:right;color:var(--ink-soft);font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bp .nv .go::after{content:"›";color:var(--ink-soft);font-size:20px;line-height:1}.bp .nv.act .go::after{display:none}.bp .nv .go:hover b{color:var(--seal)}
.bp .grp{margin-top:26px;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule)}.bp h4+.grp,.bp>.grp:first-child{margin-top:0}.bp>.grp:first-child{border-top:0}.bp h4:has(+.grp){margin-bottom:6px}.bp h4:has(+.grp)::after{display:none}.bp .bl:has(>:only-child){grid-template-columns:1fr}.bp .grp+.meta{margin-top:8px}.bp .grp .br{align-items:center}.bp .grp .br:has(.sg,.sw)>b{width:auto}.bp .grp .br>.sg:first-child{flex:1}.bp .sg:first-child button{flex:1 1 auto;padding:5px 8px;white-space:nowrap}.bp .grp .br>b{font-weight:500;font-size:15.5px}
.bp .sg{display:flex;border:1px solid var(--rule);border-radius:4px;overflow:hidden;margin-left:auto}.bp .sg button{padding:5px 14px;border:0;border-left:1px solid var(--rule);background:var(--card);font-size:14px}.bp .sg button:first-child{border-left:0}.bp .sg button[aria-pressed=true]{background:var(--ink);color:var(--paper)}
.bp .sw{appearance:none;flex:none;width:42px;height:24px;margin:0 0 0 14px;border-radius:12px;background:rgba(240,228,205,.26);position:relative;cursor:pointer;transition:background .2s}.bp .sw::after{content:"";position:absolute;left:3px;top:3px;width:18px;height:18px;border-radius:50%;background:#fffdf8;transition:left .2s}.bp .sw:checked{background:var(--on)}.bp .sw:checked::after{left:21px}
.bp .nv.long .go b{flex:1;font-weight:400;line-height:1.5}.bp .nv.long .v{display:none}
.bp .st{position:relative;overflow:hidden;flex:none;width:40px;height:40px;border-radius:50%;background:var(--c);color:#fffdf8;font-size:18px;line-height:39px;text-align:center}.bp .st img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.bp .st.big{width:84px;height:84px;font-size:34px;line-height:82px}.bp .nv:has(.st) .go{padding:8px 0}
.bp .pl{columns:2;column-gap:12px;font-size:14.5px}.bp .pl>span{display:block;break-inside:avoid;font-variant-numeric:tabular-nums}
.bp .ml{background:var(--card);border:1px solid var(--rule);border-radius:3px;padding:10px 12px 12px;min-width:0}
.bp .ml ul{list-style:none;margin:0;padding:0 0 2px;height:6.9em;writing-mode:vertical-rl;overflow-x:auto;overflow-y:hidden;font-size:14.5px;line-height:1.62;letter-spacing:.06em}
.bp details{border-top:1px solid var(--rule)}.bp details:last-of-type{border-bottom:1px solid var(--rule)}.bp .fs,.bp div+details{margin-top:26px}
.bp summary{cursor:pointer;padding:11px 0;font-weight:600;letter-spacing:.08em;list-style:none;display:flex;justify-content:space-between}.bp summary::-webkit-details-marker{display:none}
.bp summary::after{content:"＋";color:var(--ink-soft);font-weight:400}.bp details[open]>summary::after{content:"－"}.bp details>div{padding:0 0 14px}.bp details h4:first-child{margin-top:4px}
.bp table{border-collapse:collapse;width:100%}.bp td{padding:3px 14px 3px 0;vertical-align:top;line-height:1.6;font-size:14.5px}.bp td:first-child{width:7em;white-space:nowrap;font-variant-numeric:tabular-nums}
.bp input:not([type=range]):not([type=checkbox]),.bp select,.bp textarea{font:14.5px var(--f);padding:6px 8px;border:1px solid var(--rule);border-radius:3px;background:var(--card);color:var(--ink);max-width:100%;box-sizing:border-box}.bp textarea{width:100%}.bp :is(input,select){accent-color:var(--seal)}
.bp .bf{display:flex;gap:8px;margin:8px 0;align-items:stretch}.bp .bf .g{flex:1;min-width:0}`; document.head.append(st); }
function openButler(page){ BNAV=[['home']]; if(page&&PANES[page]) BNAV.push([page]); bOpen=true; xuCome(); closeChoices(); bRender(); }
{ const b=document.createElement('button'); b.type='button'; b.id='pback'; b.textContent='‹'; b.setAttribute('aria-label',NT('ui.back',0)); $('#panel .ph').prepend(b); b.onclick=bBack; }
const bAt=()=>BNAV[BNAV.length-1];
function bGo(page,arg){ if(XU_PG.has(page)&&!NPC.xu.butler) xuCome(); bAt()[2]=$('#pbody').scrollTop; BNAV.push([page,arg,0]); bDir='slide'; bRender(true); }
function bBack(){ if(!panel.classList.contains('sub')&&BNAV.length>1) BNAV.pop(); bDir='slide back'; bRender(true); }
// a page's name: its own (PNAME), or h.pg.<page>
const PNAME={home:()=>HT2('h.title')}; const bName=(p,a)=>PNAME[p]?PNAME[p](a):HT2('h.pg.'+p);
let bDir='';
function bRender(moved){ const cur=bAt(), dir=moved?bIsOpen()||panel.classList.contains('sub')?bDir:'first':''; bDir=''; const top=moved||!bIsOpen()?cur[2]||0:$('#pbody').scrollTop;
  const body=openPanel(bName(cur[0],cur[1]),`<div class="bp ${dir}" id="bpane"${BNAV.length>1?' data-deep':''}></div>`), pane=body.querySelector('#bpane');
  try{ PANES[cur[0]](pane,cur[1]); }catch(e){ console.warn('butler',e); pane.textContent=String(e.message||e); } if(dir==='first') [...pane.children].forEach((c,i)=>c.style.setProperty('--i',Math.min(i,8))); body.scrollTop=top; }
// the panel is ours while one of these pages is in it
const bIsOpen=()=>panel.classList.contains('open')&&!!$('#bpane');
setInterval(()=>{ const o=bIsOpen(); if(bOpen&&!o) bClosedAt=Date.now(); bOpen=o; },500);
// n across: as many as there are up to three, unless told
const btns=(list,n)=>`<div class="bl" style="--n:${n||Math.max(1,Math.min(3,list.length))}">${list.map(([l],i)=>`<button type="button" data-b="${i}">${esc(l)}</button>`).join('')}</div>`;
const wire=(el,list)=>{ el.querySelectorAll('[data-b]').forEach(b=>{ const f=list[+b.dataset.b][1]; b.onclick=e=>{ e.preventDefault(); f(); }; }); };
// one block of buttons: returns html, wired after the pane is filled
function blk(pane,title,list,note,n){ const d=document.createElement('div'); d.innerHTML=(title?`<h4>${esc(title)}</h4>`:'')+(note?`<p class="meta">${esc(note)}</p>`:'')+btns(list,n); wire(d,list); pane.append(d); return d; }
// a line: what it is, what it says, what you can do about it ([label, fn, title] …)
function row(pane,name,html,acts=[]){ const d=document.createElement('div'); d.className='br'; d.innerHTML=(name?`<b>${esc(name)}</b>`:'')+`<span>${html}</span>`+(acts.length?`<i>${acts.map(([l],i)=>`<button type="button" class="t" data-b="${i}">${esc(l)}</button>`).join('')}</i>`:''); wire(d,acts); pane.append(d); return d; }
function para(pane,html){ const d=document.createElement('div'); d.innerHTML=html; pane.append(d); return d; }
// a group of lines, under a heading if it has one
function grp(pane,title){ if(title) pane.append(Object.assign(document.createElement('h4'),{textContent:title})); const g=document.createElement('div'); g.className='grp'; pane.append(g); return g; }
// a line that opens a page (or, without the arrow, does something at once): its name, how things stand, and a switch if there is something to switch
function nav(g,name,val,page,arg,sw){ const d=document.createElement('div'); d.className='nv'+(typeof page==='function'?' act':''); d.innerHTML=`<button type="button" class="go"><b>${esc(name)}</b><span class="v">${esc(val||'')}</span></button>`; d.firstChild.onclick=()=>typeof page==='function'?page():bGo(page,arg); if(sw) d.append(swi(name,...sw)); g.append(d); return d; }
function swi(name,on,set){ const i=Object.assign(document.createElement('input'),{type:'checkbox',className:'sw',checked:!!on}); i.setAttribute('role','switch'); i.setAttribute('aria-label',name); i.onchange=()=>set(i.checked); return i; }
// a line with a choice of two or three: [label, chosen, fn] …
function seg(g,name,opts){ const d=document.createElement('div'); d.className='br'; d.innerHTML=(name?`<b>${esc(name)}</b>`:'')+`<div class="sg">${opts.map(([l,on],i)=>`<button type="button" data-b="${i}" aria-pressed="${!!on}">${esc(l)}</button>`).join('')}</div>`; wire(d,opts.map(o=>[o[0],o[2]])); g.append(d); return d; }
const L8=k=>HT2(k).split(/[,，、]/);

/* ---- 報告 ---- */
function nState(n){ const S=L8('h.st'); if(n.mus) return HT2('music.st',n.mus==='play'?0:1); if(n.lie) return S[0]; if(n.look||n.pose==='ssit') return S[1]; if(n.follow) return S[2]; if(n.lead) return S[5]; if(n.errand) return S[3]; if(n.seated||n.pose==='dsit') return S[4];
  if(n.task&&TASKS[n.task]) return n.task; const z=npcZone(n); return z?NT('zone.'+z,0):placeName(n); }
const VIS=(()=>{ let o={}; try{ o=JSON.parse(localStorage.getItem('hkVisitors')||'{}'); }catch{} return o; })();
setInterval(()=>{ if(!window.__entered||typeof others==='undefined') return; const d=taipeiNow().day; if(VIS.day!==d){ VIS.day=d; VIS.names=[]; } let ch=false;
  for(const [,o] of others){ const nm=str(o.p.n,12); if(nm&&!VIS.names.includes(nm)){ VIS.names.push(nm); ch=true; } } if(ch) try{ localStorage.setItem('hkVisitors',JSON.stringify(VIS)); }catch{} },10000);
function houseStatus(){ const out=[]; try{ const s=bathSlot(taipeiNow().min), L=L8('h.hs.slot'); out.push(HF('h.hs.bath',{牌:s==='f'?L[0]:s==='m'?L[1]:L[2]},0)); }catch{}
  try{ const Sa=BATH.sauna; if(Sa&&BATH.sdoor&&BATH.sdoor.locked) out.push(HF('h.hs.sauna',{度:Math.round(Sa.T)},0)); }catch{}
  try{ const C=window.__cine; out.push(C&&C.S.p?HF('h.hs.cine',{片:C.S.ti||''},0):HT2('h.hs.cine',1)); }catch{}
  return out.filter(Boolean); }
function acctHtml(){ const lines=HT2('acct.list').split(/\n+/).map(s=>s.trim()).filter(Boolean); let sum=0;
  const rows=lines.map(l=>{ const m=/^(.*?)[\s　]+([\d,，.]+)\s*$/.exec(l); if(!m) return `<tr><td colspan="2">${esc(l)}</td></tr>`; const v=+m[2].replace(/[,，]/g,''); sum+=v||0; return `<tr><td>${esc(m[1])}</td><td style="text-align:right">${esc(m[2])}</td></tr>`; }).join('');
  return `<table>${rows}<tr><td style="border-top:1px solid var(--rule,#c9bfae)">${esc(HT2('acct.list',1)||'合計')}</td><td style="text-align:right;border-top:1px solid var(--rule,#c9bfae)">${sum.toLocaleString('en-US')}</td></tr></table>`; }
const PANES={};
// how things stand, for the lines of the first page
const blindsDown=()=>BLINDS.filter(b=>b.k>.5).length, doorsShut=()=>Object.keys(DOORS).filter(k=>!DOORS[k].open).length;
const online=()=>[...(typeof others!=='undefined'?others.values():[])].map(o=>str(o.p.n,12)||'訪客');
const showLine=()=>{ const S=HOUSE.show, C=window.__cine; if(!S||!C) return ''; const f=C.FILMS[S.fi]; return HF('h.v.show',{片:f?f.title:'',時:hhmm(((taipeiNow().min+(S.at-Date.now())/60000)%1440+1440)%1440)},0); };
const readLeft=()=>REM.read&&REM.read>Date.now()?Math.ceil((REM.read-Date.now())/60000):0;
const remNext=()=>{ const T=taipeiNow(), x=REM.list.find(r=>r.done!==T.day&&r.at>=hhmm(T.min)); return x?x.at+' '+x.t:''; };
PANES.home=pane=>{ const T=taipeiNow(), C=calInfo(), wd='日一二三四五六'[T.dow%7]; let w=''; try{ if(WX&&WX.label) w=WX.label+(WX.temp!=null?' '+Math.round(WX.temp)+'°C':''); }catch{}
  const f=festOf(0), red=T.dow%7===0||f.length;   // Sundays and festivals in red, as on a calendar
  para(pane,`<b>${hhmm(Math.floor(T.min))}</b><span${red?' class="red"':''}>${C.Mo} 月 ${C.Dd} 日　星期${wd}</span><span>${esc(calLine().split('・').pop())}</span>${w?`<span>${esc(w)}</span>`:''}${f.length?`<span class="red">${esc(HF('h.fest.today',{節:f.join('、')},0))}</span>`:''}`).className='now';
  // what is asked for most: this room's light, tea, the two boys
  const here=planRoomAt(), q=para(pane,''), quick=(l,v,fn,on)=>{ const b=document.createElement('button'); b.type='button'; b.innerHTML=`${esc(l)}<small>${esc(v)}</small>`; if(fn) b.onclick=fn; else b.disabled=true; if(on!=null) b.setAttribute('aria-pressed',!!on); q.append(b); return b; }; q.className='qk';
  quick(HT2('h.q.light'),here?HT2('h.q.lit',planLit(here)?0:1):HT2('h.q.light',1),here&&(()=>{ planSet([here],planLit(here)?0:1); bRender(); }),here?planLit(here):null);
  quick(HT2('h.q.tea'),HT2('h.q.tea',1),()=>{ teaFetch('chun'); closePanel(); });
  for(const id of ['fu','lai']){ const n=NPC[id]; quick(n.follow?HT2('h.q.back').replace('{名}',npcName(id)):String(NT('kid.callL')).replace('{名}',npcName(id)),nState(n),()=>{ callKid(id); bRender(); },n.follow).lastChild.dataset.st=id; }
  const M=nextMeal(), left=readLeft(), s=doorsShut(), names=HT2('h.sec').split(/[,，]/), sec=i=>{ const d=para(pane,`<h4>${esc(names[i]||'')}</h4><div></div>`); d.className='sec4'; return d.lastChild; }, to=(g,p,v)=>nav(g,bName(p),v||'',p), away=(g,p,v,fn)=>nav(g,bName(p),v,()=>{ closePanel(); fn(); });
  const a=sec(0); to(a,'light',HF('h.v.light',{間:window.__litRooms()},0)); to(a,'doors',s?HF('h.v.doors',{關:s},0):HT2('h.v.doors',1)); to(a,'sky',WX.label);
  const b=sec(1); to(b,'staff',HOUSE.gather?HT2('h.v.gather'):''); to(b,'food',`${MEALN[M.k]} ${hhmm(M.at)}`); to(b,'lead',NPC.xu.lead?HT2('h.v.lead'):''); to(b,'fun',showLine());
  const c=sec(2); away(c,'heart','J',()=>bookOpen(true)); away(c,'map','N',()=>window.__tmap.show()); to(c,'books'); to(c,'plan',left?HF('h.m.readLeft',{分:left},0):remNext()); to(c,'me',myName);
  const d=sec(3); to(d,'news'); to(d,'here',$('#pc').textContent); to(d,'set'); };

/* ---- 近況 ---- */
PANES.news=pane=>{ const T=taipeiNow(), Lb=L8('h.r.labels'), on=online(), seen=(VIS.day===T.day?VIS.names:[]).filter(n=>!on.includes(n)), g=grp(pane);
  row(g,Lb[5],(on.length?esc(on.join('、'))+'<span class="meta">　'+esc(HT2('h.r.online'))+'</span>':seen.length?'':esc(HT2('h.r.none')))+(seen.length?`<span class="meta">${on.length?'<br>':''}${esc(HT2('h.r.earlier'))}${esc(seen.join('、'))}</span>`:''));
  row(g,Lb[4],houseStatus().map(esc).join('<br>'));
  const up=[]; for(let k=1;k<=7&&!up.length;k++){ const x=festOf(k); if(x.length) up.push(HF('h.fest.soon',{天:k,節:x.join('、')},0)); } if(up.length) row(g,HT2('h.r.fest'),esc(up[0]));
  nav(g,Lb[6],'','lesson'); nav(g,Lb[7],'','acct');
  if(EVENTS.length){ const e=grp(pane,HT('hud.just')); for(const v of EVENTS) row(e,hhmm(tpMin(v.t)),esc(v.s)); }
  const L=newPosts().slice(0,3); if(L.length){ const p=grp(pane,HT2('h.posts')); for(const o of L) nav(p,o.p.title,'',()=>{ closePanel(); openReader(o.i); }).classList.add('long'); } };
PNAME.lesson=()=>L8('h.r.labels')[6]; PNAME.acct=()=>L8('h.r.labels')[7];
PANES.lesson=pane=>{ const g=grp(pane), T=taipeiNow(); row(g,npcName('fu'),esc(HT2('lesson.'+T.dow,0))); row(g,npcName('lai'),esc(HT2('lesson.'+T.dow,1))); };
PANES.acct=pane=>{ para(pane,acctHtml()); };

/* ---- 帶路 ---- */
// a name is enough here: he says what the place is when you get there (and it shows when the mouse rests on it)
const plList=g=>PLACES.filter(p=>p.g===g);
PANES.lead=pane=>{ const n=NPC.xu;
  blk(pane,'',[n.lead?[HT2('h.tour.btn',1),()=>{ leadEnd(true); bRender(); }]:[HT2('h.tour.btn',0),tourStart]],HT2('h.tour.note'));
  const g=grp(pane); for(let i=1;i<=5;i++) if(plList(i).length) nav(g,HT2('pl.g'+i),'','wing',i); };
PNAME.wing=i=>HT2('pl.g'+i);
PANES.wing=(pane,i)=>{ const g=grp(pane); for(const p of plList(i)) nav(g,plName(p.id),'',()=>{ closePanel(); leadTo(p.id); }).title=plIntro(p.id); };

/* ---- 人手：叫人、集合、獎賞 ---- */
function callOne(id){ const k=NPC[id]; if(!k) return; if(id==='fu'||id==='lai'){ if(!k.follow) callKid(id); return; }
  if(k.look||k.pose==='ssit'){ npcSay('xu',HF('h.call.bath',{名:npcName(id)})); return; }
  npcSay('xu',HF('h.call.go',{名:npcName(id)}));
  setTimeout(()=>doErrand(k,[{to:()=>nearMe(1.2),face:()=>ME,dur:45000,on:m=>{ sayK(m.id,'ui.o.come'); }}]),1200); }
// everyone's portrait (vr/face-<id>.jpg, 192 px, taken of the figure itself); for whom there is none, a round stamp: a character of the name on a colour of their own
const STAMP={yu:'#7d5a6d',xu:'#33454f',chun:'#b0626d',shui:'#5b7048',huo:'#a4553a',cai:'#3f6a8a',li:'#927137',he:'#3f7d74',fu:'#5d5a88',lai:'#8a6a52',wu:'#6b6e5e'};
const stampOf=id=>{ const nm=npcName(id); return `<span class="st" style="--c:${STAMP[id]||'#6e6866'}" aria-hidden="true">${esc([...nm.replace(/^[阿小老]/,'')][0]||'')}<img src="face-${id}.jpg" alt="" onerror="this.remove()"></span>`; };
PANES.staff=pane=>{ const G=HOUSE.gather;
  blk(pane,'',[[HT2('h.g.btn',G?1:0),()=>{ G?(hAct({gather:null}),bRender()):gatherStart(); }],
    [HT2('h.call.back'),()=>{ for(const x of NPCS){ const k=NPC[x.id]; if(x.id!=='xu'&&k.errand&&!k.lead&&!k.gather){ k.errand=false; k.busyUntil=0; k.prop=null; } if(k.follow&&(x.id==='fu'||x.id==='lai')) callKid(x.id); } npcSay('xu',HF('h.call.done')); bRender(); }]],G?HF('h.g.now',{人:G.by||''},0):'');
  nav(grp(pane),bName('chores'),'','chores');
  // each with what they are at, what comes next, and a button to call them over (the boys stay until they are sent back)
  const g=grp(pane); for(const x of NPCS){ if(x.troupe) continue; const id=x.id, n=NPC[id], kid=id==='fu'||id==='lai', nx=x.ext||n.follow?null:planNext(id), d=nav(g,npcName(id),'','who',id); d.classList.add('pp');
    d.firstChild.innerHTML=`${stampOf(id)}<span><b>${esc(npcName(id))}</b><small><span data-st="${id}">${esc(nState(n))}</span>${nx?'　'+esc(HT2('h.next').replace('{時}',nx[0]).replace('{事}',nx[1])):''}</small></span>`;
    if(id!=='xu'&&!x.ext){ const b=document.createElement('button'), on=kid&&n.follow; b.type='button'; b.className='c'+(on?' on':''); b.textContent=HT2('h.call.s',on?1:0); b.setAttribute('aria-label',b.textContent+' '+npcName(id)); b.onclick=()=>{ on?callKid(id):callOne(id); if(kid) bRender(); else { b.textContent=HT2('h.call.ing'); b.disabled=true; } }; d.append(b); } } };
// the lines of somebody's day, [from–to, what]; and the one that comes next
const planOf=id=>String(NT('plan.'+id)||HT2('h.d.usual')).split(/[、\n]+/).map(l=>/^(\d[\d:]*(?:[-–]\d[\d:]*)?)\s*(.+)$/.exec(l.trim())||[0,'',l.trim()]).filter(m=>m[2]);
const startOf=p=>{ const m=/^(\d+):(\d+)/.exec(p[1]); return m?+m[1]*60+ +m[2]:-1; };
function planNext(id){ const now=taipeiNow().min; let best=null; for(const p of planOf(id)){ const t=startOf(p); if(t>now&&(!best||t<startOf(best))) best=p; } return best&&[hhmm(startOf(best)),best[2]]; }
// one of them: call, the day's work, a word of praise
PNAME.who=id=>npcName(id);
PANES.who=(pane,id)=>{ const x=NPCS.find(n=>n.id===id), q=RW[id]||{p:0,r:0}, plan=x.ext?[]:planOf(id);
  const d=para(pane,`<div style="display:flex;align-items:center;gap:16px;margin-bottom:14px">${stampOf(id).replace('"st"','"st big"')}<span data-st="${id}">${esc(nState(NPC[id]))}</span></div>`);
  const n=NPC[id], kid=id==='fu'||id==='lai';   // the pages stay with you until you send them back; 阿恩 fetches tea while you sit
  if(id!=='xu'&&!x.ext) blk(pane,'',[kid&&n.follow?[String(NT('kid.callL',1)).replace('{名}',npcName(id)),()=>{ callKid(id); bRender(); }]:[HT2('h.call.btn'),()=>{ callOne(id); bRender(); }],...(id==='lai'&&n.follow&&ME.seat>=0&&!n.teaRun?[[NT('lai.teaL'),()=>{ teaRun(); bRender(); }]]:[])]);
  blk(pane,'',[[HT2('h.rw.p'),()=>{ reward(id,'p'); bRender(); }],[HT2('h.rw.r'),()=>{ reward(id,'r'); bRender(); }]],q.p||q.r?HF('h.rw.count',{表揚:q.p,紅包:q.r},0):'');
  const line=p=>p[1]?`<tr><td class="meta">${esc(p[1])}</td><td>${esc(p[2])}</td></tr>`:`<tr><td colspan="2">${esc(p[2])}</td></tr>`, nx=plan.length&&planNext(id);
  if(nx) row(grp(pane),HT2('h.next2'),esc(nx[0]+'　'+nx[1])); if(plan.length) para(pane,`<details><summary>${esc(HT2('h.who.plan'))}</summary><div><table>${plan.map(line).join('')}</table></div></details>`); };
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
  present.forEach((id,i)=>{ const n=NPC[id], z=courtAxis+(i-(present.length-1)/2)*.72, s=plSpot({x:cx+(yard?0:1.4),z}); n.follow=false;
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
const mealOld=()=>{ const T=taipeiNow(); return Object.fromEntries(Object.entries(HOUSE.movr).filter(([k])=>k.startsWith(T.day))); };
PANES.food=pane=>{ const nx=nextMeal();
  const t=grp(pane,HT2('h.f.tea')); nav(t,HT2('h.f.teaMe'),'',()=>{ teaFetch('chun'); closePanel(); }); nav(t,HT2('h.f.teaRoom'),'',teaRoom);
  // what has a form to fill in gets a page of its own
  FOOD_EXTRA.forEach((f,i)=>{ try{ const t=document.createElement('div'); f(t); const h=t.querySelector('h4'); if(h&&t.querySelector('select,input')) nav(grp(pane),h.textContent,'','foodx',i); else pane.append(t); }catch(e){ console.warn(e); } });
  const g=grp(pane,HT2('dine.today')); for(const M of MEALS) nav(g,MEALN[M.k],hhmm(M.at)+(nx.k===M.k&&nx.at>=taipeiNow().min?'　'+HT2('h.v.next'):''),'meal',M.k); };
PNAME.foodx=i=>{ const t=document.createElement('div'); try{ FOOD_EXTRA[i](t); }catch{} const h=t.querySelector('h4'); return h?h.textContent:HT2('h.pg.food'); };
PANES.foodx=(pane,i)=>{ const t=document.createElement('div'); FOOD_EXTRA[i](t); t.querySelector('h4')?.remove(); pane.append(t); };
// one meal: the dishes, written downwards as on a menu; the master may change it before it is served
PNAME.meal=k=>MEALN[k];
PANES.meal=(pane,k)=>{ const T=taipeiNow(), M=MEALS.find(m=>m.k===k), key=T.day+k, alt=HT2('menu.alt').split(/\n+/).map(s=>s.trim()).filter(Boolean);
  para(pane,`<ul>${String(menuOf(T.dow,k)||'').split(/[、，,]/).map(x=>x.trim()).filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`).className='ml';
  const set=v=>{ const mo=mealOld(); if(v==null) delete mo[key]; else mo[key]=v; hAct({movr:mo}); if(v!=null) sayK('xu','h.f.ok'); bRender(); };
  if(HOUSE.movr[key]) blk(pane,'',[[HT2('h.f.reset'),()=>set(null)]]);
  if(!alt.length||M.at<=T.min-10) return; const g=grp(pane,HT2('h.f.change')); for(const a of alt) nav(g,a,'',()=>set(a)).classList.add('long'); };
function teaRoom(){ errandSay('chun'); doErrand(NPC.chun,[{to:P(10.4,-2.2),face:P(10.4,-4.5),act:'load',dur:5000},{to:()=>NP.tea,act:'unload',dur:5000,on:m=>{ if(near(m,9)) sayK('chun','h.f.teaDone'); }}]); closePanel(); }

/* ---- 宅務 ---- */
window.__blindAll=on=>{ try{ BLINDS.forEach((b,i)=>{ if(b.cine&&window.__cine&&window.__cine.S.p) return; const want=on?1:0; b.on=want; b.v++; b.id=MY_PID; b.at=wallNow(); b.ok=false; NET.bcast&&NET.bcast({k:'blind',o:'set',i,on:want,v:b.v,id:b.id,at:b.at}); }); }catch(e){ console.warn(e); } };
const PATROL=[P(50.2,9.8),P(39.2,9.8),P(29.4,9.8),P(20,9.8),P(9.8,9.8),P(.4,9.8),P(-3,19.9),P(9.0,-1.8),P(9.4,20.9),P(39.2,9.8)];
function patrolNow(){ const n=NPC.xu; if(n.lead) leadEnd(false); n.butler=0; npcSay('xu',HF('h.h.patrol')); doErrand(n,PATROL.map(p=>({to:p,act:'idle',dur:5000}))); }
PANES.doors=(pane)=>{ const done=()=>{ sayK('xu','h.h.ok'); setTimeout(()=>{ if(bIsOpen()&&bAt()[0]==='doors') bRender(); },400); }, g=grp(pane), dn=blindsDown(), up=BLINDS.length-dn, sh=doorsShut(), op=Object.keys(DOORS).length-sh;
  seg(g,HT2('h.h.blind'),[[HT2('h.h.up'),!dn,()=>{ window.__blindAll(0); done(); }],[HT2('h.h.down'),!up,()=>{ window.__blindAll(1); done(); }]]);
  seg(g,HT2('h.h.doors'),[[HT2('h.h.open'),!sh,()=>{ for(const k in DOORS) if(!DOORS[k].open) toggleDoor(k); done(); }],[HT2('h.h.shut'),!op,()=>{ for(const k in DOORS) if(DOORS[k].open&&k!=='dcine'&&k!=='dcls') toggleDoor(k); done(); }]]);
  para(pane,`<p class="meta">${esc(HF('h.hs.blind',{下:dn,上:up},0))}<br>${esc(sh?HF('h.hs.door',{關:sh},0):HT2('h.hs.door',1))}</p>`); };
PANES.chores=(pane)=>{ const done=()=>bBack(), g=grp(pane); [
    [HT2('h.h.light'),()=>{ errandSay('fu'); doErrand(NPC.fu,TASKS.點燈.spots.map(p=>({to:p,act:'blind',dur:4000}))); }],
    [HT2('h.h.sweep'),()=>{ errandSay('he'); doErrand(NPC.he,[{to:()=>nearMe(1.6),act:'sweep',dur:40000}]); }],
    [HT2('h.h.sweepTea'),()=>{ errandSay('he'); doErrand(NPC.he,TASKS.茶室.spots.map(p=>({to:p,act:'sweep',dur:20000}))); }],
    [HT2('h.h.sweepLib'),()=>{ errandSay('fu'); doErrand(NPC.fu,TASKS.撣塵.spots.map(p=>({to:p,act:'sweep',dur:15000}))); }],
    [HT2('h.h.sheet'),()=>{ errandSay('li'); doErrand(NPC.li,TASKS.換床單.spots.map(p=>({to:p,act:'load',dur:9000}))); }],
    [HT2('h.h.flower'),()=>{ errandSay('shui'); doErrand(NPC.shui,[{to:NP.garden,act:'prune',dur:4000},{to:P(-4.5,21.5),prop:'flowers',act:'unload',drop:true,dur:3000},{to:P(3,1),act:'unload',dur:3000},{to:()=>ZT.flower,face:P(-13.275,10.8),act:'prune',dur:4000}]); }],
    [HT2('h.h.fix'),()=>{ errandSay('cai'); doErrand(NPC.cai,[{to:()=>nearMe(1.6),prop:'tools',act:'prep',dur:30000}]); }],
    [HT2('h.h.mail'),()=>{ errandSay('yu'); doErrand(NPC.yu,[{to:P(3,1),prop:'mail',act:'unload',drop:true,dur:3000},{to:NP.gate,dur:1000}]); }],
    [HT2('h.h.patrol0'),()=>{ closePanel(); patrolNow(); }],
    [HT2('h.gu.gate'),()=>{ const n=NPC.xu; if(n.lead) leadEnd(false); n.butler=0; closePanel(); npcSay('xu',HF('h.gu.go')); greeted.clear(); doErrand(n,[{to:P(50.6,10.8),face:P(55,9.8),act:'idle',dur:10*60000,on:k=>{ k.greet=Date.now()+10*60000; }}]); }]].forEach(([l,f])=>nav(g,l,'',()=>{ f(); if(bIsOpen()) done(); })); };

/* ---- 作息 ---- */
function dayTable(pane){ pane=para(pane,`<table>`+[[HT2('h.d.wake'),DAY.wake],[MEALN.b,MEALS[0].at],[MEALN.l,MEALS[1].at],[MEALN.d,MEALS[2].at],[HT2('h.d.wf'),DAY.wf],[MEALN.n,MEALS[3].at],[HT2('h.d.wm'),DAY.wm],[HT2('h.d.sleep'),DAY.sleep]].sort((a,b)=>(a[1]-DAY.wake+1440)%1440-(b[1]-DAY.wake+1440)%1440).map(([a,m])=>`<tr><td>${esc(a)}</td><td>${hhmm(((m%1440)+1440)%1440)}</td></tr>`).join('')+`</table><p class="meta">${esc(HF('h.d.kids',{起:hhmm(KIDS.wake),睡:hhmm(KIDS.sleep)},0))}</p>`); }
// tonight only: a later or an earlier night, a later morning
PANES.night=(pane)=>{ const s=HOUSE.sched, now=Date.now(), cur=[now<s.slU&&s.sl?HF('h.d.slNote',{分:Math.abs(s.sl),早晚:s.sl>0?HT2('h.d.late',0):HT2('h.d.late',1)},0):'',now<s.wkU&&s.wk?HF('h.d.wkNote',{分:s.wk},0):''].filter(Boolean).join('');
  const set=ch=>()=>{ hAct({sched:Object.assign({},HOUSE.sched,ch)}); sayK('xu','h.d.ok'); bRender(); };
  blk(pane,'',[[HT2('h.d.early'),set({sl:-30,slU:untilMorning()})],[HT2('h.d.sl',0),set({sl:30,slU:untilMorning()})],[HT2('h.d.sl',1),set({sl:60,slU:untilMorning()})],[HT2('h.d.wk'),set({wk:30,wkU:untilMorning()})]].concat(cur?[[HT2('h.d.reset'),set({sl:0,slU:0,wk:0,wkU:0})]]:[]),cur||HT2('h.d.change'),2); para(grp(pane,HT2('h.d.house')),''); dayTable(pane.lastChild); };

/* ---- 待客 ---- */
const greeted=new Set();
setInterval(()=>{ const n=NPC.xu; if(!n||!n.greet) return; if(Date.now()>n.greet){ n.greet=0; n.errand=false; n.busyUntil=0; return; }
  for(const [,o] of (typeof others!=='undefined'?others:[])){ const p=o.av.g.position, nm=str(o.p.n,12)||'訪客'; if(!greeted.has(nm)&&Math.hypot(p.x-n.x,p.z-n.z)<4){ greeted.add(nm); npcFace(n,{x:p.x,z:p.z}); npcSay('xu',HF('h.gu.hi',{名:nm},Math.random()<.5?0:1)); } } },1000);

/* ---- 電影院: a film at a set time; the household comes to watch ---- */
let SH=null;   // this browser's run of the shared showing
function showEnd(){ if(!SH) return; for(const id of SH.ids){ const n=NPC[id]; if(n&&n.cineW){ n.cineW=false; if(n.sSi>=0) npcStand(n,SEATS[n.sSi].ap); n.errand=false; n.busyUntil=0; n.act='idle'; } } SH=null; }
setInterval(()=>{ const S=HOUSE.show, now=Date.now(); if(!S){ if(SH) showEnd(); return; } const C=window.__cine; if(!C) return;
  if(!SH||SH.at!==S.at){ showEnd(); SH={at:S.at,called:false,started:false,ids:[]}; }
  if(!SH.called&&now>=S.at-5*60000){ SH.called=true; const f=C.FILMS[S.fi]; note(HF('h.c.soon',{片:f?f.title:''},0),6000); if(near(NPC.xu,12)) npcSay('xu',HF('h.c.soon',{片:f?f.title:''},1));
    // the household takes the back seats first and leaves one for every guest in the house and one more
    const seats=SEATS.map((s,i)=>(s.kind==='cine'||s.kind==='cine2')?i:-1).filter(i=>i>=0).reverse(); seats.length=Math.max(0,seats.length-((typeof others!=='undefined'?others.size:0)+2));
    for(const d of NPCS){ const n=NPC[d.id]; if(d.ext||n.lie||n.look||n.follow||n.lead||n.tl||n.gather||n.pose==='ssit') continue; const si=seats.find(i=>i!==ME.seat&&!occupied(i)&&!Object.values(NPC).some(m=>m.sSi===i)); if(si==null) break;
      leaveSpot(n); n.errand=true; n.cineW=true; n.task=null; n.next=null; n.carry=null; SH.ids.push(d.id); seatAt(n,si,'bedsit',Infinity); } }
  if(!SH.started&&now>=S.at){ SH.started=true; const f=C.FILMS[S.fi]; if(f&&hRank()===0&&!(C.S.p&&C.S.u===f.url)) C.act({u:f.url,ti:f.title,sb:f.subs,p:true,t:0,lt:'film',lv:1}); }
  if(SH.started&&now>S.at+90000&&!C.S.p){ if(!SH.idle) SH.idle=now; if(now-SH.idle>60000&&hRank()===0) hAct({show:null}); } else SH.idle=0;
  if(now>S.at+4*3600000&&hRank()===0) hAct({show:null}); },2000);
PANES.cine=(pane)=>{ const C=window.__cine, FL=C?C.FILMS:[], S=HOUSE.show;
  if(S){ const f=FL[S.fi]; para(pane,`<p>${esc(HF('h.c.set',{片:f?f.title:'',時:hhmm(((taipeiNow().min+(S.at-Date.now())/60000)%1440+1440)%1440),人:S.by||''},0))}</p>`); blk(pane,'',[[HT2('h.c.cancel'),()=>{ hAct({show:null}); bRender(); }]]); }
  if(!FL.length){ para(pane,`<p class="meta">${esc(HT2('h.c.none'))}</p>`); return; }
  const d=para(pane,`<div class="bf"><select id="bcf" class="g" aria-label="${esc(HT2('h.c.pick'))}">${FL.map((f,i)=>`<option value="${i}">${esc(f.title)}</option>`).join('')}</select><input id="bct" type="time" aria-label="${esc(HT2('h.c.when'))}" value="${hhmm(Math.ceil((taipeiNow().min+10)/5)*5%1440)}"></div>`);
  blk(pane,'',[[HT2('h.c.go'),()=>{ const fi=+d.querySelector('#bcf').value, v=d.querySelector('#bct').value, m=/^(\d{1,2}):(\d{2})/.exec(v); if(!m) return; let dm=(+m[1]*60+ +m[2])-taipeiNow().min; if(dm<-1) dm+=1440;
      hAct({show:{fi,at:Date.now()+Math.max(0,dm)*60000,by:myName}}); sayK('xu','h.c.ok'); bRender(); }],
    [HT2('h.c.now'),()=>{ const fi=+d.querySelector('#bcf').value; hAct({show:{fi,at:Date.now()+5*60000,by:myName}}); sayK('xu','h.c.ok'); bRender(); }]]); para(pane,`<p class="meta">${esc(HT2('h.c.note'))}</p>`); };

/* ---- 提醒、讀書計時、記事 (this browser only) ---- */
const REM=(()=>{ let o={}; try{ o=JSON.parse(localStorage.getItem('hkRemind')||'{}'); }catch{} o.list=o.list||[]; return o; })();
const remSave=()=>{ try{ localStorage.setItem('hkRemind',JSON.stringify(REM)); }catch{} };
function xuTell(text){ note(npcName('xu')+'：'+text,8000); const n=NPC.xu; if(n&&!n.look&&!n.lead&&!n.gather&&Math.hypot(ME.x-n.x,ME.z-n.z)<60&&!(ME.x>53.4)){ xuCome(); setTimeout(()=>npcSay('xu',text),Math.min(9000,Math.hypot(ME.x-n.x,ME.z-n.z)*700)); } }
setInterval(()=>{ if(!window.__entered) return; const T=taipeiNow(), now=Date.now(); let ch=false;
  for(const r of REM.list){ if(r.done===T.day) continue; const [h,mi]=r.at.split(':').map(Number), m=h*60+mi; if(T.min>=m&&T.min<m+3){ r.done=T.day; ch=true; xuTell(HF('h.m.say',{事:r.t},0)); } }
  if(REM.read&&now>=REM.read){ const mins=REM.readMin||0; REM.read=0; ch=true; xuTell(HF('h.m.readDone',{分:mins},0)); }
  if(ch){ remSave(); if(bIsOpen()&&['plan','rem','read'].includes(bAt()[0])&&!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#bpane'))) bRender(); } },10000);
PANES.plan=pane=>{ const g=grp(pane), left=readLeft(); nav(g,bName('rem'),remNext(),'rem'); nav(g,bName('read'),left?HF('h.m.readLeft',{分:left},0):'','read'); nav(g,bName('note'),String(REM.note||'').trim().split('\n')[0],'note');
  nav(g,bName('night'),HF('h.v.night',{時:hhmm(((DAY.sleep%1440)+1440)%1440)},0),'night'); };
PANES.rem=pane=>{ if(REM.list.length){ const g=grp(pane); REM.list.forEach((x,i)=>row(g,x.at,esc(x.t),[[HT2('h.m.del'),()=>{ REM.list.splice(i,1); remSave(); bRender(); }]])); }
  const d=para(pane,`<form class="bf"><input id="brt" type="time" aria-label="${esc(bName('rem'))}" value="${hhmm(Math.ceil((taipeiNow().min+30)/5)*5%1440)}"><input id="brx" class="g" type="text" maxlength="40" placeholder="${esc(HT2('h.m.ph'))}"><button class="b">${esc(HT2('h.m.add'))}</button></form>`);
  d.querySelector('form').onsubmit=e=>{ e.preventDefault(); const at=d.querySelector('#brt').value, t=d.querySelector('#brx').value.trim(); if(!/^\d{1,2}:\d{2}/.test(at)||!t) return; REM.list.push({at:at.slice(0,5),t}); REM.list.sort((a,b)=>a.at<b.at?-1:1); remSave(); sayK('xu','h.m.ok'); bRender(); }; };
PANES.read=pane=>{ const left=readLeft(); blk(pane,'',left?[[HT2('h.m.readStop'),()=>{ REM.read=0; remSave(); bRender(); }]]:[25,45,60,90].map(m=>[m+' '+HT2('h.m.min'),()=>{ REM.read=Date.now()+m*60000; REM.readMin=m; remSave(); sayK('xu','h.m.readGo'); bRender(); }]),left?HF('h.m.readLeft',{分:left},0):'',left?1:2); };
PANES.note=pane=>{ para(pane,`<textarea id="bnote" rows="12">${esc(REM.note||'')}</textarea><p class="meta">${esc(HT2('h.m.note'))}</p>`).querySelector('#bnote').oninput=ev=>{ REM.note=ev.target.value.slice(0,4000); remSave(); }; };
/* ---- 影音 ---- */
PANES.fun=pane=>{ nav(grp(pane),bName('cine'),showLine(),'cine'); const L=window.__music?window.__music.buttons():[]; if(L.length){ const g=grp(pane,HT2('h.v.music')); for(const [l,f] of L) nav(g,l,'',f); } };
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

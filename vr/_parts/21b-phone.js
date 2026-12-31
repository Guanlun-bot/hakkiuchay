// {% raw %}
/* ================= 手機與平板的操作 =================
   Not the computer's keys drawn on glass. The left thumb pushes a stick, the right hand slides to look; a tap on the floor walks there,
   a tap on a person or a thing goes up to it and uses it. One button by the right thumb says what can be done just now (交談, 入座, 開門,
   起身 …) and is gone when there is nothing. 去哪裡 takes you to a room or to somebody. What is said comes up as a sheet from below.
   Everything here is inside if(POCKET): a computer never sees it. POCKET is settled in index.html (window.__phone; ?phone=1 tries it on a computer).
   Words: look › pk.*  */
if(POCKET){
{ const css=document.createElement('style'); css.textContent=`
html.phone{--sl:env(safe-area-inset-left,0px);--sr:env(safe-area-inset-right,0px);--st:env(safe-area-inset-top,0px);--sb:env(safe-area-inset-bottom,0px);--talk:0px}
html.phone,html.phone body{position:fixed;inset:0;width:100%;overscroll-behavior:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:manipulation;-webkit-text-size-adjust:100%}
html.phone input,html.phone textarea{-webkit-user-select:text;user-select:text}
html.phone kbd,html.phone #npchint,html.phone #menuBtn,html.phone #hud-tr{display:none!important}
.pk{position:fixed;z-index:12;font-family:var(--f);transition:opacity .25s,visibility .25s}
.pk button,#handbar button{font:16px/1.2 var(--f);color:#f6f1e6;background:rgba(var(--ink-c),.74);border:1px solid rgba(240,228,205,.28);border-radius:4px;min-height:44px;padding:0 16px;letter-spacing:.06em;touch-action:manipulation}
.pk button:active,#handbar button:active{background:#f6f1e6;color:#15110f}
#pktop{left:calc(12px + var(--sl));right:calc(12px + var(--sr));top:calc(10px + var(--st));display:flex;gap:8px;pointer-events:none}
#pktop button{pointer-events:auto}#pktop i{flex:1}
#pkright{right:calc(16px + var(--sr));bottom:calc(26px + var(--sb));display:flex;flex-direction:column;align-items:flex-end;gap:10px;pointer-events:none;max-width:62vw}
#pkright button{pointer-events:auto}#pkright [hidden]{display:none!important}
#pkright .do{order:9;min-height:62px;min-width:92px;padding:0 22px;font-size:19px;font-weight:600;border-color:rgba(217,185,138,.75);background:rgba(var(--ink-c),.86)}
#pkright .up{order:8}
#pkright .fl{order:7;display:flex;gap:8px}
#pkstick{left:0;top:0;width:116px;height:116px;margin:-58px 0 0 -58px;border-radius:50%;border:1.5px solid rgba(246,241,230,.5);background:rgba(var(--ink-c),.2);pointer-events:none;opacity:.55}
#pkstick.on{opacity:1;transition:none}#pkstick.run{border-color:#d9b98a}
#pkstick b{position:absolute;left:50%;top:50%;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;background:rgba(246,241,230,.72)}
body.dtalk .pk,body.telling .pk,body.planview .pk,body:has(#panel.open) .pk,body:has(#chatwrap.typing) .pk,body:has(#tmap.on) .pk,body:has(#gate:not(.hide)) .pk{opacity:0;visibility:hidden}
body.dbar #pkstick{opacity:0}
/* in the hand, and what just happened */
html.phone #handbar{position:static;order:1;align-items:flex-end}
html.phone #handbar>div{background:none;padding:0;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:flex-end;font-size:15px}
html.phone #handbar>div.hide,html.phone #handbar>#foodbar:not(.on){display:none}
html.phone #evs{top:calc(64px + var(--st));right:calc(12px + var(--sr));max-width:min(420px,78vw)}
html.phone #evs div{padding:7px 12px 7px 22px;font-size:15px}
html.phone body:is(.planview,:has(#panel.open),:has(#tmap.on)) #npcsub{visibility:hidden}
html.phone #npcsub{bottom:calc(112px + var(--sb));width:max-content;max-width:min(560px,92vw);padding:8px 26px;font-size:16.5px}
@media (orientation:portrait){ html.phone #npcsub{bottom:calc(196px + var(--sb))} }
html.phone #timer{top:calc(64px + var(--st))}
html.phone #timer .clk{font-size:26px}html.phone #timer button{min-height:40px}
html.phone #voice-hud{top:120px;right:calc(12px + var(--sr))}
/* the talk: a sheet from below, the answers under the words, each as tall as a thumb */
html.phone #dbar{pointer-events:auto;bottom:var(--talk);padding:46px calc(18px + var(--sr)) calc(10px + var(--sb)) calc(18px + var(--sl))}
html.phone body:has(#npcbox[style*=block]) #dbar{padding-bottom:4px}
html.phone #dbar .l,html.phone #dstory .l{font-size:18px;line-height:1.7}
html.phone #dbar .k,html.phone #dstory .k{gap:8px;margin-top:6px}
html.phone #dbar .k span,html.phone #dstory .k span{pointer-events:auto;min-height:40px;display:flex;align-items:center;padding:0 14px;border:1px solid rgba(240,228,205,.26);border-radius:4px;color:var(--hud-ink);font-size:15px}
html.phone #npcbox,html.phone #npcbox.songs,html.phone #npcbox.songs.pno{left:0;right:0;bottom:0;width:auto;max-width:none;max-height:40vh;padding:2px calc(10px + var(--sr)) calc(12px + var(--sb)) calc(10px + var(--sl));background:rgba(var(--ink-c),.96);-webkit-mask-image:none;mask-image:none;touch-action:pan-y;overscroll-behavior:contain}
html.phone #npcbox button,html.phone #npcbox.songs button,html.phone #dstory .c button{min-height:46px;align-items:center;font-size:17px;line-height:1.45;padding:8px 10px;border-left:0;border-top:1px solid rgba(240,228,205,.14);touch-action:pan-y}
html.phone #npcbox button:hover,html.phone #dstory .c button:hover{background:none;color:var(--hud-ink)}
html.phone #npcbox button:active,html.phone #dstory .c button:active{background:rgba(201,72,78,.3)}
html.phone #npcbox em{width:8em}
html.phone #dact{left:0;right:0;bottom:0;transform:none;width:auto;grid-template-columns:1fr 1fr;gap:0;pointer-events:auto;background:rgba(var(--ink-c),.96);padding:4px 10px calc(12px + var(--sb))}
html.phone #dact button{justify-self:stretch!important;text-align:left;background:none;min-height:50px;padding:0 10px;font-size:17px;border-top:1px solid rgba(240,228,205,.14)}
html.phone .dcue{font-size:14px;max-width:min(330px,70vw)}
html.phone .dcue{left:calc(12px + var(--sl))!important;right:auto!important;top:calc(64px + var(--st))!important;bottom:auto!important}html.phone body.dtalk .dcue{top:calc(12px + var(--st))!important}
html.phone .bp .nv .go:hover b{transform:none;color:inherit}
html.phone #dstory .c{width:auto;left:0;max-height:46vh;padding:2px 10px 10px;background:rgba(var(--ink-c),.92);-webkit-mask-image:none;mask-image:none;touch-action:pan-y}
html.phone #dstory .b{padding:60px calc(18px + var(--sr)) calc(14px + var(--sb)) calc(18px + var(--sl))}
@media (orientation:landscape){
  html.phone #npcbox,html.phone #npcbox.songs,html.phone #npcbox.songs.pno,html.phone #dact{left:auto;width:min(420px,48vw);max-height:calc(100vh - 20px)}
  html.phone #dbar{bottom:0;right:var(--talkw,0px)} }
/* the menu and every list: the whole width, rows as tall as a thumb */
html.phone #panel{zoom:1;width:min(100vw,480px);padding:var(--st) var(--sr) 0 0;touch-action:pan-y}
@media (orientation:portrait){ html.phone #panel{width:100vw;top:auto;height:86%;transform:translateY(105%);border-top:1px solid rgba(217,185,138,.8);padding:0} html.phone #panel.open{transform:none} html.phone #panel::before,html.phone #panel::after{display:none} }
html.phone #panel .pb{padding-bottom:calc(30px + var(--sb));overscroll-behavior:contain;touch-action:pan-y}
html.phone #panel .x{min-width:48px;min-height:44px;font-size:28px}
html.phone #pback{min-width:44px;min-height:44px}
html.phone .bp .nv>button.go{min-height:50px;font-size:17px}
html.phone .bp .sec4 .nv>button.go{min-height:46px;font-size:17px}
html.phone .bp button.b,html.phone .bp .bl button{min-height:46px;font-size:16px;padding:6px 4px}
html.phone .bp .sg button{min-height:42px;font-size:15px}
html.phone .bp .qk button{min-height:58px}
html.phone .bp .sw{width:52px;height:30px;border-radius:15px}html.phone .bp .sw::after{width:24px;height:24px}html.phone .bp .sw:checked::after{left:25px}
html.phone .btn{min-height:42px;padding:10px 14px;font-size:15px}html.phone .list li{padding:12px 2px}
html.phone :is(input,select,textarea):not([type=range]):not([type=checkbox]){font-size:16px!important}
html.phone :is(#panel,#cinehud) input[type=range]{height:30px;background:linear-gradient(var(--hud-track,#cfc6b6),var(--hud-track,#cfc6b6)) center/100% 4px no-repeat}
html.phone :is(#panel,#cinehud) input[type=range]::-webkit-slider-thumb{width:26px;height:26px}
html.phone #reader .rw{padding:0 calc(20px + var(--sr)) 60px calc(20px + var(--sl))}html.phone #reader{touch-action:pan-y}
html.phone #reader .top{padding-top:calc(10px + var(--st))}
/* the chat sits on the keyboard */
html.phone #chatwrap{zoom:1;left:calc(12px + var(--sl));right:calc(12px + var(--sr));width:auto;max-width:420px;bottom:calc(150px + var(--sb));font-size:15px}
html.phone #chatwrap.typing{left:0;right:0;max-width:none;bottom:var(--kb,0px);border-radius:0;z-index:33;background:rgba(var(--ink-c),.94)}
html.phone #chatwrap.typing #chatlog{max-height:min(30vh,200px);touch-action:pan-y}
html.phone #chatwrap .ch button{min-height:38px;padding:0 14px;font-size:14px}
html.phone #chatwrap.typing #chatbox{display:flex;gap:8px;padding-bottom:calc(8px + var(--sb))}
html.phone #chatbox input{min-height:44px;min-width:0;flex:1}html.phone #chatbox button{flex:none;min-height:44px;padding:0 16px;border:0;border-radius:4px;background:#a8343a;color:#fff;font:16px var(--f)}
html.phone #smokepick,html.phone #emotebox{bottom:calc(110px + var(--sb));z-index:32}
html.phone .caps button{min-height:44px;font-size:16px;padding:0 16px}html.phone .caps button i{display:none}
html.phone #helpbox .w{zoom:1;max-height:86vh;overflow:auto;touch-action:pan-y;font-size:15px}html.phone #helpbox dl{gap:6px 14px}
html.phone #helpbox dt kbd{display:inline!important;border:0;padding:0;font-size:15px}html.phone #helpbox dt{white-space:normal;max-width:8em}
html.phone #tmap{inset:0;border:0;border-radius:0}html.phone #tmap .tm-head{padding:calc(6px + var(--st)) 12px 6px;align-items:center}html.phone #tmap .tm-head span{display:none}html.phone #tmap .tm-head b{flex:1}html.phone #tmap .tm-x{min-height:42px;min-width:56px}
html.phone #hplan button{min-height:42px}html.phone #hplan .hd{left:16px;top:calc(12px + var(--st))}html.phone #hplan .hd p{display:none}
html.phone #hplan .bar{left:12px;right:12px;bottom:calc(14px + var(--sb));flex-wrap:wrap}html.phone #hplan .bar .z{display:none}
@media (orientation:portrait){ html.phone #hplan .card{top:auto;left:0;right:0;bottom:0;width:auto;max-height:52vh;padding:18px 18px calc(16px + var(--sb));transform:translateY(100%)}html.phone #hplan.one .card{transform:none}html.phone #hplan .card::before{display:none}html.phone #hplan .card h4{margin-top:12px}html.phone #hplan .card .ac{margin-top:12px}html.phone #hplan.one .bar{bottom:auto;top:calc(52px + var(--st))} }
@media (orientation:landscape){ html.phone #hplan .card{padding-top:20px} }
html.phone #cinehud{bottom:auto!important;top:calc(64px + var(--st));left:calc(12px + var(--sl));right:auto!important;width:auto!important;max-width:240px}html.phone #cinehud button{min-height:36px;font-size:14px!important;padding:2px 10px!important}
html.phone #cinehud button{white-space:nowrap}html.phone body:has(#panel.open) #evs{opacity:0}
html.phone #gview button{width:16vw}
#pklost{position:fixed;inset:0;z-index:70;border:0;background:#15110f;color:#f6f1e6;font:18px/1.7 var(--f);padding:24px}`; document.head.append(css); }

const pkEl=(id,html)=>{ const d=document.createElement('div'); d.id=id; d.className='pk'; d.innerHTML=html; document.body.append(d); return d; };
const pkTop=pkEl('pktop',`<button type="button" data-a="go">${esc(HT('pk.go'))}</button><i></i><button type="button" data-a="chat">${esc(HT('pk.chat'))}</button><button type="button" data-a="menu">${esc(HT('hud.menu')||'選單')}</button>`);
const pkRight=pkEl('pkright',`<div class="fl" hidden><button type="button" data-f="up">${esc(HT('pk.flyUp'))}</button><button type="button" data-f="down">${esc(HT('pk.flyDown'))}</button><button type="button" data-a="land">${esc(HT('pk.land'))}</button></div><button type="button" class="up" hidden>${esc(HT('pk.up'))}</button><button type="button" class="do" hidden></button>`);
const pkRing=pkEl('pkstick','<b></b>'), pkKnob=pkRing.firstChild; pkRight.prepend($('#handbar')); chatUI.wrap.classList.add('inked');
pkTop.onclick=e=>{ const a=e.target.dataset.a; if(a==='menu') openMenu(); else if(a==='chat') openChat(); else if(a==='go'){ openMenu(); bGo('go'); } };

/* ---- fingers on the picture ---- */
const pkTouch=new Map(); let pkStick=null, pkPinch=0;
const pkFree=()=>window.__entered&&VIEW.mode==='walk'&&!CONV&&!window.__storyOn();
const pkRest=()=>{ pkRing.className='pk'; pkRing.style.transform=`translate(${innerWidth<innerHeight?84:104}px,${innerHeight-104}px)`; pkKnob.style.transform=''; };
pkRest(); addEventListener('resize',pkRest);
function pkLetGo(){ pkStick=null; ME.stick=null; pkRest(); }
function pkPush(p){ const dx=p.x-p.ox, dy=p.y-p.oy, d=Math.hypot(dx,dy), R=52, k=Math.min(1,d/R);
  if(!p.go){ if(d<9) return; p.go=true; if(ME.seat>=0) standUp(); ME.path=[]; ME.afterArrive=null; ME.faceTo=null; ME.targetYaw=null; if(myEmote){ myEmote=null; pushPresence(); } }
  // the ring comes along when the thumb wanders off it, so turning back is felt at once
  if(d>R*1.7){ const o=(d-R*1.7)/d; p.ox+=dx*o; p.oy+=dy*o; }
  const run=ME.stick?.run?d>R*1.15:d>R*1.4; pkRing.className='pk on'+(run?' run':''); pkRing.style.transform=`translate(${p.ox}px,${p.oy}px)`; const q=Math.min(d,R+8)/(d||1); pkKnob.style.transform=`translate(${dx*q}px,${dy*q}px)`;
  ME.stick={x:dx/(d||1),z:dy/(d||1),k:run?1:Math.max(.3,k),run,side:dx/(d||1)*k}; }
// with one thumb only: pushing to the side turns you as well, so the other hand is not needed for walking about
ZL_ANIM.push(dt=>{ const s=ME.stick; if(!s||!pkFree()) return; if(![...pkTouch.values()].some(p=>p!==pkStick)) ME.yaw-=s.side*Math.min(.1,dt||.016)*1.5; });
canvas.addEventListener('pointerdown',e=>{ if(!window.__entered) return; e.preventDefault(); try{ canvas.setPointerCapture(e.pointerId); }catch{} const p={id:e.pointerId,x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,sx:e.clientX,sy:e.clientY,t:e.timeStamp,far:0};
  if(!pkStick&&pkFree()&&p.x<innerWidth*.46&&p.y>innerHeight*(innerWidth<innerHeight?.48:.3)){ p.stick=true; pkStick=p; }
  else if(pkStick&&!pkStick.go&&p.t-pkStick.t<250){ pkStick.stick=false; pkStick=null; }   // two fingers put down together are a pinch, wherever they are
  pkTouch.set(e.pointerId,p); pkPinch=0; });
const pkPair=()=>{ const L=[...pkTouch.values()].filter(p=>p!==pkStick); return L.length>1?L:null; };
canvas.addEventListener('pointermove',e=>{ const p=pkTouch.get(e.pointerId); if(!p) return; const dx=e.clientX-p.x, dy=e.clientY-p.y; p.x=e.clientX; p.y=e.clientY; p.far=Math.max(p.far,Math.hypot(p.x-p.sx,p.y-p.sy));
  if(p.stick){ if(pkFree()) pkPush(p); return; } const two=pkPair();
  if(two){ const d=Math.hypot(two[0].x-two[1].x,two[0].y-two[1].y), was=pkPinch; pkPinch=d; if(!was||d<20) return; if(VIEW.mode==='plan'){ planZoom(was/d); planDrag(dx/2,dy/2); }
    else { targetFov=Math.max(minFov,Math.min(baseFov,targetFov*was/d)); isRightMouseDown=targetFov<baseFov-.5; } return; }   // held where it is until opened again (09 lets go of it otherwise)
  if(p.far<7) return; if(VIEW.mode==='plan'){ planDrag(dx,dy); return; } if(window.__storyOn()) return;
  const k=2.5/Math.max(360,Math.min(innerWidth,innerHeight)+90)*camera.fov/baseFov; ME.targetYaw=null; ME.looked=performance.now()+1800; ME.yaw-=dx*k; ME.pitch=Math.max(-1.25,Math.min(1.2,ME.pitch-dy*k)); });
const pkOff=e=>{ const p=pkTouch.get(e.pointerId); if(!p) return; const two=!!pkPair(); pkTouch.delete(e.pointerId); pkPinch=0; if(p===pkStick) pkLetGo(); if(e.type==='pointerup'&&p.far<10&&e.timeStamp-p.t<450&&!two) pkTap(p.x,p.y); };
// a touch is followed by a click at the same place, which would press whatever the tap has just opened there
canvas.addEventListener('touchend',e=>{ if(window.__entered&&e.cancelable) e.preventDefault(); },{passive:false});
canvas.addEventListener('pointerup',pkOff); canvas.addEventListener('pointercancel',pkOff);
const pkDrop=()=>{ pkTouch.clear(); pkLetGo(); FLY_STOP(); }; addEventListener('blur',pkDrop); document.addEventListener('visibilitychange',()=>{ if(document.hidden) pkDrop(); });
for(const t of ['gesturestart','dblclick','contextmenu']) document.addEventListener(t,e=>{ if(!/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) e.preventDefault(); },{passive:false});

/* ---- a tap ---- */
const pkUse=h=>{ const t=h&&h.object.userData.type; return !!t&&t!=='floor'&&t!=='block'; };
// a fingertip is wider than a pointer: what lies a little beside it counts too, people first
function pkFind(x,y){ applyCamera(); camera.updateWorldMatrix(true,false); const h=pickAt(x,y); if(pkUse(h)) return h; let near=null;
  for(const r of [13,24]) for(let a=0;a<8;a++){ const q=pickAt(x+Math.cos(a*.785)*r,y+Math.sin(a*.785)*r); if(!pkUse(q)||h&&q.distance>h.distance+1.2) continue; if(q.object.userData.type==='npc') return q; if(!near) near=q; } return near||h; }
function pkTap(x,y){ if(!window.__entered) return;
  if(CONV){ pkOn(); return; } if(VIEW.mode==='plan'){ click(x,y); return; } if(panel.classList.contains('open')){ closeMenu(); return; }
  const h=pkFind(x,y); if(!h) return; const u=h.object.userData;
  if(pkUse(h)){ pkGoUse(h); return; }
  if(ME.fly||h.point.y>floorY(h.point.x,h.point.z)+.35) return;
  goTo(h.point.x,h.point.z); if(!ME.path.length) return; const to=ME.path[ME.path.length-1]; marker.position.set(to.x,floorY(to.x,to.z)+.02,to.z); marker.material.opacity=1; marker.visible=true; }
// up to it first when it is out of reach
function pkGoUse(h){ const u=h.object.userData, who=u.type==='npc'?NPC[u.id]:null, tx=who?who.x:h.point.x, tz=who?who.z:h.point.z, d=Math.hypot(tx-ME.x,tz-ME.z), run=()=>who?npcTalk(u.id):act(h);
  if(u.type==='seat'||d<(who?2.4:2.2)||ME.fly||d>30){ run(); return; } const k=(d-(who?1.35:1.1))/d, sat=ME.seat;
  goTo(ME.x+(tx-ME.x)*k,ME.z+(tz-ME.z)*k,{faceTo:{x:tx,z:tz,y:who?1.5:h.point.y},after:()=>{ if(!who||mDist(who)<4) run(); }}); if(!ME.path.length&&sat<0){ ME.afterArrive=ME.faceTo=null; run(); } }

/* ---- the one button ---- */
const pkDo=pkRight.querySelector('.do'), pkUp=pkRight.querySelector('.up'), pkFl=pkRight.querySelector('.fl');
const pkWord=u=>{ if(!u||!u.type) return ''; let t=''; try{ t=(typeof u.aim==='function'?u.aim():u.aim)||aimLabels[u.type]||''; if(!t&&VRT[u.type]?.body) t=HT('pk.see').replace('{物}',(VRT[u.type].title||'').slice(0,8)); }catch{} return String(t||'').split(/[，（]/)[0]; };
// where the eyes rest: the middle, and somewhat below it, where tables are. One look at a time, going round
const PK_AT=[[0,0],[0,.1],[0,.2],[0,.32],[-.16,.08],[.16,.08],[0,-.14],[-.2,.26],[.2,.26]], pkSeen=[]; let pkI=0, pkNow=null, pkNext=0;
function pkFolk(){ if(hintFor) return hintFor; const s=Math.sin(ME.yaw), c=Math.cos(ME.yaw); let best=null, b=.62; for(const id in NPC){ const n=NPC[id], d=mDist(n); if(d>2.4||!n.g.visible||n.lie||n.look||n.scene||n.ext&&!n.menu) continue; const dot=(-(n.x-ME.x)*s-(n.z-ME.z)*c)/(d||1); if(dot-d*.05>b){ b=dot-d*.05; best=id; } } return best&&npcZone(NPC[best])===npcZone(ME)?best:null; }
function pkLook(){ const now=performance.now(); if(now<pkNext) return; pkNext=now+45;
  pkTop.querySelector('[data-a=chat]').hidden=playMode==='solo'; pkUp.hidden=!(ME.seat>=0); pkFl.hidden=!ME.fly;
  if(!pkFree()||panel.classList.contains('open')||ME.fly){ pkNow=null; pkDo.hidden=true; return; }
  const i=pkI=(pkI+1)%PK_AT.length; camera.updateWorldMatrix(true,false); const h=pickAt(innerWidth*(.5+PK_AT[i][0]*Math.min(1,innerHeight/innerWidth*1.2)),innerHeight*(.5+PK_AT[i][1])), u=h&&h.object.userData, w=h&&h.distance<(i?2.5:3.2)&&pkUse(h)&&!(u.type==='seat'&&ME.seat>=0)?pkWord(u):'';
  pkSeen[i]=w?{h,w}:null; const who=pkFolk(), tray=who&&window.__teaTray?.hint(who); let n=null;
  if(who) n={w:tray?tray.replace(/^E\s*/,''):HT('pk.talk'),f:()=>npcTalk(who),k:'npc'+who}; else { const s=pkSeen.find(Boolean); if(s) n={w:s.w,f:()=>act(s.h),k:s.w}; }
  // it changes with the view, but not under the thumb: what is there stays a moment
  if((n&&n.k)!==(pkNow&&pkNow.k)&&pkNow&&now-pkNow.t<350) return; if(n) n.t=n.k===(pkNow&&pkNow.k)&&now-pkNow.t<350?pkNow.t:now; pkNow=n; const t=n?n.w:''; if(pkDo.hidden===!!n) pkDo.hidden=!n; if(n&&pkDo.textContent!==t) pkDo.textContent=t; }
ZL_ANIM.push(pkLook);
pkDo.onclick=()=>{ if(pkNow){ pkNow.f(); pkSeen.length=0; pkNow=null; pkNext=performance.now()+300; pkDo.hidden=true; } }; pkUp.onclick=()=>standUp();
pkFl.onclick=e=>{ if(e.target.dataset.a==='land') window.__setFly(false); };
function FLY_STOP(){ for(const k of [' ','z']) dispatchEvent(new KeyboardEvent('keyup',{key:k})); }
pkFl.addEventListener('pointerdown',e=>{ const f=e.target.dataset.f; if(f) window.__flyKey?.(f,true); }); for(const t of ['pointerup','pointercancel','pointerleave']) pkFl.addEventListener(t,FLY_STOP);

/* ---- talking: a tap goes on, the little buttons do what F and Esc do ---- */
const pkOn=()=>{ if(!CONV) return; if(CONV.work) workStep(); else subUntil=0; };
dBar.addEventListener('click',e=>{ const s=e.target.closest('.k span'), k=s&&s.querySelector('kbd')?.textContent;
  if(!CONV){ if(k==='E') sceneBreak(); else if(k==='Z') toggleCrouch(); else if(k==='W'&&ST) goTo(ST.C.at.x,ST.C.at.z); return; }
  if(k==='Esc') convEnd(); else if(k==='F'){ const id=CONV.id; if(CONV.act){ closeChoices(); CONV.act=null; talkMenu(id); } else actOpen(id); } else pkOn(); });
stEl.addEventListener('click',e=>{ const s=e.target.closest('.k span'); if(s&&s.querySelector('kbd')?.textContent==='Esc'){ e.stopImmediatePropagation(); storyClose(false); } },true);
// the words stand on top of the answers, or beside them when the phone is held sideways
{ let h=-1, w=-1; ZL_ANIM.push(()=>{ if(!CONV&&h<=0&&w<=0) return; const el=dAct.style.display==='grid'?dAct:npcBox.style.display==='block'?npcBox:null, H=el?el.offsetHeight:0, W=el?el.offsetWidth:0; if(H!==h||W!==w){ h=H; w=W; const s=document.documentElement.style; s.setProperty('--talk',H+'px'); s.setProperty('--talkw',W+'px'); } }); }

/* ---- 去哪裡 ---- */
PNAME.go=()=>HT('pk.go');
const pkWay=()=>LS.get('hk-phone-way')==='walk';
function pkTo(x,z,face){ closeMenu(); if(VIEW.mode!=='walk') setView('walk'); if(ME.fly) window.__setFly(false);
  if(pkWay()){ goTo(x,z,face?{faceTo:face}:{}); if(ME.path.length) return; }
  mapUI.teleport(x,z); if(face){ ME.yaw=Math.atan2(-(face.x-ME.x),-(face.z-ME.z)); ME.pitch=0; } }
PANES.go=pane=>{ const way=w=>()=>{ LS.set('hk-phone-way',w); bRender(); }, rooms=window.__housePlan.rooms, says=window.__housePlan.says, wings=[[],[],[],[]];
  seg(grp(pane),'',[[HT('pk.at'),!pkWay(),way('at')],[HT('pk.walk'),pkWay(),way('walk')]]);
  for(const [id,x0,x1,z0,z1] of rooms) wings[jinOf({x:(x0+x1)/2})].push([says[id][0],()=>{ if(pkWay()) pkTo((x0+x1)/2,(z0+z1)/2); else { closeMenu(); HPL.enter(id); } }]);
  ['place.qt','place.j1','place.j2','place.j3'].forEach((k,i)=>{ if(wings[i].length) blk(pane,HT(k),wings[i],'',3); });
  const folk=Object.values(NPC).filter(n=>n.g.visible&&!n.away&&!n.ext); if(folk.length) blk(pane,HT('pk.folk'),folk.map(n=>[npcName(n.id),()=>{ const a=n.yaw, r=1.5; let p={x:n.x-Math.sin(a)*r,z:n.z-Math.cos(a)*r}; for(let i=0;i<8&&!(walkable(p.x,p.z)&&npcZone(p)===npcZone(n));i++) p={x:n.x-Math.sin(a+i*.785)*r,z:n.z-Math.cos(a+i*.785)*r}; pkTo(p.x,p.z,{x:n.x,z:n.z,y:1.5}); }]),'',4);
  const g=grp(pane,HT('pk.map')); nav(g,HT('hud.plan'),'',away(()=>setView('plan'))); nav(g,HT('pk.tmap'),'',away(()=>window.__tmap.show())); };

/* ---- the chat above the keyboard ---- */
{ const b=document.createElement('button'); b.type='button'; b.textContent=HT('pk.send'); b.onclick=()=>{ const t=chatUI.inp.value.trim(); if(t) sendChat(t); chatUI.inp.value=''; closeChat(); }; chatUI.box.append(b);
  const v=visualViewport, fit=()=>{ document.documentElement.style.setProperty('--kb',Math.max(0,innerHeight-v.height-v.offsetTop)+'px'); }; if(v){ v.addEventListener('resize',fit); v.addEventListener('scroll',fit); } }
// the phone took the picture away (it does, after a long while in the pocket): say so instead of standing there black
canvas.addEventListener('webglcontextlost',()=>{ const b=document.createElement('button'); b.id='pklost'; b.textContent=HT('pk.lost'); b.onclick=()=>location.reload(); document.body.append(b); });
}
// {% endraw %}

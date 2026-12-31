// {% raw %}
/* ---------------- people: chat, run / jump / crouch, a network check panel, adaptive resolution ---------------- */
const NET={st:'',run:false,peers:null,errs:0};
// chat: the last line each person said rides along in their shared state; new lines show in the log and over their head
const HUD_TXT={'net.in':'房間 {房}・現在 {數} 人','net.join':'{名} 進來了','net.wait':'還沒連上多人伺服器，正在重試。這段時間看不到別人。','net.solo':'單人模式：看不到別人，別人也看不到你。','net.ver':'{名} 開的版本和你不同。如果動作對不上，請兩邊都重新整理網頁。',
  'chat.all':'全齋','chat.jin':'同進','chat.ph':'說點什麼，Enter 送出，Esc 取消','chat.btn':'聊天 (Enter)',
  'place.xjz':'學鳩齋','place.zlj':'知了間','place.zt':'正廳','place.j3':'第三進','place.nt':'南廳','place.j2':'第二進','place.gt':'過廳','place.j1':'第一進','place.qt':'前庭',
  'help.btn':'? 操作說明 (H)','help.title':'操作說明','help.keys':'Tab 選單｜WASD 移動｜Shift 奔跑｜空白鍵 跳躍｜Z 蹲下｜E 互動・入座｜V 第三人稱｜右鍵＋滾輪 放大｜左鍵 互動・揮拳｜M 麥克風｜C 抽菸｜Q 吃一口・喝一口｜T 把手上的東西遞給旁邊的人｜U 放下手上的東西｜G 動作・表情（再按一次 G 換到表情）｜N 全鄉地圖（點地方可傳送）｜空白鍵連按兩下 飛行（空白鍵上升、Z 下降）｜H 操作說明｜Enter 聊天｜Esc 釋放滑鼠',
  'smoke.cig':'紙菸','smoke.pipe':'菸斗','smoke.cigar':'雪茄','smoke.longpipe':'旱菸桿','smoke.outTray':'菸捻熄在菸灰缸裡。','smoke.outTin':'菸捻熄，收進隨身的菸灰盒。','smoke.outPipe':'菸斗熄了。','emote.btn':'動作・表情 (G)','emote.bow':'作揖','emote.behind':'負手','emote.think':'沉思','emote.clap':'撫掌','plan.title':'宅院平面圖','plan.tip':'點一間房間，單獨看那一間。','plan.tipRoom':'拖曳轉動，滾輪縮放，← → 換房間，Esc 看全宅。','plan.whole':'看全宅','plan.top':'回到正上方','plan.walk':'回到行走','plan.go':'過去這裡','plan.on':'開燈','plan.off':'關燈','plan.prev':'‹ 上一間','plan.next':'下一間 ›','plan.who':'現在在這裡的人','plan.none':'沒有人','plan.you':'你','plan.shut':'那裡走不進去。','plan.in':'放大','plan.out':'縮小','map.title':'宅院平面・點一下就過去','map.close':'關閉','map.tea':'茶席','map.books':'書櫃','pk.go':'去哪裡','pk.chat':'聊天','pk.say':'說點什麼','pk.send':'送出','pk.up':'起身','pk.talk':'交談','pk.jump':'跳一下','pk.crouch':'蹲下','pk.at':'直接到','pk.walk':'走過去','pk.folk':'找人','pk.map':'地圖','pk.tmap':'斗安鄉全圖','pk.fly':'飛行','pk.flyUp':'升','pk.flyDown':'降','pk.lost':'畫面中斷了，點一下重新載入',
  'pk.land':'降落','pk.see':'看{物}','pk.hello':'左手推著走，右手滑著看；點地板走過去，點人或東西就是用它','pk.keys':'左下推桿 走路，推到底是跑｜畫面滑動 轉頭看｜點地板 走過去｜點人、點東西 說話、使用、入座｜右下按鈕 做眼前這件事｜兩指張開 放大｜去哪裡 到別的房間、找人｜選單 › 自己 動作、跳、蹲、換衣服',
  'hud.join':'進來了','hud.leave':'離開了'};
const HT=k=>noKey((window.HK_LOOK&&window.HK_LOOK.labels[k])||HUD_TXT[k]||'');
function noKey(t){ return POCKET?t.replace(/\s*[（(](Enter|Tab|[A-Z])[）)]/g,''):t; }   // a phone has no keys to name
const chatUI=(()=>{ const css=document.createElement('style'); css.textContent=`
#chatwrap{zoom:var(--ui);position:fixed;left:14px;bottom:calc(var(--blh,120px) + 22px);width:min(380px,calc(100vw - 28px));z-index:7;background:var(--hud-bg);color:var(--hud-ink);border-radius:4px;box-shadow:var(--hud-sh);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);font:14px/1.6 "Noto Serif TC",serif;transition:opacity .2s,transform .2s;opacity:0;transform:translateY(8px);pointer-events:none}
#chatwrap.typing{opacity:1;transform:none;pointer-events:auto}
#chatwrap.show{opacity:1;transform:none}
#chatwrap:not(.typing) .ch,#chatwrap:not(.typing) .m:not(.new){display:none!important}
#chatwrap:not(.typing) #chatlog{overflow:hidden}
#chatwrap .ch{display:flex;gap:4px;padding:6px 8px 4px;border-bottom:1px solid var(--hud-rule);font-size:12px}
#chatwrap .ch button{background:transparent;border:1px solid var(--hud-rule);color:var(--hud-soft);border-radius:4px;padding:1px 8px;font:12px "Noto Serif TC",serif;cursor:pointer}
#chatwrap .ch button.on{background:var(--hud-on);color:var(--hud-on-ink);border-color:var(--hud-on)}
#chatlog{max-height:min(34vh,260px);overflow:auto;padding:6px 10px;display:flex;flex-direction:column;gap:2px;text-shadow:0 0 1px rgba(0,0,0,.05)}
#chatlog .m b{font-weight:700;margin-right:.2em}
#chatlog .m i{font-style:normal;font-size:11.5px;color:var(--hud-soft);margin-right:.2em}
#chatlog .m.me b{color:var(--hud-ink)}
#chatlog .m.sys{font-size:12px;color:var(--hud-soft)}
#chatbox{display:none;padding:6px 8px 8px;border-top:1px solid var(--hud-rule)}
#chatwrap.typing #chatbox{display:block}
#chatbox input{width:100%;box-sizing:border-box;padding:6px 10px;border:1px solid var(--hud-rule);background:transparent;font:15px "Noto Serif TC",serif;color:var(--hud-ink);outline:none;border-radius:4px}
#netdiag{position:fixed;right:12px;top:90px;z-index:8;background:rgba(20,18,16,.86);color:#e8e2d6;font:12px/1.6 ui-monospace,monospace;padding:8px 10px;max-width:360px;white-space:pre;display:none}`; document.head.appendChild(css);
  const wrap=document.createElement('div'); wrap.id='chatwrap';
  wrap.innerHTML=`<div class="ch"><button data-c="all" class="on">${esc(HT('chat.all'))}</button><button data-c="jin">${esc(HT('chat.jin'))}</button></div><div id="chatlog"></div><div id="chatbox"><input maxlength="120" placeholder="${esc(HT(POCKET?'pk.say':'chat.ph'))}" enterkeyhint="send"></div>`;
  document.body.appendChild(wrap);
  const log=wrap.querySelector('#chatlog'), box=wrap.querySelector('#chatbox');
  const diag=document.createElement('div'); diag.id='netdiag'; document.body.appendChild(diag);
  const inp=box.querySelector('input');
  inp.addEventListener('keydown',e=>{ e.stopPropagation(); if(e.isComposing) return; if(e.key==='Enter'){ const t=inp.value.trim(); if(t) sendChat(t); inp.value=''; closeChat(); } else if(e.key==='Escape'){ inp.value=''; closeChat(); } });
  // Enter brings the chat up with the box to type in, Enter again (or Esc) puts it away. Otherwise only a line just said shows, for a while (LINE_MS)
  const st={chan:'all'}; wrap.addEventListener('pointerdown',e=>{ if(e.target!==inp) e.preventDefault(); });
  wrap.querySelector('.ch').onclick=e=>{ const b=e.target.closest('button'); if(!b) return; st.chan=b.dataset.c; wrap.querySelectorAll('.ch button').forEach(x=>x.classList.toggle('on',x===b)); filterChat(); inp.focus(); };
  inp.addEventListener('blur',()=>setTimeout(()=>{ if(document.activeElement!==inp) wrap.classList.remove('typing'); },120));
  function wake(){}
  // a new line counts its time only while it can be read: not while the window is away, nor under a story being told
  const LINE_MS=12000, fresh=new Map(); let was=0;
  function add(d){ d.classList.add('new'); fresh.set(d,LINE_MS); wrap.classList.add('show'); if(!was){ was=performance.now(); tickLines(); } }
  function tickLines(){ const now=performance.now(), dt=now-was; was=now; if(!document.hidden&&!(window.__storyOn&&window.__storyOn())) for(const [d,t] of fresh){ if(t>dt&&d.isConnected) fresh.set(d,t-Math.min(dt,1000)); else { fresh.delete(d); d.classList.remove('new'); } }
    if(fresh.size) setTimeout(tickLines,250); else { was=0; wrap.classList.remove('show'); } }
  return {log,box,inp,diag,wrap,st,wake,add}; })();
// the 進 a point belongs to, and where to say it is (for the chat's labels and the 同進 channel)
function jinOf(p){ return p.x<9.8?3:p.x<29.4?2:p.x<46.84?1:0; }
function placeName(p){ if(Math.abs(p.x)<7.64&&p.z<4.3) return HT('place.xjz'); if(Math.abs(p.x)<7.64&&p.z>15.3) return HT('place.zlj');
  return HT(p.x<-5.5?'place.zt':p.x<5.5?'place.j3':p.x<14.1?'place.nt':p.x<25.1?'place.j2':p.x<33.7?'place.gt':p.x<46.84?'place.j1':'place.qt'); }
// the room you are standing in, by its own name; in a courtyard or a passage, the part of the house
function placeHere(){ let id=null; try{ id=planRoom(ME.x,ME.z); }catch{} return id?roomName(id):placeName(ME); }
function filterChat(){ const mine=jinOf(ME); for(const d of chatUI.log.children) d.style.display=chatUI.st.chan==='jin'&&d.dataset.j!==undefined&&d.dataset.j!==''&&+d.dataset.j!==mine?'none':''; }
let myChat=null, myAct=null;
function openChat(){ if(document.pointerLockElement===canvas) document.exitPointerLock(); chatUI.wrap.classList.add('typing'); chatUI.wake(); keys.clear(); chatUI.inp.focus(); }
function closeChat(){ chatUI.wrap.classList.remove('typing'); chatUI.inp.blur(); chatUI.wake(); }
// one line: the speaker's name in their own colour (yours in ink), where they are, the words; system lines small and grey
function chatLine(name,text,color,{me=false,sys=false,at=null}={}){ const d=document.createElement('div'); d.className='m'+(me?' me':'')+(sys?' sys':'');
  if(!sys){ const b=document.createElement('b'); b.textContent=name; if(!me&&color){ const c=new THREE.Color(color); if(document.documentElement.dataset.hud==='night') c.lerp(new THREE.Color(0xffffff),.35); else c.multiplyScalar(.8); b.style.color='#'+c.getHexString(); } d.appendChild(b);
    if(at){ const i=document.createElement('i'); i.textContent='['+placeName(at)+']'; d.appendChild(i); d.dataset.j=jinOf(at); } d.appendChild(document.createTextNode('：')); }
  d.appendChild(document.createTextNode(text)); chatUI.log.appendChild(d);
  while(chatUI.log.children.length>60) chatUI.log.firstChild.remove(); filterChat(); if(!sys) chatUI.add(d); chatUI.log.scrollTop=chatUI.log.scrollHeight; }
function sendChat(t){ t=t.replace(/[\u0000-\u001f]/g,'').slice(0,120); myChat=[t,Date.now()]; chatLine(myName,t,myColor,{me:true,at:{x:ME.x,z:ME.z}}); pushPresence(); }
function bubbleTex(text){ const c=document.createElement('canvas'); c.width=512; c.height=160; const g=c.getContext('2d'); g.font='30px "Noto Serif TC",serif';
  const lines=[]; let cur=''; for(const ch of text){ if(g.measureText(cur+ch).width>460){ lines.push(cur); cur=ch; if(lines.length===2) break; } else cur+=ch; } if(lines.length<3&&cur) lines.push(cur); if(lines.length>3) lines.length=3;
  const h=24+lines.length*40; g.fillStyle='rgba(246,243,236,.95)'; g.strokeStyle='#8a8478'; g.lineWidth=2; g.beginPath(); g.roundRect(4,4,504,h,10); g.fill(); g.stroke();
  g.fillStyle='#3f3a39'; g.textBaseline='top'; lines.forEach((l,i)=>g.fillText(l,20,16+i*40)); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return {t,h}; }
function showBubble(o,text){ if(o.bub){ o.av.g.remove(o.bub); o.bub.material.map.dispose(); }
  const {t,h}=bubbleTex(text); const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true})); sp.scale.set(1.2,1.2*160/512,1); sp.center.set(.5,1-(h+8)/160); sp.position.y=2.02; sp.renderOrder=6; o.av.g.add(sp); o.bub=sp; o.bubT=12; }
/* ---- 操作說明 (H) and the small map (N) ---- */
const helpUI=(()=>{ const css=document.createElement('style'); css.textContent=`
#helpbox{position:fixed;inset:0;z-index:40;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.25)}
#helpbox.on{display:flex}
#helpbox .w{zoom:var(--ui);background:var(--hud-bg);color:var(--hud-ink);border-radius:4px;box-shadow:var(--hud-sh);padding:16px 20px;max-width:min(560px,92vw);font:14px/1.9 "Noto Serif TC",serif;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
#helpbox h3{margin:0 0 8px;font-size:16px;letter-spacing:.1em;border-left:3px solid var(--seal);padding-left:8px}
#helpbox dl{display:grid;grid-template-columns:auto 1fr;gap:2px 14px;margin:0}
#helpbox dt{white-space:nowrap}#helpbox dt kbd{font:12.5px "Noto Serif TC",serif;border:1px solid var(--hud-rule);border-bottom-width:2px;border-radius:3px;padding:0 6px}
#helpbox dd{margin:0;color:var(--hud-soft)}
#hud-tr .mm{position:relative;width:160px;height:160px;overflow:hidden;background:var(--hud-bg);box-shadow:var(--hud-sh);cursor:pointer;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
#hud-tr .mm canvas{width:100%;height:100%;display:block}
#hud-tr .mtools{display:flex;gap:6px;justify-content:flex-end;margin-top:6px}
#hud-tr.mmoff .mm{display:none}
`; document.head.appendChild(css);
  const box=document.createElement('div'); box.id='helpbox'; document.body.appendChild(box);
  const render=()=>{ box.innerHTML=`<div class="w"><h3>${esc(HT('help.title'))}</h3><dl>${HT(POCKET?'pk.keys':'help.keys').split('｜').map(p=>{ const m=p.match(/^(.+?)\s+(\S.*)$/)||[p,p,'']; return `<dt><kbd>${esc(m[1])}</kbd></dt><dd>${esc(m[2])}</dd>`; }).join('')}</dl></div>`; };
  box.onclick=()=>box.classList.remove('on');
  function toggle(on){ render(); on=on??!box.classList.contains('on'); box.classList.toggle('on',on); if(on&&document.pointerLockElement===canvas) document.exitPointerLock(); }
  return {toggle}; })();

// the compound in plan, 正廳 (−x, south) up, the gate (north) down; the same drawing serves the small round map and the big one
const HPLAN={ blds:[], yards:[[-5.5,5.5,4.3,15.3],[14.1,25.1,4.3,15.3],[33.7,46.84,4.3,15.3],[46.84,53.3,-4.3,23.9]], labels:[] };
for(const cx of [0,19.6,39.2]) HPLAN.blds.push([cx-7.64,cx+7.64,-4.3,4.3],[cx-7.64,cx+7.64,15.3,23.9]);
for(const [a,b] of [[-14.1,-5.5],[5.5,14.1],[25.1,33.7]]) HPLAN.blds.push([a,b,4.3,15.3]);
for(const [a,b] of [[-14.1,-7.64],[7.64,11.96],[27.24,31.56]]) HPLAN.blds.push([a,b,-4.3,4.49],[a,b,15.11,23.9]);
HPLAN.labels=[['place.xjz',0,0],['place.zlj',0,19.6],['place.zt',-9.8,9.8],['place.j3',0,9.8],['place.nt',9.8,9.8],['place.j2',19.6,9.8],['place.gt',29.4,9.8],['place.j1',40,9.8],['place.qt',50,9.8]];
// the small map: the house's own plan view (roofs cut away, as in 宅院平面) seen from straight above, a rectangle that
// follows you, 正廳 up; drawn into a texture a few times a second and copied to a little canvas with the people on top.
// Click it for the whole compound, click there to go.
const mapUI=(()=>{ const tr=$('#hud-tr'), W=112, H=237, DPR=2.5; tr.innerHTML=`<canvas width="${W*DPR}" height="${H*DPR}" style="width:${W}px;height:${H}px;display:block"></canvas><div class="mr"></div>`; const c=tr.querySelector('canvas'), g=c.getContext('2d');
  if(POCKET||LS.get('hk-map')==='off') tr.classList.add('mmoff');
  /* the small map is the plan view itself (宅院平面: walls cut at 2.35 m, the even plan light, no haze), seen whole from
     straight above, upright like the plan view: the 正廳 (south) at the top, the gate (north) at the bottom */
  const mr=tr.querySelector('.mr'), cam=new THREE.PerspectiveCamera(30,W/H,1,200), C={x:19.6,z:9.8}, SPAN_X=72, SPAN_Z=34;
  const r=Math.max(SPAN_X, SPAN_Z/(W/H))/2/Math.tan(THREE.MathUtils.degToRad(cam.fov/2))+2.35;
  cam.up.set(-1,0,0); cam.position.set(C.x,r,C.z); cam.lookAt(C.x,0,C.z); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const v2=new THREE.Vector2(); let base=null;   // the building, drawn once in a while; people go on top every frame it is shown
  // drawn in a corner of the screen itself just before the frame that covers it, then copied: the same shaders as the house
  // (a separate target, a clipping plane or no haze would each need a second set), and no waiting for the card to hand back pixels.
  // The roofs are cut by starting the view at 2.35 m; the haze is only pushed out of sight.
  // The whole house in one go held the picture up each time, so it is taken in STRIPS from top to bottom, one every few
  // frames, on a second canvas that takes the place of the first when the last strip is on it: as often as before, for a fraction of the work at a time.
  cam.near=r-2.35; cam.updateProjectionMatrix(); const STRIPS=8; let strip=-1, next=null, wait=0;
  function shoot(s){ const y0=Math.round(H*DPR*s/STRIPS), sh=Math.round(H*DPR*(s+1)/STRIPS)-y0, whole=H*DPR; const k=renderer.getPixelRatio(), size=renderer.getSize(v2), f=Math.min(1,size.x*k/(W*DPR),size.y*k/sh), w=Math.floor(W*DPR*f), h=Math.floor(sh*f), fog=scene.fog, n=fog.near, m=fog.far, fi=planFill.intensity;
    fog.near=1e6; fog.far=2e6; planFill.intensity=1.1; renderer.setViewport(0,0,w/k,h/k); renderer.setScissor(0,0,w/k,h/k); renderer.setScissorTest(true);
    cam.setViewOffset(W*DPR,whole,0,y0,W*DPR,sh); renderer.render(scene,cam); cam.clearViewOffset();
    renderer.setScissorTest(false); renderer.setViewport(0,0,size.x,size.y); renderer.setScissor(0,0,size.x,size.y); fog.near=n; fog.far=m; planFill.intensity=fi;
    if(!next){ next=document.createElement('canvas'); next.width=W*DPR; next.height=H*DPR; } const b=next.getContext('2d'), el=renderer.domElement; b.clearRect(0,y0,next.width,sh); b.drawImage(el,0,el.height-h,w,h,0,y0,next.width,sh); if(s===STRIPS-1) [base,next]=[next,base]; }
  function shootAll(){ for(let s=0;s<STRIPS;s++) shoot(s); }
  const v=new THREE.Vector3(); const at=(x,z)=>{ v.set(x,0,z).project(cam); return [(v.x+1)/2*W*DPR,(1-v.y)/2*H*DPR]; };
  function marks(){ g.drawImage(base,0,0); const rr=3.2*DPR;
    for(const [,o] of others){ const p=o.av.g.position, [X,Y]=at(p.x,p.z); g.fillStyle=/^#[0-9a-f]{6}$/i.test(o.p.c)?o.p.c:'#888'; g.beginPath(); g.arc(X,Y,rr,0,Math.PI*2); g.fill(); g.lineWidth=1.5; g.strokeStyle='#fff'; g.stroke(); }
    const [px,py]=at(ME.x,ME.z), [fx,fy]=at(ME.x-Math.sin(ME.yaw),ME.z-Math.cos(ME.yaw)), a=Math.atan2(fy-py,fx-px);
    g.fillStyle='rgba(168,52,58,.3)'; g.beginPath(); g.moveTo(px,py); g.arc(px,py,rr*6,a-.55,a+.55); g.closePath(); g.fill();
    g.fillStyle='#a8343a'; g.beginPath(); g.arc(px,py,rr*1.2,0,Math.PI*2); g.fill(); g.lineWidth=2; g.strokeStyle='#fff'; g.stroke(); }
  // a click on the small map opens the full plan view (宅院平面)
  tr.onclick=()=>{ if(VIEW.mode!=='plan') setView('plan'); };
  function teleport(x,z){ if(ME.seat>=0) standUp(); let best=null; for(let r=0;r<3&&!best;r+=.25) for(let a=0;a<Math.PI*2;a+=Math.PI/8){ const px=x+Math.cos(a)*r, pz=z+Math.sin(a)*r; if(walkable(px,pz)){ best={x:px,z:pz}; break; } }
    if(!best){ toast('那裡走不進去'); return; } ME.x=best.x; ME.z=best.z; ME.path=[]; ME.targetYaw=null; if(VIEW.mode!=='walk') setView('walk'); pushPresence(true); }
  let t=9, mt=0;
  function tick(dt){ if(!window.__entered) return; const away=typeof TWP!=='undefined'&&TWP.fieldOut(ME.x,ME.z)>60, hide=tr.classList.contains('mmoff')||VIEW.mode==='plan'||away; tr.style.visibility=VIEW.mode==='plan'||away?'hidden':''; if(hide) return;   /* far out in the township the house's plan means nothing: N shows the whole map */
    t+=dt; mt+=dt; if(!base){ t=0; shootAll(); } else if(strip<0){ if(t>60){ t=0; strip=0; wait=0; } } else if(++wait>=5){ wait=0; shoot(strip); if(++strip===STRIPS) strip=-1; } if(base&&mt>.1){ mt=0; marks(); const n=placeHere(); if(mr.textContent!==n) mr.textContent=n; } }
  function toggle(){ tr.classList.toggle('mmoff'); LS.set('hk-map',tr.classList.contains('mmoff')?'off':'on'); }
  return {tick,toggle,teleport,ready(){ if(!base&&!POCKET) shootAll(); }}; })();
ZL_ANIM.push(dt=>mapUI.tick(dt||.016));
addEventListener('keydown',e=>{ if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT'||e.repeat) return; const k=e.key.toLowerCase();
  if(k==='h'){ e.preventDefault(); helpUI.toggle(); } else if(k==='n'){ e.preventDefault(); mapUI.toggle(); } else if(k==='escape'){ $('#helpbox')?.classList.remove('on'); } });
/* ---- the little capsule rows: what to smoke (C, in the middle at the foot of the screen: a number, a click, or C again for the one
   lit up, which is the last one smoked; it goes away by itself), and the gestures and expressions (G, over the action bar) ----
   Gestures play on the figure's arms (and a bow of the body); everyone sees them (presence `em`); moving ends them. An expression
   (presence `fc`) stays on until it is chosen again, and then the face is the everyday one of the look. */
var myEmote=null, myFace='';   // [id, start ms]; the expression put on for now
const EMOTES=['bow','behind','think','clap'], EXPR=window.HK_LOOK.ids('x');
const capUI=(()=>{ const css=document.createElement('style'); css.textContent=`
#smokepick,#emotebox{position:fixed;left:50%;bottom:132px;transform:translateX(-50%);z-index:30}
#emotebox{display:flex;flex-direction:column;gap:6px;width:max-content;max-width:96vw}
.caps{display:none;gap:6px;justify-content:center;flex-wrap:wrap}
.caps.on{display:flex}
.caps button i{font-style:normal;margin-right:1em}
.caps.off button i{display:none}
.caps button{background:var(--hud-bg);border:1px solid var(--hud-rule);color:var(--hud-ink);font:calc(14px*var(--ui)) "Noto Serif TC",serif;padding:5px 12px;border-radius:999px;box-shadow:var(--hud-sh);cursor:pointer}
.caps button.on{background:var(--hud-on);color:var(--hud-on-ink);border-color:var(--hud-on)}`; document.head.appendChild(css);
  const mk=(id,list,key,pick)=>{ const d=document.createElement('div'); d.className='caps'; d.id=id; d.innerHTML=list.map((k,i)=>`<button data-k="${k}"><i>${i+1}</i>${esc(HT(key+'.'+k))}</button>`).join(''); document.body.appendChild(d); d.onclick=e=>{ const b=e.target.closest('button'); if(b) pick(b.dataset.k); }; return d; };
  const sm=mk('smokepick',SMOKE_TYPES,'smoke',k=>{ closeSmoke(); lightUp(k); });
  let smT=0; const closeSmoke=()=>{ clearTimeout(smT); sm.classList.remove('on'); };
  function pickSmoke(){ if(sm.classList.contains('on')){ closeSmoke(); lightUp(SMOKE_TYPES.includes(mySmokeType)?mySmokeType:'cig'); return; }
    sm.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===mySmokeType)); sm.classList.add('on'); smT=setTimeout(closeSmoke,10000); }
  addEventListener('keydown',e=>{ if(!sm.classList.contains('on')||e.target.tagName==='INPUT'||e.target.tagName==='SELECT'||e.repeat) return; const i=/^(Digit|Numpad)([1-4])$/.exec(e.code); if(i){ e.preventDefault(); e.stopImmediatePropagation(); closeSmoke(); lightUp(SMOKE_TYPES[i[2]-1]); } else if(e.key==='Escape') closeSmoke(); },true);
  const em=mk('emotepick',EMOTES,'emote',k=>{ if(myEmote&&myEmote[0]===k){ myEmote=null; } else { myEmote=[k,Date.now()]; } pushPresence(); toggleEmotes(false); });
  const fc=mk('facepick',EXPR,'x',k=>{ myFace=k===(myFace||myLook.x)?'':k; pushPresence(); toggleEmotes(false); }), box=document.createElement('div'); box.id='emotebox'; box.append(em,fc); document.body.appendChild(box);
  // G (or the menu) shows both rows, the gestures with their numbers; G again gives the numbers to the expressions, once more puts them away. A number or a click does one
  let emT=0, row=em; function toggleEmotes(on){ const was=em.classList.contains('on'); if(on===undefined&&was&&row===em){ row=fc; on=true; } else { row=em; on=on??!was; } clearTimeout(emT); if(on){ closeSmoke(); emT=setTimeout(()=>toggleEmotes(false),10000); } for(const r of [em,fc]){ r.classList.toggle('on',on); r.classList.toggle('off',r!==row); } sync(); }
  addEventListener('keydown',e=>{ if(!em.classList.contains('on')||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||e.repeat) return; const i=/^(Digit|Numpad)([1-9])$/.exec(e.code); if(i){ e.preventDefault(); e.stopImmediatePropagation(); row.children[i[2]-1]?.click(); } else if(e.key==='Escape') toggleEmotes(false); },true);
  function sync(){ em.querySelectorAll('button').forEach(b=>b.classList.toggle('on',!!myEmote&&b.dataset.k===myEmote[0])); fc.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===(myFace||myLook.x))); }
  setInterval(sync,400);
  return {toggleEmotes,pickSmoke,sync}; })();
addEventListener('keydown',e=>{ if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT'||e.repeat) return; const k=e.key.toLowerCase();
  if(k==='g'){ e.preventDefault(); capUI.toggleEmotes(); }
  if(myEmote&&['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)){ myEmote=null; pushPresence(); capUI.sync(); } });
ZL_ANIM.push(()=>{ if(myEmote&&(Date.now()-myEmote[1])/1000>EMOTE_T[myEmote[0]]){ myEmote=null; pushPresence(); } });   // figure.js plays them

// actions
function doJump(){ if(ME.seat>=0||ME.jy>0||ME.jv>0) return; ME.jv=3.3; ME.jy=0.0001; playStep(); myAct=['j',Date.now()]; pushPresence(); }
function toggleCrouch(){ if(ME.seat>=0) return; ME.crouch=!ME.crouch; pushPresence(); }
// others: chat bubbles and jumps, every frame
function tickPeople(dt){ for(const [,o] of others){ const p=o.p||{};
    const cm=Array.isArray(p.cm)?p.cm:null; if(o.cmAt===undefined) o.cmAt=cm&&!(Math.abs(Date.now()-num(cm[1]))<8000)?cm[1]:null; if(cm&&cm[1]!==o.cmAt){ if(typeof cm[0]==='string'){ const nm=str(p.n,12)||'訪客'; chatLine(nm,cm[0].slice(0,120),/^#[0-9a-f]{6}$/i.test(p.c)?p.c:'#888',{at:{x:o.av.g.position.x,z:o.av.g.position.z}}); showBubble(o,cm[0].slice(0,120)); } o.cmAt=cm[1]; }
    // two sat down on one seat within the same moment: the one whose id comes first keeps it
    if(ME.seat>=0&&num(p.s,-1)===ME.seat&&Date.now()-(ME.satAt||0)<4000&&typeof p.pid==='string'&&p.pid&&p.pid<MY_PID){ standUp(); toast('這個位子有人坐了'); }
    if(o.bub){ o.bubT-=dt; if(o.bubT<=0){ o.av.g.remove(o.bub); o.bub.material.map.dispose(); o.bub=null; } }
    const ac=Array.isArray(p.ac)?p.ac:null; if(o.acAt===undefined) o.acAt=ac?ac[1]:null; else if(ac&&ac[1]!==o.acAt){ if(ac[0]==='j') o.jt=0; o.acAt=ac[1]; }
    let jy=0; if(o.jt!==undefined&&o.jt<.68){ o.jt+=dt; jy=Math.max(0,Math.sin(Math.PI*Math.min(1,o.jt/.68)))*.55; }
    const fx=Array.isArray(p.fx)?p.fx:null; if(o.fxAt===undefined) o.fxAt=fx?fx[1]:null; else if(fx&&fx[1]!==o.fxAt){ o.fxAt=fx[1]; if(typeof fx[0]==='string'&&Date.now()-fx[1]<15000){ showBubble(o,fx[0].slice(0,20)); o.bubT=3.2; } }
    o.jyNow=jy; }
  if(chatUI.diag.style.display==='block'){ diagT+=dt; if(diagT>.5){ diagT=0; renderDiag(); } } }
let diagT=0;
const diagT_=(k,d)=>(VRT[k]&&(VRT[k].label||VRT[k].title))||d;
const CARD=(()=>{ try{ const g=renderer.getContext(), x=g.getExtension('WEBGL_debug_renderer_info'), s=String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER)), m=/^ANGLE \([^,]*, (.*?)(?: \(0x[0-9a-f]+\))?(?: Direct3D.*)?,/i.exec(s); return m?m[1]:s; }catch{ return '—'; } })();   // which card the browser draws with
const QNAME={auto:'hud.qAuto',best:'hud.qBest',light:'hud.qLight'};
function renderDiag(){ const now=Date.now(); const L=[`連線：${room?(window.claude&&typeof window.claude.use==='function'?'Claude 房間':(window.__roomKind||'本機')):'離線'}  狀態：${NET.st||'-'}  ${room&&room.mode?room.mode():''}`,`我：${myName}  x ${ME.x.toFixed(1)}  z ${ME.z.toFixed(1)}  ${HT('hud.quality')} ${HT(QNAME[QUALITY.mode])} ${Math.round(FPS.k*100)}% × ${renderer.getPixelRatio().toFixed(2)}  ${HT('hud.light')} ${LIGHT_POOL.length}  ${FPS.v.toFixed(0)} fps`,
    `${diagT_('hud.card','顯示卡')}：${CARD}`,`${diagT_('hud.cost','每格花的時間')}：${diagT_('hud.costGpu','顯示卡')} ${OUT.gpu===null?'—':OUT.gpu.toFixed(1)+' ms'}  ${diagT_('hud.costCpu','處理器')} ${OUT.cpu.toFixed(1)} ms  ${innerWidth}×${innerHeight}×${devicePixelRatio.toFixed(2)}`];
  const V=VOICE.stat.map(([id,q,want,cut])=>`${str(others.get(id)?.p.n,12)||'訪客'} ${q.toFixed(2)}/${want.toFixed(2)}s ${diagT_('hud.voiceCut','斷音')} ${cut}`); if(V.length) L.push(`${diagT_('hud.voiceBuf','語音緩衝')}：${V.join('  ')}`);
  if(!others.size) L.push('（目前沒有收到其他人的資料）');
  for(const [k,o] of others){ const p=o.p||{}, v=NET.peers&&NET.peers.get(k); L.push(`${str(p.n,12)||'訪客'}  x ${num(p.x).toFixed(1)}  z ${num(p.z).toFixed(1)}  座位 ${num(p.s,-1)}`+(v?`  即時 ${v.fast?((now-v.fast)/1000).toFixed(1)+'s':'—'}  同步 ${v.slow?((now-v.slow)/1000).toFixed(1)+'s':'—'}`:'')); }
  chatUI.diag.textContent=L.join('\n'); }
function toggleDiag(){ chatUI.diag.style.display=chatUI.diag.style.display==='block'?'none':'block'; if(chatUI.diag.style.display==='block') renderDiag(); }
// How many points the house is drawn on follows the card: FPS.k of the full number each way, enlarged again by 20d-sharp.js.
// OUT.gpu says how long the card works on a frame. Only when the card is what is slow are there fewer points; when it is something
// else, fewer would blur the picture for nothing. Where the browser does not tell (OUT.gpu null), it is tried, and taken back if it did not help.
// Frames are counted by the real clock: dt stops at .05, and a house at 8 frames a second would pass for 20.
// On a screen finer than 1.5 points to a pixel the picture itself also has two sizes (QUALITY, 01): from low to full when the card has room, and back.
const FPS={v:60,n:0,at:0,k:1,top:1,min:1,good:0,hold:0,rest:20000,up:-1e9,tried:null,bigger:null,easy:0};
FPS.size=px=>{ if(renderer.getPixelRatio()!==px) renderer.setPixelRatio(px); FPS.min=Math.min(1,.6/px); FPS.top=QUALITY.mode==='light'?Math.min(1,(px<1.25?.8:1)/px):1; };
FPS.begin=()=>{ const s=QUALITY.start(); FPS.size(s.px); FPS.k=Math.max(FPS.min,Math.min(FPS.top,s.k)); FPS.good=FPS.hold=FPS.easy=0; FPS.tried=FPS.bigger=null; FPS.rest=20000; FPS.up=-1e9; OUT.forget(); };
FPS.choose=m=>{ QUALITY.mode=m; LS.set('hk-quality',m); FPS.begin(); };
function tickFPS(){ const now=performance.now(), was=FPS.last||now, Q=QUALITY; FPS.last=now; if(now-was>1500||!FPS.at){ FPS.at=now; FPS.n=0; return; }   // the window was away
  FPS.n++; const t=(now-FPS.at)/1000; if(t<1.5) return; FPS.v=FPS.n/t; FPS.at=now; FPS.n=0; if(FPS.warm===undefined){ FPS.warm=1; return; }   // the first moments are still settling
  if(Q.mode==='best') return;
  let g=OUT.gpu; const v=FPS.v, px=renderer.getPixelRatio(), auto=Q.mode==='auto'; if(g!==null&&(g<.2||(v<50&&g<=13&&OUT.cpu<600/v))) FPS.blind=true; if(FPS.blind) g=null;   // nobody owns up to being slow: the card's clock is not to be trusted here, so go by trying
  const set=k=>{ k=Math.max(FPS.min,Math.min(FPS.top,Math.round(k*20)/20)); FPS.good=0; if(k===FPS.k) return; if(k>FPS.k) FPS.up=now; else FPS.rest=now-FPS.up<20000?Math.min(600000,FPS.rest*3):20000; FPS.k=k; /* went up in vain: wait longer before the next try */ OUT.forget(); if(auto) Q.keep({k}); };
  const size=n=>{ FPS.k=Math.min(1,FPS.k*px/n); FPS.size(n); FPS.k=Math.max(FPS.min,FPS.k); FPS.good=0; OUT.forget(); Q.keep({px:n,k:FPS.k}); };
  if(auto){
    // twelve lamps next time, once the card has shown for a minute that it hardly notices the house; seven again when it is hard pressed
    if(g!==null){ FPS.easy=FPS.k===1&&px===Q.full&&g<6?FPS.easy+1:0; if(FPS.easy>=40) Q.keep({lamps:12}); } if(FPS.k<1) Q.keep({lamps:7});
    if(Q.full>Q.low){ const B=FPS.bigger;
      if(B&&g===null&&px===Q.full){ if(v<50){ FPS.bigger=null; FPS.small=true; size(Q.low); return; } if(++B.n>6) FPS.bigger=null; }   // tried without a clock, and it was too much
      else if(px<Q.full&&FPS.k===1&&!FPS.small&&(g!==null?g*(Q.full/px)**2<10:v>56)){ if(++FPS.good>=(g!==null?3:6)){ FPS.bigger={n:0}; size(Q.full); FPS.k=1; Q.keep({k:1}); } return; }
      else if(px>Q.low&&FPS.k*px<1.2){ FPS.small=true; size(Q.low); return; } } }   // enlarging to the full size is work too: not worth it for so few points
  if(g!==null){ const room=g*((FPS.k+.1)/FPS.k)**2;
    if(v<50&&g>13&&FPS.k>FPS.min){ set(Math.min(FPS.k-.05,Math.max(FPS.k*.75,FPS.k*Math.sqrt(13/g)))); FPS.hold=now+FPS.rest; }
    else if(FPS.k<FPS.top&&(room<11||(v>56&&now>FPS.hold))){ if(++FPS.good>=(room<11?2:4)) set(FPS.k+.1); } else FPS.good=0; }
  else { const T=FPS.tried; if(T&&FPS.k<=T.k*.76){ FPS.tried=null; if(v<T.v*1.1){ set(T.k); FPS.hold=now+(FPS.vain=Math.min(1800000,(FPS.vain||20000)*3)); return; } }   // no faster for it: the card is not what is slow
    if(v<45&&FPS.k>FPS.min&&now>FPS.hold){ if(!T) FPS.tried={v,k:FPS.k}; set(FPS.k-.1); }
    else if(v>56&&FPS.k<FPS.top){ FPS.tried=null; if(++FPS.good>=4) set(FPS.k+.1); } else FPS.good=0; } }

/* ---------------- toast ---------------- */
// Top right, under the menu button, three at the most. toast(): the answer to something you just did, shown at once (the oldest one makes
// room). note(): something that happened in the house; it waits for a free place and until you have finished talking, and stays in EVENTS for 近況.
var toast, note; const EVENTS=[], NOTEQ=[];
{ const box=$('#evs'), live=[];
  const drop=o=>{ const i=live.indexOf(o); if(i<0) return; live.splice(i,1); clearTimeout(o.t); o.el.classList.remove('on'); setTimeout(()=>o.el.remove(),350); };
  const show=(s,ms)=>{ let o=live.find(x=>x.s===s); if(!o){ while(live.length>=3) drop(live[0]); const el=document.createElement('div'); el.textContent=s; box.append(el); void el.offsetWidth; el.classList.add('on'); live.push(o={s,el}); } clearTimeout(o.t); o.t=setTimeout(()=>drop(o),ms); };
  toast=(s,ms=5200)=>{ if(s) show(String(s),ms); };
  note=(s,ms=6000)=>{ if(!s) return; EVENTS.unshift({t:Date.now(),s:String(s)}); if(EVENTS.length>12) EVENTS.length=12; NOTEQ.push([String(s),ms]); if(NOTEQ.length>6) NOTEQ.shift(); };
  setInterval(()=>{ if(NOTEQ.length&&live.length<3&&!document.body.classList.contains('dtalk')) show(...NOTEQ.shift()); },250); }

// {% endraw %}

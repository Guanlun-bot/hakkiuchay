// {% raw %}
/* ================= 選單（Tab）：打開、關上，和管家以外的那幾頁 =================
   One menu for everything: the first page is PANES.home (17-steward), this part adds 天色與天氣, 書與文章, 在齋的人, 自己, 設定
   and the lines at the end of 帶路 that need nobody to show the way. The fields behind them (#hud-state in index.html:
   voice, sound, mouse …) are kept by the parts they belong to; a page only shows them and passes the choice on. */
function openMenu(){ closeReader(); closeChoices(); BNAV=[['home']]; bOpen=true; bRender(true); }
function closeMenu(relock){ closePanel(); if(bOpen){ bOpen=false; bClosedAt=Date.now(); } if(relock&&ctrlMode==='fps'&&!locked()&&VIEW.mode==='walk') try{ canvas.requestPointerLock?.()?.catch(()=>{}); }catch{} }
$('#menuBtn').onclick=e=>{ e.currentTarget.blur(); openMenu(); };
// Tab opens it and puts it away again, also from a slider or a switch; while you are writing it stays an ordinary Tab
const typing=t=>t.tagName==='TEXTAREA'||t.tagName==='INPUT'&&!/^(range|checkbox|radio|button)$/.test(t.type);
addEventListener('keydown',e=>{ if(e.key==='Escape'&&bIsOpen()) closeMenu(); if(e.key!=='Tab'||e.ctrlKey||e.altKey||e.metaKey||!window.__entered||typing(e.target)||!$('#gate').classList.contains('hide')) return;
  e.preventDefault(); if(e.repeat) return; if(bIsOpen()||panel.classList.contains('sub')) closeMenu(true); else openMenu(); });
// something that shows its own list in the panel (books, articles, seats): ‹ comes back here
const subPage=f=>()=>{ bAt()[2]=$('#pbody').scrollTop; f(); panel.classList.add('sub'); }, away=f=>()=>{ closeMenu(); f(); };

PANES.sky=pane=>{ const sky=v=>()=>{ SKY_FORCE=v; updateSky(); window.__hudTheme(); WX.byHand(); bRender(); }, wx=(a,b)=>()=>{ wxSet(a,b); bRender(); };
  seg(grp(pane,NT('sky.label')),'',[[NT('wx.auto'),!SKY_FORCE,sky(null)],[HT('hud.day'),SKY_FORCE==='day',sky('day')],[HT('hud.night'),SKY_FORCE==='night',sky('night')]]);
  seg(grp(pane,NT('wx.label')),'',['','clear','cloudy','rain','storm'].map(v=>[NT('wx.'+(v||'auto')),(WX_FORCE||'')===v,wx(v,WIND.force)]));
  seg(grp(pane,NT('wind.label')),'',['','calm','breeze','strong'].map(v=>[NT('wind.'+(v||'auto')),(WIND.force||'')===v,wx(WX_FORCE,v)])); };

PANES.books=pane=>{ const g=grp(pane); nav(g,HT('hud.books'),'',subPage(showSearch)); nav(g,HT('hud.posts'),'',subPage(showPosts)); };

{ const base=PANES.lead; PANES.lead=pane=>{ base(pane); const g=grp(pane);
  nav(g,HT('hud.seat'),'',subPage(showSeats)); nav(g,HT('hud.plan'),'',away(()=>setView('plan'))); nav(g,HT('hud.entry'),'',away(()=>setView('entry'))); }; }

// who is here, and talking with them: kept up to date while the page is open
PANES.here=pane=>{ const list=para(pane,''), acts=blk(pane,'',[['',()=>$('#voice-toggle').click()],['',()=>$('#voice-mute').click()]]), say=para(pane,'<p class="meta" role="status"></p>').firstChild, vol=$('#voice-volume');
  const v=para(pane,`<label>${esc(HT('hud.vol'))}<input type="range" min="${vol.min}" max="${vol.max}" step="${vol.step}" value="${vol.value}"><output></output></label>`); v.className='lt-t';
  v.oninput=e=>{ vol.value=e.target.value; vol.dispatchEvent(new Event('input')); show(); };
  const [join,mute]=acts.querySelectorAll('button'), put=(el,t)=>{ if(el.textContent!==t) el.textContent=t; }; let was=null;
  function show(){ const h=$('#pl').innerHTML, a=$('#voice-toggle'), b=$('#voice-mute'); if(h!==was) list.innerHTML=was=h;
    put(join,a.textContent); join.disabled=a.disabled; put(mute,b.textContent); mute.hidden=v.hidden=b.hidden; put(say,$('#voice-status').textContent); put(v.querySelector('output'),$('#voice-vol-val').textContent); }
  list.className='grp who'; show(); const t=setInterval(()=>{ if(list.isConnected) show(); else clearInterval(t); },500); };

PANES.me=pane=>{ const g=grp(pane); nav(g,HT('hud.name'),myName,away(showName)); nav(g,HT('hud.smoke'),'',away(toggleSmoke)); nav(g,HT('emote.btn'),'',away(()=>capUI.toggleEmotes(true)));
  const third=()=>{ toggleThirdPerson(); bRender(); }; nav(g,HT('hud.third'),'',third,null,[VIEW.thirdPerson,third]);
  if(POCKET){ const low=()=>{ toggleCrouch(); bRender(); }, fly=()=>{ closeMenu(); window.__setFly(!ME.fly); }; nav(g,HT('pk.jump'),'',away(doJump)); nav(g,HT('pk.crouch'),'',low,null,[!!ME.crouch,low]); nav(g,HT('pk.fly'),'',fly,null,[ME.fly,fly]); } };   // what the keys do on a computer

// how large the writing on the screen is: three steps, and a little more by itself in a tall window
const UISIZE={k:Math.max(0,Math.min(2,Number(LS.get('hk-ui-size')??1)||0)),
  put(){ document.documentElement.style.setProperty('--ui',([.9,1,1.2][this.k]*Math.max(1,Math.min(1.35,Math.sqrt(innerHeight/860)))).toFixed(3)); },
  set(k){ this.k=k; LS.set('hk-ui-size',String(k)); this.put(); } };
UISIZE.put(); addEventListener('resize',()=>UISIZE.put());
// one of a few, the chosen one ticked; the choice goes to the field that keeps it
function pickOne(pane,title,sel){ const g=grp(pane,title); for(const o of sel.options) nav(g,o.textContent,o.value===sel.value?'✓':'',()=>{ sel.value=o.value; sel.dispatchEvent(new Event('change')); bRender(); }).firstChild.setAttribute('aria-pressed',o.value===sel.value); }
PNAME.set=()=>HT('hud.settings');
PANES.set=pane=>{ const g=grp(pane,HT('hud.quality')); for(const m in QNAME){ const on=QUALITY.mode===m; nav(g,HT(QNAME[m]),on?'✓':'',()=>{ FPS.choose(m); bRender(); if(QUALITY.start().lamps!==LIGHT_POOL.length) toast(HT('hud.qNext'),5000); }).firstChild.setAttribute('aria-pressed',on); }
  { const s=grp(pane,HT('hud.size')); [0,1,2].forEach(i=>nav(s,HT('hud.size'+i),UISIZE.k===i?'✓':'',()=>{ UISIZE.set(i); bRender(); }).firstChild.setAttribute('aria-pressed',UISIZE.k===i)); }
  pickOne(pane,HT('hud.audio'),$('#audio-mode')); if(!POCKET) pickOne(pane,HT('hud.mouse'),$('#ctrl-mode')); nav(grp(pane),HT('help.btn'),'',away(()=>helpUI.toggle(true))); };
{ const st=document.createElement('style'); st.textContent='.bp .who .p{display:flex;align-items:baseline;gap:10px;padding:10px 0;border-bottom:1px solid var(--rule);font-size:15.5px}.bp .who .p:last-child{border-bottom:0}.bp .who .dot{width:9px;height:9px;border-radius:50%;flex:none}.bp .who .st{all:unset;margin-left:auto;font-size:14px;color:var(--ink-soft)}.bp button:disabled{opacity:.5;cursor:default}.bp [hidden]{display:none!important}'; document.head.append(st); }
// {% endraw %}

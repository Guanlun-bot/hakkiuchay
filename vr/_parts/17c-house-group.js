// {% raw %}
/* ================= 宅院群組（J）：大家傳的訊息和照片 =================
   A page of the menu (17-steward, 17a-menu): seven days of the household's group, or only its photographs; a photograph opens
   large. What is written there comes from phoneList() in 16c-drama-daily.js, the pictures are in vr/group/. */
{ const css=document.createElement('style'); css.textContent=`
.bp>.grp.gtab{position:sticky;top:-12px;z-index:1;margin:-12px 0 0;padding:4px 0;background:#1a1512}
.bp .gday{margin:20px 0 12px;font-size:14px;letter-spacing:.1em;color:var(--ink-edge)}.bp .gday:first-child{margin-top:4px}
.bp .gm{display:grid;grid-template-columns:40px 1fr;gap:0 12px;margin:0 0 15px}
.bp .gm .h{display:flex;align-items:baseline;gap:10px;font-size:14px;color:var(--ink-soft)}.bp .gm .h time{margin-left:auto;font-variant-numeric:tabular-nums}
.bp .gm .t{margin:1px 0 0;font-size:16px;line-height:1.65;overflow-wrap:anywhere}.bp .gm .t.gone{color:var(--ink-soft);font-size:14.5px}
.bp button.gp{display:block;width:100%;padding:0;margin:7px 0 0;border:0;border-radius:4px;overflow:hidden;background:var(--card);aspect-ratio:4/3;cursor:zoom-in}
.bp button.gp img{display:block;width:100%;height:100%;object-fit:cover;transition:filter .2s}.bp button.gp:hover img{filter:brightness(1.1)}
.bp .gg{display:grid;grid-template-columns:1fr 1fr;gap:16px 10px;margin-top:16px}.bp .gg button.gp{margin:0 0 5px}.bp .gg small{display:block;font-size:13.5px;line-height:1.5;color:var(--ink-soft)}
#gview{position:fixed;inset:0;z-index:46;display:none;align-items:center;justify-content:center;background:rgba(var(--ink-c),.965);color:var(--hud-ink);font-family:"Noto Serif TC","Songti TC",serif;cursor:zoom-out}
#gview figure{margin:0;display:grid;gap:14px;width:fit-content}#gview img{max-width:min(1200px,84vw);max-height:76vh;border-radius:3px}
#gview p{margin:0;width:0;min-width:100%;font-size:calc(18px*var(--ui));line-height:1.6}#gview p small{display:block;font-size:calc(14px*var(--ui));color:var(--hud-soft)}
#gview button{position:absolute;top:0;bottom:0;width:7vw;border:0;background:none;color:var(--hud-soft);font-size:42px;cursor:pointer}#gview button:hover,#gview button:focus-visible{color:#fff;outline:0}
#gview .a{left:0}#gview .z{right:0}`; document.head.append(css); }
noteJoin();   // what was heard before the questions came by themselves
const GROUP={tab:0,read:+LS.get('hk-group-read')||Date.now()-12*H1,at:-1,shots:[]};
const gView=dEl('gview','inked');
const gSrc=p=>p.includes('/')?p:'group/'+p, gTime=t=>hhmm(tpMin(t)), gRead=()=>{ GROUP.read=phSeen=Date.now(); try{ LS.set('hk-group-read',String(GROUP.read)); }catch{} };
const gDay=t=>{ const D=nSplit('ph.day'), k=dayKey(t), d=Math.round((Date.parse(dayKey(Date.now()))-Date.parse(k))/864e5), [,m,n]=k.split('-').map(Number); return (D[d]?D[d]+'　':'')+`${m} 月 ${n} 日　星期${'日一二三四五六'[new Date(k+'T00:00:00Z').getUTCDay()]}`; };
// a message that begins with 「收回：」 can be read for a minute, and then it is gone
const gMsgs=()=>phoneList().map(m=>{ const back=/^收回[：:]/.test(m.x), gone=back&&Date.now()-m.t>60e3; return {...m,x:gone?NT('ph.back'):back?m.x.replace(/^收回[：:]/,''):m.x,p:gone?'':m.p,gone}; });
function groupNews(){ const n=phoneList().filter(m=>m.t>GROUP.read).length; return n?NT('ph.new').replace('{n}',n):''; }
window.__groupOn=()=>bIsOpen()&&bAt()[0]==='group';
PANES.group=pane=>{ const tabs=nSplit('ph.tab'), pick=i=>()=>{ GROUP.tab=i; bRender(); }, box=document.createElement('div'); let sig='';
  const top=grp(pane); top.classList.add('gtab'); seg(top,'',tabs.map((t,i)=>[t,GROUP.tab===i,pick(i)])); pane.append(box);
  const pic=(m,i)=>`<button type="button" class="gp" data-p="${i}" aria-label="${esc(npcName(m.id)+'：'+m.x)}"><img src="${esc(gSrc(m.p))}" alt="" decoding="async"></button>`;
  const draw=()=>{ const L=gMsgs(), s=GROUP.tab+'|'+L.length+'|'+L.filter(m=>m.gone).length+'|'+dayKey(Date.now()); if(s===sig) return false; sig=s; gRead(); GROUP.shots=L.filter(m=>m.p); let day='', h='';
    if(GROUP.tab) h=GROUP.shots.length?`<div class="gg">${GROUP.shots.map((m,i)=>`<div>${pic(m,i)}<small>${esc(npcName(m.id))}　${esc(gDay(m.t).split('　')[0])} ${gTime(m.t)}</small></div>`).reverse().join('')}</div>`:'';
    else for(const m of L){ const d=gDay(m.t); if(d!==day) h+=`<div class="gday">${esc(day=d)}</div>`; h+=`<div class="gm">${stampOf(m.id)}<div><div class="h"><span>${esc(npcName(m.id))}</span><time>${gTime(m.t)}</time></div><p class="t${m.gone?' gone':''}">${esc(m.x)}</p>${m.p?pic(m,GROUP.shots.indexOf(m)):''}</div></div>`; }
    box.innerHTML=h||`<p class="meta">${esc(NT('ph.none'))}</p>`; box.querySelectorAll('[data-p]').forEach(b=>{ b.onclick=()=>gShow(+b.dataset.p); b.firstChild.onerror=()=>{ (GROUP.tab?b.parentNode:b).remove(); }; }); return true; };
  draw(); const pb=$('#pbody'), end=()=>{ pb.scrollTop=GROUP.tab?0:pb.scrollHeight; }; queueMicrotask(end);   // the newest is at the foot
  const t=setInterval(()=>{ if(!box.isConnected){ clearInterval(t); return; } if(gView.style.display==='flex') return; const low=pb.scrollHeight-pb.scrollTop-pb.clientHeight<80; if(draw()&&low&&!GROUP.tab) end(); },2000); };
// ================= one photograph, large: ← → the ones before and after it
function gShow(i){ const L=GROUP.shots, m=L[i]; if(!m) return; GROUP.at=i; gView.innerHTML=`<figure><img src="${esc(gSrc(m.p))}" alt=""><p>${esc(m.x)}<small>${esc(npcName(m.id))}　${esc(gDay(m.t))} ${gTime(m.t)}</small></p></figure>${i>0?'<button type="button" class="a" aria-label="←">‹</button>':''}${i<L.length-1?'<button type="button" class="z" aria-label="→">›</button>':''}`;
  for(const [c,d] of [['.a',-1],['.z',1]]){ const b=gView.querySelector(c); if(b) b.onclick=e=>{ e.stopPropagation(); gShow(i+d); }; } gView.style.display='flex'; }
function gClose(){ gView.style.display='none'; const b=$('#pbody').querySelector(`[data-p="${GROUP.at}"]`); if(b) b.focus({preventScroll:true}); }
gView.setAttribute('role','dialog'); gView.onclick=gClose;
function groupOpen(){ closeReader(); closeChoices(); convEnd(); BNAV=[['home'],['group']]; bOpen=true; bRender(true); }
addEventListener('keydown',e=>{ if(e.ctrlKey||e.metaKey||e.altKey||/^F\d/.test(e.key)) return;
  if(gView.style.display==='flex'){ e.preventDefault(); e.stopImmediatePropagation(); if(e.key==='ArrowLeft') gShow(GROUP.at-1); else if(e.key==='ArrowRight') gShow(GROUP.at+1); else if(!e.repeat&&/^(Escape|Enter| |j|J)$/.test(e.key)) gClose(); return; }
  if(e.key.toLowerCase()!=='j'||e.repeat||!window.__entered||typing(e.target)||window.__storyOn?.()||!$('#gate').classList.contains('hide')) return;
  if(panel.classList.contains('open')&&!bIsOpen()) return; e.preventDefault(); e.stopImmediatePropagation(); if(window.__groupOn()) closeMenu(true); else groupOpen(); },true);
// {% endraw %}

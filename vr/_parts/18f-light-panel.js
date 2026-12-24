// {% raw %}
/* ================= 燈光面板：每間房的亮度、色溫，每盞燈的亮度與位置，嵌燈的方向 =================
   A tab in 許總管's panel, for the master only. Per room, beside its switch (20b): brightness (0–200 %) and colour temperature
   (untouched, it follows the house's own); the wheel over a wall switch sets the same two. Per light in a room, folded below: its brightness and where it sits (north–south, east–west, up–down,
   up to 2 m each way), so the light can come from another side. Spot lights (the dining room's pendant, the 知了間) also turn.
   The lights are the scene's own; the settings are applied where the live light pool takes them (20-blinds.js, __lightAdj),
   and the 正廳 scales its glowing bulbs by its room's brightness (__roomMul).
   Settings: the back office default (npc lt.set, JSON), then the master's own on this device, then whatever the house holds
   now (HOUSE.lset, shared with everyone in the room). 「複製設定」 copies the JSON to paste into lt.set to keep it for good. */
const LSET={r:{},s:{},ver:0};
const lsetKey=v=>v.x.toFixed(2)+','+v.y.toFixed(2)+','+v.z.toFixed(2);
function lsetLoad(o){ LSET.r={}; LSET.s={}; if(o&&typeof o==='object'){ if(o.r&&typeof o.r==='object') LSET.r=JSON.parse(JSON.stringify(o.r)); if(o.s&&typeof o.s==='object') LSET.s=JSON.parse(JSON.stringify(o.s)); } LSET.ver++; }
const lsetPlain=()=>({r:LSET.r,s:LSET.s});
{ let base=null; try{ const t=String(NT('lt.set',0)||'').trim(); if(t) base=JSON.parse(t); }catch(e){ console.warn('lt.set',e); }
  let mine=null; try{ const t=LS.get('hk-lset'); if(t) mine=JSON.parse(t); }catch{}
  lsetLoad(mine||base); window.__lsetBase=base; }
window.__lsetTake=o=>{ if(o&&JSON.stringify(o)!==JSON.stringify(lsetPlain())) lsetLoad(o); };
const roomSet=id=>LSET.r[id]||null;
const lampRoom=v=>window.__lampRoom&&window.__lampRoom(v)||v.userData.room;   // the room whose hours a lamp keeps (20b), so that switch and sliders reach the same lamps
window.__roomK=id=>{ const R=roomSet(id); return R&&R.k?kcol(R.k):null; };
window.__roomMul=id=>{ const R=roomSet(id); return R&&R.v!=null?R.v/100:1; };
// what the light pool asks for each light: a multiplier, a colour (or null for its own), an offset
const _kc={}; const kcol=k=>_kc[k]||(_kc[k]=kelvin(k));
window.__lightAdj=v=>{ const u=v.userData; if(u.adjV===LSET.ver) return u.adj;
  if(!u.wp0) u.wp0=u.wp.clone(); const R=roomSet(lampRoom(v)), L=R&&R.L&&R.L[lsetKey(u.wp0)];
  const m=(R&&R.v!=null?R.v/100:1)*(L&&L.v!=null?L.v/100:1), off=new THREE.Vector3(L?+L.x||0:0,L?+L.y||0:0,L?+L.z||0:0);
  u.adj=(R||L)?{m,col:R&&R.k?kcol(R.k):null,off}:null; u.adjV=LSET.ver; return u.adj; };
// spot lights: found once, turned about their own position (yaw about the vertical, pitch up or down)
let SPOTS=null;
function spotsList(){ if(SPOTS) return SPOTS; SPOTS=[]; scene.traverse(o=>{ if(o.isSpotLight){ o.updateMatrixWorld(); const p=new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);
  SPOTS.push({l:o,p,key:lsetKey(p),room:roomOf({x:p.x,z:p.z}),t0:o.target.position.clone(),c0:o.color.clone()}); } }); return SPOTS; }
let spotVer=-1;
ZL_ANIM.push(()=>{ if(spotVer===LSET.ver||!window.__houseReady) return; spotVer=LSET.ver;
  for(const S of spotsList()){ const a=LSET.s[S.key]||{}, R=roomSet(S.room), d=S.t0.clone().sub(S.l.position), len=d.length()||1;
    let yaw=Math.atan2(d.x,d.z), pit=Math.asin(Math.max(-1,Math.min(1,d.y/len)));
    yaw+=(+a.yaw||0)*Math.PI/180; pit=Math.max(-1.55,Math.min(1.55,pit+(+a.pitch||0)*Math.PI/180));
    S.l.target.position.set(S.l.position.x+Math.sin(yaw)*Math.cos(pit)*len,S.l.position.y+Math.sin(pit)*len,S.l.position.z+Math.cos(yaw)*Math.cos(pit)*len); S.l.target.updateMatrixWorld();
    S.l.color.copy(R&&R.k?kcol(R.k):S.c0); } });
// the rooms that have lights, with names from the places (or lt.r.<id> in the back office)
function lightRooms(){ const ids=new Map(); for(const l of VLIGHTS){ const r=lampRoom(l); if(!ids.has(r)) ids.set(r,[]); ids.get(r).push(l); }
  for(const S of spotsList()) if(!ids.has(S.room)) ids.set(S.room,[]);
  const names={}; for(const p of PLACES){ const r=roomOf({x:p.x,z:p.z}); if(!names[r]) names[r]=plName(p.id); }
  return [...ids.entries()].map(([id,ls])=>({id,ls,name:HT2('lt.r.'+id)||names[id]||id})).sort((a,b)=>a.name.localeCompare(b.name,'zh-Hant')); }
// a small mark on the light being set, while the panel is open on it
const LT_MARK=new THREE.Mesh(new THREE.SphereGeometry(.09,14,10),new THREE.MeshBasicMaterial({color:0xffcc55,transparent:true,opacity:.85,depthTest:false})); LT_MARK.renderOrder=999; LT_MARK.visible=false; scene.add(LT_MARK);
ZL_ANIM.push(()=>{ if(!LT_MARK.visible) return; if(!bIsOpen()||TABS[bTab]!=='light') LT_MARK.visible=false; else LT_MARK.material.opacity=.55+.35*Math.sin(performance.now()/220); });
let ltRoom=null, ltSel=null, ltSendT=0;
function ltChanged(){ LSET.ver++; try{ LS.set('hk-lset',JSON.stringify(lsetPlain())); }catch{}
  clearTimeout(ltSendT); ltSendT=setTimeout(()=>{ if(isBoss()) hAct({lset:lsetPlain()}); },350); }
const slider=(lab,id,min,max,step,val,unit)=>`<p class="lt-row"><span>${esc(lab)}</span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><input type="number" id="${id}n" min="${min}" max="${max}" step="${step}" value="${val}"><span>${esc(unit)}</span></p>`;
function ltWire(d,id,get,set){ const r=d.querySelector('#'+id), n=d.querySelector('#'+id+'n'); const go=v=>{ v=Math.max(+r.min,Math.min(+r.max,+v)); if(!isFinite(v)) return; r.value=v; n.value=v; set(v); ltChanged(); };
  r.oninput=()=>go(r.value); n.onchange=()=>go(n.value); }
// a room's brightness and colour temperature, set straight away; null puts it back to the house's own
const LT_V=[0,200,5], LT_K=[1800,6500,50], houseK=()=>+ctemp.value;
const roomTuned=id=>{ const R=roomSet(id); return !!R&&((R.v!=null&&R.v!==100)||!!R.k); };
function roomTune(id,key,val){ const R=LSET.r[id]||(LSET.r[id]={}); if(key==null){ delete R.v; delete R.k; } else { const [a,b]=key==='v'?LT_V:LT_K; R[key]=Math.max(a,Math.min(b,Math.round(val))); } if(!Object.keys(R).length) delete LSET.r[id]; ltChanged(); }
// two sliders on one line: get() → [brightness, kelvin], set(key, value)
function tunePair(pane,vr,kr,get,set){ const one=(k,r,lab)=>`<label>${esc(lab)}<input type="range" data-t="${k}" min="${r[0]}" max="${r[1]}" step="${r[2]}"><output></output></label>`;
  const d=para(pane,one('v',vr,HT2('lt.v'))+one('k',kr,HT2('lt.k'))); d.className='lt-t';
  const show=()=>{ get().forEach((x,i)=>{ const l=d.children[i]; l.children[0].value=x; l.children[1].value=x+(i?'K':'%'); }); };
  d.oninput=e=>{ set(e.target.dataset.t,+e.target.value); show(); }; show(); return show; }
PANES.light=(top)=>{ let pane=top; if(!document.getElementById('ltcss')){ const st=document.createElement('style'); st.id='ltcss'; st.textContent='.lt-row{display:flex;align-items:center;gap:.5em;margin:.3em 0}.lt-row>span:first-child{width:4.5em;flex:none}.lt-row input[type=range]{flex:1}.lt-row input[type=number]{width:4.2em}.lt-t{display:flex;gap:14px;padding:0 0 10px;border-bottom:1px solid var(--rule)}.lt-t label{flex:1;min-width:0;display:flex;align-items:center;gap:6px;font-size:12px;color:var(--ink-soft)}.lt-t input{flex:1;min-width:0;width:0;accent-color:var(--seal)}.lt-t output{width:3.3em;text-align:right}.bp .br:has(+.lt-t){border-bottom:0;padding-bottom:4px}.lt-lamp{border-top:1px solid var(--rule,#ccc);margin-top:.6em;padding-top:.3em}'; document.head.append(st); }
  blk(pane,'',[[NT('ui.back'),()=>{ bTab=TABS.indexOf('house'); bRender(); }]],'',4);
  if(window.__lightRooms) window.__lightRooms(top);   // every room's switch (20b)
  fold(top,'ltfine',HT2('lt.fine'),d=>{ pane=d; });   // below: one room's lamps, one by one
  const rooms=lightRooms(); if(!rooms.length){ para(pane,'<p class="meta">…</p>'); return; }
  const here=roomOf({x:ME.x,z:ME.z}); if(!ltRoom||!rooms.find(r=>r.id===ltRoom)) ltRoom=(rooms.find(r=>r.id===here)||rooms[0]).id;
  const R0=rooms.find(r=>r.id===ltRoom), R=LSET.r[ltRoom]||{}, lamps=R0.ls.slice().sort((a,b)=>b.userData.wp.y-a.userData.wp.y||a.userData.wp.x-b.userData.wp.x);
  const d=para(pane,`<p class="meta">${esc(HT2('lt.note'))}</p><p class="lt-row"><span>${esc(HT2('lt.room'))}</span><select id="ltr">${rooms.map(r=>`<option value="${esc(r.id)}"${r.id===ltRoom?' selected':''}>${esc(r.name)}</option>`).join('')}</select></p>`);
  d.querySelector('#ltr').onchange=e=>{ ltRoom=e.target.value; ltSel=null; bRender(); };
  const room=()=>LSET.r[ltRoom]||(LSET.r[ltRoom]={});
  // each light
  lamps.forEach((l,i)=>{ const key=lsetKey(l.userData.wp0||l.userData.wp), L=(R.L&&R.L[key])||{}, w=l.userData.wp0||l.userData.wp, open=ltSel===key;
    const box=para(pane,`<div class="lt-lamp"><p class="lt-row"><a href="#" data-k="1">${esc(l.userData.lbl||HT2('lt.lamp'))} ${i+1}　${esc(HT2('lt.at').replace('{高}',w.y.toFixed(1)))}</a></p></div>`);
    box.querySelector('[data-k]').onclick=e=>{ e.preventDefault(); ltSel=open?null:key; bRender(); };
    if(!open) return;
    const lamp=()=>{ const r=room(); r.L=r.L||{}; return r.L[key]||(r.L[key]={}); };
    const q=para(box.firstChild,slider(HT2('lt.v'),'llv',0,200,5,L.v!=null?L.v:100,'%')+slider(HT2('lt.ns'),'llx',-2,2,.05,+L.x||0,'m')+slider(HT2('lt.ew'),'llz',-2,2,.05,+L.z||0,'m')+slider(HT2('lt.ud'),'lly',-2,1,.05,+L.y||0,'m'));
    ltWire(q,'llv',null,v=>{ lamp().v=v; }); ltWire(q,'llx',null,v=>{ lamp().x=v; mark(); }); ltWire(q,'llz',null,v=>{ lamp().z=v; mark(); }); ltWire(q,'lly',null,v=>{ lamp().y=v; mark(); });
    const mark=()=>{ const a=lamp(); LT_MARK.position.set(w.x+(+a.x||0),w.y+(+a.y||0),w.z+(+a.z||0)); LT_MARK.visible=true; }; mark(); });
  // spot lights in the room: their direction
  spotsList().filter(S=>S.room===ltRoom).forEach((S,i)=>{ const a=LSET.s[S.key]||{};
    const q=para(pane,`<div class="lt-lamp"><p>${esc(HT2('lt.spot'))} ${i+1}</p>${slider(HT2('lt.yaw'),'lsy'+i,-180,180,1,+a.yaw||0,'°')}${slider(HT2('lt.pitch'),'lsp'+i,-80,80,1,+a.pitch||0,'°')}</div>`);
    const sp=()=>LSET.s[S.key]||(LSET.s[S.key]={}); ltWire(q,'lsy'+i,null,v=>{ sp().yaw=v; }); ltWire(q,'lsp'+i,null,v=>{ sp().pitch=v; }); });
  blk(pane,'',[[HT2('lt.reset'),()=>{ delete LSET.r[ltRoom]; for(const S of spotsList()) if(S.room===ltRoom) delete LSET.s[S.key]; ltSel=null; ltChanged(); bRender(); }],
    [HT2('lt.resetAll'),()=>{ lsetLoad(window.__lsetBase); ltSel=null; ltChanged(); bRender(); }],
    [HT2('lt.copy'),()=>{ const t=JSON.stringify(lsetPlain()); (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast(HT2('lt.copied'),5000),()=>{ window.prompt(HT2('lt.copied'),t); }); }]]); };
TABS.push('light');
// {% endraw %}

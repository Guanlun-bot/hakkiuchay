// {% raw %}
/* ================= 宅院平面圖：看全宅，點一間就只看那一間 =================
   VIEW.mode 'plan' (setView, applyCamera and the cut through the walls are in 06). The whole house lies as on the loading page, the
   gate on the left and the 正廳 on the right; everything that is not house is covered in ink. A click on a room brings the camera over
   it and covers the rest; its card says what it is and who is in it. The rooms, their names and lines are those of the loading page
   (window.__housePlan, index.html; the back office's loading_rooms). Words: look › plan.* */
const HPL=(()=>{
  const {rooms,says}=window.__housePlan, 
    // (the outer walls are cut open here, and the ground outside shows through them: a room ends at their inner side)
    R=rooms.map(([id,x0,x1,z0,z1])=>id==='front'?{id,x0,x1:52.95,z0:-4.1,z1:23.7}:{id,x0:Math.max(x0,id==='H-zt'?-13.5:-13.75),x1,z0:Math.max(z0,-3.92),z1:Math.min(z1,23.55)}), byId=Object.fromEntries(R.map(r=>[r.id,r])), WHOLE={x0:-14.2,x1:53.6,z0:-4.5,z1:24.1};
  const FOV=34, CUT=2.35, NS='http://www.w3.org/2000/svg', name=r=>says[r.id][0];
  let cur=null, over=null, fit=62, ox=0, oy=0, anim=null, seen='', drawn='', slow=0;
  const css=document.createElement('style'); css.textContent=`
#hplan{position:fixed;inset:0;z-index:8;pointer-events:none;display:none;font-family:var(--f);color:#f6f1e6}
body.planview #hplan{display:block}
body.planview #npchint,body.planview #aim{display:none!important}
#hplan svg{position:absolute;inset:0;width:100%;height:100%}
#hplan .r{fill:rgba(var(--ink-c),.26);stroke:rgba(240,228,205,.42);stroke-width:1;transition:fill .2s,stroke .2s}
#hplan .r.o{fill:rgba(var(--ink-c),0);stroke:var(--ink-edge);stroke-width:2}
#hplan.one .r{fill:none;stroke:rgba(240,228,205,.16)}
#hplan.one .r.o{stroke:rgba(217,185,138,.7)}
#hplan.one .r.c{stroke:var(--ink-edge);stroke-width:1.5}
#hplan text{fill:#f6f1e6;font-size:calc(14.5px*var(--ui));letter-spacing:.06em;text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:rgba(var(--ink-c),.88);stroke-width:4px;stroke-linejoin:round}
#hplan.one text{opacity:0}#hplan.one text.o{opacity:1}
#hplan .hd{position:absolute;left:28px;top:22px;text-shadow:var(--ink-sh)}
#hplan .hd h2{margin:0;font-size:calc(22px*var(--ui));font-weight:600;letter-spacing:.14em}
#hplan .hd p{margin:6px 0 0;font-size:calc(14px*var(--ui));color:#c9bfae}
#hplan button{all:unset;box-sizing:border-box;cursor:pointer;pointer-events:auto;font:calc(15px*var(--ui)) var(--f);color:#f6f1e6;padding:7px 14px;border:1px solid rgba(240,228,205,.24);border-radius:4px;background:rgba(var(--ink-c),.78);text-align:center;transition:background .15s,border-color .15s}
#hplan button:hover{background:rgba(60,49,41,.9);border-color:rgba(240,228,205,.5)}
#hplan button:focus-visible{outline:1px solid #d9b98a;outline-offset:2px}
#hplan .bar{position:absolute;left:28px;bottom:22px;display:flex;gap:8px}
#hplan .bar .z{min-width:2.6em;padding:7px 0}
#hplan .card{position:absolute;right:0;top:0;bottom:0;width:calc(330px*var(--ui));box-sizing:border-box;padding:70px 26px 24px 28px;display:flex;flex-direction:column;background:linear-gradient(100deg,rgba(30,24,20,.955),rgba(20,16,14,.975) 60%);pointer-events:auto;visibility:hidden;transform:translateX(100%);transition:transform .34s cubic-bezier(.5,0,.8,.4),visibility 0s .34s}
#hplan .card::before{content:"";position:absolute;left:0;top:0;bottom:0;width:1px;background:linear-gradient(rgba(217,185,138,.25),rgba(217,185,138,.95) 14%,rgba(217,185,138,.95) 86%,rgba(217,185,138,.25))}
#hplan.one .card{visibility:visible;transform:none;transition:transform .5s cubic-bezier(.16,.84,.3,1),visibility 0s}
#hplan .card h3{margin:0;font-size:calc(25px*var(--ui));font-weight:600;letter-spacing:.1em}
#hplan .card .ln{margin:10px 0 0;font-size:calc(15.5px*var(--ui));line-height:1.8;color:#e4dccd}
#hplan .card h4{margin:24px 0 4px;font-size:calc(13.5px*var(--ui));font-weight:400;color:#d9b98a;letter-spacing:.08em}
#hplan .card .wh{overflow:auto;flex:0 1 auto;scrollbar-width:thin;scrollbar-color:#6b6055 transparent}
#hplan .card .wh div{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-bottom:1px solid rgba(240,228,205,.14);font-size:calc(15px*var(--ui))}
#hplan .card .wh div:last-child{border:0}
#hplan .card .wh small{font-size:calc(13.5px*var(--ui));color:#c9bfae;text-align:right}
#hplan .card .ac{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:22px}
#hplan .card .ac .go{grid-column:1/-1;background:#a8343a;border-color:#a8343a}
#hplan .card .ac .go:hover{background:#b9424a}
#hplan .card .ac .lt{grid-column:1/-1}
#hplan .card .ac [hidden]{display:none}
@media (prefers-reduced-motion:reduce){ #hplan *{transition-duration:.01s!important} }`; document.head.append(css);
  const box=document.createElement('div'); box.id='hplan';
  box.innerHTML=`<svg aria-hidden="true"><defs><mask id="hplmask" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="#fff"/><path fill="#000" stroke="#000"/></mask></defs><rect class="ink" width="100%" height="100%" fill="#15110f" mask="url(#hplmask)"/><g></g></svg>
    <div class="hd"><h2></h2><p></p></div>
    <div class="bar"><button type="button" class="z" data-a="in">＋</button><button type="button" class="z" data-a="out">－</button><button type="button" data-a="top"></button><button type="button" data-a="whole"></button><button type="button" data-a="walk"></button></div>
    <aside class="card" aria-live="polite"><h3></h3><p class="ln"></p><h4></h4><div class="wh"></div><div class="ac"><button type="button" class="go" data-a="go"></button><button type="button" class="lt" data-a="light"></button><button type="button" data-a="prev"></button><button type="button" data-a="next"></button></div></aside>`;
  document.body.append(box); const q=s=>box.querySelector(s), G=q('g'), hole=q('mask path'), ink=q('.ink'), btn=a=>q(`[data-a="${a}"]`);
  for(const r of R){ r.p=G.appendChild(document.createElementNS(NS,'path')); } for(const r of R){ r.t=G.appendChild(document.createElementNS(NS,'text')); }
  const put=(el,t)=>{ if(el.textContent!==t) el.textContent=t; };
  const on=()=>VIEW.mode==='plan', tall=()=>POCKET&&innerWidth<innerHeight, cardW=()=>cur&&!tall()?q('.card').offsetWidth:0, cardH=()=>cur&&tall()?q('.card').offsetHeight:0;
  // where the camera must be for a piece of the house to fill the part of the screen that is free
  function aim(r){ const W=innerWidth, H=innerHeight, e=POCKET?14:34, l=r?e+6:e, rt=W-(r?cardW()+e+6:e), t=r?86:96, b=H-84-cardH(), lx=r?r.x1-r.x0+.5:68.4, lz=r?r.z1-r.z0+.5:29.2, ppm=Math.min((rt-l)/(tall()?lz:lx),(b-t)/(tall()?lx:lz)), k=r||WHOLE;
    return {x:(k.x0+k.x1)/2,z:(k.z0+k.z1)/2,r:H/2/(ppm*Math.tan(THREE.MathUtils.degToRad(FOV/2)))+CUT,ox:(l+rt)/2-W/2,oy:(t+b)/2-H/2}; }
  const north=()=>tall()?Math.PI/2:Math.PI;   // upright, the phone sees the house lengthwise, its gate below
  function fly(now){ const a=aim(cur); fit=a.r; const t0=north(), th=t0+2*Math.PI*Math.round((VIEW.theta-t0)/(2*Math.PI)); anim={t:now?1:0,f:{x:VIEW.target.x,z:VIEW.target.z,r:VIEW.r,ox,oy,th:VIEW.theta,ph:VIEW.phi},a:{...a,th,ph:.001}}; if(matchMedia('(prefers-reduced-motion:reduce)').matches) anim.t=1; }
  function step(dt){ if(!anim) return; anim.t=Math.min(1,anim.t+dt/.55); const u=anim.t, e=u<.5?4*u*u*u:1-(-2*u+2)**3/2, m=k=>anim.f[k]+(anim.a[k]-anim.f[k])*e;
    VIEW.target.set(m('x'),0,m('z')); ox=m('ox'); oy=m('oy'); if(!anim.zoomed) VIEW.r=Math.exp(Math.log(anim.f.r)+(Math.log(anim.a.r)-Math.log(anim.f.r))*e); if(!anim.turned){ VIEW.theta=m('th'); VIEW.phi=m('ph'); } if(u>=1) anim=null; }
  function lens(){ camera.fov=targetFov=FOV; camera.setViewOffset(innerWidth,innerHeight,-ox,-oy,innerWidth,innerHeight); }
  // a room's outline on the screen: the hull of its floor and of the walls where they are cut
  const v=new THREE.Vector3(), at=(x,y,z)=>{ v.set(x,y,z).project(camera); return [(v.x*.5+.5)*innerWidth,(-v.y*.5+.5)*innerHeight]; };
  function outline(r){ const P=[]; for(const y of [0,CUT]) for(const [x,z] of [[r.x0,r.z0],[r.x1,r.z0],[r.x1,r.z1],[r.x0,r.z1]]) P.push(at(x,y,z)); if(r!==cur&&VIEW.phi<.01) return P.slice(4);
    P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]); const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]), half=L=>{ const h=[]; for(const p of L){ while(h.length>1&&c(h[h.length-2],h[h.length-1],p)<=0) h.pop(); h.push(p); } h.pop(); return h; }; return [...half(P),...half([...P].reverse())]; }
  const path=L=>'M'+L.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z', inside=(L,x,y)=>{ let k=false; for(let i=0,j=L.length-1;i<L.length;j=i++) if((L[i][1]>y)!==(L[j][1]>y)&&x<(L[j][0]-L[i][0])*(y-L[i][1])/(L[j][1]-L[i][1])+L[i][0]) k=!k; return k; };
  function draw(){ const key=[VIEW.theta,VIEW.phi,VIEW.r,VIEW.target.x,VIEW.target.z,ox,oy,innerWidth,innerHeight,cur&&cur.id,over&&over.id,camera.fov].join(); if(key===drawn) return; drawn=key;
    const fs=14.5*(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui'))||1);
    for(const r of R){ r.L=outline(r); r.p.setAttribute('d',path(r.L)); r.p.setAttribute('class','r'+(r===over?' o':'')+(r===cur?' c':''));
      const xs=r.L.map(p=>p[0]), ys=r.L.map(p=>p[1]), x0=Math.min(...xs), x1=Math.max(...xs), y0=Math.min(...ys), y1=Math.max(...ys), n=name(r), up=x1-x0<n.length*fs*1.12&&y1-y0>x1-x0;
      const R0=innerWidth-cardW(), X=Math.max(60,Math.min(R0-60,(Math.max(0,x0)+Math.min(R0,x1))/2)), Y=Math.max(90,Math.min(innerHeight-80-cardH(),(Math.max(0,y0)+Math.min(innerHeight,y1))/2));
      r.t.setAttribute('class',r===over&&r!==cur?'o':'');
      if(up){ r.t.replaceChildren(...[...n].map((c,i)=>{ const t=document.createElementNS(NS,'tspan'); t.textContent=c; t.setAttribute('x',X.toFixed(1)); t.setAttribute('y',(Y+(i-(n.length-1)/2)*fs*1.15).toFixed(1)); return t; })); } else { r.t.textContent=n; r.t.setAttribute('x',X.toFixed(1)); r.t.setAttribute('y',Y.toFixed(1)); } }
    hole.setAttribute('d',cur?path(cur.L):R.map(r=>path(r.L)).join('')); ink.setAttribute('opacity',cur?.95:.93); }
  const inRoom=(r,x,z)=>x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1;
  // the people of the house in the room that is looked at: [id, x, z]
  const folk=()=>cur?Object.values(NPC).filter(n=>n.g&&n.g.visible&&!n.away&&inRoom(cur,n.x,n.z)):[];
  function card(){ if(!cur) return; const s=says[cur.id], P=LPLAN[cur.id]; put(q('.card h3'),s[0]); put(q('.card .ln'),s[1]);
    const L=[]; if(inRoom(cur,ME.x,ME.z)) L.push([myName,HT('plan.you')]); for(const [,o] of others){ const g=o.av.g.position; if(inRoom(cur,g.x,g.z)) L.push([str(o.p.n,12)||'訪客','']); } for(const n of folk()) { const t=nState(n); L.push([npcName(n.id),t===s[0]?'':t]); }
    const h=L.length?L.map(([a,b])=>`<div><span>${esc(a)}</span><small>${esc(b)}</small></div>`).join(''):`<div><small>${esc(HT('plan.none'))}</small></div>`; if(h!==seen) q('.wh').innerHTML=seen=h;
    btn('light').hidden=!P; if(P) put(btn('light'),HT(planLit(cur.id)?'plan.off':'plan.on')); }
  function show(r){ cur=r||null; over=null; box.classList.toggle('one',!!cur); btn('whole').hidden=!cur; put(q('.hd p'),HT(cur?'plan.tipRoom':'plan.tip')); btn('whole').style.display=cur?'':'none'; card(); fly(); }
  const go=(d)=>show(R[(R.indexOf(cur)+d+R.length)%R.length]);
  // step into the room: the free spot nearest its middle
  function enter(r){ const cx=(r.x0+r.x1)/2, cz=(r.z0+r.z1)/2, far=Math.max(r.x1-r.x0,r.z1-r.z0)/2; for(let d=0;d<far;d+=.25) for(let a=0;a<6.28;a+=Math.PI/12){ const x=cx+Math.cos(a)*d, z=cz+Math.sin(a)*d; if(inRoom(r,x,z)&&walkable(x,z)){ setView('walk'); ME.x=x; ME.z=z; ME.path=[]; ME.targetYaw=null; ME.afterArrive=null; ME.fly=false; pushPresence(true); toast(name(r),2500); return; } } toast(HT('plan.shut'),3000); }
  const DO={in:()=>planZoom(.8),out:()=>planZoom(1.25),top:()=>fly(),whole:()=>show(null),walk:()=>setView('walk'),go:()=>enter(cur),light:()=>{ planToggle(cur.id); card(); },prev:()=>go(-1),next:()=>go(1)};
  box.onclick=e=>{ const b=e.target.closest('button'); if(b){ DO[b.dataset.a](); b.blur(); } };
  const hit=(x,y)=>{ if(cur&&cur.L&&inside(cur.L,x,y)) return cur; let b=null; for(const r of R) if(r!==cur&&r.L&&inside(r.L,x,y)&&(!b||(r.x1-r.x0)*(r.z1-r.z0)<(b.x1-b.x0)*(b.z1-b.z0))) b=r; return b; };
  addEventListener('keydown',e=>{ if(!on()||panel.classList.contains('open')||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; const k=e.key;
    if(k==='Escape'){ cur?show(null):setView('walk'); } else if(cur&&(k==='ArrowLeft'||k==='ArrowRight')) go(k==='ArrowLeft'?-1:1); else return; e.preventDefault(); e.stopImmediatePropagation(); },true);
  addEventListener('resize',()=>{ if(on()) fly(true); });
  ZL_ANIM.push(dt=>{ if(!on()) return; step(Math.min(dt||.016,.1)); lens(); applyCamera(); rig.updateMatrixWorld(true); camera.matrixWorldInverse.copy(camera.matrixWorld).invert(); draw(); if((slow+=dt||.016)>.5){ slow=0; card(); } });
  return {
    open(){ for(const [a,k] of [['top','top'],['whole','whole'],['walk','walk'],['go','go'],['prev','prev'],['next','next']]) put(btn(a),HT('plan.'+k)); btn('in').ariaLabel=HT('plan.in'); btn('out').ariaLabel=HT('plan.out'); put(q('.hd h2'),HT('plan.title')); put(q('.card h4'),HT('plan.who'));
      document.body.classList.add('planview'); ox=oy=0; drawn=''; VIEW.theta=north(); VIEW.phi=.001; show(null); fly(true); },
    close(){ if(!document.body.classList.contains('planview')) return; document.body.classList.remove('planview'); cur=over=anim=null; box.classList.remove('one'); camera.clearViewOffset(); camera.fov=targetFov=baseFov; camera.updateProjectionMatrix(); canvas.style.cursor=''; },
    hover(x,y){ const r=hit(x,y); over=r===cur?null:r; canvas.style.cursor=over?'pointer':'grab'; return true; },
    // true: the click was for the plan; in the room that is looked at it goes on to the thing under it
    click(x,y){ const r=hit(x,y); if(r&&r===cur) return false; if(r) show(r); return true; },
    // turning or zooming while the camera is on its way: it still goes to the room, but no longer sets that
    zoom(f){ if(anim){ if(!anim.zoomed) VIEW.r=anim.a.r; anim.zoomed=true; } VIEW.r=Math.max(fit*.35,Math.min(fit*1.5,VIEW.r*f)); }, turn(){ if(anim) anim.turned=true; }, PHI:.95,
    show:id=>show(byId[id]), enter:id=>enter(byId[id]), folk, sees:(x,z)=>!cur||inRoom(cur,x,z), at:()=>cur&&cur.id }; })();
window.__hplan=HPL;
// {% endraw %}

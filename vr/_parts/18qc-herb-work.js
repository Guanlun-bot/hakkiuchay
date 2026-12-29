// {% raw %}
/* ================= 吳醫師在藥櫃前的工作：抓藥、秤藥、搗藥、包藥 =================
   One prescription takes C seconds, and everything in it is read off the clock (stage(), Date.now()), so that all visitors see the
   same drawer open: three drawers of the chest, each pulled out, dipped into and pushed shut; the 戥子, once for each herb; the
   mortar; the sheet of paper folded over the heap, tied, a name written on it, and the packet put with the others.
   Which herbs: those of the list wu.herb.* (back office, 藥名｜說明) that are written on a drawer she can reach (HERB, 18l).
   Which name: the ten of the house in turn. 16e-doctor.js sends her here (__herbPlan) and asks what she is doing (__herbNow).
   Places come from HERB in the world, not from her body, so the hands meet the things however she stands. */
{ const n=NPC.wu, H=HERB, V=THREE.Vector3, sm=THREE.MathUtils.smoothstep, lerp=THREE.MathUtils.lerp, C=160, on=!!H.stand, TOP=H.top||1;
  const ST=[['hdraw',0,14],['hdraw',14,28],['hdraw',28,42],['hweigh',42,82],['hpound',82,110],['hwrap',110,153],['idle',153,C]];
  const SERIF='"Noto Serif TC",serif', M=(c,r=.8,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,...o}), me=(g,geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{ const o=new THREE.Mesh(geo,m); o.position.set(x,y,z); o.rotation.set(rx,ry,rz); o.castShadow=true; o.raycast=()=>{}; g.add(o); return o; };
  const wood=M(0x5b3823,.6), brass=M(0xb08a48,.35,{metalness:.75}), paper=M(0xd9c49a,.95,{side:THREE.DoubleSide}), kraft=M(0xc9ab78,.95), red=M(0x8a3428,.8), bone=M(0xe6dcc4,.4), bam=M(0xb28a50,.75,{side:THREE.DoubleSide});
  // ------------------------------------------------------------ which drawers, for whom
  const TINT={黃耆:0xcdb070,黨參:0xb08a58,白朮:0xb9a27a,茯苓:0xe9e2d0,甘草:0xc0a04e,桂枝:0x7d4a2c,陳皮:0xb5642a,大棗:0x7a2a1c,枸杞:0xb8402a,砂仁:0x6a5038,防風:0xa58a5c,葛根:0xddd0b0,麥冬:0xd8c48c,玉竹:0xc4a35c,石斛:0xa89a48,沙參:0xd9c9a4,山藥:0xeee8da,蓮子:0xe4d6b0,芡實:0xc7a58c,薏仁:0xe6dfcc,山楂:0x9a3a26,麥芽:0xc9a24e,酸棗:0x7c3420,合歡:0x8a6a4a,遠志:0xb59a6a,紫蘇:0x5e4a56,桔梗:0xe0d4b8,菖蒲:0x9a7a52}, HUES=[0x8a6238,0xb99a62,0x5a4632,0x7c7444,0xa8764a,0xcdb98a];
  const tint=t=>TINT[t]||HUES[(t.charCodeAt(0)+(t.charCodeAt(1)||0))%6];
  const LIST=[]; if(on){ const at={}; for(let r=0;r<4;r++) String(NT('nt.herbs.'+r,0)||'').split(/\s+/).forEach((t,i)=>{ const k=Math.floor(i/3); if(t&&k>0&&k<7&&!at[t]) at[t]={r,k}; });
    for(let i=1;i<=60;i++){ const [t,d]=String(NT('wu.herb.'+i,0)||'').split(/[｜|]/); if(t&&at[t]) LIST.push({name:t,note:d||'',key:i,...at[t]}); }
    if(LIST.length<3) for(const t in at) LIST.push({name:t,note:'',...at[t]});
    for(const e of LIST){ e.x=H.x0-H.FW/2+(e.k+.5)*H.cw; e.y=H.y0+H.FH-(e.r+.5)*H.rh; } }
  const FOR=['huo','yu','he','shui','li','fu','cai','xu','lai','chun'], clock=()=>{ const s=Date.now()/1000, c=Math.floor(s/C); return {c,t:s-c*C}; };
  let pc=-1, PK=[]; const picks=c=>{ if(c===pc||!LIST.length) return PK; pc=c; PK=[]; for(let j=0,i=(c*7)%LIST.length;PK.length<3&&j<LIST.length*2;j++,i=(i+1)%LIST.length){ const e=LIST[i]; if(PK.some(q=>q===e||q.r===e.r&&q.k===e.k)) continue; PK.push(e); i+=8; } return PK; };
  const stage=()=>{ const {c,t}=clock(); let i=0; while(i<ST.length-1&&t>=ST[i][2]) i++; return {c,i,act:ST[i][0],u:t-ST[i][1],left:ST[i][2]-t}; };
  // ------------------------------------------------------------ heaps of cut herbs: a little mound of chips, coloured as wanted
  const chip=new THREE.BoxGeometry(.017,.0045,.009);
  function heap(R=.034,N=22,h=.018){ const g=new THREE.Group(), m=M(0xb99a62,.95), I=new THREE.InstancedMesh(chip,m,N), a=new THREE.Matrix4(), q=new THREE.Quaternion(), e=new THREE.Euler(), one=new V(1,1,1); let s=17; const R1=()=>(s=(s*16807)%2147483647)/2147483647;
    for(let i=0;i<N;i++){ const an=R1()*6.28, r=Math.sqrt(R1())*R; e.set(R1()*.7-.35,R1()*6.28,R1()*.7-.35); a.compose(new V(Math.cos(an)*r,.003+(1-r/R)*h*(.5+.5*R1()),Math.sin(an)*r),q.setFromEuler(e),one); I.setMatrixAt(i,a); } I.raycast=()=>{}; I.frustumCulled=false; I.castShadow=true; g.add(I); me(g,new THREE.ConeGeometry(R*.92,h*.95,12),m,0,h*.45,0);
    g.set=(k,t)=>{ g.visible=k>.02; if(!g.visible) return; const c=Math.cbrt(Math.min(1,k)); g.scale.set(c,Math.max(.25,k),c); if(t&&g.t!==t){ g.t=t; m.color.setHex(tint(t)); } }; g.set(0); return g; }
  const HP=[[-.032,-.018],[.034,-.014],[0,.034]];
  function tray(){ const g=new THREE.Group(); me(g,new THREE.LatheGeometry([[0,0],[.078,.001],[.09,.02],[.086,.021],[.075,.006],[0,.005]].map(p=>new THREE.Vector2(...p)),30),bam); g.h=HP.map(([x,z])=>{ const h=heap(.034,18,.02); h.position.set(x,.005,z); g.add(h); return h; }); g.fill=(a)=>PK.forEach((e,i)=>g.h[i].set(a[i]||0,e.name)); return g; }
  // ------------------------------------------------------------ what lies on the counter and in the chest while she works
  const W=new THREE.Group(); scene.add(W); ZL_DYN.push(W); W.visible=false;
  const tableTray=tray(), sheetH=HP.map(([x,z])=>{ const h=heap(.044,26,.022); W.add(h); return h; }); W.add(tableTray); if(on) tableTray.position.set(H.tray.x,TOP,H.tray.z);
  const drawer=new THREE.Group(); W.add(drawer); let dFace=null; const dHeap=[], DM=[0,1].map(()=>M(0xb99a62,.95)); ZL_LIVE.push(...DM);
  if(on){ const w=H.cw-.008, h=H.rh-.008, dp=.3; dFace=new THREE.PlaneGeometry(w,h); me(drawer,dFace,H.front,0,0,.0085); me(drawer,new THREE.BoxGeometry(w,h,.016),wood); for(const e of [-1,1]) me(drawer,new THREE.BoxGeometry(.01,h-.02,dp),wood,e*(w/2-.006),-.006,-dp/2); me(drawer,new THREE.BoxGeometry(w-.01,.008,dp),wood,0,-h/2+.006,-dp/2);
    for(const z of [-.1,-.2]) me(drawer,new THREE.BoxGeometry(w-.02,h-.035,.006),wood,0,-.01,z); me(drawer,new THREE.CylinderGeometry(.013,.015,.006,14),brass,0,-.006,.012,Math.PI/2); me(drawer,new THREE.TorusGeometry(.017,.003,6,18),brass,0,-.024,.015);
    for(let i=0;i<2;i++){ const b=me(drawer,new THREE.BoxGeometry(w-.022,.05,.088),DM[i],0,.0,-.052-i*.1), q=heap(.044,30,.014); q.position.set(0,.024,-.052-i*.1); drawer.add(q); dHeap.push({b,q}); }
    // the hole behind it
    const k=me(W,new THREE.PlaneGeometry(w,h),M(0x120a06,1)); drawer.hole=k; }
  let shownD=null; const M4=new THREE.Matrix4(); function ring(e,on1){ if(!e) return; const i=e.r*8+e.k; for(const [I,dy,dz] of [[H.pl,.012,.009],[H.rg,-.006,.013]]){ const y=H.y0+H.FH-(e.r+.62)*H.rh; M4.makeTranslation(e.x-H.x0,y+dy,H.zf-H.z0+dz); if(!on1) M4.scale(new V(0,0,0)); I.setMatrixAt(i,M4); I.instanceMatrix.needsUpdate=true; } }
  function setDrawer(e,op){ const v=!!e&&op>.004; if(!v) e=null; if(shownD!==e){ ring(shownD,true); ring(e,false); shownD=e; if(e){ const a=dFace.attributes.uv, u0=e.k*H.cw/H.FW, u1=(e.k+1)*H.cw/H.FW, v1=1-e.r*H.rh/H.FH, v0=1-(e.r+1)*H.rh/H.FH; [[u0,v1],[u1,v1],[u0,v0],[u1,v0]].forEach(([p,q],i)=>a.setXY(i,p,q)); a.needsUpdate=true;
      const others=LIST.filter(o=>o.r===e.r&&o!==e); dHeap.forEach(({b,q},i)=>{ const t=i&&others.length?others[(e.k+i)%others.length].name:e.name; q.set(1,t); b.material.color.setHex(tint(t)).multiplyScalar(.75); }); drawer.hole.position.set(e.x,e.y,H.zf+.0075); } }
    drawer.visible=v; if(drawer.hole) drawer.hole.visible=v; if(v) drawer.position.set(e.x,e.y,H.zf+.008+op*.21); }
  // the sheet of paper that is folded: a net of points, bent over four edges one after the other
  const SN=22, SS=.3, SC=.052, sg=new THREE.PlaneGeometry(SS,SS,SN,SN); sg.rotateX(-Math.PI/2); const base=sg.attributes.position.array.slice(), sheet=me(W,sg,paper); sheet.frustumCulled=false; let sKey='';
  function fold(f,bulge){ const key=f.map(v=>v.toFixed(3)).join()+bulge.toFixed(3); if(key===sKey) return; sKey=key; const p=sg.attributes.position.array;
    for(let i=0;i<p.length;i+=3){ let x=base[i], z=base[i+2], y=0; const turn=(d,a)=>{ const L=d-SC; if(L<=0) return d; const th=a*Math.PI; const q=L*Math.cos(th)-y*Math.sin(th)*.3; y=L*Math.sin(th)+y*Math.abs(Math.cos(th))+.0025*a; return SC+q; };
      if(z<0) z=-turn(-z,f[0]); else z=turn(z,f[1]); if(x<0) x=-turn(-x,f[2]); else x=turn(x,f[3]);
      const r2=(x*x+z*z)/(.05*.05), up=Math.max(f[0],f[1],f[2],f[3])>0&&(Math.abs(base[i])>SC||Math.abs(base[i+2])>SC)?1:0; y+=up*bulge*Math.exp(-r2*.8); p[i]=x; p[i+1]=y; p[i+2]=z; }
    sg.attributes.position.needsUpdate=true; sg.computeVertexNormals(); }
  // the finished packet, its string and the name on it
  const pack=new THREE.Group(); W.add(pack); { const o=me(pack,new THREE.CylinderGeometry(.036,.062,.05,4,1),kraft,0,.025,0,0,Math.PI/4); pack.str=[0,1].map(t=>{ const s=new THREE.Group(); me(s,new THREE.BoxGeometry(t?.003:.054,.003,t?.054:.003),red,0,.0515,0); for(const e of [-1,1]) me(s,new THREE.BoxGeometry(t?.003:.0545,.003,t?.0545:.003),red,t?0:e*.0347,.026,t?e*.0347:0,t?e*1.22:0,0,t?0:-e*1.22); pack.add(s); return s; });
    pack.bow=new THREE.Group(); pack.add(pack.bow); for(const e of [-1,1]){ const l=me(pack.bow,new THREE.TorusGeometry(.0095,.0016,5,14),red,e*.0095,.0565,0,1.2,0,0); l.scale.x=1.3; } }
  const cv=document.createElement('canvas'); cv.width=80; cv.height=136; const ctex=new THREE.CanvasTexture(cv); ctex.colorSpace=THREE.SRGBColorSpace; const label=me(pack,new THREE.PlaneGeometry(.032,.054),new THREE.MeshStandardMaterial({map:ctex,roughness:.9}),0,.0545,0,-Math.PI/2,0,Math.PI); label.castShadow=false; let lKey='';
  function write(name,k){ const L=[...String(name)].slice(0,3), m=Math.ceil(k*L.length), key=name+m; if(key===lKey) return; lKey=key; const q=cv.getContext('2d'); q.fillStyle='#b8432e'; q.fillRect(0,0,80,136); q.strokeStyle='rgba(50,14,8,.6)'; q.lineWidth=3; q.strokeRect(5,5,70,126); q.fillStyle='#1b100b'; q.textAlign='center'; q.textBaseline='middle'; q.font='700 38px '+SERIF; for(let i=0;i<m;i++) q.fillText(L[i],40,68+(i-(L.length-1)/2)*41); ctex.needsUpdate=true; }
  const thread=me(W,new THREE.CylinderGeometry(.0013,.0013,1,5),red); thread.castShadow=false; const _d=new V(); function string(a,b){ thread.visible=true; _d.copy(b).sub(a); const L=_d.length(); thread.position.copy(a).addScaledVector(_d,.5); thread.scale.set(1,L,1); thread.quaternion.setFromUnitVectors(new V(0,1,0),_d.normalize()); }
  // ------------------------------------------------------------ what she holds; put away in the frame in which no hand asks for it
  const K={}; let F=0; const kit=(k,f)=>{ const g=new THREE.Group(); f(g); g.visible=false; K[k]=g; n.g.userData.parts.hands[1].add(g); }, hold=(i,k,a,q)=>{ const g=K[k]; g.visible=true; g.fr=F; handHold(n,i,g,a,q); return g; }, has=k=>K[k].visible;
  kit('tray',g=>{ const t=tray(); g.add(t); g.t=t; });
  kit('pinch',g=>{ g.m=M(0xb99a62,.95); for(let i=0;i<7;i++) me(g,chip,g.m,(i%3-1)*.007,-.012+(i%2)*.006,(i%4-1.5)*.006,i*.7,i*1.3,i); });
  kit('scale',g=>{ g.beam=new THREE.Group(); g.add(g.beam); me(g.beam,new THREE.CylinderGeometry(.0028,.0042,.33,8),bone,-.105,0,0,0,0,Math.PI/2); me(g.beam,new THREE.CylinderGeometry(.0048,.0048,.014,8),brass,.056,0,0,0,0,Math.PI/2); me(g,new THREE.CylinderGeometry(.0012,.0012,.05,4),red,0,.025,0);
    g.pan=new THREE.Group(); g.add(g.pan); const tip=new THREE.Group(); g.pan.add(tip); g.tip=tip; me(tip,new THREE.LatheGeometry([[0,0],[.03,.003],[.046,.015],[.045,.0165],[0,.005]].map(p=>new THREE.Vector2(...p)),26),brass,0,-.13,0).material.side=THREE.DoubleSide; for(let i=0;i<3;i++){ const a=i*2.094+.5, x=Math.cos(a)*.045, z=Math.sin(a)*.045, s=me(tip,new THREE.CylinderGeometry(.0008,.0008,1,4),red); const d=new V(-x,.115,-z), L=d.length(); s.scale.y=L; s.position.set(x/2,-.0575,z/2); s.quaternion.setFromUnitVectors(new V(0,1,0),d.normalize()); s.castShadow=false; }
    g.h=heap(.034,20,.02); g.h.position.y=-.125; tip.add(g.h); g.w=new THREE.Group(); g.add(g.w); me(g.w,new THREE.CylinderGeometry(.0008,.0008,.05,4),red,0,-.025,0); me(g.w,new THREE.CylinderGeometry(.011,.013,.024,14),brass,0,-.06,0); });
  kit('pestle',g=>me(g,new THREE.LatheGeometry([[0,0],[.022,.004],[.025,.03],[.011,.05],[.0095,.17],[.018,.19],[0,.2]].map(p=>new THREE.Vector2(...p)),16),brass));
  kit('brush',g=>{ me(g,new THREE.CylinderGeometry(.0045,.0045,.15,10),M(0x7a5a34,.5),0,.02,0); me(g,new THREE.ConeGeometry(.0055,.028,10),M(0x1a1512,.7),0,-.068,0,Math.PI); });
  kit('stick',g=>me(g,new THREE.CylinderGeometry(.003,.0035,.15,7),bam,0,-.03,0));
  kit('date',g=>{ const o=me(g,new THREE.SphereGeometry(.012,10,8),M(0x7a2418,.45)); o.scale.set(1,1.45,1); o.rotation.z=1.3; });
  { const p=new THREE.Group(), t=tray(); t.position.y=-.015; p.add(t); p.visible=false; p.t=t; n.propRoot.add(p); n.propG.htray=p; }
  const once={}; const tick=(k,i)=>{ if(once[k]===i) return false; once[k]=i; return Math.hypot(ME.x-n.x,ME.z-n.z)<9; }, snd=(...a)=>{ const d=Math.hypot(ME.x-n.x,ME.z-n.z); a[3]*=Math.max(.12,1-d/9); noiseBurst(...a); };
  const DOWN=[-.3,-.9,0], v=(x,y,z)=>new V(x,y,z), mix=(a,b,k)=>a.clone().lerp(b,k);
  // a pinch taken at a and let fall at b; f 0..1. Returns whether it is in her fingers
  function dip(f,a,b,t,up=.07){ const go=sm(f,0,.24), dig=f>.24&&f<.44?Math.sin((f-.24)/.2*Math.PI*2)*.008:0, k=sm(f,.44,.76), p=f<.44?mix(b,a,go):mix(a,b,k); p.y+=up*Math.sin(Math.PI*(f<.44?go:k))+dig; const full=f>.34&&f<.82; handTo(n,1,{at:p,n:[-.35,-.9,0],g:[-.25,-.6,-.8],sh:f>.82||f<.2?'open':'pinch'}); if(full){ const g=hold(1,'pinch',hv(0,0,0),HQ0); g.m.color.setHex(tint(t)); } return full; }

  // ------------------------------------------------------------ the four kinds of work
  const work={op:0,e:null}, S0=()=>{ const s=stage(); s.p=picks(s.c); return s; };
  Object.assign(NHAND_ACT,{
    hdraw:()=>{ const s=S0(), e=s.p[Math.min(2,s.i)], u=s.u; if(s.act!=='hdraw'||!e) return; const op=sm(u,3.5,4.7)-sm(u,11.7,12.7), zf=H.zf+op*.21; work.op=op; work.e=e; work.fr=F;
      const ty=Math.max(.98,Math.min(1.17,e.y+.03)), T=v(e.x-.265,ty,H.zf+.25), D=v(e.x,e.y+.075,zf-.05);
      handTo(n,0,{at:T,n:[0,1,0],g:[-.35,0,-1],sh:'under'}); const g=hold(0,'tray',hv(0,-.004,0),HQ0); const f=Math.max(0,Math.min(2.999,(u-5)/2.15)), k=Math.floor(f), done=u<5?0:u>=11.45?1:(k+(f-k>.8?1:0))/3; g.t.fill([0,1,2].map(i=>i<s.i?1:i===s.i?done:0));
      if(u<5) handTo(n,1,{at:v(e.x,e.y-.02,zf+.045),n:[-.15,-.95,-.1],g:[-.1,.1,-1],sh:'pinch'});
      else if(u<11.45){ dip(f-k,D,T.clone().add(v(.03,.075,0)),e.name,.05); if(f-k>.26&&tick('rus',s.c+'.'+s.i+'.'+k)) snd(.28,3200,.7,.035); }
      else if(u<12.9) handTo(n,1,{at:v(e.x+.03,e.y+.005,zf+.028),n:[0,0,-1],g:[-.1,1,-.15],sh:'flat'}); else handTo(n,1,{at:T.clone().add(v(.12,.0,.05)),n:[-.9,.3,0],g:[-.2,0,-1],sh:'cup'});
      if(u>3.5&&u<4.5&&tick('op',s.c+'.'+s.i)) snd(.55,420,1.2,.05); if(u>12.45&&u<13.4&&tick('sh',s.c+'.'+s.i)) snd(.09,210,1.5,.16); },
    // the 戥子: held by its cord in the left hand, a pinch and another into the pan, the weight moved out until the beam lies level, tipped on to the paper
    hweigh:()=>{ const s=S0(), q=(s.u-3.2)/12, r=Math.max(0,Math.min(2,Math.floor(q))), f=s.u<3.2?0:Math.min(12,(q-r)*12), t=(s.p[r]||{}).name||'', go=sm(f,7.8,8.9)-sm(f,10.4,11.6), pour=sm(f,9,9.7)-sm(f,10.2,10.6);
      const ps=H.paper, heapAt=v(ps.x+HP[r][0]*1.5,0,ps.z+HP[r][1]*1.5), F0=v(H.x0+.21,1.275,H.edge+.085), F1=v(heapAt.x+.04,1.2,heapAt.z-.05), P=mix(F0,F1,go); P.y+=.03*Math.sin(go*Math.PI);
      const a1=Math.max(0,Math.min(1.999,f/2.2)), k=Math.floor(a1), inPan=f>=4.4?1:(k+(a1-k>.8?1:0))/2, sl=sm(f,4.8,6.6), osc=f>6.4&&f<9?Math.sin((f-6.4)*5)*Math.exp(-(f-6.4)*1.6)*.07:0, tilt=-(inPan*.2*(1-sl))+(f<4.4&&!inPan?.05:0)+osc, wx=-(.045+.105*sl*[1,.8,.62][r]);
      handTo(n,0,{at:P.clone().add(v(0,.045,0)),n:[-.5,-.85,.1],g:[-.75,-.25,-.6],sh:'pinch',pole:[.7,-1,.2]});
      const g=hold(0,'scale',hv(0,.045,0),HQ0); g.beam.rotation.z=tilt; g.pan.position.set(Math.cos(tilt)*.056,Math.sin(tilt)*.056,0); g.w.position.set(Math.cos(tilt)*wx,Math.sin(tilt)*wx,0); g.tip.rotation.x=-pour*1.15; g.tip.position.y=-pour*.02; g.h.set(f>9.1?1-sm(f,9.3,10):inPan,t);
      const pan=P.clone().add(v(-.056,-.13,0)); if(f<4.4) { const full=dip(a1-k,v(H.tray.x-HP[r][0],TOP+.045,H.tray.z-HP[r][1]),pan.clone().add(v(-.01,.055,0)),t,.04); if(a1-k>.8&&tick('pn',s.c+'.'+r+'.'+k)) snd(.12,4200,2,.03); }
      else if(f<7.2) handTo(n,1,{at:P.clone().add(v(-wx+.004,-.045,-.012)),n:[-.6,-.3,-.7],g:[-.85,.25,-.45],sh:'pinch'});
      else if(f<11.4) handTo(n,1,{at:pan.clone().add(v(-.045,.0,-.02)),n:[-.7,.5,0],g:[-.5,-.1,-.85],sh:'pinch'}); else handTo(n,1,{at:v(H.tray.x,TOP+.11,H.tray.z-.02),n:[-.3,-.9,0],g:[-.2,-.4,-.9],sh:'soft'});
      if(f>9.4&&f<10&&tick('pr',s.c+'.'+r)) snd(.4,3600,.8,.05); },
    // the mortar: six or seven strokes, then round and round along the wall of it
    hpound:()=>{ const s=S0(), u=s.u, m=H.mortar; if(u>24.2){ hold0(m); const f=Math.min(.999,(u-24.2)/3.4); dip(f,v(m.x,TOP+.16,m.z-.01),v(H.paper.x+.05,TOP+.08,H.paper.z-.05),(s.p[0]||{}).name||'',.09); return; }
      const t=Math.max(0,u-2.6)%6.2, i=Math.floor(Math.max(0,u-2.6)/6.2), P=.62, b=t/P, bf=b%1, hit=t<P*7; let y,dx=0,dz=0; if(hit) y=.115*(bf<.68?sm(bf,0,.68):1-Math.pow((bf-.68)/.32,2)); else { const w=(t-P*7)*5.2; y=.004; dx=Math.cos(w)*.022; dz=Math.sin(w)*.022; }
      if(u<2.6) y=.12*(1-sm(u,1.4,2.6)); const q=hq(.1+dz*4,0,.07-dx*5); const tip=v(m.x-dx*.6,TOP+.058+y,m.z+dz*.6); handTo(n,1,{at:tip.clone().add(v(-.012,.142,-.014)),n:[-.95,-.1,.1],g:[-.35,-.1,-1],sh:'grip',grip:true,quick:true,pole:[1,-.7,.2]}); hold(1,'pestle',hv(0,.142,0),q); hold0(m);
      if(hit&&u>2.6&&bf>.93&&tick('pd',s.c+'.'+i+'.'+Math.floor(b))){ snd(.05,1500,5,.22); snd(.16,3400,14,.09); } if(!hit&&tick('gr',s.c+'.'+i)) snd(1.4,1900,2,.03); },
    hwrap:()=>{ const s=S0(), u=s.u, c=v(H.paper.x,TOP,H.paper.z), two=(dx,y,dz,o={},b=c)=>{ for(const i of [0,1]) handTo(n,i,{at:b.clone().add(v(i?-dx:dx,y,dz)),n:[-.5,-.85,0],g:[-.3,-.35,-.9],sh:'pinch',...o}); }, flap=(k,ax,sg0)=>{ const L=SS/2-SC, th=k*Math.PI, d=SC+L*Math.cos(th), y=L*Math.sin(th)+.03+.014*k; return ax?v(sg0*d,y,0):v(0,y,sg0*d); };
      if(u<5.6){ const k=sm(u,3.2,5.2); two(lerp(.13,.055,k),.045,0,{n:[-.9,-.4,0],sh:'flat'}); }                                            // the heap together
      else if(u<8) { const p=flap(sm(u,6,7.6),0,-1); two(.045,p.y,p.z); } else if(u<10.4){ const p=flap(sm(u,8.6,10),0,1); two(.045,p.y,p.z); }   // the edge toward her, then the far one
      else if(u<12.4){ const p=flap(sm(u,10.9,12.1),1,-1); handTo(n,1,{at:c.clone().add(p),n:[-.6,-.8,0],g:[-.4,-.3,-.85],sh:'pinch'}); handTo(n,0,{at:c.clone().add(v(.03,.055,0)),n:[0,-1,0],g:[-.4,-.2,-.9],sh:'flat'}); }
      else if(u<14.4){ const p=flap(sm(u,12.9,14.1),1,1); handTo(n,0,{at:c.clone().add(p),n:[-.6,-.8,0],g:[-.4,-.3,-.85],sh:'pinch'}); handTo(n,1,{at:c.clone().add(v(-.03,.06,0)),n:[0,-1,0],g:[-.4,-.2,-.9],sh:'flat'}); }
      else if(u<15.8) two(.052,.04,0,{n:[-1,-.1,0],sh:'flat'});
      else if(u<21.4){ const a=(u-15.8)/5.6*Math.PI*4, R=.12, p=c.clone().add(v(Math.cos(a)*R*-1,.075+.03*Math.sin(a*2),Math.sin(a)*R*-.8)); handTo(n,1,{at:p,n:[-.4,-.85,0],g:[-.35,-.5,-.8],sh:'pinch'}); handTo(n,0,{at:c.clone().add(v(.04,.058,-.01)),n:[-.35,-.9,0],g:[-.5,-.3,-.8],sh:'point'}); string(c.clone().add(v(0,.05,0)),p.clone().add(v(0,-.02,0))); }
      else if(u<24.6){ const k=sm(u,22,23.6), d=.018+.05*k; two(d,.078+.012*k,0,{n:[-.8,-.5,0],g:[-.5,-.4,-.8]}); if(k>.02&&k<1) string(c.clone().add(v(-d-.0,.066,0)),c.clone().add(v(d,.066,0))); }
      else if(u<32){ const w=u*7, k=sm(u,25.6,31); handTo(n,1,{at:c.clone().add(v(-.018+.007*Math.sin(w),.125+.004*Math.sin(w*1.7),lerp(.016,-.02,k)-.018)),n:[-.8,-.45,.1],g:[-.45,-.35,-.85],sh:'pinch'}); hold(1,'brush',hv(0,.015,0),hq(.18,0,-.12)); handTo(n,0,{at:c.clone().add(v(.056,.03,-.01)),n:[-.95,-.2,0],g:[-.2,-.2,-1],sh:'cup'}); }
      else if(u<37.4){ const p=packAt(s); if(u<36.5) two(.05,.035,0,{n:[-1,-.1,0],sh:'cup'},p); else two(.1,.12,-.03,{sh:'soft'},v(p.x,TOP,c.z)); }
      else { const p=sheetAt(u); for(const i of [0,1]) handTo(n,i,{at:v(p.x+(i?-.1:.1),TOP+.025,p.z-.05),n:[0,-1,0],g:[-.1,-.1,-1],sh:'flat'}); if(tick('sh2',s.c)) snd(.5,2600,.6,.03); }
      if([6.3,8.9,11.2,13.2].some((x,i)=>u>x&&u<x+.5&&tick('fd'+i,s.c))) snd(.22,2800,.7,.05); },
    // in the kitchen: a red date held in the left hand, the stone pushed out with a bamboo stick, the date into the other bowl
    hpit:()=>{ const f=(Date.now()/1000/5)%1, b=PIT.position, A=v(b.x-.02,b.y+.075,b.z+.09), B=v(b.x-.02,b.y+.085,b.z-.09), mid=v(b.x-.06,b.y+.19,b.z), k=sm(f,.72,.84)-sm(f,.9,1), pick=f<.22; handTo(n,0,{at:mix(mid.clone().add(v(0,0,-.02)),B,k),n:[-.5,.45,.3],g:[-.8,.05,-.6],sh:f>.83?'open':'pinch'}); if(f>.2&&f<.84) hold(0,'date',hv(0,.012,0),HQ0);
      const j=f>.36&&f<.66?Math.abs(Math.sin(f*40))*.018:0; handTo(n,1,{at:pick?mix(mid,A,Math.sin(f/.22*Math.PI)):mid.clone().add(v(.005,.05-j,.035)),n:[-.7,-.6,0],g:[-.4,-.3,-.85],sh:'pinch'}); if(pick){ if(f>.11) hold(1,'date',hv(0,.012,0),HQ0); } else hold(1,'stick',hv(0,.02,0),hq(0,0,.35)); } });
  const hold0=m=>handTo(n,0,{at:v(m.x+.116,TOP+.1,m.z-.015),n:[-1,-.05,0],g:[-.3,-.05,-1],sh:'cup'});
  const _p=new V();
  function packAt(s){ const u=s.act==='hwrap'?s.u:s.i>5?99:0, k=sm(u,33,36.2), b=H.pack[s.c%H.pack.length]; b.getWorldPosition(_p); const a=v(H.paper.x,TOP+.002,H.paper.z), p=mix(a,_p,k); p.y+=.09*Math.sin(Math.PI*k); return p; }
  const sheetAt=u=>mix(v(H.stack.x,TOP+.06,H.stack.z),v(H.paper.x,TOP+.002,H.paper.z),sm(u,38,41));
  const ACTS=new Set(['hdraw','hweigh','hpound','hwrap','hpit']); for(const a of ACTS) D_WORK.add(a);
  const pose0=window.__chorePose; window.__chorePose=(m,o)=>{ if(m!==n||!ACTS.has(m.act)) return pose0?pose0(m,o):false; const s=S0(), u=s.u;
    if(m.act==='hpit'){ npcFace(m,{x:m.x+1,z:m.z}); o.lean=.14; o.headX=.42; return true; } npcFace(m,{x:m.x,z:m.z+(m.act==='hdraw'?-1:1)});
    if(m.act==='hdraw'){ const e=s.p[Math.min(2,s.i)]; if(e){ o.lean=.05+Math.max(0,1.2-e.y)*.6; o.headX=Math.max(.12,.5-(e.y-.8)*.6); } }
    else if(m.act==='hweigh'){ const f=((s.u-3.2)/12%1)*12; o.lean=f>4.6&&f<7.6?.1:.12; o.headX=f>4.6&&f<7.6?.22:.36; o.turn=.12*(sm(f,7.8,8.9)-sm(f,10.4,11.6)); }
    else if(m.act==='hpound'){ o.lean=.14; o.headX=.34; } else { o.lean=.2; o.headX=u>24.6&&u<32?.5:.42; } return true; };

  // ------------------------------------------------------------ where she goes next
  const spot=s=>{ const p=picks(s.c); if(s.act==='hdraw'&&p[s.i]) return {x:p[s.i].x-.09,z:H.zf+.5}; const z=H.edge-.3; return s.act==='hpound'?{x:H.mortar.x-.03,z}:s.act==='hwrap'||s.act==='idle'?{x:H.paper.x-.02,z}:{x:H.x0+.16,z}; };
  window.__herbPlan=on&&LIST.length?m=>{ const s=stage(); m.prop=s.i&&s.i<4?'htray':null; if(m.prop) m.propG.htray.t.fill([0,1,2].map(i=>i<s.i?1:0),picks(s.c)); npcGo(m,spot(s),k=>{ const q=stage(); k.prop=null; if(q.i!==s.i){ k.busyUntil=0; return; } k.act=s.act; npcFace(k,{x:k.x,z:k.z+(s.act==='hdraw'?-1:1)}); k.busyUntil=Date.now()+Math.max(200,q.left*1000); }); return true; }:null;
  // what she is doing at this moment, for the talk: {k: draw|weigh|pound|wrap|rest, herb, who}
  window.__herbNow=()=>{ const s=S0(), r=s.act==='hweigh'?Math.max(0,Math.min(2,Math.floor((s.u-3.2)/12))):Math.min(2,s.i), e=s.p[r]||s.p[0]; return {k:s.act==='idle'?'rest':s.act.slice(1),herb:e?e.name:'',note:e?e.note:'',who:npcName(FOR[s.c%10])}; };

  // the two bowls of dates on the kitchen table
  const PIT=new THREE.Group(); scene.add(PIT); ZL_DYN.push(PIT); PIT.visible=false; PIT.position.set(43.96,.846,-.42); { const bw=M(0xe9e4d8,.35,{side:THREE.DoubleSide}), dm=M(0x7a2418,.45); for(const e of [-1,1]){ me(PIT,new THREE.LatheGeometry([[0,.004],[.035,.004],[.075,.045],[.078,.046],[.04,0],[0,0]].map(p=>new THREE.Vector2(...p)),26),bw,0,0,e*.09); const N=e>0?16:9; for(let i=0;i<N;i++){ const a=i*2.4, r=.046*Math.sqrt(i/N), o=me(PIT,new THREE.SphereGeometry(.012,8,6),dm,Math.cos(a)*r,.028+(1-i/N)*.014,e*.09+Math.sin(a)*r,0,a,1.4); o.scale.set(1,1.45,1); } } }

  // ------------------------------------------------------------ the things, frame by frame
  let was=null, said=0, cur='';
  ZL_ANIM.push(()=>{ F++; for(const k in K) if(K[k].visible&&K[k].fr<F-1) K[k].visible=false; PIT.visible=!!window.__doctor&&window.__doctor.phase()==='kitchen'&&!n.away&&Math.abs(n.x-43.55)<1;
    if(!on) return; const duty=!!window.__doctor&&window.__doctor.phase()==='counter'&&!n.away&&LIST.length>0;
    if(duty!==was){ was=duty; H.sheet.visible=!duty; W.visible=duty; if(!duty){ setDrawer(null,0); for(const b of H.pack) b.visible=true; H.steel.visible=H.pestle.visible=true; } } if(!duty) return;
    H.steel.visible=!has('scale'); H.pestle.visible=!has('pestle'); if(Math.hypot(ME.x-H.x0,ME.z-H.edge)>16) return;
    const s=S0(), dt=1/60; if(work.fr>=F-1) setDrawer(work.e,work.op); else { work.op=Math.max(0,work.op-dt*1.5); setDrawer(work.e,work.op); }
    const w=s.i<3?-1:s.i>3?99:(s.u-3.2)/12, a=[0,1,2].map(i=>s.i<3?0:s.i>3?1:sm((w-i)*12,9.3,10.1)), wu=s.act==='hwrap'?s.u:s.i>5?99:0;
    // the tray: on the counter from the weighing on, emptier with every herb
    tableTray.visible=s.i>=3&&n.prop!=='htray'; if(tableTray.visible) tableTray.fill([0,1,2].map(i=>s.i>3?0:Math.max(0,1-sm((w-i)*12,0,4.4))));
    const f=[[6,7.6],[8.6,10],[10.9,12.1],[12.9,14.1]].map(([p,q])=>sm(wu,p,q)*.985), g=sm(wu,3.4,5.2), folded=wu>=14.9;
    sheet.visible=!folded||wu>=38; if(sheet.visible){ if(folded) sheet.position.copy(sheetAt(wu)); else sheet.position.set(H.paper.x,TOP+.002,H.paper.z); fold(folded?[0,0,0,0]:f,.026); }
    sheetH.forEach((h,i)=>{ const k=1.5*(1-.8*g), e=s.p[i]; h.position.set(H.paper.x+HP[i][0]*k,TOP+.004,H.paper.z+HP[i][1]*k); h.set(folded||f[1]>.7?0:a[i],e&&e.name); });
    pack.visible=folded; if(folded){ pack.position.copy(packAt(s)); pack.str[0].visible=wu>18.6; pack.str[1].visible=wu>21.2; pack.bow.visible=wu>23; const k=sm(wu,25.4,31); label.visible=k>0; if(k>0) write(npcName(FOR[s.c%10]),k); }
    thread.visible=n.act==='hwrap'&&wu>15.8&&wu<23.6; H.pack.forEach((b,i)=>b.visible=i<s.c%H.pack.length);
    // a word to herself now and then, when somebody stands near and nobody is talking to her
    const key=s.c+'.'+s.i, now=performance.now(); if(key!==cur&&s.u>5&&ACTS.has(n.act)){ cur=key; if(s.i!==1&&s.i!==2&&now>said&&now>(n.talk||0)&&!boxFor&&Math.hypot(ME.x-n.x,ME.z-n.z)<4.5){ said=now+70000; const q=window.__herbNow(); npcSay('wu',npcLine('wu.mut.'+q.k,{...titleFill(),藥:q.herb,人:q.who})); } } });
  window.__herbWork={stage,ST,C,LIST,W}; }
// {% endraw %}

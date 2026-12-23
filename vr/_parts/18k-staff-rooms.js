// {% raw %}
/* ================= 傭人房與書僮房 =================
   床、床頭櫃在 10-eaves-windows-beds.js；這裡是牆面、地板、衣櫃、書桌椅和書僮房的隔牆。
   22 號房（男：許總管、來哥、鴻師、阿翔）、26 號房（女：貞姨、小穎、阿妮、阿玲）左右對稱：靠窗一座三人通舖，分三段：前段是
   通舖，後段是同樣做法、同樣方向的單人床（床在 10），靠隔間牆那個角落、床頭靠後牆，旁邊一座四門衣櫃；中段門的中線上一張方桌、四張方凳、一盞吊燈。
   山牆正對門的一段是矮櫃和一幅橫畫，古典梳妝台在它旁邊、不正對門。門楣高一圈木線把門、窗、衣櫃頂收在同一條線上。門的一邊是鞋櫃，另一邊是衣帽架。不要再加小物。
   書僮房在 z=0.2 砌牆隔成兩間：裡面靠窗是臥房（衣櫃靠隔牆、正對著床，書桌在床腳和衣櫃之間靠側牆），
   外面靠過廳是日用品儲物間（兩邊櫃子接到天花板），中間的門 dkidr 有人睡覺時關上。椅子能坐（rmchair，文字在後台 rm.seat）。 */
{ const m=(c,r=.9,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r},o));
  const wood=STAFF_WOOD.frame, dark=STAFF_WOOD.dark, lime=new THREE.MeshStandardMaterial({map:texRep(T.white,1,1),roughness:.92}),
    brass=m(0xb5945b,.35,{metalness:.45}), enamel=m(0xeceae2,.22,{side:THREE.DoubleSide}), rim=m(0x2f4a72,.3), glass=m(0xa3adab,.14,{metalness:.25}),
    indigo=m(0x3d4c62), white=m(0xe9e4d8), sage=m(0x6f7a66), rust=m(0x8a5a4a), oat=m(0xb7ab94);
  const sh=o=>{ o.castShadow=true; o.receiveShadow=true; return o; };
  const B=(w,h,d,mt,x,y,z,g=scene)=>sh(box(w,h,d,mt,x,y,z,g));
  const C=(r1,r2,h,mt,x,y,z,g=scene,s=14)=>{ const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,s),mt); o.position.set(x,y,z); g.add(o); return sh(o); };
  const L=(pts,mt,x,y,z,g=scene,s=24)=>{ const o=lathe(pts,mt,s); o.position.set(x,y,z); g.add(o); return sh(o); };
  const G=(x,z,yaw=0,y=0,p=scene)=>{ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=yaw; p.add(g); return g; };
  function soft(w,h,d,r,mt,x,y,z,g=scene){ r=Math.min(r,h/2-.002,w/2-.002,d/2-.002); const s=new THREE.Shape(), a=w/2-r, b=d/2-r; s.moveTo(-a,-b); s.lineTo(a,-b); s.lineTo(a,b); s.lineTo(-a,b); s.closePath();
    const q=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,h-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:3}); q.rotateX(-Math.PI/2); q.translate(0,-(h-2*r)/2,0); const o=new THREE.Mesh(q,mt); o.position.set(x,y,z); g.add(o); return sh(o); }
  // cane webbing for the wardrobe doors: lets the clothes air
  const caneT=ctex(128,128,(c,w,h)=>{ c.fillStyle='#6d5230'; c.fillRect(0,0,w,h); c.lineCap='butt'; const s=32; c.strokeStyle='#cdaa72'; c.lineWidth=5; for(let i=0;i<=w;i+=s) for(const o of [-5,5]){ c.beginPath(); c.moveTo(i+o,0); c.lineTo(i+o,h); c.stroke(); c.beginPath(); c.moveTo(0,i+o); c.lineTo(w,i+o); c.stroke(); } c.strokeStyle='#b8935a'; c.lineWidth=5; for(let i=-h;i<=w+h;i+=s){ c.beginPath(); c.moveTo(i+s/2,0); c.lineTo(i+s/2+h,h); c.stroke(); c.beginPath(); c.moveTo(i+s/2,0); c.lineTo(i+s/2-h,h); c.stroke(); } });
  const cane=(w,h)=>{ const t=caneT.clone(); t.needsUpdate=true; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(w/.075,h/.075); return new THREE.MeshStandardMaterial({map:t,roughness:.75}); };

  // ---- walls limewashed above the brick dado and cypress boards on the floor, as in the 第二進 rooms (18j)
  const floorT=ctex(256,512,grainDraw('#93683f','92,58,30','170,126,82',131,{planks:4,lines:70}));
  function floor(x0,x1,z0,z1){ const t=floorT.clone(); t.needsUpdate=true; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set((x1-x0)/.72,(z1-z0)/4); const f=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),new THREE.MeshStandardMaterial({map:t,roughness:.5})); f.rotation.x=-Math.PI/2; f.position.set((x0+x1)/2,.014,(z0+z1)/2); f.receiveShadow=true; f.userData={type:'floor'}; scene.add(f); pickables.push(f); }
  // a skin of lime on a wall: runs along local x (−len/2 to len/2), faces local +z, from the dado up to top(u); hole [centre, half width, y0, y1] (a door if y0 is 0)
  function skin(x,z,yaw,len,top,hole){ const g=G(x,z,yaw), hl=len/2, sp=new THREE.Shape(), door=hole&&!hole[2]; sp.moveTo(-hl,.9); if(door){ sp.lineTo(hole[0]-hole[1],.9); sp.lineTo(hole[0]-hole[1],hole[3]); sp.lineTo(hole[0]+hole[1],hole[3]); sp.lineTo(hole[0]+hole[1],.9); } sp.lineTo(hl,.9); for(let k=0;k<=24;k++){ const u=hl-len*k/24; sp.lineTo(u,top(u)); } sp.closePath();
    if(hole&&!door){ const p=new THREE.Path(), [c,h,a,b]=hole; p.moveTo(c-h,a); p.lineTo(c-h,b); p.lineTo(c+h,b); p.lineTo(c+h,a); p.closePath(); sp.holes.push(p); }
    const o=new THREE.Mesh(new THREE.ExtrudeGeometry(sp,{depth:.02,bevelEnabled:false}),lime); o.receiveShadow=true; g.add(o); for(const [a,b] of door?[[-hl,hole[0]-hole[1]],[hole[0]+hole[1],hl]]:[[-hl,hl]]) B(b-a,.045,.03,wood,(a+b)/2,.9,.012,g); }

  /* a wardrobe on low feet, its back at local z=0, facing +z: a drawer under each door. With two doors, cane above a wooden panel;
     with four (one for each of the four in a room), plain limed panels, which weigh less on the room than cane, and a post between the doors */
  const limed=new THREE.MeshStandardMaterial({map:texRep(T.white,.7,1.6),roughness:.9});
  function wardrobe(x,z,yaw,W=1.2,n=2,H=1.84,D=.54){ const big=n>2, y0=.38, y1=H-.05, g=G(x,z,yaw), pw=W/n, dw=pw-(big?.05:.02), cw=dw-.11, ch=y1-.07-y0-.4875, cm=big?limed:cane(cw,ch);
    B(W,H-.1,D,wood,0,.1+(H-.1)/2,D/2,g); B(W-.06,.1,D-.06,dark,0,.05,D/2-.01,g); B(W+.03,.03,D+.03,wood,0,H+.012,D/2+.008,g);
    if(big) for(let i=0;i<=n;i++) B(.03,H-.12,.03,wood,Math.max(-W/2+.015,Math.min(W/2-.015,-W/2+i*pw)),.1+(H-.12)/2,D+.01,g);
    for(let i=0;i<n;i++){ const dx=(i+.5-n/2)*pw, e=i%2?1:-1, h=y1-y0, yc=(y0+y1)/2; B(dw,.24,.02,wood,dx,.24,D+.008,g); const k=C(.012,.012,.02,brass,dx,.24,D+.028,g,12); k.rotation.x=Math.PI/2;
      for(const s of [-1,1]) B(.055,h,.022,wood,dx+s*(dw/2-.0275),yc,D+.011,g); for(const [y,hh] of [[y0+.035,.07],[y0+.46,.055],[y1-.035,.07]]) B(cw,hh,.022,wood,dx,y,D+.011,g);
      B(cw,.38,.012,big?limed:wood,dx,y0+.25,D+.006,g); B(cw,ch,.008,cm,dx,y0+.4875+ch/2,D+.007,g); const kn=C(.012,.012,.022,brass,dx-e*(dw/2-.0275),1.06,D+.03,g,12); kn.rotation.x=Math.PI/2; }
    const s=Math.sin(yaw), c=Math.cos(yaw), far=D+.03, a=Math.abs(s)>.5; OB(a?x:x-W/2,a?x+s*far:x+W/2,a?z-W/2:z,a?z+W/2:z+c*far); }
  // a plain writing table, its back at local z=0; two drawers under the top
  function desk(x,z,yaw,W=1.06,D=.48,h=.74){ const g=G(x,z,yaw); B(W,.03,D,wood,0,h-.015,D/2,g); B(W-.08,.1,D-.07,wood,0,h-.08,D/2,g); for(const e of [-1,1]){ for(const zz of [.05,D-.05]) B(.045,h-.03,.045,dark,e*(W/2-.05),(h-.03)/2,zz,g); B(W/2-.09,.075,.012,dark,e*(W/4-.02),h-.08,D-.03,g); B(W/2-.104,.061,.014,wood,e*(W/4-.02),h-.08,D-.0295,g); const k=C(.01,.01,.018,brass,e*(W/4-.02),h-.08,D-.014,g,10); k.rotation.x=Math.PI/2; B(.03,.03,D-.12,dark,e*(W/2-.05),.16,D/2,g); }
    const s=Math.sin(yaw), a=Math.abs(s)>.5; const c=Math.cos(yaw); OB(a?x:x-W/2,a?x+s*D:x+W/2,a?z-W/2:z,a?z+W/2:z+c*D); return {g,h,D}; }
  // a slatted chair, facing local −z; pad: the colour of its cushion
  function chair(x,z,yaw,pad){ const c=G(x,z,yaw), w=.42; B(w,.03,.42,wood,0,.435,0,c); for(const e of [-1,1]){ B(.034,.42,.034,dark,e*(w/2-.02),.21,-.18,c); B(.034,.9,.034,dark,e*(w/2-.02),.45,.19,c); B(.022,.022,.34,dark,e*(w/2-.02),.2,0,c); } B(w-.04,.065,.022,wood,0,.86,.19,c); B(w-.04,.04,.02,wood,0,.56,.19,c); for(const dx of [-.1,0,.1]) B(.036,.27,.014,wood,dx,.7,.19,c); soft(w-.06,.035,.37,.015,pad,0,.467,-.01,c); OB(x-.23,x+.23,z-.23,z+.23); return c; }
  // a lamp for the table (lit after dark while the house is up)
  const LAMPM=new THREE.MeshStandardMaterial({color:0xf2e6cc,roughness:.8,side:THREE.DoubleSide,emissive:0xffc27a,emissiveIntensity:0}); ZL_ANIM.push(()=>{ LAMPM.emissiveIntensity=asleepAt(taipeiNow().min)?0:.9*(1-Math.min(1,SKY_DAY)); });
  const lampOn=(g,x,y,z)=>{ L([[0,0],[.065,0],[.068,.012],[.02,.024],[.009,.05],[.009,.23],[0,.235]],brass,x,y,z,g); L([[.045,.335],[.07,.31],[.115,.215],[.118,.208]],LAMPM,x,y,z,g,26); };
  // ---- the chair as a seat, with an undrawn box to click on (as in 18j)
  const HITM=new THREE.MeshBasicMaterial({visible:false}), sit=(x,z,yaw,ap,w=.46,h=.94)=>{ const si=addSeat(x,z,yaw,'rmchair'); Object.defineProperty(SEATS[si],'name',{get:()=>NT('rm.seat',0)}); SEATS[si].ap={x:ap[0],z:ap[1]}; const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,w),HITM); o.position.set(x,h/2,z); o.rotation.y=yaw; o.userData={type:'seat',si,aim:()=>NT('rm.seat',0)}; scene.add(o); pickables.push(o); };

  /* the dressing table, on the gable wall: a bow-fronted top and a scalloped apron on four cabriole
     legs, two little drawers standing on it, an oval mirror swung between turned posts, and a stool on the same legs. Back at local z=0, facing +z */
  const cabriole=(h,x,z,ox,oz,g,mt)=>{ const q=new THREE.LatheGeometry([[0,0],[.024,0],[.03,.014],[.02,.036],[.015,.08],[.017,h*.4],[.024,h*.66],[.036,h*.88],[.034,h],[0,h]].map(v=>new THREE.Vector2(...v)),14), P=q.attributes.position;
      const t=Math.hypot(ox,oz)||1; for(let i=0;i<P.count;i++){ const u=P.getY(i)/h, o=.05*Math.sin(Math.PI*Math.pow(u,1.7))*(u>.45?1:.35)+(u<.12?.022*(1-u/.12):0)-.012*(u<.45?Math.sin(Math.PI*u/.45):0); P.setX(i,P.getX(i)+ox/t*o); P.setZ(i,P.getZ(i)+oz/t*o); } q.computeVertexNormals(); const o=new THREE.Mesh(q,mt); o.position.set(x,0,z); g.add(o); return sh(o); };
  function dresser(x,z,yaw,pad){ const W=1.12, D=.44, h=.76, g=G(x,z,yaw), mt=dark;
    const bow=(e)=>{ const s=new THREE.Shape(), a=W/2+e; s.moveTo(-a,0); s.lineTo(a,0); s.lineTo(a,-(D-.05)-e); s.bezierCurveTo(a-.1,-D-.01-e,a-.24,-D+.03-e,a-.36,-D-.015-e); s.quadraticCurveTo(0,-D-.075-e,-a+.36,-D-.015-e); s.bezierCurveTo(-a+.24,-D+.03-e,-a+.1,-D-.01-e,-a,-(D-.05)-e); s.closePath(); return s; };
    const slab=(e,d,y,m2)=>{ const q=new THREE.ExtrudeGeometry(bow(e),{depth:d,bevelEnabled:false,curveSegments:14}); q.rotateX(-Math.PI/2); const o=new THREE.Mesh(q,m2); o.position.y=y; g.add(sh(o)); };
    slab(.02,.026,h-.026,mt); slab(-.035,.13,h-.156,mt);
    { const s=new THREE.Shape(), a=W/2-.07; s.moveTo(-a,0); s.lineTo(a,0); s.lineTo(a,-.07); s.bezierCurveTo(a-.1,-.07,a-.14,-.012,a-.26,-.02); s.bezierCurveTo(.12,-.03,.1,-.075,0,-.075); s.bezierCurveTo(-.1,-.075,-.12,-.03,-a+.26,-.02); s.bezierCurveTo(-a+.14,-.012,-a+.1,-.07,-a,-.07); s.closePath(); const o=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false,curveSegments:12}),mt); o.position.set(0,h-.15,D-.075); g.add(sh(o)); }
    B(.38,.085,.012,wood,0,h-.09,D+.012,g); for(const e of [-1,1]){ B(.24,.085,.012,wood,e*.37,h-.09,D-.03,g); for(const [kx,kz] of [[e*.37,D-.016],[e*.09,D+.026]]){ const k=new THREE.Mesh(new THREE.SphereGeometry(.011,12,9),brass); k.position.set(kx,h-.09,kz); g.add(sh(k)); }
      for(const zz of [.05,D-.075]) cabriole(h-.13,e*(W/2-.075),zz,e,zz>.1?1:0,g,mt);
      B(.24,.11,.2,mt,e*.4,h+.055,.13,g); B(.26,.016,.22,mt,e*.4,h+.118,.13,g); B(.2,.08,.012,wood,e*.4,h+.055,.232,g); const k=new THREE.Mesh(new THREE.SphereGeometry(.009,12,9),brass); k.position.set(e*.4,h+.055,.244); g.add(sh(k));
      L([[0,0],[.026,0],[.026,.02],[.014,.05],[.02,.14],[.013,.22],[.019,.34],[.012,.46],[.02,.5],[.022,.52],[.012,.54],[.017,.565],[0,.585]],mt,e*.33,h+.126,.09,g,16); const pin=C(.008,.008,.06,brass,e*.302,h+.52,.09,g,10); pin.rotation.z=Math.PI/2; }
    const mirror=G(0,0,0,0,g); mirror.position.set(0,h+.5,.09); mirror.rotation.x=-.06; const oval=(rx,ry,d,m2,zz)=>{ const s=new THREE.Shape(); s.absellipse(0,0,rx,ry,0,Math.PI*2); const o=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:48}),m2); o.position.z=zz; mirror.add(sh(o)); };
    oval(.275,.4,.016,mt,-.016); oval(.248,.373,.004,glass,.003); { const r=new THREE.Mesh(new THREE.TorusGeometry(1,.06,10,60),mt); r.scale.set(.262,.387,.3); r.position.z=.004; mirror.add(sh(r)); }
    for(const [cx,cy,r] of [[-.075,.415,.03],[.075,.415,.03],[0,.45,.036]]){ const o=new THREE.Mesh(new THREE.TorusGeometry(r,.011,8,22),mt); o.position.set(cx,cy,0); mirror.add(sh(o)); } { const o=new THREE.Mesh(new THREE.SphereGeometry(.016,12,9),brass); o.position.set(0,.45,0); mirror.add(sh(o)); }
    const c=Math.cos(yaw), q=Math.sin(yaw), sx=x+q*(D+.1), sz=z+c*(D+.1), st=G(sx,sz,yaw), ob=(x0,z0,x1,z1,w)=>OB(Math.min(x0,x1)-Math.abs(c)*w,Math.max(x0,x1)+Math.abs(c)*w,Math.min(z0,z1)-Math.abs(q)*w,Math.max(z0,z1)+Math.abs(q)*w); B(.42,.05,.32,mt,0,.4,0,st); soft(.42,.07,.32,.03,pad,0,.455,0,st); for(const a of [-1,1]) for(const b of [-1,1]) cabriole(.38,a*.165,b*.115,a,b,st,mt);
    ob(x,z,x+q*D,z+c*D,W/2); ob(sx-q*.16,sz-c*.16,sx+q*.16,sz+c*.16,.21); sit(sx,sz,yaw,[sx+q*.7,sz+c*.7],.42,.5); }
  // facing the door, a low sideboard on the gable wall (three drawers over three doors) and over it a long ink view, painted here
  function sideboard(x,z){ const W=1.56, D=.42, H=.84, n=3, g=G(x,z,Math.PI/2), pw=W/n, dw=pw-.03; B(W,H-.1,D,wood,0,.1+(H-.1)/2,D/2,g); B(W-.06,.1,D-.05,dark,0,.05,D/2-.01,g); B(W+.04,.03,D+.03,wood,0,H+.013,D/2+.008,g);
    for(let i=0;i<n;i++){ const dx=(i-1)*pw; for(const [y0,y1] of [[.12,H-.23],[H-.2,H-.03]]){ const h=y1-y0, y=(y0+y1)/2; for(const s of [-1,1]){ B(.04,h,.016,dark,dx+s*(dw/2-.02),y,D+.006,g); B(dw-.08,.04,.016,dark,dx,y+s*(h/2-.02),D+.006,g); } const k=C(.011,.011,.022,brass,dx,h>.3?y1-.1:y,D+(h>.3?.012:.012),g,12); k.rotation.x=Math.PI/2; } }
    OB(x,x+D+.03,z-W/2-.02,z+W/2+.02); }
  const inkT=textCanvas(1536,512,(c,w,h)=>{ c.fillStyle='#e8dfca'; c.fillRect(0,0,w,h); const R=rnd(67), hill=(y,a,al,p)=>{ const q=c.createLinearGradient(0,y-a*1.2,0,y+90); q.addColorStop(0,`rgba(48,54,52,${al})`); q.addColorStop(1,'rgba(48,54,52,0)'); c.fillStyle=q; c.beginPath(); c.moveTo(0,h); for(let x=0;x<=w;x+=6) c.lineTo(x,y-a*Math.max(0,.5*Math.sin(x/w*7+p)+.28*Math.sin(x/130+p*2)+.09*Math.sin(x/41+p)+.03*Math.sin(x/13)+.3)); c.lineTo(w,h); c.fill(); };
    hill(250,150,.22,.6); hill(290,120,.3,2.6); hill(330,70,.46,4.4); for(let i=0;i<26;i++){ const x=R()*w, y=380+R()*95; c.strokeStyle='rgba(60,58,52,.15)'; c.lineWidth=1+R(); c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+60,y-3,x+90+R()*90,y); c.stroke(); }
    c.strokeStyle='rgba(38,36,32,.8)'; c.lineWidth=5; c.beginPath(); c.moveTo(470,418); c.quadraticCurveTo(530,430,592,415); c.stroke(); c.lineWidth=3; c.beginPath(); c.moveTo(552,418); c.lineTo(548,386); c.stroke(); });
  function picture(x,z,y){ const g=G(x,z,Math.PI/2); B(1.6,.6,.024,dark,0,y,.012,g); B(1.54,.54,.01,m(0xf0eadc,.95),0,y,.022,g); const o=new THREE.Mesh(new THREE.PlaneGeometry(1.35,.45),new THREE.MeshStandardMaterial({map:inkT,roughness:.95})); o.position.set(0,y,.029); g.add(o); }
  // by the door: a shoe cabinet with cane doors, low enough to stay under the octagonal window, and across the doorway a coat stand
  function shoeCabinet(x,z){ const W=.94, D=.34, H=.84, g=G(x,z,-Math.PI/2), dw=W/2-.02, h=H-.2, y=.1+h/2+.02; B(W,H-.1,D,wood,0,.1+(H-.1)/2,D/2,g); B(W-.06,.1,D-.05,dark,0,.05,D/2-.01,g); B(W+.03,.028,D+.025,wood,0,H+.012,D/2+.006,g);
    for(const e of [-1,1]){ const dx=e*(W/4-.004); for(const s of [-1,1]) B(.05,h,.02,wood,dx+s*(dw/2-.025),y,D+.01,g); for(const s of [-1,1]) B(dw-.1,.05,.02,wood,dx,y+s*(h/2-.025),D+.01,g); B(dw-.1,h-.1,.008,cane(dw-.1,h-.1),dx,y,D+.006,g); const k=C(.011,.011,.02,brass,dx-e*(dw/2-.025),y+.1,D+.028,g,12); k.rotation.x=Math.PI/2; }
    OB(x-D-.03,x,z-W/2,z+W/2); }
  function coatStand(x,z){ const g=G(x,z,.4); L([[0,0],[.022,0],[.026,.2],[.02,.5],[.02,1.5],[.027,1.6],[.02,1.7],[.03,1.74],[.018,1.79],[0,1.8]],wood,0,.06,0,g,18); for(let k=0;k<4;k++){ const a=k*Math.PI/2, p=G(0,0,a,0,g); const leg=B(.03,.03,.25,wood,0,.075,.115,p); leg.rotation.x=.42; const up=C(.009,.012,.17,wood,0,1.66,.08,p,10); up.rotation.x=.95; const t=new THREE.Mesh(new THREE.SphereGeometry(.016,10,8),dark); t.position.set(0,1.712,.152); p.add(sh(t)); }
    OB(x-.2,x+.2,z-.2,z+.2); }

  /* ---------------- 22、26 號房 ---------------- */
  const Q=Math.PI/2, X0=31.84, X1=36.48, WX=39.2-(courtAxis-entryWall-.57*roomWidthScale), WH=.55*roomWidthScale+.13;   // the gable wall and the partition; the court window: its middle and half width
  for(const F of [0,1]){ const Z=v=>F?19.6-v:v, back=F?0:Math.PI, W=X1-X0, xc=(X0+X1)/2;   // 26 is 22 mirrored about the axis; back: facing away from the court wall
    floor(X0,X1,Z(0)-4,Z(0)+4); skin(X0,Z(0),Q,8,u=>roofUnder(u)); skin(xc,Z(4),back,W,()=>roofUnder(3.95)+.03,[(F?1:-1)*(WX-xc),WH,.93,2.51]);
    wardrobe((X0+35.38)/2,Z(-3.98),F?Math.PI:0,35.38-X0-.02,4,2.53,.6); shoeCabinet(X1-.005,Z(1.16)); coatStand(36.17,Z(-1.5)); dresser(X0+.025,Z(1.1),Q,F?rust:indigo); sideboard(X0+.025,Z(-.32)); picture(X0+.025,Z(-.32),1.68);
    // a wooden line round the room at the height of the door head: doors, window and wardrobe all end at it
    { const y=2.605, h=.07, t=.03; B(t,h,8,wood,X0+.03,y,Z(0)); B(t,h,8,wood,X1-.012,y,Z(0)); for(const v of [3.97,-3.97]) B(W,h,t,wood,xc,y,Z(v)); }
    // the table on the line of the door, a stool on each side, a lamp over it
    { const x=34.15, v=-.3, T=.96, g=G(x,Z(v)); B(T,.035,T,wood,0,.742,0,g); B(T-.1,.085,T-.1,wood,0,.68,0,g); for(const a of [-1,1]) for(const b of [-1,1]) B(.055,.725,.055,dark,a*(T/2-.06),.3625,b*(T/2-.06),g); for(const a of [-1,1]){ B(T-.14,.03,.03,dark,0,.14,a*(T/2-.06),g); B(.03,.03,T-.14,dark,a*(T/2-.06),.14,0,g); } OB(x-T/2,x+T/2,Z(v)-T/2,Z(v)+T/2);
      for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){ const sx=x+dx*.68, sz=Z(v)+dz*.68, yaw=Math.atan2(dx,dz), st=G(sx,sz,yaw); B(.36,.035,.36,wood,0,.435,0,st); B(.3,.05,.3,wood,0,.395,0,st); for(const a of [-1,1]) for(const b of [-1,1]) B(.036,.42,.036,dark,a*.15,.21,b*.15,st); for(const a of [-1,1]){ B(.28,.024,.024,dark,0,.12,a*.15,st); B(.024,.024,.28,dark,a*.15,.12,0,st); } OB(sx-.18,sx+.18,sz-.18,sz+.18); sit(sx,sz,yaw,[sx+dx*.55,sz+dz*.55],.38,.48); }
      const top=roofUnder(v)+.02, y=1.98, q=G(x,Z(v)); C(.004,.004,top-y,m(0x1f1d1b,.6),0,(top+y)/2,0,q,6); C(.03,.045,.07,brass,0,y+.01,0,q); L([[.035,0],[.07,-.02],[.2,-.12],[.235,-.17],[.24,-.18]],LAMPM,0,y,0,q,32); }
    { const o=new THREE.Mesh(new THREE.BoxGeometry(W-.06,.5,2.2),HITM); o.position.set(xc,.27,Z(2.88)); o.userData={type:'rmpuji'}; scene.add(o); pickables.push(o); } }

  // room 26 backs onto the bathhouse here, where the octagonal window is walled up: a coat of lime over its frame, from the door to the corner
  { const z0=ZR.door.z1+.04, z1=23.6, sh1=new THREE.Shape(); sh1.moveTo(z0-19.6,ZR.brickH); sh1.lineTo(z1-19.6,ZR.brickH); sh1.lineTo(z1-19.6,ZR.door.h); sh1.lineTo(z0-19.6,ZR.door.h); sh1.closePath();
    const o=new THREE.Mesh(new THREE.ExtrudeGeometry(sh1,{depth:.05,bevelEnabled:false}),lime); o.rotation.y=-Q; o.position.set(X1+.005,0,19.6); scene.add(sh(o)); }

  /* ---------------- 書僮房：臥房與儲物間 ---------------- */
  { const A=27.236, E=31.564, xc=29.4, W=E-A, ZN=-4, ZS=4.434, pz=.2, T2=.12, dw=.96, dh=2.4, rise=RISE*2.164/5.62, roofY=u=>3.5+rise*Math.max(0,1-Math.abs(u)/2.164)**1.26, side=()=>3.5;
    floor(A,E,ZN,ZS); skin(xc,ZN,0,W,roofY,[0,.88,.95,2.48]); skin(xc,ZS,Math.PI,W,roofY,[0,.74,0,2.84]);
    for(const [z0,z1] of [[ZN,pz-T2/2],[pz+T2/2,ZS]]){ skin(A,(z0+z1)/2,Q,z1-z0,side); skin(E,(z0+z1)/2,-Q,z1-z0,side); }
    // the wall between, up to the roof, brick to the dado on both faces, one glazed door in the middle
    { const hw=dw/2+.03, sp=new THREE.Shape(); sp.moveTo(-W/2,0); sp.lineTo(-hw,0); sp.lineTo(-hw,dh+.03); sp.lineTo(hw,dh+.03); sp.lineTo(hw,0); sp.lineTo(W/2,0); for(let k=0;k<=24;k++){ const u=W/2-W*k/24; sp.lineTo(u,roofY(u)); } sp.closePath();
      const o=new THREE.Mesh(new THREE.ExtrudeGeometry(sp,{depth:T2,bevelEnabled:false}),lime); o.position.set(xc,0,pz-T2/2); scene.add(sh(o));
      for(const e of [-1,1]){ const l=W/2-hw, x=xc+e*(hw+l/2); for(const f of [-1,1]){ B(l,.9,.02,mBrick(l*.78,.95),x,.45,pz+f*(T2/2+.01)); B(l,.045,.035,wood,x,.9,pz+f*(T2/2+.014)); } OB(x-l/2-.02,x+l/2+.02,pz-T2/2,pz+T2/2); B(.05,dh+.05,T2+.05,wood,xc+e*(dw/2+.025),(dh+.05)/2,pz); }
      B(dw+.1,.05,T2+.05,wood,xc,dh+.025,pz); addGlassDoor('dkidr',xc,pz,0,dw,dh,T2+.03,{room:[27.24,31.56,-4.3,.2]}); }
    // each page has his own side: a wardrobe on the wall between, facing his bed, and a desk on the side wall between the bed's foot and the wardrobe
    for(const e of [-1,1]){ const x=e<0?A+.02:E-.02, z=-1.32, cx=x-e*.8; wardrobe(xc+e*(W/2-.63),pz-T2/2-.025,Math.PI); const t=desk(x,z,-e*Q,1.0,.48); lampOn(t.g,e*.34,t.h,.14); chair(cx,z,-e*Q,e<0?indigo:oat); sit(cx,z,-e*Q,[cx-e*.62,z]); }
    /* the store room: cupboards along both side walls from the floor to the roof, panelled doors below, open shelves at hand
       height, tall doors above for what is seldom wanted. A narrow rack stands against the wall on either
       side of the entrance, and the big things along the cupboards: the middle of the room stays clear (the master's wish) */
    const z0=pz+T2/2+.025, z1=ZS-.005, LN=z1-z0, D=.5, N=4, bw=(LN-.03)/N, y1=.92, y2=2.3, TOP=3.47, R=rnd(41), J=a=>(R()-.5)*a, kraft=m(0xb8956a,.95), kraft2=m(0x9c7d56,.95), tin=m(0x7d8f8a,.5,{metalness:.2}), basket=cane(.4,.24), straw=m(0xc2a468,.95), cream=m(0xe8dcbc,.8), brown=m(0x5a3820,.25), clear=m(0xb9cdc6,.15), iron=m(0x34383a,.55,{metalness:.4}), long=wood.clone();
    if(wood.map){ long.map=wood.map.clone(); long.map.needsUpdate=true; long.map.wrapS=long.map.wrapT=THREE.RepeatWrapping; long.map.repeat.set(6,1); }   // the boards run the whole length of the room: keep the grain fine
    const doorG=h=>{ const w=bw/2-.018, f=.055, sp=new THREE.Shape(), q=new THREE.Path(); sp.moveTo(-w/2,-h/2); sp.lineTo(w/2,-h/2); sp.lineTo(w/2,h/2); sp.lineTo(-w/2,h/2); sp.closePath(); q.moveTo(-w/2+f,-h/2+f); q.lineTo(-w/2+f,h/2-f); q.lineTo(w/2-f,h/2-f); q.lineTo(w/2-f,-h/2+f); q.closePath(); sp.holes.push(q); return new THREE.ExtrudeGeometry(sp,{depth:.02,bevelEnabled:false}); };
    const loH=y1-.16, hiH=TOP-y2-.1, loG=doorG(loH), hiG=doorG(hiH);
    const pick=a=>a[R()*a.length|0], CL=[white,sage,oat,indigo,white,rust,cream];
    // what stands on a shelf: x is the middle of the bay, y the shelf's top, all inside .92 × .3 × .36
    const GOODS={
      towels:(g,x,y)=>{ for(const dx of [-.31,0,.31]){ const n=3+(R()*2|0), c=[pick(CL),pick(CL)]; for(let i=0;i<n;i++) soft(.28,.06,.28,.026,c[i%2],x+dx+J(.015),y+.032+i*.062,D/2+.03+J(.02),g); } },
      blankets:(g,x,y)=>{ for(const dx of [-.23,.23]) [0,1,2].forEach(i=>soft(.42,.088,.33,.035,pick(CL),x+dx+J(.01),y+.046+i*.09,D/2+.02,g)); },
      baskets:(g,x,y)=>{ for(const e of [-1,1]){ B(.4,.22,.3,basket,x+e*.225,y+.11,D/2+.03,g); B(.42,.025,.32,wood,x+e*.225,y+.225,D/2+.03,g); soft(.32,.07,.24,.03,pick(CL),x+e*.225,y+.25,D/2+.03,g); } },
      rolls:(g,x,y)=>{ for(let zz=0;zz<2;zz++) for(let r=0;r<2;r++) for(let i=0;i<7-r*(1+(R()*2|0));i++) C(.056,.056,.1,white,x-.37+i*.12,y+.05+r*.102,D/2-.03+zz*.13,g,16); },
      cartons:(g,x,y)=>{ for(const [dx,w,h,mt] of [[-.29,.32,.24,kraft],[.06,.33,.17,kraft2],[.36,.2,.27,kraft]]){ B(w,h,.3,mt,x+dx,y+h/2,D/2+.02,g); B(w+.012,.05,.312,mt===kraft?oat:kraft,x+dx,y+h-.02,D/2+.02,g); } B(.26,.09,.22,cream,x+.05,y+.226,D/2+.03,g); },
      tins:(g,x,y)=>{ [[-.38,.055,.17,tin],[-.25,.055,.17,rust],[-.12,.055,.17,tin],[.03,.075,.22,enamel],[.2,.075,.22,enamel],[.36,.065,.13,sage]].forEach(([dx,r,h,mt])=>{ C(r,r,h,mt,x+dx,y+h/2,D/2+.08,g,20); C(r+.004,r+.004,.028,mt===enamel?rim:dark,x+dx,y+h+.008,D/2+.08,g,20); }); for(let i=0;i<5;i++) C(.06,.06,.2,pick([tin,rust,cream]),x-.32+i*.16,y+.1,D/2-.08,g,16); },
      basins:(g,x,y)=>{ for(let i=0;i<4;i++){ const h=y+i*.035; L([[0,.004],[.12,.004],[.175,.1],[.19,.104],[.19,.108],[.17,.106],[.115,.012],[0,.012]],enamel,x-.25,h,D/2+.02,g,30); const r=new THREE.Mesh(new THREE.TorusGeometry(.19,.005,6,34),rim); r.rotation.x=Q; r.position.set(x-.25,h+.106,D/2+.02); g.add(r); }
        for(const dx of [.07,.21,.35]) for(let i=0;i<3;i++) L([[0,.003],[.03,.003],[.062,.05],[.066,.052],[.06,.054],[.03,.01],[0,.01]],enamel,x+dx,y+i*.022,D/2+.08,g,20); B(.36,.16,.14,basket,x+.22,y+.08,D/2-.1,g); },
      soaps:(g,x,y)=>{ for(let i=0;i<5;i++){ const c=pick([cream,straw,sage]); for(let k=0;k<3+(R()*4|0);k++) B(.1,.034,.07,c,x-.38+i*.125+J(.01),y+.018+k*.036,D/2+.12+J(.01),g).rotation.y=J(.1); } for(const [dx,h] of [[-.27,.2],[.05,.26]]) B(.29,h,.16,kraft2,x+dx,y+h/2,D/2-.06,g); B(.18,.24,.28,cream,x+.33,y+.12,D/2+.03,g); },
      bottles:(g,x,y)=>{ for(let i=0;i<8;i++) for(const zz of [0,.14]) L([[0,0],[.042,0],[.044,.01],[.044,.14],[.016,.19],[.016,.23],[.021,.232],[.021,.25],[0,.25]],[brown,brown,clear][i%3],x-.385+i*.11,y,D/2-.04+zz,g,16); },
      kettles:(g,x,y)=>{ for(const [dx,mt] of [[-.3,enamel],[.02,tin]]){ L([[0,0],[.095,0],[.108,.03],[.1,.1],[.06,.15],[.055,.155],[0,.17]],mt,x+dx,y,D/2+.04,g,26); const k=new THREE.Mesh(new THREE.SphereGeometry(.013,10,8),dark); k.position.set(x+dx,y+.18,D/2+.04); g.add(k); const a=new THREE.Mesh(new THREE.TorusGeometry(.085,.007,8,22,Math.PI),iron); a.position.set(x+dx,y+.14,D/2+.04); g.add(sh(a)); const sp=C(.011,.018,.12,mt,x+dx+.12,y+.105,D/2+.04,g,12); sp.rotation.z=-.7; }
        for(const dx of [.27,.39]){ C(.052,.055,.23,dx<.3?rust:sage,x+dx,y+.115,D/2+.05,g,20); C(.03,.048,.03,iron,x+dx,y+.245,D/2+.05,g,18); C(.026,.026,.035,cream,x+dx,y+.277,D/2+.05,g,16); } },
      lanterns:(g,x,y)=>{ for(const dx of [-.33,-.1]){ C(.06,.068,.05,iron,x+dx,y+.025,D/2+.05,g,20); L([[.03,0],[.05,.05],[.045,.1],[.028,.13]],clear,x+dx,y+.05,D/2+.05,g,20); C(.02,.045,.05,iron,x+dx,y+.205,D/2+.05,g,18); for(const e of [-1,1]) C(.005,.005,.17,iron,x+dx+e*.062,y+.13,D/2+.05,g,8); const a=new THREE.Mesh(new THREE.TorusGeometry(.06,.004,6,20,Math.PI),iron); a.position.set(x+dx,y+.21,D/2+.05); g.add(a); }
        for(let i=0;i<4;i++){ B(.09,.05,.2,i%2?indigo:rust,x+.1+(i%2)*.1,y+.025+(i>>1)*.052,D/2+.04,g); } for(let i=0;i<5;i++) C(.012,.012,.22,cream,x+.3+i*.027,y+.11,D/2+.08,g,10); B(.17,.12,.09,kraft,x+.355,y+.06,D/2+.09,g); },
      twine:(g,x,y)=>{ for(let i=0;i<5;i++){ const o=new THREE.Mesh(new THREE.SphereGeometry(.055+R()*.015,16,12),pick([straw,cream,kraft2])); o.position.set(x-.38+i*.125,y+.06,D/2+.09); o.scale.y=.88; g.add(sh(o)); } for(const e of [0,1]){ B(.17,.03,.065,wood,x+.3,y+.05+e*.075,D/2+.09,g); B(.16,.035,.055,straw,x+.3,y+.02+e*.075,D/2+.09,g); } B(.4,.2,.18,basket,x-.2,y+.1,D/2-.09,g); B(.36,.26,.17,kraft,x+.24,y+.13,D/2-.09,g); },
      mats:(g,x,y)=>{ for(const [r,n] of [[0,6],[1,5]]) for(let i=0;i<n;i++){ const c=C(.066,.066,.34,pick([straw,oat,sage,straw]),x-.36+(r*.5+i)*.142,y+.067+r*.118,D/2+.03,g,18); c.rotation.x=Q; const q=C(.026,.026,.344,kraft2,c.position.x,c.position.y,D/2+.03,g,12); q.rotation.x=Q; } } };
    const FILL=[[['cartons','baskets','towels','mats'],['rolls','tins','blankets','cartons'],['basins','soaps','cartons','towels'],['bottles','lanterns','rolls','baskets']],[['blankets','towels','kettles','cartons'],['tins','cartons','rolls','blankets'],['baskets','twine','towels','rolls'],['cartons','bottles','basins','mats']]];
    const RACK=[['cartons','mats','kettles','soaps','baskets'],['mats','rolls','lanterns','twine','cartons']];
    [-1,1].forEach((e,n)=>{ const x=e<0?A+.022:E-.022, g=G(x,(z0+z1)/2,-e*Q);
      B(LN,y1-.08,D,long,0,.08+(y1-.08)/2,D/2,g); B(LN,.08,D-.05,dark,0,.04,D/2-.025,g); B(LN,.028,D+.03,long,0,y1+.014,D/2+.015,g);
      B(LN,TOP-y2,D,long,0,(y2+TOP)/2,D/2,g); B(LN,.06,D+.035,long,0,TOP-.03,D/2+.0175,g); B(LN,y2-y1,.015,long,0,(y1+y2)/2,.0075,g); { const h=roofY(W/2-D)-TOP; if(h>.02) B(LN,h,.03,long,0,TOP+h/2,D-.015,g); }   // and closed up to the slope of the roof
      for(let i=0;i<=N;i++) B(.03,y2-y1,D-.02,wood,-LN/2+.015+i*bw,(y1+y2)/2,D/2-.01,g); const ys=[0,1,2,3].map(k=>y1+.028+k*.342); for(const y of ys.slice(1)) B(LN-.04,.022,D-.04,long,0,y-.011,D/2-.02,g);
      for(let i=0;i<N;i++){ const xb=-LN/2+.015+(i+.5)*bw; ys.forEach((y,k)=>GOODS[FILL[n][i][k]](g,xb,y));
        for(const s of [-1,1]) for(const [q,y,ky] of [[loG,.115+loH/2,y1-.2],[hiG,y2+.02+hiH/2,y2+.18]]){ const o=new THREE.Mesh(q,wood); o.position.set(xb+s*bw/4,y,D); g.add(sh(o)); const kn=C(.012,.012,.022,brass,xb+s*.034,ky,D+.03,g,12); kn.rotation.x=Q; } }
      OB(e<0?x:x-D-.03,e<0?x+D+.03:x,z0,z1);
      // the rack, its back to the entrance wall: two frames of posts and five shelves
      const F=x-e*(D+.035), P=.82, rd=.38, xm=F-e*(P/2+.01), zm=z1-.03-rd/2, r=G(xm,zm,Math.PI); for(const a of [-1,1]) for(const b of [-1,1]) B(.035,2.12,.035,dark,a*(P/2-.0175),1.06,b*(rd/2-.0175),r);
      for(let k=0;k<6;k++) B(P-.01,.024,rd-.01,wood,0,.12+k*.392,0,r); for(const a of [-1,1]) for(const y of [.6,1.4]) B(.018,.05,rd-.06,dark,a*(P/2-.0175),y,0,r);
      for(let k=0;k<5;k++){ const q=G(0,0,0,.132+k*.392,r); q.scale.set(.8,1,.86); q.position.z=-.235; GOODS[RACK[n][k]](q,0,0); }
      OB(xm-P/2,xm+P/2,zm-rd/2,zm+rd/2);
      // big things on the floor, against the cupboards
      const put=(dz,w,d,fn)=>{ const cx=F-e*(d/2+.01), cz=dz>0?z1-.12-w/2-(dz-1):z0+.1+w/2+(-dz-1); fn(G(cx,cz,-e*Q)); OB(cx-d/2,cx+d/2,cz-w/2,cz+w/2); };
      const crate=(q,w,h,d,y)=>{ for(let k=0;k<3;k++) for(const s of [-1,1]){ const hh=h/3-.012; B(w,hh,.014,wood,0,y+hh/2+.004+k*h/3,s*(d/2-.007),q); B(.014,hh,d-.03,wood,s*(w/2-.007),y+hh/2+.004+k*h/3,0,q); } B(w-.03,.014,d-.03,dark,0,y+.01,0,q); for(const s of [-1,1]) for(const t of [-1,1]) B(.03,h,.03,dark,s*(w/2-.03),y+h/2,t*(d/2-.03),q); };
      const hamper=(q,x0,mt)=>{ L([[0,0],[.17,0],[.2,.5],[.21,.51],[.21,.53],[.19,.53],[.18,.46],[0,.46]],mt,x0,0,0,q,26); for(let i=0;i<4;i++) soft(.2,.09,.17,.04,pick(CL),x0+J(.12),.5+i*.02,J(.12),q).rotation.set(J(.5),R()*3,J(.5)); };
      const roll=(q,x0,z2,h,mt,r2=.06)=>{ const c=C(r2,r2,h,mt,x0,h/2,z2,q,18); return c; }, sack=(q,x0,z2,h,mt)=>L([[0,0],[.15,0],[.19,.06],[.2,.2],[.17,h-.14],[.07,h-.06],[.1,h],[0,h-.02]],mt,x0,0,z2,q,18);
      if(e<0){ put(-1,.62,.42,q=>{ crate(q,.6,.32,.4,0); crate(q,.6,.32,.4,.33); soft(.5,.12,.3,.05,indigo,0,.64,0,q); B(.42,.1,.28,kraft,0,.75,0,q); });
        put(1.5,.92,.44,q=>{ hamper(q,-.23,basket); hamper(q,.23,basket); }); }
      else { put(-1,.86,.42,q=>{ sack(q,-.22,0,.62,kraft2); sack(q,.2,.01,.56,straw); });
        put(1.5,.78,.44,q=>{ B(.76,.36,.42,brown,0,.2,0,q); B(.78,.1,.44,brown,0,.43,0,q); for(const s of [-1,1]){ B(.04,.47,.45,straw,s*.24,.245,0,q); B(.03,.05,.02,brass,s*.24,.37,.226,q); } B(.44,.24,.32,kraft,-.1,.6,0,q); B(.45,.04,.33,oat,-.1,.71,0,q); roll(q,.27,0,.5,oat,.05).position.y=.73; }); }
      // on the wall by the bedroom door: brooms, a mop and a feather duster on pegs; across from them a ladder for the high doors
      const wz=pz+T2/2+.025, wx=xc+e*.98;
      if(e<0){ const q=G(wx,wz,0); B(.74,.07,.022,wood,0,1.62,.011,q); [-.27,-.09,.09,.27].forEach((dx,i)=>{ const k=C(.008,.01,.07,dark,dx,1.62,.05,q,10); k.rotation.x=Q; const s=i===3?.42:1.2, top=1.6; C(.011,.011,s,i===3?dark:wood,dx,top-s/2,.055,q,10);
          if(i===3) L([[0,0],[.05,.05],[.07,.2],[.045,.34],[.012,.4]],brown,dx,top-s-.34,.06,q,14); else if(i===1) L([[0,0],[.075,.01],[.06,.18],[.02,.26],[0,.26]],white,dx,top-s-.2,.085,q,14); else { const b=L([[0,0],[.11,0],[.085,.16],[.025,.28],[0,.3]],straw,dx,top-s-.24,.065,q,16); b.scale.z=.45; } }); }
      else { const q=G(wx,wz+.34,0), H=2.35, t=G(0,0,0,0,q); t.rotation.x=-.135; for(const s of [-1,1]) B(.035,H,.065,wood,s*.2,H/2,0,t); for(let k=0;k<7;k++) B(.38,.028,.06,dark,0,.26+k*.3,0,t); OB(wx-.23,wx+.23,wz,wz+.38); } }); } }
// {% endraw %}

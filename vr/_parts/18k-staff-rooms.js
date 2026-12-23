// {% raw %}
/* ================= 傭人房與書僮房的家具 =================
   床、床頭櫃在 10-eaves-windows-beds.js；這裡補衣櫃、桌椅、面盆架、鞋架、掛勾和各人的東西。
   22 號房（男：許總管、來哥、鴻師、阿翔）、26 號房（女：貞姨、小穎、阿妮、阿玲）左右對稱：進門正對的山牆前，兩座雙門衣櫃
   夾一張小書桌；門的一邊是面盆架，另一邊是鞋架和掛勾。房間中央和床邊的走道留空，傭人才走得過去。
   書僮房：東牆一座衣櫃，西牆矮書架和第二張書桌。椅子能坐（座位種類 rmchair，文字在後台 rm.seat）。 */
{ const m=(c,r=.9,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r},o));
  const wood=new THREE.MeshStandardMaterial({map:T.cypress,bumpMap:T.cypressBump,bumpScale:.8,roughness:.55}), dark=new THREE.MeshStandardMaterial({map:T.cypressDark,bumpMap:T.cypressBump,bumpScale:.8,roughness:.55}),
    brass=m(0xb5945b,.35,{metalness:.45}), enamel=m(0xeceae2,.22,{side:THREE.DoubleSide}), rim=m(0x2f4a72,.3), paper=m(0xeee6d3,.95), ink=m(0x1f1d1b,.6), glass=m(0xa3adab,.14,{metalness:.25}),
    straw=m(0xc9ab72,.9,{side:THREE.DoubleSide}), indigo=m(0x3d4c62), white=m(0xe9e4d8), sage=m(0x6f7a66), rust=m(0x8a5a4a), ochre=m(0xb59a5e), grey=m(0x85837c), plum=m(0x74506a), sky=m(0x7f97ad), leather=m(0x6b4630,.7);
  const sh=o=>{ o.castShadow=true; o.receiveShadow=true; return o; };
  const B=(w,h,d,mt,x,y,z,g=scene)=>sh(box(w,h,d,mt,x,y,z,g));
  const C=(r1,r2,h,mt,x,y,z,g=scene,s=14)=>{ const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,s),mt); o.position.set(x,y,z); g.add(o); return sh(o); };
  const L=(pts,mt,x,y,z,g=scene,s=24)=>{ const o=lathe(pts,mt,s); o.position.set(x,y,z); g.add(o); return sh(o); };
  const G=(x,z,yaw=0,y=0,p=scene)=>{ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=yaw; p.add(g); return g; };
  function soft(w,h,d,r,mt,x,y,z,g=scene){ r=Math.min(r,h/2-.002,w/2-.002,d/2-.002); const s=new THREE.Shape(), a=w/2-r, b=d/2-r; s.moveTo(-a,-b); s.lineTo(a,-b); s.lineTo(a,b); s.lineTo(-a,b); s.closePath();
    const q=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,h-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:3}); q.rotateX(-Math.PI/2); q.translate(0,-(h-2*r)/2,0); const o=new THREE.Mesh(q,mt); o.position.set(x,y,z); g.add(o); return sh(o); }
  // cloth hanging in folds from a peg or a rail, spreading a little towards the hem
  function cloth(g,x,z,w,y0,y1,mt,folds=3,top=.7){ const nu=folds*6, pos=[], uv=[], idx=[]; for(let j=0;j<=8;j++) for(let i=0;i<=nu;i++){ const v=j/8,u=i/nu,k=top+(1-top)*Math.min(1,v*2.2); pos.push(x+(u-.5)*w*k,y1+(y0-y1)*v,z+Math.sin(u*Math.PI*2*folds)*(.012+.014*v)); uv.push(u,v); }
    for(let j=0;j<8;j++) for(let i=0;i<nu;i++){ const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1; idx.push(a,c,b,b,c,d); }
    const q=new THREE.BufferGeometry(); q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); q.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); q.setIndex(idx); q.computeVertexNormals(); const mm=mt.clone(); mm.side=THREE.DoubleSide; const o=new THREE.Mesh(q,mm); g.add(o); return sh(o); }
  // something folded over a rail or a chair back: along local x, hanging down before and behind
  const over=(g,x,y,z,w,a,b,mt,t=.05)=>{ soft(w,.022,t+.02,.009,mt,x,y+.008,z,g); soft(w,a,.016,.007,mt,x,y-a/2+.01,z+t/2+.002,g); soft(w,b,.016,.007,mt,x,y-b/2+.01,z-t/2-.002,g); };
  // cane webbing for the wardrobe doors: lets the clothes air
  const caneT=ctex(128,128,(c,w,h)=>{ c.fillStyle='#6d5230'; c.fillRect(0,0,w,h); c.lineCap='butt'; const s=32; c.strokeStyle='#cdaa72'; c.lineWidth=5; for(let i=0;i<=w;i+=s) for(const o of [-5,5]){ c.beginPath(); c.moveTo(i+o,0); c.lineTo(i+o,h); c.stroke(); c.beginPath(); c.moveTo(0,i+o); c.lineTo(w,i+o); c.stroke(); } c.strokeStyle='#b8935a'; c.lineWidth=5; for(let i=-h;i<=w+h;i+=s){ c.beginPath(); c.moveTo(i+s/2,0); c.lineTo(i+s/2+h,h); c.stroke(); c.beginPath(); c.moveTo(i+s/2,0); c.lineTo(i+s/2-h,h); c.stroke(); } });
  const cane=(w,h)=>{ const t=caneT.clone(); t.needsUpdate=true; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(w/.075,h/.075); return new THREE.MeshStandardMaterial({map:t,roughness:.75}); };
  const CW=.47, CH=.86, caneM=cane(CW,CH);

  /* a two-door wardrobe on low feet, its back at local z=0, facing +z: a drawer under each door, cane above a wooden panel.
     open: [which side (−1, 1), how far (radians)], the clothes of that half behind it; clothes: colours on the rail */
  function wardrobe(x,z,yaw,{open=null,clothes=[],low=null}={}){ const W=1.22, D=.54, H=1.94, y0=.4, y1=H-.05, g=G(x,z,yaw);
    for(const e of [-1,1]) for(const zz of [.05,D-.05]) B(.055,.1,.055,dark,e*(W/2-.04),.05,zz,g);
    for(const e of [-1,1]) B(.025,H-.1,D,wood,e*(W/2-.0125),.1+(H-.1)/2,D/2,g); B(W-.05,H-.12,.014,wood,0,.1+(H-.1)/2,.008,g); B(.022,H-.14,D-.03,wood,0,.1+(H-.1)/2,D/2-.01,g);
    for(const y of [.115,y0-.012,H-.0125]) B(W-.05,.025,D-.016,wood,0,y,D/2,g);
    B(W+.07,.035,D+.045,dark,0,H+.017,D/2+.012,g); B(W+.03,.03,D+.02,wood,0,H-.012,D/2+.004,g); B(W+.012,.035,D+.01,dark,0,.115,D/2+.004,g);
    for(const e of [-1,1]){ const dx=e*(W/4-.004), w=W/2-.034; B(w,.225,.02,wood,dx,.255,D+.006,g); B(w-.05,.175,.008,dark,dx,.255,D+.018,g); B(w-.066,.159,.01,wood,dx,.255,D+.0185,g); const k=C(.012,.012,.02,brass,dx,.255,D+.03,g,12); k.rotation.x=Math.PI/2;
      // the door, hung on the outer side
      const pv=G(e*(W/2-.018),D+.002,0,0,g), dw=W/2-.02, cx=-e*dw/2, h=y1-y0, yc=(y0+y1)/2; if(open&&open[0]===e) pv.rotation.y=e*open[1];
      for(const s of [-1,1]) B(.055,h,.022,wood,cx+s*(dw/2-.0275),yc,.011,pv); for(const [y,hh] of [[y0+.035,.07],[y0+.46,.055],[y1-.035,.07]]) B(dw-.11,hh,.022,wood,cx,y,.011,pv);
      B(dw-.11,.38,.01,wood,cx,y0+.25,.008,pv); B(dw-.17,.3,.012,dark,cx,y0+.25,.0085,pv); B(dw-.185,.285,.014,wood,cx,y0+.25,.009,pv); const cyy=(y0+.4875+y1-.07)/2; B(dw-.11,y1-.07-y0-.4875,.008,caneM,cx,cyy,.009,pv);
      const kx=cx-e*(dw/2-.0275), kn=C(.012,.012,.022,brass,kx,1.1,.032,pv,12); kn.rotation.x=Math.PI/2;
      if(open&&open[0]===e){ const r=C(.011,.011,W/2-.03,brass,dx,H-.17,D/2,g,10); r.rotation.z=Math.PI/2; const n=clothes.length, st=(W/2-.13)/Math.max(1,n-1);
        clothes.forEach(([mt,len],i)=>{ const px=dx-(W/2-.13)/2+i*st, top=H-.25; const hk=new THREE.Mesh(new THREE.TorusGeometry(.016,.0025,5,10,Math.PI*1.4),brass); hk.rotation.y=Math.PI/2; hk.position.set(px,H-.175,D/2); g.add(hk);
          const s=new THREE.Shape(), a=.2; s.moveTo(-.05,0); s.lineTo(.05,0); s.lineTo(a,-.075); s.lineTo(a-.005,-.4); s.lineTo(a-.035,-.41); s.lineTo(a-.045,-len); s.lineTo(-a+.045,-len); s.lineTo(-a+.035,-.41); s.lineTo(-a+.005,-.4); s.lineTo(-a,-.075); s.closePath();
          const q=new THREE.ExtrudeGeometry(s,{depth:.026,bevelEnabled:true,bevelThickness:.009,bevelSize:.008,bevelSegments:2}); q.translate(0,0,-.013); const o=new THREE.Mesh(q,mt); o.rotation.y=Math.PI/2+(i%2?.07:-.05); o.position.set(px,top,D/2); g.add(sh(o)); });
        (low||[white,sage,indigo]).forEach((mt,i)=>soft(.36,.045,.28,.016,mt,dx-.01+(i%2)*.012,y0+.026+i*.046,D/2+.02,g)); } }
    const s=Math.sin(yaw), c=Math.cos(yaw), far=D+.03, a=Math.abs(s)>.5; OB(a?x:x-W/2,a?x+s*far:x+W/2,a?z-W/2:z,a?z+W/2:z+c*far);
    if(open){ const hz=z-s*open[0]*(W/2-.02); OB(x+s*D,x+s*(D+W/2),hz-.05,hz+.05); }   // the door that stands open (these wardrobes all have their backs to an x wall)
    return {g,top:H+.035,D,W}; }
  // a plain writing table, its back at local z=0; two drawers under the top
  function desk(x,z,yaw,W=1.06,D=.48,h=.74){ const g=G(x,z,yaw); B(W,.03,D,wood,0,h-.015,D/2,g); B(W-.08,.1,D-.07,wood,0,h-.08,D/2,g); for(const e of [-1,1]){ for(const zz of [.05,D-.05]) B(.045,h-.03,.045,dark,e*(W/2-.05),(h-.03)/2,zz,g); B(W/2-.09,.075,.012,dark,e*(W/4-.02),h-.08,D-.03,g); B(W/2-.104,.061,.014,wood,e*(W/4-.02),h-.08,D-.0295,g); const k=C(.01,.01,.018,brass,e*(W/4-.02),h-.08,D-.014,g,10); k.rotation.x=Math.PI/2; B(.03,.03,D-.12,dark,e*(W/2-.05),.16,D/2,g); }
    const s=Math.sin(yaw), a=Math.abs(s)>.5; OB(a?x:x-W/2,a?x+s*D:x+W/2,a?z-W/2:z,a?z+W/2:z+D); return {g,h,D}; }
  // a slatted chair, facing local −z; pad: the colour of its cushion
  function chair(x,z,yaw,pad){ const c=G(x,z,yaw), w=.42; B(w,.03,.42,wood,0,.435,0,c); for(const e of [-1,1]){ B(.034,.42,.034,dark,e*(w/2-.02),.21,-.18,c); B(.034,.9,.034,dark,e*(w/2-.02),.45,.19,c); B(.022,.022,.34,dark,e*(w/2-.02),.2,0,c); } B(w-.04,.065,.022,wood,0,.86,.19,c); B(w-.04,.04,.02,wood,0,.56,.19,c); for(const dx of [-.1,0,.1]) B(.036,.27,.014,wood,dx,.7,.19,c); soft(w-.06,.035,.37,.015,pad,0,.467,-.01,c); OB(x-.23,x+.23,z-.23,z+.23); return c; }
  // enamel ware, books, a lamp for the table (lit after dark while the house is up)
  const mug=(g,x,y,z,mt=enamel)=>{ L([[0,.004],[.036,.004],[.038,.01],[.038,.08],[.034,.08],[.033,.012],[0,.012]],mt,x,y,z,g,18); const r=new THREE.Mesh(new THREE.TorusGeometry(.038,.003,6,22),rim); r.rotation.x=Math.PI/2; r.position.set(x,y+.08,z); g.add(r); const h=new THREE.Mesh(new THREE.TorusGeometry(.022,.005,6,14,Math.PI),mt); h.rotation.z=-Math.PI/2; h.position.set(x+.038,y+.045,z); g.add(h); };
  const book=(g,x,y,z,mt,ry=0,w=.15,d=.21,t=.022)=>{ const b=G(x,z,ry,y,g); B(w,t,d,mt,0,t/2,0,b); B(w-.004,t-.008,d-.008,paper,.004,t/2,0,b); return b; };
  const openBook=(g,x,y,z,ry=0)=>{ const b=G(x,z,ry,y,g); B(.31,.005,.215,indigo,0,.003,0,b); for(const e of [-1,1]){ const p=B(.148,.01,.205,paper,e*.075,.0105,0,b); p.rotation.z=e*.03; } return b; };
  const basin=(g,x,y,z)=>{ L([[0,.004],[.11,.004],[.165,.085],[.185,.092],[.185,.096],[.16,.092],[.105,.012],[0,.012]],enamel,x,y,z,g,34); const r=new THREE.Mesh(new THREE.TorusGeometry(.185,.004,6,36),rim); r.rotation.x=Math.PI/2; r.position.set(x,y+.094,z); g.add(r); };
  const LAMPM=new THREE.MeshStandardMaterial({color:0xf2e6cc,roughness:.8,side:THREE.DoubleSide,emissive:0xffc27a,emissiveIntensity:0}); ZL_ANIM.push(()=>{ LAMPM.emissiveIntensity=asleepAt(taipeiNow().min)?0:.9*(1-Math.min(1,SKY_DAY)); });
  const lampOn=(g,x,y,z)=>{ L([[0,0],[.065,0],[.068,.012],[.02,.024],[.009,.05],[.009,.23],[0,.235]],brass,x,y,z,g); L([[.045,.335],[.07,.31],[.115,.215],[.118,.208]],LAMPM,x,y,z,g,26); };
  const hat=(g,x,y,z,mt=straw)=>{ const h=G(x,z,0,y,g); h.rotation.x=Math.PI/2-.14; L([[0,.105],[.065,.105],[.09,.07],[.098,0],[.185,-.012],[.187,-.004]],mt,0,0,0,h,30); L([[.0985,.004],[.0965,.03]],m(0x4a3a2a,.9,{side:THREE.DoubleSide}),0,0,0,h,30); };
  const pegs=(g,W,n)=>{ B(W,.065,.022,dark,0,1.66,.011,g); for(let k=0;k<n;k++){ const p=C(.009,.013,.085,wood,-W/2+W*(k+.5)/n,1.665,.06,g,8); p.rotation.x=Math.PI/2-.25; } };
  // a pair of shoes with the toes to +z. kind: 'shoe', 'boot' (rubber, for the garden), 'slip' (slippers)
  const pair=(g,x,y,z,mt,kind='shoe',k=1,ry=0)=>{ const p=G(x,z,ry,y,g); for(const e of [-1,1]){ const X=e*.052*k; soft(.082*k,.022,.255*k,.01,kind==='slip'?mt:ink,X,.012,0,p); if(kind==='slip'){ soft(.086*k,.045,.1*k,.02,mt,X,.04,.05*k,p); continue; } soft(.08*k,.06*k,.15*k,.028*k,mt,X,.045,.045*k,p); soft(.076*k,(kind==='boot'?.27:.085)*k,.1*k,.028*k,mt,X,(kind==='boot'?.15:.06)*k,-.07*k,p); } };
  function shoeRack(x,z,yaw,W){ const g=G(x,z,yaw), D=.29; for(const e of [-1,1]) for(const zz of [.02,D-.02]) B(.03,.5,.03,dark,e*(W/2-.015),.25,zz,g); for(const y of [.1,.3]) for(let k=0;k<5;k++) B(W-.06,.012,.034,wood,0,y,.035+k*.055,g); B(W+.02,.022,D+.02,wood,0,.51,D/2,g); const s=Math.sin(yaw); OB(x,x+s*D,z-W/2,z+W/2); return g; }
  // the washstand: a basin on top, a second on the shelf, towels on the rail behind; each takes their own to the bath
  function washstand(x,z,yaw,ta,tb){ const g=G(x,z,yaw), W=.56, D=.42; for(const e of [-1,1]){ B(.034,1.16,.034,dark,e*(W/2-.017),.58,.02,g); B(.034,.72,.034,dark,e*(W/2-.017),.36,D-.02,g); for(const y of [.24,.69]) B(.024,.04,D-.06,wood,e*(W/2-.017),y,D/2,g); }
    B(W-.05,.03,.026,wood,0,1.12,.02,g); B(W-.05,.02,.02,wood,0,.92,.02,g); for(const y of [.27,.71]) for(let k=0;k<5;k++) B(W-.04,.014,.05,wood,0,y,.05+k*.08,g); basin(g,0,.717,D/2+.01); basin(g,0,.277,D/2+.01); over(g,-.11,1.135,.02,.2,.34,.2,ta,.03); over(g,.13,1.135,.02,.18,.26,.18,tb,.03);
    soft(.075,.024,.05,.01,m(0xdfe3d2,.6),.0,.75,D/2+.02,g); const s=Math.sin(yaw); OB(x,x+s*D,z-W/2,z+W/2); return g; }
  // rag rug, woven in stripes
  function rug(x,z,w,d,cs,seed){ const t=ctex(128,256,(c,W,H)=>{ const R=rnd(seed); for(let y=0;y<H;){ const h=5+R()*13|0; c.fillStyle=cs[R()*cs.length|0]; c.fillRect(0,y,W,h); y+=h; } for(let y=0;y<H;y+=4) for(let i=0;i<W;i+=8){ c.fillStyle=`rgba(${R()<.5?'255,248,230':'40,28,18'},${.05+R()*.09})`; c.fillRect(i+(y%8?4:0),y,5,3); } }); const o=B(w,.012,d,new THREE.MeshStandardMaterial({map:t,roughness:1}),x,.02,z); o.castShadow=false; return o; }
  // on a bedside cabinet, u metres from its middle towards the bed of index bi
  const byBed=(bi,u=.27)=>{ const S=STANDS.find(s=>s.beds.includes(bi)), s=Math.sign(BEDS[bi].x-S.x); return G(S.x+s*u,S.z,S.yaw+Math.PI,.606); };
  const atFoot=(bi,dx=0)=>{ const b=BEDS[bi]; return G(b.x+dx,b.z-Math.cos(b.yaw)*(b.L/2-.03),b.yaw,.6); };
  const suitcase=(g,x,y,z,mt,w=.62)=>{ soft(w,.2,.38,.025,mt,x,y+.1,z,g); for(const e of [-1,1]){ B(.035,.206,.386,dark,x+e*w*.3,y+.1,z,g); B(.03,.03,.012,brass,x+e*w*.3,y+.12,z+.197,g); } const h=new THREE.Mesh(new THREE.TorusGeometry(.05,.008,6,16,Math.PI),dark); h.position.set(x,y+.1,z+.19); h.rotation.x=Math.PI/2; g.add(h); };

  // ---- the chair as a seat, with an undrawn box to click on (as in 18j)
  const HITM=new THREE.MeshBasicMaterial({visible:false}), sit=(x,z,yaw,ap)=>{ const si=addSeat(x,z,yaw,'rmchair'); Object.defineProperty(SEATS[si],'name',{get:()=>NT('rm.seat',0)}); SEATS[si].ap={x:ap[0],z:ap[1]}; const o=new THREE.Mesh(new THREE.BoxGeometry(.46,.94,.46),HITM); o.position.set(x,.47,z); o.rotation.y=yaw; o.userData={type:'seat',si,aim:()=>NT('rm.seat',0)}; scene.add(o); pickables.push(o); };

  /* ---------------- 22、26 號房 ---------------- */
  const XE=31.85, XP=36.475, Q=Math.PI/2;   // the gable wall opposite the door, and the partition with the door
  for(const F of [0,1]){ const Z=v=>F?19.6-v:v;   // 26 is 22 mirrored about the axis
    const f=F?-1:1;
    const near=wardrobe(XE,Z(-1.24),Q,F?{open:[-1,1.55],clothes:[[plum,.86],[white,.7],[ochre,.95],[sky,.72],[rust,.8]],low:[sky,white,plum]}:{});
    const far=wardrobe(XE,Z(1.24),Q,F?{}:{open:[-1,1.55],clothes:[[white,.72],[white,.72],[sky,.74],[grey,.8],[indigo,.78]],low:[grey,white,indigo]});
    const t=desk(XE,Z(0),Q), cz=Z(.06), c=chair(XE+.71,cz,Q+(F?.12:-.14),F?plum:indigo); sit(XE+.71,cz,Q,[XE+1.3,cz]);
    lampOn(t.g,-.4,t.h,.15);
    washstand(XP,Z(-1.56),-Q,F?m(0xc79a94):sky,F?sage:white);
    const rk=shoeRack(XP,Z(1.27),-Q,.98), pg=G(XP,Z(.88),-Q); pegs(pg,.5,3);
    for(const e of [-1,1]) rug(34.1,Z(e*2.62),1.05,1.5,F?['#8c6a72','#c4a79a','#b9a988','#6f7a66','#d8cdb6']:['#54647a','#8f9aa0','#b9a988','#6b5a46','#d8cdb6'],F*10+e+5);
    if(!F){ // the men: a day-calendar, the account of the day half written, work clothes by the door
      { const day=String(new Date(Date.now()+8*3600e3).getUTCDate()), cal=textCanvas(256,340,(q,w,h)=>{ q.fillStyle='#f0e9d8'; q.fillRect(0,0,w,h); q.fillStyle='#9c3b32'; q.fillRect(0,0,w,46); q.fillStyle='#2a2522'; q.font='700 170px "Noto Serif TC",serif'; q.textAlign='center'; q.textBaseline='middle'; q.fillText(day,w/2,190); q.fillStyle='rgba(42,37,34,.35)'; for(let k=0;k<3;k++) q.fillRect(58,288+k*13,140,3); });
        B(.25,.36,.012,dark,0,1.48,.01,t.g); const p=new THREE.Mesh(new THREE.PlaneGeometry(.21,.28),new THREE.MeshStandardMaterial({map:cal,roughness:.95})); p.position.set(0,1.46,.03); t.g.add(p); B(.21,.28,.012,paper,0,1.46,.0225,t.g); }
      openBook(t.g,-.04,t.h,.3,.08); const pen=C(.004,.004,.15,ink,.19,t.h+.005,.32,t.g,8); pen.rotation.set(Q,0,.5); mug(t.g,.36,t.h,.17); for(const [k,mt] of [[0,rust],[1,sage],[2,ochre]]) book(t.g,.12+k*.004,t.h+k*.022,.11,mt,Q+(k-1)*.07);
      over(c,.02,.895,.19,.36,.4,.3,grey);                                                   // a jacket left on the chair back
      const mr=C(.17,.17,.018,dark,0,1.52,.012,G(XP,Z(-1.48),-Q),40); mr.rotation.x=Q; const gl=C(.15,.15,.006,glass,0,1.52,.023,G(XP,Z(-1.48),-Q),40); gl.rotation.x=Q;
      hat(pg,-.167,1.62,.075); cloth(pg,-.01,.07,.2,.95,1.66,white,3); cloth(pg,.17,.085,.22,.86,1.66,indigo,3);   // 來哥's straw hat, 鴻師's apron
      pair(rk,-.34,.521,.15,m(0x4c5a44,.45),'boot'); pair(rk,-.34,.107,.15,rust); pair(rk,-.1,.107,.15,ink); pair(rk,.14,.107,.15,leather); pair(rk,.36,.107,.15,sky,'slip'); pair(rk,-.08,.307,.15,m(0xd6d2c6)); pair(rk,.16,.307,.15,grey,'slip'); pair(rk,.36,.307,.15,indigo,'slip',1,.1);
      suitcase(near.g,.12,near.top,.28,leather);
      { const g=byBed(4); book(g,.0,0,.02,indigo,.2); for(const e of [-1,1]){ const r=new THREE.Mesh(new THREE.TorusGeometry(.021,.002,6,18),ink); r.rotation.x=Q-.2; r.position.set(e*.027,.03,.02); g.add(r); } B(.014,.002,.002,ink,0,.031,.02,g); }   // 許總管: a book, his glasses on it
      { const g=byBed(7), hp=new THREE.Mesh(new THREE.TorusGeometry(.075,.007,8,24,Math.PI),ink); hp.rotation.x=-Q; hp.position.set(0,.022,.01); g.add(hp); for(const e of [-1,1]) soft(.034,.042,.066,.014,ink,e*.075,.022,.03,g); }   // 阿翔's headphones
      over(atFoot(7,.2),0,.012,0,.34,.3,.2,white); }
    else { // the women: a mirror over the table, the sewing basket out, a prayer mat over the bed's foot
      const mr=C(.27,.27,.02,wood,0,1.46,.012,t.g,48); mr.rotation.x=Q; const gl=C(.245,.245,.006,glass,0,1.46,.025,t.g,48); gl.rotation.x=Q;
      { const g=G(.3,.24,0,t.h,t.g), rat=new THREE.MeshStandardMaterial({map:texRep(T.rattan,4,1),roughness:.8,side:THREE.DoubleSide}); L([[0,0],[.095,0],[.115,.07],[.118,.09],[.11,.09],[.09,.008],[0,.008]],rat,0,0,0,g,28); for(const [a,b,mt] of [[-.04,.02,rust],[.03,.045,indigo],[.035,-.03,ochre],[-.03,-.045,white]]) C(.017,.017,.04,mt,a,.075,b,g,12); }
      soft(.24,.02,.2,.008,sky,-.02,t.h+.01,.31,t.g); { const k=B(.1,.004,.012,brass,.0,t.h+.024,.33,t.g); k.rotation.y=.5; }
      L([[0,0],[.028,0],[.045,.04],[.03,.1],[.015,.13],[.02,.15]],m(0x9fb2a4,.22,{side:THREE.DoubleSide}),-.18,t.h,.12,t.g); for(let k=0;k<3;k++){ const a=k*2.1, p=new THREE.Vector3(-.18+Math.cos(a)*.05,t.h+.27+k*.02,.12+Math.sin(a)*.03), q=new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(-.18,t.h+.13,.12),p),1,.0025,5),sage); t.g.add(q); const o=new THREE.Mesh(new THREE.SphereGeometry(.022,10,7),k===1?white:m(0xd9a9a0)); o.position.copy(p); t.g.add(sh(o)); }
      over(c,-.03,.895,.19,.34,.34,.26,ochre);
      cloth(pg,-.167,.07,.24,.98,1.66,m(0x9fb2a4),3,.35); cloth(pg,.0,.075,.24,.9,1.66,m(0xc79a94),3,.35); hat(pg,.167,1.62,.075);      // 阿妮's headscarves
      pair(rk,-.36,.107,.15,ink); pair(rk,-.1,.107,.15,m(0xd6d2c6)); pair(rk,.14,.107,.15,rust); pair(rk,.36,.107,.15,m(0xc79a94),'slip'); pair(rk,-.3,.307,.15,plum,'slip'); pair(rk,-.04,.307,.15,sage,'slip'); pair(rk,.22,.307,.15,ochre,'slip',1,-.1);
      suitcase(far.g,-.1,far.top,.28,m(0x54647a,.6));                                          // 阿妮's suitcase
      { const g=atFoot(2,-.1), mt=m(0x3f6b5c), ed=m(0xc9ab72); over(g,0,.012,0,.5,.34,.24,mt); for(const s of [-1,1]) B(.5,.018,.018,ed,0,-(s>0?.29:.2),s*.029,g); }
      { const g=byBed(0); book(g,0,0,.02,ochre,-.1); for(let k=0;k<18;k++){ const a=k/18*Math.PI*2, o=new THREE.Mesh(new THREE.SphereGeometry(.0065,7,5),dark); o.position.set(Math.cos(a)*.042,.029,.02+Math.sin(a)*.036); g.add(o); } }   // 貞姨: the sutra book and her beads
      mug(byBed(1),0,0,.03); { const g=byBed(3); L([[0,0],[.032,0],[.034,.01],[.034,.17],[.026,.19],[.026,.225],[0,.23]],m(0xc79a94,.4),0,0,.0,g,20); } } }

  /* ---------------- 書僮房 ---------------- */
  { const X0=27.245, X1=31.555;
    const w=wardrobe(X1,-.66,-Q,{open:[-1,1.55],clothes:[[white,.6],[white,.6],[sky,.62],[indigo,.66]],low:[indigo,white,ochre]});
    // a football on top; the second table beside the first, so each has his own
    L([[0,0],[.05,.012],[.09,.05],[.1,.1],[.09,.15],[.05,.188],[0,.2]],leather,-.3,w.top,.28,w.g,22);
    const t=desk(X0,.98,Q,1.0,.48,.74); lampOn(t.g,-.38,t.h,.14); openBook(t.g,.02,t.h,.28,-.1); book(t.g,.34,t.h,.16,rust,.1); book(t.g,.345,t.h+.022,.16,sky,-.12);
    { const st=G(X0+.74,1.0,.2); B(.32,.04,.32,wood,0,.42,0,st); for(const a of [-1,1]) for(const b of [-1,1]) B(.035,.4,.035,dark,a*.12,.2,b*.12,st); OB(X0+.58,X0+.9,.84,1.16); }
    // a low bookcase on the west wall, the toy train along its top (阿睿 knows every timetable)
    { const W=1.15, D=.28, H=.96, z=-.62, g=G(X0,z,Q), R=rnd(17), cs=[rust,sage,indigo,ochre,sky,white,plum]; for(const e of [-1,1]) B(.026,H,D,wood,e*(W/2-.013),H/2,D/2,g); B(W-.04,H,.012,wood,0,H/2,.006,g); for(const y of [.07,.37,.67]) B(W-.05,.022,D-.02,wood,0,y,D/2,g); B(W+.03,.028,D+.02,dark,0,H,D/2+.005,g); OB(X0,X0+D,z-W/2,z+W/2);
      for(const [y,a,b] of [[.081,-.53,.1],[.381,-.53,.4],[.681,-.2,.53]]) for(let x=a;x<b;){ const th=.018+R()*.022, h=.17+R()*.06; const o=B(th-.002,h,.15+R()*.03,cs[R()*7|0],x+th/2,y+h/2,.14,g); if(R()<.08) o.rotation.z=.12; x+=th; }
      soft(.26,.13,.2,.02,m(0xa08b5f),.36,.146,.14,g);
      const y=H+.014, tr=[[-.3,rust],[-.08,m(0x3f6b5c)],[.14,m(0x3f6b5c)]]; for(const e of [-1,1]) B(.95,.006,.006,ink,0,y+.003,.15+e*.022,g); for(let k=0;k<16;k++) B(.018,.004,.075,dark,-.45+k*.06,y+.001,.15,g);
      for(const [x,mt] of tr){ soft(.19,.055,.06,.01,mt,x,y+.052,.15,g); B(.17,.018,.062,paper,x,y+.06,.15,g); B(.195,.008,.064,ink,x,y+.026,.15,g); for(const q of [-.065,.065]) for(const e of [-1,1]){ const c=C(.011,.011,.008,ink,x+q,y+.016,.15+e*.024,g,12); c.rotation.x=Q; } } C(.008,.01,.03,ink,-.36,y+.09,.15,g,10); }
    // over the tables, a map of the railway drawn by hand: the coast, the line and its stops
    { const pic=textCanvas(512,360,(c,W,H)=>{ c.fillStyle='#eee6d3'; c.fillRect(0,0,W,H); c.fillStyle='rgba(95,130,150,.35)'; c.beginPath(); c.moveTo(W,0); c.lineTo(400,0); c.bezierCurveTo(330,120,440,210,370,H); c.lineTo(W,H); c.fill(); c.strokeStyle='rgba(80,100,70,.6)'; c.lineWidth=3; for(const [x,y,s] of [[70,90,1],[120,140,.8],[60,210,1.1],[130,260,.7]]){ c.beginPath(); c.moveTo(x-34*s,y+22*s); c.lineTo(x,y-26*s); c.lineTo(x+34*s,y+22*s); c.stroke(); }
        const p=[[300,24],[262,92],[286,160],[232,214],[262,276],[214,336]]; c.strokeStyle='#8e3b32'; c.lineWidth=6; c.lineJoin='round'; c.beginPath(); p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y)); c.stroke(); for(const [x,y] of p){ c.fillStyle='#eee6d3'; c.beginPath(); c.arc(x,y,9,0,7); c.fill(); c.lineWidth=4; c.stroke(); } });
      const o=new THREE.Mesh(new THREE.PlaneGeometry(.78,.55),new THREE.MeshStandardMaterial({map:pic,roughness:.95})); o.position.set(X0+.012,1.6,1.62); o.rotation.y=Q; scene.add(o); }
    // on the pegs by the door (10): their coats and school bags
    { const g=G(X1,2.6,-Q); cloth(g,-.6,.08,.3,.98,1.58,sky,3); cloth(g,.0,.08,.3,1.0,1.58,ochre,3); for(const [x,mt] of [[-.3,indigo],[.6,m(0x4c5a44)]]){ soft(.3,.24,.09,.02,mt,x,1.12,.075,g); soft(.29,.13,.02,.008,mt,x,1.18,.128,g); for(const e of [-1,1]) B(.018,.4,.006,mt,x+e*.05,1.42,.05,g).rotation.z=e*.12; } }
    { const g=shoeRack(X1,2.6,-Q,.8); pair(g,-.24,.107,.15,white,'shoe',.86); pair(g,.02,.107,.15,ink,'shoe',.86); pair(g,-.22,.307,.15,indigo,'slip',.86); pair(g,.04,.307,.15,ochre,'slip',.86,.12); }
    rug((X0+X1)/2,-2.55,1.0,1.3,['#54647a','#b59a5e','#d8cdb6','#6f7a66','#8a5a4a'],31); } }
// {% endraw %}

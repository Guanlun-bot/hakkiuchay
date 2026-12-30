// {% raw %}
/* ================= 過廳：大正年間的喫茶室 =================
   The crossing hall between court 1 and court 2 (gateHall). Inside faces: x 25.43–33.37, z 4.68–14.92; the two main doors
   on z 9.8 (to court 2 at x 25.25, to court 1 at x 33.55), the side doors on x 29.4 (書僮房 at z 4.58, 洗衣間 at z 15.02:
   the cinema's panel doors, 14-cinema.js). On the two long walls the solid brick runs z 5.74–7.93 and 11.67–13.86 between
   the windows. A cross of aisles (z ≈ 9.8 door to door, x ≈ 29.4 side door to side door) is kept clear; the four corners:
     西北 (low x, high z): the bar — an L counter at sill height (1.0 m), flush all round, plain walnut panels, a swing gate
       at its open end by the showcase; behind it 小穎's aisle and the back-bar wrapping the corner: the mirror and cup wall,
       fourteen bean jars (back office kissa.bean.*), the pour-over station on the west run; a modern two-group espresso
       machine and its grinder on the north run. Everything written at the bar is in English capitals. A tap tower on the
       counter; one pendant over it; three stools. The cake showcase and 小穎's trolley along the north wall.
     西南: the fireplace between the windows on the west wall (it can be lit: 18b-guoting-play.js); a buttoned leather chaise
       square to the fire, a velvet wingback reading chair in the corner with its lamp, a round table.
     東北: two vitrines and a long-case clock (a swinging pendulum, ticking, striking the hours: 18b) on the end wall, the
       poker table with four chairs (playable: 18c-guoting-poker.js) under a green lamp.
     東南: the camelback sofa on the end wall facing the room, two carved-frame armchairs, the coffee table,
       a newspaper rack, a mounted bird of paradise on a shelf between the wall lights. By the door from court 1: a 觀音棕竹,
       a coat stand with a Panama hat.
   The red brick floor with a round carpet of majolica tiles (花磚) under the chandelier (antique bronze, six frosted tulip
   shades and a bowl); all the lamps are frosted glass, no stained glass; bronze wall lights in pairs; a dark wainscot all
   round; rugs in one family of deep green and wine.
   House rules: no marble anywhere (wood and brass); the bar serves coffee, fruit, cake and sundaes — no alcohol, no tea. */
SEAT_KIND.kissa={eye:1.1,pitch:-.1,front:true,sink:-.45,get label(){ return NT('kissa.label',0); },get hello(){ return NT('kissa.hello',0); },status:()=>NT('kissa.status',0)};
SEAT_KIND.kissabar={eye:1.36,pitch:-.2,front:true,sink:-.22,fz:0,foot:.34,get label(){ return NT('kissa.label',1); },get hello(){ return NT('kissa.hello',1); },status:()=>NT('kissa.status',1)};
SEAT_KIND.chaise={eye:1.0,pitch:-.05,front:true,sink:-.48,get label(){ return NT('kissa.label2',0); },get hello(){ return NT('kissa.hello2',0); },status:()=>NT('kissa.status2',0)};
SEAT_KIND.poker={eye:1.14,pitch:-.55,front:true,sink:-.44,get label(){ return NT('kissa.label2',1); },get hello(){ return NT('kissa.hello2',1); },status:()=>NT('kissa.status2',1)};
const KISSA={};
{ const X0=25.43, X1=33.37, Z0=4.68, Z1=14.92;
  /* ---------- helpers ---------- */
  const mat=(c,r=.6,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r},o));
  const G=(x,y,z,ry=0,par=scene)=>{ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=ry; par.add(g); return g; };
  const B=(w,h,d,m,x,y,z,par=scene)=>box(w,h,d,m,x,y,z,par);
  const Cy=(r1,r2,h,m,x,y,z,par=scene,seg=20)=>{ const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m); o.position.set(x,y,z); par.add(o); return o; };
  const Lt=(pts,m,x,y,z,par=scene,seg=24)=>{ const o=lathe(pts,m,seg); o.position.set(x,y,z); par.add(o); return o; };
  const Sp=(r,m,x,y,z,par=scene,ws=12,hs=9)=>{ const o=new THREE.Mesh(new THREE.SphereGeometry(r,ws,hs),m); o.position.set(x,y,z); par.add(o); return o; };
  const tube=(pts,r,m,par=scene,seg=24,rs=8)=>{ const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))); const o=new THREE.Mesh(new THREE.TubeGeometry(c,seg,r,rs,false),m); par.add(o); return o; };
  const shp=pts=>{ const s=new THREE.Shape(); pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y)); s.closePath(); return s; };
  const ext=(s,depth,m,par=scene,bev=0)=>{ const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev*.9,bevelSegments:3,curveSegments:18}); g.translate(0,0,-depth/2); const o=new THREE.Mesh(g,m); par.add(o); return o; };
  function rbox(w,h,d,r,mt,x,y,z,par=scene){ r=Math.min(r,w/2-.003,h/2-.003,d/2-.003); const s=new THREE.Shape(), a=w/2-r, b=h/2-r;
    s.moveTo(-a,-h/2); s.lineTo(a,-h/2); s.quadraticCurveTo(w/2,-h/2,w/2,-b); s.lineTo(w/2,b); s.quadraticCurveTo(w/2,h/2,a,h/2); s.lineTo(-a,h/2); s.quadraticCurveTo(-w/2,h/2,-w/2,b); s.lineTo(-w/2,-b); s.quadraticCurveTo(-w/2,-h/2,-a,-h/2);
    const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r*.92,bevelSegments:3,curveSegments:5}); g.translate(0,0,-(d-2*r)/2);
    const o=new THREE.Mesh(g,mt); o.position.set(x,y,z); par.add(o); return o; }
  const tex=(w,h,draw,rx=1,ry=1)=>{ const t=textCanvas(w,h,draw); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx,ry); return t; };
  const bulb=mat(0xfff0d0,.3,{emissive:0xffd9a0,emissiveIntensity:1.2});
  const R=(()=>{ let s=12345; return ()=>((s=s*16807%2147483647)/2147483647); })();
  const pick=(root,si)=>root.traverse(o=>{ if(o.isMesh){ o.userData={type:'seat',si}; pickables.push(o); } });
  const seatAt=(x,z,yaw,kind,name,ap)=>{ const si=addSeat(x,z,yaw,kind,name); SEATS[si].ap=ap; return si; };
  const faceYaw=(fx,fz)=>Math.atan2(-fx,-fz);   // the yaw of a seat facing (fx,fz)
  // hanging from the open roof: the 大通 tie beams (bottom 3.355) at four z, otherwise the boards under the tiles
  const BEAMS=[5.832,8.456,11.144,13.768], roofY=x=>3.39+RISES.hall*Math.pow(1-Math.min(1,Math.abs(x-29.4)/5.62),1.26);
  const ceilAt=(x,z)=>BEAMS.some(b=>Math.abs(z-b)<.06)?3.355:roofY(x);
  /* ---------- materials ---------- */
  const WAL=WD_WAL, WALD=WD_WALD;
  const brass=mat(0xc39b4c,.3,{metalness:.85}), brassD=mat(0x8c6a36,.42,{metalness:.75}), iron=mat(0x1d1b1a,.55,{metalness:.5}), copper=mat(0xb4683c,.35,{metalness:.75}), silver=mat(0xd4d6d6,.22,{metalness:.9});
  const glass=new THREE.MeshStandardMaterial({color:0xeef6f6,transparent:true,opacity:.2,roughness:.04,metalness:.1,depthWrite:false,side:THREE.DoubleSide});
  const glassTint=new THREE.MeshStandardMaterial({color:0xdfeee8,transparent:true,opacity:.35,roughness:.05,depthWrite:false});
  const velvet=(c,sh)=>new THREE.MeshPhysicalMaterial({color:c,roughness:.82,sheen:1,sheenRoughness:.45,sheenColor:new THREE.Color(sh)});
  const vGreen=velvet(0x1e4a35,0x86c0a0), vWine=velvet(0x5e1a27,0xd08a96), vGold=velvet(0x9a7a3a,0xf0d9a0);
  const tufts=(base,line,hi)=>tex(256,256,(c,w,h)=>{ c.fillStyle=base; c.fillRect(0,0,w,h); const s=64;
    for(let y=-s;y<h+s;y+=s/2) for(let x=-s;x<w+s;x+=s){ const cx=x+(Math.round(y/(s/2))%2?s/2:0), cy=y;
      const g=c.createRadialGradient(cx,cy-6,2,cx,cy,s*.55); g.addColorStop(0,hi); g.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=g; c.beginPath(); c.ellipse(cx,cy+s/4,s*.48,s*.3,0,0,7); c.fill(); }
    c.strokeStyle=line; c.lineWidth=2.5; for(let k=-8;k<12;k++){ c.beginPath(); c.moveTo(k*s,0); c.lineTo(k*s+h,h); c.stroke(); c.beginPath(); c.moveTo(k*s,0); c.lineTo(k*s-h,h); c.stroke(); }
    for(let y=0;y<=h;y+=s/2) for(let x=0;x<=w;x+=s){ const cx=x+(Math.round(y/(s/2))%2?s/2:0); c.fillStyle='rgba(0,0,0,.6)'; c.beginPath(); c.arc(cx,y,4,0,7); c.fill(); } },3,2);
  const leather=new THREE.MeshStandardMaterial({map:tufts('#5c2817','rgba(20,6,2,.55)','rgba(170,90,60,.35)'),roughness:.42});
  const leatherPlain=mat(0x5c2817,.45);
  const vGreenT=new THREE.MeshPhysicalMaterial({map:tufts('#2a5e44','rgba(5,20,12,.55)','rgba(140,200,170,.3)'),roughness:.82,sheen:1,sheenRoughness:.45,sheenColor:new THREE.Color(0x86c0a0)});
  const mirrorM=new THREE.MeshStandardMaterial({roughness:.1,metalness:.35,map:textCanvas(128,256,(c,w,h)=>{ const g=c.createLinearGradient(0,0,0,h); g.addColorStop(0,'#c9c3b4'); g.addColorStop(.45,'#8a7e6c'); g.addColorStop(.7,'#5c4a38'); g.addColorStop(1,'#3a2a1e'); c.fillStyle=g; c.fillRect(0,0,w,h);
    c.fillStyle='rgba(255,250,235,.25)'; c.beginPath(); c.moveTo(w*.15,0); c.lineTo(w*.4,0); c.lineTo(w*.15,h); c.lineTo(0,h); c.fill(); c.fillStyle='rgba(255,240,210,.12)'; c.fillRect(w*.6,0,w*.12,h); })});
  // frosted glass, white shading to amber at the rim (the shades open at v 0), lit from inside; antique bronze for the fittings
  const tulipT=textCanvas(256,128,(c,w,h)=>{ const g=c.createLinearGradient(0,0,0,h); g.addColorStop(0,'#fbf7ee'); g.addColorStop(.62,'#f4e6c8'); g.addColorStop(.88,'#e8c07a'); g.addColorStop(1,'#d9a352'); c.fillStyle=g; c.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=16){ c.fillStyle='rgba(255,255,255,.22)'; c.fillRect(x,0,3,h); c.fillStyle='rgba(180,140,80,.08)'; c.fillRect(x+8,0,2,h); } });
  const tulipM=new THREE.MeshStandardMaterial({map:tulipT,emissiveMap:tulipT,emissive:0xffffff,emissiveIntensity:.55,roughness:.55,side:THREE.DoubleSide});
  const bronze=mat(0x6a5232,.42,{metalness:.75}), bronzeD=mat(0x47361f,.5,{metalness:.7});
  // a tulip shade opening upward (down: hung the other way), its rim in eight soft scallops
  function tulip(par,x,y,z,sc=1,down=false){ const g=G(x,y,z,0,par); if(down) g.rotation.x=Math.PI; const pts=[]; for(let i=0;i<=10;i++){ const t=i/10; pts.push([(.022+.1*Math.pow(t,1.25)+.012*Math.pow(t,6))*sc,.15*t*sc]); }
    const geo=new THREE.LatheGeometry(pts.reverse().map(([r,yy])=>new THREE.Vector2(r,yy)),32), P=geo.attributes.position;
    for(let i=0;i<P.count;i++){ const px=P.getX(i), pz=P.getZ(i), py=P.getY(i), t=py/(.15*sc); if(t>.75){ const a=Math.atan2(pz,px), k=1+.07*(t-.75)/.25*Math.cos(a*8); P.setX(i,px*k); P.setZ(i,pz*k); P.setY(i,py+.008*sc*(t-.75)/.25*Math.cos(a*8)); } }
    geo.computeVertexNormals(); g.add(new THREE.Mesh(geo,tulipM)); Lt([[0,0],[.03*sc,0],[.034*sc,.012*sc],[.02*sc,.02*sc],[0,.02*sc]],bronze,0,-.012*sc,0,g,16); Sp(.02*sc,bulb,0,.05*sc,0,g,8,6); return g; }
  const shadeSilk=c=>new THREE.MeshStandardMaterial({color:c,roughness:.85,emissive:0xffc890,emissiveIntensity:.5,side:THREE.DoubleSide});
  const ivory=mat(0xece2cc,.3), ebony=mat(0x1a1411,.25), cream=mat(0xf6efdc,.6), sponge=mat(0xe7c27a,.85), choco=mat(0x4a2a1a,.6), straw=mat(0xc8202c,.45), coffee=mat(0x2a160c,.2);

  /* ---------- floor: the red brick as it was, with a round carpet of majolica tiles (花磚) under the dome lamp ---------- */
  // a large circle of flower tiles (15 cm, four to a flower) holding a small circle: a single eight-pointed rosette,
  // each circle edged with a band of plain green tile and an ochre line; the tiles are cut along the circles
  { const cx=29.4, cz=9.8, R1=1.45, R0=.68, y=.007;
    const flower=tex(256,256,(c,w,h)=>{ c.fillStyle='#ece0c2'; c.fillRect(0,0,w,h); const x0=w/2, y0=h/2;
      c.fillStyle='#2f5a40'; for(let i=0;i<8;i++){ const a=i/8*Math.PI*2+Math.PI/8; c.save(); c.translate(x0+Math.cos(a)*64,y0+Math.sin(a)*64); c.rotate(a); c.beginPath(); c.ellipse(0,0,30,11,0,0,7); c.fill(); c.restore(); }
      c.fillStyle='#9a2e30'; for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; c.save(); c.translate(x0+Math.cos(a)*42,y0+Math.sin(a)*42); c.rotate(a); c.beginPath(); c.ellipse(0,0,34,17,0,0,7); c.fill(); c.restore(); }
      c.fillStyle='#c9922e'; c.beginPath(); c.arc(x0,y0,22,0,7); c.fill(); c.fillStyle='#9a2e30'; c.beginPath(); c.arc(x0,y0,9,0,7); c.fill();
      c.strokeStyle='#2f5a40'; c.lineWidth=5; c.beginPath(); c.arc(x0,y0,104,0,7); c.stroke();
      for(const [x,yy] of [[0,0],[w,0],[0,h],[w,h]]){ c.fillStyle='#c9922e'; c.beginPath(); for(let i=0;i<8;i++){ const a=i/8*Math.PI*2, r=i%2?14:30; c.lineTo(x+Math.cos(a)*r,yy+Math.sin(a)*r); } c.closePath(); c.fill(); c.fillStyle='#2f5a40'; c.beginPath(); c.arc(x,yy,8,0,7); c.fill(); }
      c.strokeStyle='rgba(120,100,70,.55)'; c.lineWidth=2; for(const v of [1,128,255]){ c.beginPath(); c.moveTo(v,0); c.lineTo(v,h); c.stroke(); c.beginPath(); c.moveTo(0,v); c.lineTo(w,v); c.stroke(); } },R1*2/.3,R1*2/.3);
    const rosette=textCanvas(512,512,(c,w,h)=>{ const x0=w/2, y0=h/2; c.fillStyle='#ece0c2'; c.fillRect(0,0,w,h);
      for(const [r,col] of [[250,'#2f4f3e'],[236,'#ece0c2'],[226,'#9a2e30'],[214,'#ece0c2']]){ c.fillStyle=col; c.beginPath(); c.arc(x0,y0,r,0,7); c.fill(); }
      const star=(n,r1,r2,col,rot=0)=>{ c.fillStyle=col; c.beginPath(); for(let i=0;i<n*2;i++){ const a=i/(n*2)*Math.PI*2+rot, r=i%2?r2:r1; c.lineTo(x0+Math.cos(a)*r,y0+Math.sin(a)*r); } c.closePath(); c.fill(); };
      star(8,205,92,'#2f5a40',Math.PI/8); star(8,190,80,'#c9922e'); star(8,150,70,'#9a2e30',Math.PI/8);
      c.fillStyle='#ece0c2'; c.beginPath(); c.arc(x0,y0,64,0,7); c.fill(); c.fillStyle='#2f5a40'; for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; c.save(); c.translate(x0+Math.cos(a)*36,y0+Math.sin(a)*36); c.rotate(a); c.beginPath(); c.ellipse(0,0,22,9,0,0,7); c.fill(); c.restore(); }
      c.fillStyle='#c9922e'; c.beginPath(); c.arc(x0,y0,16,0,7); c.fill();
      c.strokeStyle='rgba(120,100,70,.45)'; c.lineWidth=2; for(let v=0;v<=w;v+=w/4){ c.beginPath(); c.moveTo(v,0); c.lineTo(v,h); c.stroke(); c.beginPath(); c.moveTo(0,v); c.lineTo(w,v); c.stroke(); } });
    const green=mat(0x2f4f3e,.35), ochre=mat(0xc9922e,.35), red=mat(0x8e2c2c,.35);
    const disc=(geo,m,yy)=>{ const o=new THREE.Mesh(geo,m); o.rotation.x=-Math.PI/2; o.position.set(cx,yy,cz); o.receiveShadow=true; o.userData={type:'floor'}; scene.add(o); pickables.push(o); };
    disc(new THREE.RingGeometry(R0+.08,R1-.1,96,1),new THREE.MeshStandardMaterial({map:flower,roughness:.35}),y);
    disc(new THREE.RingGeometry(R1-.1,R1,96,1),green,y); disc(new THREE.RingGeometry(R1-.085,R1-.065,96,1),ochre,y+.0005);
    disc(new THREE.RingGeometry(R0,R0+.08,64,1),red,y); disc(new THREE.RingGeometry(R0+.025,R0+.04,64,1),ochre,y+.0005);
    disc(new THREE.CircleGeometry(R0,64),new THREE.MeshStandardMaterial({map:rosette,roughness:.35}),y); }

  /* ---------- wainscot: walnut panels to 0.86 m, skirting and a cap rail, all round except the door openings ---------- */
  function dado(axis,at,nrm,u0,u1){ const L=u1-u0, H=.84, g=axis==='x'?G(at,0,(u0+u1)/2,nrm>0?Math.PI/2:-Math.PI/2):G((u0+u1)/2,0,at,nrm>0?0:Math.PI);
    B(L,H,.02,WALD.H,0,H/2,.01,g); B(L,.15,.035,WALD.H,0,.075,.03,g); rbox(L,.045,.06,.012,WAL.H,0,H+.01,.03,g); B(L,.018,.03,WALD.H,0,H-.035,.03,g);
    const n=Math.max(1,Math.round(L/.62)), pw=L/n; for(let k=0;k<n;k++){ const x=-L/2+pw*(k+.5), yc=.15+(H-.2)/2; rbox(pw-.15,H-.42,.024,.008,WAL.H,x,yc,.025,g);
      for(const sx of [-1,1]) B(.012,H-.38,.03,WALD.V,x+sx*(pw-.12)/2,yc,.03,g); for(const sy of [-1,1]) B(pw-.12,.012,.03,WALD.H,x,yc+sy*(H-.38)/2,.03,g); } }
  for(const [at,nrm] of [[25.435,1],[33.365,-1]]){ dado('x',at,nrm,4.7,8.76); dado('x',at,nrm,10.84,14.9); }
  for(const [at,nrm] of [[4.682,1],[14.918,-1]]){ dado('z',at,nrm,25.44,28.66); dado('z',at,nrm,30.14,33.36); }

  /* ---------- small fittings ---------- */
  // a hanging lamp: one frosted tulip shade, opening down, on a bronze rod from the beam or roof boards above
  function pendant(x,z,yBot,r=.17,seed=0,light=6){ const sc=r/.12, g=G(x,yBot,z); tulip(g,0,.15*sc,0,sc,true);
    Lt([[0,0],[.04,0],[.045,.03],[.025,.06],[.012,.09],[0,.1]],bronze,0,.15*sc+.01,0,g,16);
    const y0=.15*sc+.1, top=ceilAt(x,z)-yBot; Cy(.005,.005,top-y0,bronzeD,0,(top+y0)/2,0,g,6); Cy(.045,.055,.03,bronze,0,top-.015,0,g,16);
    if(light) softLight(x,yBot+.05,z,light,6); return g; }
  function tableLamp(x,y,z,seed=3){ const g=G(x,y,z);
    Lt([[0,0],[.08,0],[.085,.015],[.05,.03],[.02,.05],[.014,.2],[.022,.22],[.012,.3],[0,.3]],brass,0,0,0,g,20);
    Lt([[.2,.27],[.19,.3],[.13,.4],[.06,.45],[.02,.46],[0,.46]],tulipM,0,0,0,g,28);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(.2,.006,6,32),brass); rim.rotation.x=Math.PI/2; rim.position.y=.27; g.add(rim);
    Sp(.03,bulb,0,.33,0,g); handLamp(0,g,{lights:[softLight(x,y+.35,z,3.5,3.5)]}); return g; }
  // a wall light: an oval bronze plate, a scrolled arm, a frosted tulip opening up (lit by the room's fills, not its own)
  function sconce(x,y,z,ry){ const g=G(x,y,z,ry); const pl=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.02,20),bronze); pl.rotation.x=Math.PI/2; pl.scale.set(1,1,1.6); pl.position.z=.01; g.add(pl);
    tube([[0,-.02,.015],[0,-.06,.08],[0,-.02,.16],[0,.04,.18]],.009,bronze,g,14,6); tube([[0,-.06,.08],[0,-.11,.07],[0,-.1,.04]],.006,bronze,g,8,5);
    tulip(g,0,.05,.18,.85); handLamp(1,g,{own:[1.6,3.5]}); return g; }
  function floorLamp(x,z,shadeCol){ const g=G(x,0,z);
    for(let i=0;i<3;i++){ const a=i/3*Math.PI*2+.5; tube([[0,.14,0],[Math.cos(a)*.1,.08,Math.sin(a)*.1],[Math.cos(a)*.19,.02,Math.sin(a)*.19],[Math.cos(a)*.22,.035,Math.sin(a)*.22]],.012,brass,g,16,6); }
    Lt([[0,.12],[.04,.12],[.045,.16],[.02,.2],[.016,.7],[.035,.74],[.016,.78],[.014,1.3],[.03,1.33],[0,1.34]],brass,0,0,0,g,16);
    Lt([[.24,1.3],[.235,1.33],[.16,1.52],[.1,1.56],[0,1.56]],shadeSilk(shadeCol),0,0,0,g,32);
    const fringe=mat(0x8a5a3a,.8); for(let i=0;i<36;i++){ const a=i/36*Math.PI*2; Cy(.003,.003,.07,fringe,Math.cos(a)*.238,1.265,Math.sin(a)*.238,g,4); }
    handLamp(2,g,{lights:[softLight(x,1.42,z,3.8,4.5)]}); return g; }
  function rug(x,z,w,d,draw){ const m=new THREE.MeshStandardMaterial({map:textCanvas(512,Math.round(512*d/w),draw),roughness:.97}); const o=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m); o.rotation.x=-Math.PI/2; o.position.set(x,.014,z); o.receiveShadow=true; o.userData={type:'floor'}; scene.add(o); pickables.push(o); return o; }
  const persian=(field,border,ink)=>(c,w,h)=>{ c.fillStyle=border; c.fillRect(0,0,w,h); const b=Math.min(w,h)*.11; c.fillStyle=field; c.fillRect(b,b,w-2*b,h-2*b);
    c.strokeStyle=ink; c.lineWidth=3; c.strokeRect(b*.35,b*.35,w-b*.7,h-b*.7); c.strokeRect(b-4,b-4,w-2*b+8,h-2*b+8);
    c.fillStyle=ink; for(let x=b*.6;x<w-b*.5;x+=18){ c.beginPath(); c.arc(x,b*.65,4,0,7); c.fill(); c.beginPath(); c.arc(x,h-b*.65,4,0,7); c.fill(); }
    c.save(); c.translate(w/2,h/2); c.fillStyle=border; c.beginPath(); for(let i=0;i<16;i++){ const a=i/16*Math.PI*2, r=i%2?Math.min(w,h)*.12:Math.min(w,h)*.2; c.lineTo(Math.cos(a)*r*1.3,Math.sin(a)*r); } c.closePath(); c.fill();
    c.fillStyle=ink; c.beginPath(); c.ellipse(0,0,Math.min(w,h)*.08,Math.min(w,h)*.06,0,0,7); c.fill(); c.restore();
    c.strokeStyle='rgba(255,230,180,.18)'; c.lineWidth=2; for(let i=0;i<40;i++){ const x=b+R()*(w-2*b), y=b+R()*(h-2*b); c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+12,y-14,x+24,y); c.stroke(); }
    for(const [x,y] of [[b,b],[w-b,b],[b,h-b],[w-b,h-b]]){ c.fillStyle=border; c.beginPath(); c.moveTo(x,y); c.lineTo(x+(x<w/2?1:-1)*b*1.6,y); c.lineTo(x,y+(y<h/2?1:-1)*b*1.6); c.fill(); } };
  // a framed oil painting, original: an imagined coast (kind 0) or fruit on a cloth (kind 1)
  function painting(x,y,z,ry,w,h,kind){ const g=G(x,y,z,ry);
    const t=textCanvas(512,Math.round(512*h/w),(c,W,Hh)=>{ if(kind){ c.fillStyle='#2a2018'; c.fillRect(0,0,W,Hh); const gl=c.createRadialGradient(W*.4,Hh*.35,10,W*.4,Hh*.35,W*.7); gl.addColorStop(0,'rgba(200,160,100,.5)'); gl.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=gl; c.fillRect(0,0,W,Hh);
        c.fillStyle='#6a4a2a'; c.fillRect(0,Hh*.72,W,Hh*.28); c.fillStyle='#e8e0d0'; c.beginPath(); c.ellipse(W*.5,Hh*.72,W*.28,Hh*.05,0,0,7); c.fill();
        for(const [fx,fy,r,col] of [[.38,.62,.09,'#c8602a'],[.52,.6,.1,'#d8a02a'],[.62,.64,.08,'#8a1e2a'],[.46,.55,.07,'#7a9a3a'],[.57,.53,.06,'#c03030']]){ c.fillStyle=col; c.beginPath(); c.arc(W*fx,Hh*fy,W*r*.5,0,7); c.fill(); c.fillStyle='rgba(255,240,200,.35)'; c.beginPath(); c.arc(W*fx-W*r*.15,Hh*fy-W*r*.15,W*r*.12,0,7); c.fill(); }
        return; }
      const sky=c.createLinearGradient(0,0,0,Hh*.6); sky.addColorStop(0,'#7d9cb4'); sky.addColorStop(1,'#e8d6b0'); c.fillStyle=sky; c.fillRect(0,0,W,Hh*.6);
      c.fillStyle='#6a7c86'; c.beginPath(); c.moveTo(0,Hh*.5); for(let x=0;x<=W;x+=16) c.lineTo(x,Hh*(.42+.06*Math.sin(x/70)+.03*Math.sin(x/23))); c.lineTo(W,Hh*.6); c.lineTo(0,Hh*.6); c.fill();
      const sea=c.createLinearGradient(0,Hh*.58,0,Hh); sea.addColorStop(0,'#5a8a9a'); sea.addColorStop(1,'#2e5060'); c.fillStyle=sea; c.fillRect(0,Hh*.58,W,Hh*.42);
      c.strokeStyle='rgba(255,250,235,.35)'; c.lineWidth=2; for(let i=0;i<60;i++){ const x=R()*W, y=Hh*(.6+R()*.38); c.beginPath(); c.moveTo(x,y); c.lineTo(x+10+R()*20,y); c.stroke(); }
      c.fillStyle='#4a5a2a'; c.beginPath(); c.moveTo(W*.62,Hh); c.quadraticCurveTo(W*.75,Hh*.55,W,Hh*.52); c.lineTo(W,Hh); c.fill(); c.fillStyle='#e8e0d0'; c.beginPath(); c.moveTo(W*.3,Hh*.66); c.lineTo(W*.33,Hh*.55); c.lineTo(W*.34,Hh*.66); c.fill(); });
    B(w,h,.01,new THREE.MeshStandardMaterial({map:t,roughness:.75}),0,0,.02,g);
    const fw=.07; for(const [bw,bh,bx,by] of [[w+2*fw,fw,0,h/2+fw/2],[w+2*fw,fw,0,-h/2-fw/2],[fw,h,-w/2-fw/2,0],[fw,h,w/2+fw/2,0]]) rbox(bw,bh,.05,.015,gilt,bx,by,.025,g);
    return g; }

  /* ================= 西北：吧檯 ================= */
  // cups and saucers in many patterns, for the cup wall (each one different, as in an old kissaten)
  const cupMats=[['#f2f4f6','#2a4a8a','ring'],['#f6efe6','#c9a24a','rose'],['#1e3a2c','#c9a24a','band'],['#f4f2ee','#e0d8c8','plain'],['#f6f0e6','#a8282a','imari'],['#f4e6e6','#c07080','rose'],['#f0f2f4','#2a4a8a','dots'],['#2a2a4a','#c9a24a','band']].map(([b,f,k])=>new THREE.MeshStandardMaterial({roughness:.22,map:textCanvas(128,64,(c,w,h)=>{ c.fillStyle=b; c.fillRect(0,0,w,h); c.fillStyle=f; c.strokeStyle=f; c.lineWidth=3;
      if(k==='ring'){ c.fillRect(0,8,w,4); c.fillRect(0,h-12,w,4); for(let x=8;x<w;x+=24){ c.beginPath(); c.arc(x,h/2,7,0,7); c.stroke(); } }
      if(k==='rose'){ c.fillRect(0,2,w,5); for(let x=12;x<w;x+=32){ c.beginPath(); c.arc(x,h/2+4,8,0,7); c.fill(); } }
      if(k==='band'){ c.fillRect(0,4,w,6); c.fillRect(0,h-10,w,6); }
      if(k==='plain'){ c.fillStyle='#c9a24a'; c.fillRect(0,2,w,3); }
      if(k==='imari'){ for(let x=0;x<w;x+=32){ c.fillRect(x,0,16,h); } c.fillStyle='#c9a24a'; c.fillRect(0,2,w,4); }
      if(k==='dots'){ for(let x=6;x<w;x+=14) for(let y=10;y<h;y+=16){ c.beginPath(); c.arc(x+(y%32?7:0),y,3,0,7); c.fill(); } } })}));
  const cupAt=(par,x,y,z,mi,ry=0)=>{ const m=cupMats[mi%cupMats.length], g=G(x,y,z,ry,par); Lt([[0,0],[.06,.002],[.065,.008],[.03,.01],[0,.012]],m,0,0,0,g,20);
    Lt([[0,0],[.022,0],[.03,.008],[.038,.035],[.041,.055],[.039,.056],[.034,.02],[0,.012]],m,0,.01,0,g,20); const hd=new THREE.Mesh(new THREE.TorusGeometry(.013,.004,6,12,Math.PI*1.4),m); hd.position.set(.042,.04,0); hd.rotation.z=-.7; g.add(hd); return g; };
  // the back-bar: a low cabinet along the west wall and round the corner onto the north wall (under the corner window),
  // the mirror and a cup wall on the solid stretch of the west wall, the bean jars below it; the espresso machine and its
  // grinder stand on the north run, nothing on the wall over them. Front of the west run faces +x, of the north run -z.
  // Every label at the bar is in English capitals (the origins: back office kissa.bean.*, the English name after the second ｜).
  const ORIG=[0,1,2,3,4].flatMap(r=>String(NT('kissa.bean.'+r)||'').split(/[；;]/).map(x=>x.trim()).filter(Boolean)).map(x=>x.split(/[｜|]/).map(y=>y.trim()));
  KISSA.origins=ORIG;
  const capLabel=(txt,w=128,h=96,bg='#efe4c8',ink='#2a1a0e',edge='#5a3a1a')=>textCanvas(w,h,(c,W,H)=>{ c.fillStyle=bg; c.fillRect(0,0,W,H); c.strokeStyle=edge; c.lineWidth=3; c.strokeRect(4,4,W-8,H-8);
    const words=String(txt||'').toUpperCase().split(/\s+/).filter(Boolean), lines=[]; let cur=''; c.font=F('bold',20);
    for(const wd of words){ const t=cur?cur+' '+wd:wd; if(c.measureText(t).width>W-20&&cur){ lines.push(cur); cur=wd; } else cur=t; } if(cur) lines.push(cur);
    let fs=Math.min(26,(H-18)/Math.max(1,lines.length)/1.15); c.font=F('bold',fs); const mw=Math.max(...lines.map(l=>c.measureText(l).width),1); if(mw>W-16){ fs*= (W-16)/mw; c.font=F('bold',fs); }
    c.fillStyle=ink; c.textAlign='center'; c.textBaseline='middle'; lines.forEach((l,i)=>c.fillText(l,W/2,H/2+(i-(lines.length-1)/2)*fs*1.15)); });
  { const g=G(25.435,0,13.07,Math.PI/2), L=2.7;   // local x runs toward -z: lx 1.35 at z 11.72, -1.35 at z 14.42
    // the sink bay at the south end (lx .88…1.24, z .13….43): the cabinet and the worktop are built round the bowl
    const SK={x0:.88,x1:1.24,z0:.13,z1:.43,yb:.735}, sxc=(SK.x0+SK.x1)/2, szc=(SK.z0+SK.z1)/2, sw=SK.x1-SK.x0, sd=SK.z1-SK.z0, wl0=-.02-(L+.04)/2, wl1=-.02+(L+.04)/2;
    B(L-.02,.08,.44,WALD.H,0,.04,.22,g); B(L/2+.86,.8,.48,WALD.H,(.86-L/2)/2,.48,.24,g); B(L/2-.86,.64,.48,WALD.H,(.86+L/2)/2,.4,.24,g);
    B(L/2-.86,.17,.03,WALD.H,(.86+L/2)/2,.795,.465,g); B(L/2-.86,.17,.1,WALD.H,(.86+L/2)/2,.795,.05,g); B(.08,.17,.48,WALD.H,L/2-.04,.795,.24,g);
    B(SK.x0-wl0,.045,.53,WAL.H,(wl0+SK.x0)/2,.905,.265,g); B(wl1-SK.x1,.045,.53,WAL.H,(wl1+SK.x1)/2,.905,.265,g);
    B(sw,.045,.53-SK.z1,WAL.H,sxc,.905,(.53+SK.z1)/2,g); B(sw,.045,SK.z0,WAL.H,sxc,.905,SK.z0/2,g);
    { const st=mat(0xd2d6d8,.26,{metalness:.42}), sd2=mat(0x9ba0a3,.34,{metalness:.45}), h=.932-SK.yb, yc=SK.yb+h/2;
      B(sw,.006,sd,sd2,sxc,SK.yb,szc,g); for(const x of [SK.x0+.003,SK.x1-.003]) B(.006,h,sd,st,x,yc,szc,g); for(const z of [SK.z0+.003,SK.z1-.003]) B(sw,h,.006,st,sxc,yc,z,g);
      for(const z of [SK.z0-.008,SK.z1+.008]) B(sw+.04,.005,.022,st,sxc,.93,z,g); for(const x of [SK.x0-.008,SK.x1+.008]) B(.022,.005,sd,st,x,.93,szc,g);
      Cy(.024,.024,.004,mat(0x4a4e50,.4,{metalness:.5}),sxc,SK.yb+.005,szc,g,20);
      Cy(.026,.028,.02,st,sxc,.938,.072,g,20); tube([[sxc,.94,.072],[sxc,1.14,.072],[sxc,1.25,.085],[sxc,1.3,.15],[sxc,1.28,.235],[sxc,1.21,.26]],.0115,st,g,40,12); Cy(.0145,.0145,.035,sd2,sxc,1.2,.262,g,16);
      tube([[sxc+.02,.965,.072],[sxc+.06,.985,.075],[sxc+.085,1.0,.08]],.0065,st,g,8,8);
      // the draining rack: a steel tray, wires, two glasses; the washed cups are 18qa-bar.js's, like the water and the cloth
      const rx=.685, rz=.28; rbox(.27,.012,.32,.004,st,rx,.936,rz,g); for(let i=0;i<9;i++) Cy(.0022,.0022,.3,sd2,rx-.112+i*.028,.966,rz,g,6).rotation.x=Math.PI/2; for(const z of [-.15,.15]) Cy(.003,.003,.25,sd2,rx,.966,rz+z,g,6).rotation.z=Math.PI/2;
      for(const [x,z] of [[-.12,-.15],[.12,-.15],[-.12,.15],[.12,.15]]) Cy(.003,.003,.03,sd2,rx+x,.952,rz+z,g,6);
      for(const x of [.03,.095]) Lt([[.034,0],[.032,.1],[0,.1],[0,.097],[.029,.097],[.031,0]],glassTint,rx+x,.969,rz+.09,g,18);
      // a brass rail on the sink front, a soap bottle
      Cy(.006,.006,.36,brass,sxc,.84,.535,g,10).rotation.z=Math.PI/2; for(const x of [-.17,.17]) Cy(.005,.005,.05,brass,sxc+x,.84,.51,g,8).rotation.x=Math.PI/2;
      Cy(.024,.026,.1,mat(0x5a3014,.25,{transparent:true,opacity:.9}),1.29,.978,.36,g,18); Cy(.008,.008,.035,brass,1.29,1.045,.36,g,10); B(.012,.008,.04,brass,1.29,1.064,.37,g); }
    { const u={type:'kissa',k:'bar',p:'sink',aim:()=>KISSA.aim?.('sink')||''}, h=new THREE.Mesh(new THREE.BoxGeometry(sw+.04,.4,.42),new THREE.MeshBasicMaterial({visible:false})); h.position.set(sxc,1.1,.25); h.userData=u; g.add(h); pickables.push(h); ZL_DYN.push(h); }
    KISSA.west=g;
    [['door',.0],['open',0],['door',0],['door',0]].forEach(([k],i)=>{ const x=L/2-L/8-i*L/4;
      if(k==='door'){ rbox(L/4-.1,.6,.02,.01,WAL.H,x,.49,.49,g); Sp(.013,brass,x+(i%2?.24:-.24),.66,.505,g); }
      else { B(L/4-.06,.66,.44,mat(0x1a100a,.9),x,.49,.27,g); B(L/4-.08,.02,.42,WAL.H,x,.48,.27,g);
        for(let k2=0;k2<6;k2++) Cy(.07,.06,.012,porcelain,x-.18,.2+k2*.014,.27,g,20); for(let k2=0;k2<5;k2++) Cy(.07,.06,.012,porcelain,x-.18,.5+k2*.014,.27,g,20);
        const tins=[['#a8282a','#e8d8a8'],['#2a4a6a','#e8c060'],['#3a5a3a','#f0e0c0']]; tins.forEach(([a,b],j)=>{ const t=new THREE.MeshStandardMaterial({roughness:.4,metalness:.4,map:textCanvas(128,64,(c,w,h)=>{ c.fillStyle=a; c.fillRect(0,0,w,h); c.fillStyle=b; c.fillRect(0,h*.3,w,h*.4); c.fillStyle=a; c.beginPath(); c.arc(w/2,h/2,10,0,7); c.fill(); })});
          Cy(.05,.05,.14-j*.02,t,x+.02+j*.11,.27+(.14-j*.02)/2,.27,g,18); });
        B(.16,.06,.22,mat(0xf2ece0,.9),x+.06,.53,.27,g); B(.16,.05,.22,mat(0xe8e0d0,.9),x+.06,.585,.27,g); } });
    // the upper part, over the solid wall only (lx −0.76…1.35)
    const u0=-.76, u1=1.35, uc=(u0+u1)/2, uw=u1-u0;
    for(const x of [u0+.04,uc,u1-.04]){ rbox(.08,1.36,.08,.01,WALD.V,x,1.62,.1,g); rbox(.11,.05,.11,.01,WAL.H,x,2.28,.1,g); rbox(.11,.05,.11,.01,WAL.H,x,.955,.1,g); }
    B(uw-.1,1.28,.012,mirrorM,uc,1.6,.02,g);
    const sy=[1.62,1.96];   // two shelves: the space under them is open for the tap and the siphon
    for(const y of sy) for(const s of [-1,1]){ const cx=uc+s*uw/4, w=uw/2-.13; B(w,.02,.24,WAL.H,cx,y,.15,g); B(w,.012,.012,brass,cx,y+.05,.27,g); for(const k of [-1,1]) Cy(.004,.004,.05,brass,cx+k*(w/2-.01),y+.025,.27,g,5); }
    // top two shelves: the cup wall; lowest: the bean jars, seven a side, each labelled in English capitals
    let mi=0; for(const y of [sy[1]]) for(const s of [-1,1]){ const cx=uc+s*uw/4, w=uw/2-.2; for(let i=0;i<6;i++) cupAt(g,cx-w/2+w*i/5,y+.01,.14,mi++,.5); }
    { const n=Math.max(1,ORIG.length), per=Math.ceil(n/2), beanC=[0x6a4020,0x5a3418,0x3a2010,0x4a2a14,0x2e1a0c,0x24140a,0x52321a];
      for(let j=0;j<n;j++){ const side=j<per?1:-1, k=j<per?j:j-per, cnt=j<per?per:n-per, cx=uc+side*uw/4, w=uw/2-.2, x=cnt>1?cx+w/2-w*k/(cnt-1):cx;   // from the south (window) end
        Lt([[0,0],[.042,0],[.045,.01],[.045,.13],[.033,.15],[.033,.16],[0,.16]],glass,x,sy[0]+.01,.14,g,16); Cy(.04,.04,.1,mat(beanC[j%beanC.length],.9),x,sy[0]+.065,.14,g,14); Cy(.037,.037,.02,brass,x,sy[0]+.18,.14,g,14);
        const p=new THREE.Mesh(new THREE.PlaneGeometry(.08,.06),new THREE.MeshStandardMaterial({map:capLabel((ORIG[j]||[])[1]||''),roughness:.9})); p.position.set(x,sy[0]+.08,.14+.047); g.add(p); } }
    // cornice, a warm light under it on the cup wall, copper pots on top
    rbox(uw+.12,.08,.34,.015,WALD.H,uc,2.36,.16,g); rbox(uw+.2,.045,.4,.012,WAL.H,uc,2.42,.18,g); B(uw,.12,.03,WAL.H,uc,2.26,.3,g);
    B(uw-.12,.012,.02,mat(0xfff0d8,.3,{emissive:0xffe0b0,emissiveIntensity:1.3}),uc,2.19,.26,g);
    [[-.5,.11,.13],[-.2,.08,.1],[.95,.1,.12]].forEach(([x,r,h])=>{ Lt([[0,0],[r*.9,0],[r,h*.3],[r*.95,h],[r*1.02,h*1.05],[0,h]],copper,uc+x,2.44,.16,g,22); });
    softLight(26.0,2.0,12.8,3.5,4);
    // the window behind the bar looks straight onto the next building's wall, dark all day: glaze it with frosted glass
    B(.012,1.3,1.02,mat(0xeee8da,.9,{transparent:true,opacity:.9}),25.3,1.705,14.39);
    // on the worktop, from the corner window southward: the scale, the pour-over station (a walnut stand with two white
    // drippers over glass servers), the gooseneck kettle (18qa-bar.js), the hand mill, the drum roaster, one siphon
    { const s=G(-1.0,.93,.28,0,g); B(.2,.03,.12,WALD.H,0,.015,0,s); Cy(.01,.012,.22,brass,0,.14,0,s,8); B(.3,.008,.012,brass,0,.25,0,s); for(const k of [-1,1]){ Cy(.004,.004,.1,brass,k*.14,.2,0,s,4); Cy(.06,.04,.015,brass,k*.14,.14,0,s,18); } Cy(.02,.02,.03,brass,.06,.045,.03,s,10); }
    { const p=G(-.55,.93,.27,0,g); B(.4,.025,.16,WAL.H,0,.0125,0,p); for(const x of [-.19,.19]) B(.025,.24,.12,WAL.H,x,.13,0,p); B(.4,.025,.16,WAL.H,0,.255,0,p);
      for(const x of [-.09,.09]){ Lt([[0,0],[.045,0],[.05,.02],[.045,.09],[.035,.12],[.04,.14],[0,.14]],glassTint,x,.025,0,p,18); Cy(.04,.044,.05,coffee,x,.05,0,p,16);
        Lt([[.02,0],[.032,0],[.06,.07],[.065,.08],[.055,.08],[.026,.012],[0,.012]],porcelain,x,.268,0,p,24); Cy(.05,.05,.004,mat(0xf6f0e2,.9),x,.33,0,p,16); tube([[x+.06,.33,0],[x+.08,.31,0],[x+.065,.29,0]],.006,porcelain,p,6,5); }
      Cy(.03,.03,.03,mat(0xf2ead8,.9),.0,.04,.05,p,12); }
    { const m=G(.15,.93,.3,0,g); B(.11,.11,.11,WAL.H,0,.055,0,m); B(.07,.03,.006,WALD.H,0,.04,.058,m); Sp(.007,brass,0,.04,.064,m);
      Lt([[0,0],[.055,0],[.06,.02],[.04,.05],[.012,.06],[0,.06]],brass,0,.11,0,m,16); Cy(.006,.006,.05,iron,0,.19,0,m,6); B(.1,.008,.012,iron,.05,.215,0,m); Cy(.012,.012,.035,WALD.H,.1,.23,0,m,8); }
    { const r=G(-1.6,.93,.165,Math.PI/2,g); for(const k of [-1,1]) B(.012,.2,.14,iron,k*.1,.1,0,r); const dr=Cy(.065,.065,.18,iron,0,.17,0,r,18); dr.rotation.z=Math.PI/2; Cy(.03,.035,.04,brass,0,.03,0,r,12);
      tube([[.11,.17,0],[.15,.17,0],[.15,.24,0]],.006,iron,r,6,4); Cy(.01,.01,.04,WALD.H,.15,.26,0,r,8); Lt([[0,0],[.03,.01],[.035,.05],[0,.05]],brass,-.12,.25,0,r,12); }
    { const s=G(.44,.93,.31,0,g); Cy(.055,.06,.014,brassD,0,.007,0,s); Cy(.005,.005,.42,brassD,-.075,.22,0,s,6); B(.075,.008,.01,brassD,-.04,.27,0,s);
      Lt([[0,0],[.032,0],[.036,.025],[.028,.045],[.01,.05],[0,.05]],glassTint,0,.015,0,s,16); Cy(.008,.01,.015,brass,0,.07,0,s,10);
      Lt([[0,0],[.03,.006],[.055,.04],[.058,.07],[.045,.1],[.02,.12],[.017,.13],[.017,.15],[0,.15]],glass,0,.11,0,s,20); Sp(.05,coffee,0,.165,0,s,14,10).scale.set(1,.55,1);
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.02,.004,6,14),brassD); ring.rotation.x=Math.PI/2; ring.position.y=.255; s.add(ring);
      Lt([[.01,0],[.01,.07],[.03,.08],[.04,.14],[.042,.19],[0,.19]],glass,0,.25,0,s,18); Cy(.036,.03,.03,coffee,0,.4,0,s,14); }
    OB(25.43,25.96,11.72,14.42); }
  // the north run round the corner: the same cabinet; on it a modern two-group espresso machine in polished steel (a cup
  // tray with a gallery on top, black side frames and knobs, two rows of buttons, a red gauge, black-handled portafilters,
  // steam wands, a grated drip tray; no maker's name) and to its left the grinder. What moves when coffee is made (the right
  // portafilter, the left wand, the gauge's needle, beans, cup, jug) is in 18qa-bar.js
  { const g=G(26.145,0,14.918,Math.PI), L=1.43;   // local x runs toward −x: lx 0.715 at x 25.43, −0.715 at x 26.86
    B(L-.02,.08,.44,WALD.H,0,.04,.22,g); B(L,.8,.48,WALD.H,0,.48,.24,g); rbox(L+.02,.045,.53,.012,WAL.H,0,.905,.265,g);
    for(const x of [-.36,.36]){ rbox(L/2-.1,.6,.02,.01,WAL.H,x,.49,.49,g); Sp(.013,brass,x+(x<0?.24:-.24),.66,.505,g); }
    const steel=mat(0xe4e7ea,.22,{metalness:.38}), steelD=mat(0xa6aaae,.3,{metalness:.4}), blk=mat(0x141414,.4), grate=new THREE.MeshStandardMaterial({metalness:.4,roughness:.3,map:tex(128,32,(c,w,h)=>{ c.fillStyle='#c8ccd0'; c.fillRect(0,0,w,h); c.fillStyle='#3a3c3e'; for(let x=4;x<w;x+=8) c.fillRect(x,4,4,h-8); },3,1)});
    const e=G(-.28,.93,.27,0,g), W=.74; KISSA.north=g; KISSA.machine=e;
    for(const sx of [-1,1]) for(const sz of [-1,1]) Cy(.018,.02,.03,blk,sx*.32,.015,sz*.2,e,10);
    B(W,.11,.5,steel,0,.085,0,e); B(W-.08,.012,.2,grate,0,.146,.13,e); B(W-.06,.012,.012,steelD,0,.146,.235,e);
    B(W,.27,.44,steel,0,.42,-.03,e); B(W-.04,.12,.06,steelD,0,.22,-.22,e);
    for(const s of [-1,1]){ const fr=new THREE.Shape(); fr.moveTo(-.25,0); fr.lineTo(.25,0); fr.lineTo(.2,.43); fr.lineTo(-.25,.43); fr.closePath(); const m=ext(fr,.018,blk,e); m.rotation.y=Math.PI/2; m.position.set(s*(W/2+.009),.13,0); }
    B(W,.008,.44,steelD,0,.557,-.03,e);
    for(const [w,d,x,z] of [[W,.006,0,.19],[W,.006,0,-.25],[.006,.44,W/2-.003,-.03],[.006,.44,-W/2+.003,-.03]]){ B(w,.05,d,steel,x,.585,z,e); }
    for(let i=0;i<6;i++) B(.08,.012,.004,blk,-.28+i*.112,.585,.194,e);
    const btn=mat(0xf0f2f4,.25,{metalness:.4}); for(const s of [-1,1]) for(let i=0;i<3;i++){ const b=Cy(.02,.02,.01,btn,s*(.12+i*.055),.5,.195,e,16); b.rotation.x=Math.PI/2; }
    B(.09,.035,.006,mat(0x0a0a0a,.2,{emissive:0x203040,emissiveIntensity:.4}),0,.51,.193,e);
    { const gz=G(0,.42,.195,0,e); Cy(.048,.048,.018,steel,0,0,0,gz,28).rotation.x=Math.PI/2; const f=new THREE.Mesh(new THREE.CircleGeometry(.04,28),new THREE.MeshStandardMaterial({roughness:.35,map:textCanvas(64,64,(c,w,h)=>{ c.fillStyle='#c8281e'; c.fillRect(0,0,w,h); c.strokeStyle='#f8f0e0'; c.lineWidth=2; c.beginPath(); c.arc(w/2,h/2,24,Math.PI*.8,Math.PI*2.2); c.stroke(); for(let i=0;i<9;i++){ const a=Math.PI*.8+i/8*Math.PI*1.4; c.beginPath(); c.moveTo(w/2+Math.cos(a)*20,h/2+Math.sin(a)*20); c.lineTo(w/2+Math.cos(a)*25,h/2+Math.sin(a)*25); c.stroke(); } c.fillStyle='#111'; c.beginPath(); c.arc(w/2,h/2,4,0,7); c.fill(); })})); f.position.z=.01; gz.add(f); }
    for(const s of [-1,1]){ const kn=Cy(.036,.036,.07,blk,s*(W/2-.04),.47,.23,e,8); kn.rotation.x=Math.PI/2; Sp(.02,steel,s*(W/2-.04),.47,.27,e,10,8);
      if(s>0) tube([[.32,.33,.2],[.31,.3,.24],[.295,.22,.22],[.29,.18,.21]],.006,steel,e,12,6); }
    for(const s of [-1,1]){ const x=s*.17; Cy(.05,.05,.05,steel,x,.27,.12,e,24); if(s>0) continue; Cy(.045,.04,.03,steel,x,.235,.12,e,24); for(const dx of [-.012,.012]) Cy(.006,.004,.025,steel,x+dx,.21,.12,e,8);
      tube([[x,.235,.16],[x+s*.02,.22,.26],[x+s*.04,.2,.33]],.015,blk,e,10,8); }
    { const hw=Cy(.008,.008,.08,steel,.02,.3,.15,e,8); hw.rotation.x=.3; }
    // the grinder, to the machine's left (toward the corner): a steel body, a spout and fork, beans in a clear hopper
    const hopperM=glassTint.clone(); hopperM.opacity=.14; const gr=G(.28,.93,.25,0,g); KISSA.grinder={x:26.145-.28,z:14.918-.25};
    B(.18,.04,.24,steelD,0,.02,0,gr); B(.15,.3,.2,steel,0,.19,-.02,gr); B(.04,.05,.08,blk,0,.24,.1,gr); B(.08,.008,.06,steelD,0,.1,.09,gr);
    Cy(.035,.035,.02,blk,0,.36,-.02,gr,16); Lt([[.03,0],[.04,.02],[.09,.18],[.095,.2],[0,.2]],hopperM,0,.37,-.02,gr,20); Cy(.097,.097,.012,blk,0,.575,-.02,gr,20);
    KISSA.mill=gr; { const u={type:'kissa',k:'grind',aim:()=>KISSA.aim?.('grind')||''}; gr.traverse(o=>{ if(o.isMesh){ o.userData=u; pickables.push(o); } }); }
    // the other twelve cups keep warm on top of the machine
    for(let i=0;i<4;i++) for(let j=0;j<3;j++) cupAt(e,-.27+i*.18,.561,-.17+j*.14,12+i*3+j,.5+i);
    { const u={type:'kissa',k:'bar',p:'machine',aim:()=>KISSA.aim?.('machine')||''}; e.traverse(o=>{ if(o.isMesh){ o.userData=u; pickables.push(o); } }); }
    Object.assign(KISSA,{mats:{steel,steelD,blk,brass,porcelain,coffee,glassTint,glass,cream,walnut:WALD.H},cupMats,capLabel});
    OB(25.43,26.86,14.41,14.92); }
  // the counter, an L: the long side 1.4 m out from the wall with the stools, the short side turning to the wall under the
  // window by the west door, its top flush with the sill (1.0 m). Walnut, plain raised panels toward the guests, a brass
  // foot rail; the top is cut flush with the fronts and ends — nothing stands proud — and the two runs meet square.
  const TOP=1.0;
  function counterRun(cx,cz,ry,L,bays,rail){ const g=G(cx,0,cz,ry);
    B(L,.1,.56,WALD.H,0,.05,0,g); B(L,TOP-.15,.54,WALD.H,0,.1+(TOP-.15)/2,-.01,g);
    for(let k=0;k<bays;k++){ const bw=L/bays, x=-L/2+bw*(k+.5); for(const s of [-1,1]) B(.06,TOP-.27,.03,WAL.V,x+s*(bw/2-.03),.12+(TOP-.27)/2,.275,g); for(const y of [.15,TOP-.14]) B(bw,.05,.03,WAL.H,x,y,.275,g);
      const ph=TOP-.4, py=.2+ph/2; B(bw-.12,ph,.02,WALD.H,x,py,.272,g); rbox(bw-.2,ph-.1,.024,.008,WAL.H,x,py,.284,g); }
    if(rail){ tube([[-L/2+.06,.2,.44],[0,.2,.44],[L/2-.06,.2,.44]],.022,brass,g,8,10); for(const x of [-L/2+.15,0,L/2-.15]) B(.03,.1,.16,brass,x,.2,.37,g); }
    B(L,.05,.58,WAL.H,0,TOP-.025,.0,g); B(L,.012,.02,WALD.H,0,TOP-.056,.28,g); return g; }
  counterRun(27.15,12.04,Math.PI/2,2.18,4,true); OB(26.86,27.44,10.95,13.13);
  counterRun(26.165,11.25,Math.PI,1.43,2,false); OB(25.43,26.88,10.96,11.54);
  // a warm strip under the top on the inside, over 小穎's worktop
  { const glowS=mat(0xfff0d8,.3,{emissive:0xffd9a8,emissiveIntensity:1.2}); B(.012,.012,2.08,glowS,26.855,TOP-.07,12.06); B(1.3,.012,.012,glowS,26.15,TOP-.07,11.535); softLight(26.4,1.05,12.3,2.2,3); }
  // the tap tower on the counter, like a beer font: polished brass with two porcelain-handled taps toward the guests;
  // what comes out is nitro cold brew and chocolate (18b-guoting-play.js pours them; names, in English capitals: back office kissa.taps)
  { const g=G(27.18,TOP,11.82,Math.PI/2); KISSA.taps=[];
    Cy(.06,.07,.02,brass,0,.01,0,g,24); Lt([[.035,0],[.03,.05],[.026,.3],[.032,.32],[.03,.34],[0,.35]],brass,0,.02,0,g,20);
    const bar=Cy(.028,.028,.3,brass,0,.34,0,g,20); bar.rotation.z=Math.PI/2; for(const s of [-1,1]) Sp(.03,brass,s*.15,.34,0,g,14,10);
    B(.36,.012,.14,brass,0,.004,.13,g); for(let i=-5;i<=5;i++) B(.003,.004,.12,brassD,i*.03,.012,.13,g);
    const names=String(NT('kissa.taps')||'').split(/[,，、]/).map(s=>s.trim());
    [-1,1].forEach((s,i)=>{ const x=s*.1; Cy(.012,.012,.05,brass,x,.31,.03,g,10).rotation.x=Math.PI/2; Lt([[0,0],[.012,0],[.01,.05],[.007,.07],[0,.07]],brass,x,.24,.05,g,12).rotation.x=Math.PI;
      const pv=G(x,.36,.05,0,g); Lt([[0,0],[.012,0],[.016,.04],[.02,.1],[.016,.13],[0,.135]],mat(i?0x5a2a18:0x1a1410,.25),0,0,0,pv,16);
      const lab=new THREE.Mesh(new THREE.PlaneGeometry(.034,.06),new THREE.MeshStandardMaterial({roughness:.6,map:textCanvas(64,128,(c,w,h)=>{ c.fillStyle='#efe4c8'; c.fillRect(0,0,w,h); c.strokeStyle='#b8923e'; c.lineWidth=4; c.strokeRect(3,3,w-6,h-6);
        const t=String(names[i]||'').toUpperCase(); c.save(); c.translate(w/2,h/2); c.rotate(-Math.PI/2); let fs=22; c.font=F('bold',fs); const mw=c.measureText(t).width; if(mw>h-16){ fs*=(h-16)/mw; c.font=F('bold',fs); } c.fillStyle='#2a1a0e'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(t,0,1); c.restore(); })}));
      lab.position.set(0,.07,.021); pv.add(lab); pv.traverse(o=>{ if(o.isMesh){ o.userData={type:'kissa',k:'tap',i}; pickables.push(o); } }); ZL_DYN.push(pv); KISSA.taps.push({pv,x:27.18+.05,z:11.82-x}); }); }
  // on the counter only the cake under its cloche at the turn by the door and the brass register at the far end
  { const T=TOP;
    // the fruit place beside the cake: a board with its knife, the bowl of whole fruit, the plate being laid
    { const lw=mat(0xd2a468,.6), org=mat(0xe8892a,.55), orgI=mat(0xf6b04a,.5), rind=mat(0xe07a1c,.6), kiwi=mat(0x86b03a,.5), kiwiC=mat(0xe8ecc0,.6), red=mat(0xb8202c,.4), grn=mat(0x9cbf52,.5), wht=mat(0xf6f0dc,.6);
      const b=G(26.44,T,11.26); B(.38,.022,.25,lw,0,.011,0,b); for(const x of [-.165,.165]) B(.012,.0225,.248,mat(0x9a6a38,.6),x,.0115,0,b);
      for(let i=0;i<4;i++){ const o=Cy(.034,.034,.007,rind,-.12+i*.026,.0315+i*.004,.055,b,22); o.rotation.z=.16; const q=Cy(.030,.030,.0075,orgI,-.12+i*.026,.0318+i*.004,.055,b,22); q.rotation.z=.16; }
      { const o=new THREE.Mesh(new THREE.SphereGeometry(.036,20,12,0,Math.PI*2,0,Math.PI/2),org); o.position.set(-.1,.023,-.055); b.add(o); }
      for(let i=0;i<3;i++){ Cy(.024,.024,.006,kiwi,-.02+i*.02,.0265+i*.0035,-.07,b,18); Cy(.008,.008,.0065,kiwiC,-.02+i*.02,.0268+i*.0035,-.07,b,12); }
      KISSA.board=b; KISSA.blade=k=>{ const bl=new THREE.Shape(); bl.moveTo(0,-.014); bl.lineTo(.12,-.014); bl.quadraticCurveTo(.15,-.01,.165,.012); bl.lineTo(0,.014); bl.closePath(); const m=ext(bl,.003,mat(0xb4bcc2,.3,{metalness:.3}),k); m.rotation.x=-Math.PI/2; m.position.x=-.08; rbox(.09,.014,.022,.005,WALD.H,-.122,.002,0,k); return k; };
      Lt([[0,0],[.05,0],[.09,.012],[.092,.015],[.05,.006],[0,.005]],porcelain,26.745,T,11.25,scene,32);
      for(let i=0;i<7;i++){ const a=i/7*Math.PI*2, w=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.012,16,1,false,0,Math.PI),i%2?orgI:red); w.position.set(26.745+Math.cos(a)*.048,T+.02,11.25+Math.sin(a)*.048); w.rotation.set(0,-a,.35); scene.add(w); } for(let i=0;i<4;i++) Cy(.018,.018,.005,kiwi,26.745+Math.cos(i*1.57)*.016,T+.016+i*.003,11.25+Math.sin(i*1.57)*.016,scene,14);
      Lt([[0,0],[.05,0],[.09,.03],[.115,.07],[.111,.072],[.085,.035],[0,.012]],WAL.H,26.06,T,11.22,scene,28); [[-.045,.075,.02,.038,org],[.04,.075,.035,.038,org],[.0,.075,-.05,.037,red],[.055,.08,-.03,.033,grn],[-.05,.08,-.045,.034,grn],[.0,.118,.0,.036,red]].forEach(([x,y,z,r,m])=>Sp(r,m,26.06+x,T+y,11.22+z,scene,16,12)); }
    { const g=G(25.72,T,11.22); Lt([[0,0],[.07,0],[.03,.02],[.025,.07],[.15,.08],[.15,.09],[0,.09]],porcelain,0,0,0,g,28);
      Cy(.11,.11,.08,cream,0,.13,0,g,28); for(let i=0;i<10;i++){ const a=i/10*Math.PI*2; Sp(.017,cream,Math.cos(a)*.09,.175,Math.sin(a)*.09,g,8,6); if(i%2) Sp(.014,straw,Math.cos(a)*.09,.195,Math.sin(a)*.09,g,8,6); }
      Lt([[0,.28],[.04,.275],[.1,.24],[.135,.17],[.145,.1],[.145,.09]],glass,0,0,0,g,28); Sp(.016,glass,0,.29,0,g); }
    { const g=G(26.98,T,12.95,-Math.PI/2); const emb=new THREE.MeshStandardMaterial({metalness:.8,roughness:.35,color:0xc8a050,map:textCanvas(128,128,(c,w,h)=>{ c.fillStyle='#b08840'; c.fillRect(0,0,w,h); c.strokeStyle='#5a4018'; c.lineWidth=3; for(let i=0;i<6;i++){ c.beginPath(); c.arc(w/2,h/2,10+i*9,0,7); c.stroke(); } c.strokeRect(6,6,w-12,h-12); })});
      rbox(.32,.08,.3,.01,WALD.H,0,.04,0,g); rbox(.3,.16,.22,.012,emb,0,.16,-.03,g); B(.3,.1,.12,emb,0,.11,.1,g).rotation.x=-.5;
      for(let r=0;r<3;r++) for(let i=0;i<6;i++) Cy(.01,.01,.02,ivory,-.12+i*.048,.13+r*.025,.08+r*.02,g,8);
      rbox(.24,.08,.1,.01,emb,0,.28,-.05,g); B(.18,.05,.004,mat(0xf0e8d8,.6),0,.28,.002,g); Cy(.01,.01,.12,brass,.17,.14,0,g,8).rotation.z=Math.PI/2; Sp(.02,WALD.H,.24,.14,0,g); } }
  // three bentwood stools, seats at 0.7 m to suit the counter: green leather, a low hoop back, a brass foot ring
  KISSA.stools=[11.5,12.22,12.94];
  { const x=27.98, SH=.7;
    for(const z of KISSA.stools){ const g=G(x,0,z,-Math.PI/2);
      Cy(.17,.16,.04,WAL.H,0,SH-.02,0,g,24); Lt([[0,0],[.15,0],[.165,.015],[.15,.045],[0,.055]],vGreen,0,SH,0,g,24);
      for(const [sx,sz] of [[1,1],[-1,1],[1,-1],[-1,-1]]) tube([[sx*.1,SH-.03,sz*.1],[sx*.14,SH*.55,sz*.14],[sx*.17,.12,sz*.17],[sx*.18,0,sz*.18]],.013,WAL.H,g,12,6);
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.155,.009,6,28),brass); ring.rotation.x=Math.PI/2; ring.position.y=.27; g.add(ring);
      for(const s of [-1,1]) tube([[s*.11,SH-.01,-.11],[s*.13,SH+.11,-.13],[s*.13,SH+.21,-.12]],.011,WAL.H,g,10,6);
      tube([[-.14,SH+.2,-.08],[-.09,SH+.23,-.15],[0,SH+.24,-.17],[.09,SH+.23,-.15],[.14,SH+.2,-.08]],.014,WAL.H,g,16,6);
      pick(g,seatAt(x,z,Math.PI/2,'kissabar',NT('kissa.seat',0),{x:28.47,z})); OB(x-.19,x+.19,z-.19,z+.19); } }
  // the bar gate across the open end, between the counter and the showcase: two walnut leaves as high as the counter,
  // hung on brass hinges; they swing inward when someone comes up to them and close behind
  { const z0=13.13, z1=14.27, wl=(z1-z0)/2-.01, gx=27.15, leaves=[];
    B(.06,TOP,.04,WALD.V,gx,TOP/2,z1-.02);
    for(const [z,dir] of [[z0,1],[z1,-1]]){ const pv=G(gx,0,z); const lf=G(0,0,0,0,pv);
      B(.04,TOP-.1,.04,WAL.V,0,(TOP-.1)/2+.08,dir*.02,lf); B(.04,TOP-.1,.04,WAL.V,0,(TOP-.1)/2+.08,dir*(wl-.02),lf);
      for(const y of [.12,TOP-.05]) B(.045,.07,wl,WAL.H,0,y,dir*wl/2,lf); B(.045,.05,wl,WAL.H,0,.55,dir*wl/2,lf);
      for(const [y0,y1] of [[.16,.52],[.58,TOP-.09]]){ B(.025,y1-y0,wl-.06,WALD.H,0,(y0+y1)/2,dir*wl/2,lf); rbox(.032,y1-y0-.06,wl-.13,.006,WAL.H,0,(y0+y1)/2,dir*wl/2,lf); }
      for(const y of [.2,TOP-.15]) B(.05,.05,.02,brass,0,y,dir*.005,lf);
      ZL_DYN.push(pv); leaves.push({pv,dir}); }
    KISSA.gate={x:gx,z:(z0+z1)/2,leaves,k:0}; let last=performance.now();
    ZL_ANIM.push(()=>{ const G2=KISSA.gate, t=performance.now(), dt=Math.min(.1,(t-last)/1000); last=t; const near=p=>p&&Math.abs(p.x-G2.x)<.95&&Math.abs(p.z-G2.z)<1.0;
      let want=near(ME)||near(NPC.chun); if(!want&&typeof others!=='undefined') for(const [,o] of others) if(o&&o.p&&near({x:+o.p.x,z:+o.p.z})){ want=true; break; }
      G2.k+=((want?1:0)-G2.k)*Math.min(1,dt*5); for(const {pv,dir} of G2.leaves) pv.rotation.y=-dir*Math.PI/2*.92*G2.k; }); }
  // one lamp over the counter
  pendant(27.15,12.04,2.02,.15,0,4.5);
  // the cake showcase on the north wall beside the bar: a panelled base, a lit glass case with three decks; the cakes in it,
  // which change by the day and go one by one, are 18qa-bar.js's
  { const g=G(27.465,0,14.6,Math.PI), W=1.07; KISSA.case=g;
    B(W-.02,.08,.56,WALD.H,0,.04,0,g); B(W,.72,.6,WALD.H,0,.44,0,g); for(const s of [-1,1]) rbox(.44,.5,.02,.01,WAL.H,s*.25,.44,.305,g); rbox(W+.06,.04,.64,.01,WAL.H,0,.82,0,g);
    B(W+.02,.014,.012,brass,0,.848,.3,g);
    // the glass: straight up from the base, then bending back in one curve to the walnut top
    const prof=[]; for(let i=0;i<=16;i++){ const a=i/16*Math.PI/2; prof.push([.29-.3*(1-Math.cos(a)),1.2+.36*Math.sin(a)]); }
    { const P=[[.29,.845],...prof], n=P.length, pos=[], ix=[]; P.forEach(([z,y])=>{ pos.push(-W/2+.03,y,z,W/2-.03,y,z); }); for(let i=0;i<n-1;i++){ const a=i*2; ix.push(a,a+1,a+2,a+1,a+3,a+2); }
      const q=new THREE.BufferGeometry(); q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); q.setIndex(ix); q.computeVertexNormals(); q.translate(0,-1.56,.01); const lid=G(0,1.56,-.01,0,g); lid.add(new THREE.Mesh(q,glass)); KISSA.lid=lid; ZL_DYN.push(lid);   // the front glass lifts: 18qa-bar.js
      const side=shp([[-.29,.845],...P,[-.29,1.56]]); for(const s of [-1,1]){ const m=ext(side,.005,glass,g); m.rotation.y=-Math.PI/2; m.scale.z=1; m.position.x=s*(W/2-.025); 
        tube([[s*(W/2-.022),.845,.292],...P.map(([z,y])=>[s*(W/2-.022),y,z+.002])],.009,brass,g,48,8); } }
    B(W,.72,.02,WALD.H,0,1.2,-.29,g); rbox(W+.04,.05,.36,.01,WALD.H,0,1.585,-.14,g); rbox(W+.08,.025,.4,.008,WAL.H,0,1.62,-.14,g);
    const warm=mat(0xfff0d8,.3,{emissive:0xffdca8,emissiveIntensity:1.5});
    for(const [y,d] of [[1.115,.44],[1.345,.33]]){ B(W-.08,.01,d,glassTint,0,y,-.28+d/2,g); B(W-.08,.014,.012,brass,0,y,-.28+d,g); B(W-.12,.008,.014,warm,0,y-.012,-.28+d-.02,g); } B(W-.12,.012,.02,warm,0,1.555,.0,g);
    OB(26.93,28.0,14.28,14.92); }
  // 小穎's serving trolley, parked beside the showcase: two walnut decks in brass, a folded cloth and a stack of trays
  { const g=G(28.34,0,14.67); KISSA.trolleyHome={x:28.34,z:14.67}; KISSA.trolley=g; ZL_DYN.push(g);
    for(const y of [.32,.74]){ rbox(.62,.025,.38,.006,WAL.H,0,y,0,g); for(const s of [-1,1]) B(.62,.04,.008,brass,0,y+.03,s*.19,g); }
    for(const sx of [-1,1]) for(const sz of [-1,1]) Cy(.012,.012,.8,brass,sx*.29,.4,sz*.17,g,8); tube([[.29,.8,-.17],[.35,.86,0],[.29,.8,.17]],.012,brass,g,12,6);
    const tyre=mat(0x1a1a1a,.6); for(const sx of [-1,1]) for(const sz of [-1,1]){ const w=new THREE.Mesh(new THREE.TorusGeometry(.04,.014,6,14),tyre); w.position.set(sx*.29,.05,sz*.17); g.add(w); }
    rbox(.3,.02,.2,.005,mat(0xf4efe4,.9),-.1,.765,0,g); for(let i=0;i<3;i++) Cy(.13,.13,.008,silver,.12,.757+i*.01,0,g,28).scale.set(1,1,.7);
    OB(27.98,28.66,14.46,14.88); }
  /* ================= 西南：壁爐與躺椅 ================= */
  // the fireplace between the windows: tiled hearth and brass fender, walnut pilasters and carved frieze, tiled cheeks round a
  // cast-iron arched insert with logs on the grate (for show: not lit), the mantel with its clock, an arched gilt mirror
  { const g=G(25.435,0,6.835,Math.PI/2);
    const hearth=tex(256,256,(c,w,h)=>{ const s=w/4; for(let i=0;i<4;i++) for(let j=0;j<4;j++){ c.fillStyle=(i+j)%2?'#7a2e1e':'#2a2420'; c.fillRect(i*s,j*s,s,s); c.fillStyle='#d8c8a0'; c.beginPath(); c.moveTo(i*s+s/2,j*s+8); c.lineTo(i*s+s-8,j*s+s/2); c.lineTo(i*s+s/2,j*s+s-8); c.lineTo(i*s+8,j*s+s/2); c.fill(); c.fillStyle=(i+j)%2?'#2a2420':'#7a2e1e'; c.beginPath(); c.arc(i*s+s/2,j*s+s/2,s*.16,0,7); c.fill(); } },4,2);
    B(1.9,.04,.84,new THREE.MeshStandardMaterial({map:hearth,roughness:.35}),0,.02,.42,g);
    B(1.82,.07,.022,brass,0,.075,.82,g); for(const s of [-1,1]){ B(.022,.07,.42,brass,s*.9,.075,.61,g); Sp(.02,brass,s*.9,.12,.82,g); }
    B(1.2,.94,.3,WALD.H,0,.51,.15,g);
    for(const s of [-1,1]){ B(.24,.12,.15,WALD.H,s*.68,.1,.31,g); rbox(.19,.98,.11,.01,WAL.V,s*.68,.65,.31,g); for(const k of [-1,1]) B(.012,.9,.02,WALD.V,s*.68+k*.06,.64,.37,g); B(.25,.09,.16,WAL.H,s*.68,1.1,.31,g); }
    B(1.36,.2,.07,WALD.H,0,1.0,.33,g);
    { const t=textCanvas(256,64,(c,w,h)=>{ c.fillStyle='#3a2416'; c.fillRect(0,0,w,h); c.strokeStyle='#1a0e06'; c.lineWidth=5; c.beginPath(); c.moveTo(10,h/2); for(let x=10;x<w-10;x+=4) c.lineTo(x,h/2+Math.sin(x/16)*12); c.stroke(); c.fillStyle='#5a3a22'; for(let x=26;x<w-10;x+=32){ c.beginPath(); c.ellipse(x,h/2+Math.sin(x/16)*12-12,9,6,.5,0,7); c.fill(); c.beginPath(); c.ellipse(x+16,h/2+Math.sin((x+16)/16)*12+12,9,6,-.5,0,7); c.fill(); } c.fillStyle='#6a4628'; c.beginPath(); c.arc(w/2,h/2,14,0,7); c.fill(); });
      rbox(.62,.13,.02,.006,new THREE.MeshStandardMaterial({map:t,roughness:.55}),0,1.0,.37,g); }
    const cheek=tex(64,320,(c,w,h)=>{ const s=h/5; for(let i=0;i<5;i++){ const y=i*s; c.fillStyle='#e8dcc0'; c.fillRect(0,y,w,s); c.strokeStyle='#8a7a5a'; c.lineWidth=2; c.strokeRect(1,y+1,w-2,s-2);
        c.strokeStyle='#3a6a4a'; c.lineWidth=4; c.beginPath(); c.moveTo(w/2,y+s-6); c.quadraticCurveTo(w/2-4,y+s/2,w/2,y+s*.35); c.stroke(); c.fillStyle='#3a6a4a'; c.beginPath(); c.ellipse(w/2-10,y+s*.62,8,4,-.6,0,7); c.fill(); c.beginPath(); c.ellipse(w/2+10,y+s*.55,8,4,.6,0,7); c.fill();
        c.fillStyle='#a8364a'; c.beginPath(); c.moveTo(w/2-12,y+s*.36); c.quadraticCurveTo(w/2,y+4,w/2+12,y+s*.36); c.quadraticCurveTo(w/2,y+s*.46,w/2-12,y+s*.36); c.fill(); } });
    for(const s of [-1,1]) B(.17,.8,.012,new THREE.MeshStandardMaterial({map:cheek,roughness:.3}),s*.47,.48,.306,g);
    B(.62,.84,.02,iron,0,.48,.305,g);
    { const op=new THREE.Shape(); op.moveTo(-.22,0); op.lineTo(-.22,.4); op.absarc(0,.4,.22,Math.PI,0,true); op.lineTo(.22,0); op.closePath(); const m=new THREE.Mesh(new THREE.ShapeGeometry(op,20),mat(0x0a0807,1)); m.position.set(0,.08,.317); g.add(m);
      const arch=[]; for(let i=0;i<=16;i++){ const a=Math.PI-i/16*Math.PI; arch.push([Math.cos(a)*.24,.48+Math.sin(a)*.24,.322]); } tube([[-.24,.08,.322],...arch,[.24,.08,.322]],.012,iron,g,40,6); }
    { const gr=G(0,0,.42,0,g); B(.5,.012,.012,iron,0,.08,.08,gr); B(.5,.012,.012,iron,0,.08,-.08,gr); for(const x of [-.22,-.11,0,.11,.22]) B(.012,.012,.18,iron,x,.08,0,gr); for(const s of [-1,1]) Cy(.012,.01,.14,iron,s*.24,.07,.09,gr,8);
      const bark=mat(0x4a3424,.95), cut=mat(0xc8a070,.8); for(const [x,y,z,rz,len] of [[0,.12,0,0,.42],[-.04,.18,.02,.12,.38],[.06,.17,-.02,-.1,.36]]){ const l=new THREE.Mesh(new THREE.CylinderGeometry(.045,.05,len,10),[bark,cut,cut]); l.rotation.set(0,0,Math.PI/2+rz); l.position.set(x,y,z); gr.add(l); } }
    rbox(1.76,.05,.4,.012,WAL.H,0,1.17,.2,g); B(1.6,.035,.34,WALD.H,0,1.13,.18,g);
    { const o=new THREE.Shape(); o.moveTo(-.48,0); o.lineTo(.48,0); o.lineTo(.48,.74); o.quadraticCurveTo(.48,1.02,0,1.04); o.quadraticCurveTo(-.48,1.02,-.48,.74); o.closePath();
      const i=new THREE.Path(); i.moveTo(-.4,.07); i.lineTo(.4,.07); i.lineTo(.4,.72); i.quadraticCurveTo(.4,.94,0,.96); i.quadraticCurveTo(-.4,.94,-.4,.72); i.closePath(); o.holes.push(i);
      const fr=new THREE.Mesh(new THREE.ExtrudeGeometry(o,{depth:.035,bevelEnabled:true,bevelThickness:.01,bevelSize:.01,bevelSegments:2,curveSegments:24}),gilt); fr.position.set(0,1.24,.02); g.add(fr);
      const m=new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(i.getPoints(24))),mirrorM); m.position.set(0,1.24,.03); g.add(m);
      ext(shp([[-.14,0],[-.12,.06],[-.05,.12],[0,.15],[.05,.12],[.12,.06],[.14,0]]),.03,gilt,g).position.set(0,2.26,.04); }
    { const c=G(0,1.195,.2,0,g); rbox(.24,.2,.12,.015,gilt,0,.1,0,c); Lt([[0,0],[.1,0],[.09,.03],[.05,.08],[.02,.1],[0,.12]],gilt,0,.2,0,c,20);
      const f=new THREE.Mesh(new THREE.CircleGeometry(.065,24),new THREE.MeshStandardMaterial({roughness:.5,map:textCanvas(128,128,(x,w,h)=>{ x.fillStyle='#f4ecd8'; x.fillRect(0,0,w,h); x.fillStyle='#1a120c'; for(let k=0;k<12;k++){ const a=k/12*Math.PI*2; x.fillRect(w/2+Math.sin(a)*48-2,h/2-Math.cos(a)*48-5,4,10); } })})); f.position.set(0,.11,.061); c.add(f);
      { const hm=mat(0x1a120c,.4), hd=(len,wd)=>{ const p=G(0,.11,.064,0,c); const m=new THREE.Mesh(new THREE.BoxGeometry(wd,len,.003),hm); m.position.y=len/2-.006; p.add(m); return p; }, h1=hd(.034,.006), h2=hd(.05,.004);
        ZL_DYN.push(h1,h2); ZL_ANIM.push(()=>{ const T=taipeiNow(); h1.rotation.z=-(T.min%720)/720*Math.PI*2; h2.rotation.z=-(T.min%60)/60*Math.PI*2; }); }
      for(const s of [-1,1]){ Lt([[0,0],[.045,0],[.04,.02],[.015,.04],[.012,.18],[.025,.2],[0,.2]],brass,s*.62,1.195,.2,g,16); Cy(.011,.011,.12,cream,s*.62,1.455,.2,g,10); }
      Lt([[0,0],[.035,0],[.05,.05],[.04,.12],[.02,.15],[.025,.17],[0,.17]],mat(0x9fb8a6,.25),-.36,1.195,.2,g,18); Lt([[0,0],[.03,0],[.045,.06],[.035,.11],[.015,.13],[.02,.15],[0,.15]],mat(0xc87a7a,.25),.36,1.195,.2,g,18); }
    { const t=G(.86,0,.5,0,g); Cy(.07,.08,.02,brass,0,.01,0,t,16); Cy(.008,.008,.7,brass,0,.36,0,t,8); Sp(.022,brass,0,.72,0,t); for(const [a,len] of [[0,.55],[2.1,.52],[4.2,.5]]) Cy(.005,.005,len,iron,Math.cos(a)*.04,.66-len/2,Math.sin(a)*.04,t,6);
      B(.06,.07,.006,iron,.04,.13,0,t); Sp(.025,mat(0x3a2a1a,.9),-.04,.14,.02,t).scale.set(1,1.6,1); }
    OB(25.43,26.27,5.92,7.75); }
  // the cigar chaise: a buttoned leather seat, the scrolled head, a back rail running two thirds of the way, walnut show-wood,
  // brass nails along the front, turned feet; a wine velvet bolster at the head and a plaid throw at the foot. It sits square
  // to the fire, its length along the hearth.
  { const cx=27.85, cz=6.72, tilt=0, g=G(cx,0,cz,-Math.PI/2+tilt), L=1.8, D=.72;
    for(const x of [-.82,0,.82]) for(const z of [-.3,.3]) Lt([[.022,0],[.03,.02],[.024,.06],[.032,.09],[.04,.14]],WALD.V,x,0,z,g,12);
    rbox(L,.14,D,.025,WALD.H,0,.21,0,g); rbox(L-.06,.05,D-.06,.02,leatherPlain,0,.3,0,g);
    rbox(L-.16,.12,D-.1,.05,leather,.04,.37,.02,g);
    const head=new THREE.Shape(); head.moveTo(-.9,.28); head.lineTo(-.7,.28); head.quadraticCurveTo(-.82,.44,-.86,.6); head.quadraticCurveTo(-.88,.74,-.96,.79); head.quadraticCurveTo(-1.06,.82,-1.06,.73); head.quadraticCurveTo(-1.05,.65,-.98,.67); head.quadraticCurveTo(-.96,.48,-.93,.28); head.closePath();
    ext(head,D-.12,leather,g,.03).position.z=.02;
    const back=new THREE.Shape(); back.moveTo(-.9,.3); back.lineTo(.5,.3); back.quadraticCurveTo(.3,.4,-.05,.54); back.quadraticCurveTo(-.45,.7,-.9,.76); back.closePath();
    ext(back,.1,leather,g,.025).position.z=-D/2+.07;
    tube([[-.93,.79,-D/2+.07],[-.5,.72,-D/2+.07],[-.05,.56,-D/2+.07],[.3,.42,-D/2+.07],[.52,.31,-D/2+.07]],.018,WALD.H,g,30,6);
    for(let x=-.86;x<=.86;x+=.045) Sp(.007,brass,x,.27,D/2+.003,g,6,4);
    { const b=Cy(.085,.085,.46,vWine,-.68,.52,.04,g,18); b.rotation.x=Math.PI/2; for(const s of [-1,1]) Sp(.04,gilt,-.68,.52,.04+s*.23,g,8,6); }
    { const t=new THREE.MeshStandardMaterial({roughness:.95,map:textCanvas(128,128,(c,w,h)=>{ c.fillStyle='#6a2a22'; c.fillRect(0,0,w,h); c.fillStyle='rgba(30,40,60,.6)'; for(let i=0;i<w;i+=32){ c.fillRect(i,0,12,h); c.fillRect(0,i,w,12); } c.fillStyle='rgba(220,190,120,.5)'; for(let i=0;i<w;i+=32){ c.fillRect(i+20,0,2,h); c.fillRect(0,i+20,w,2); } })});
      rbox(.34,.05,.6,.02,t,.66,.45,.02,g); }
    const si=seatAt(cx-.05,cz-.15,faceYaw(-Math.cos(tilt),Math.sin(tilt)),'chaise',NT('kissa.seat2',0),{x:27.0,z:6.6}); pick(g,si);
    OB(cx-.38,cx+.38,cz-1.0,cz+.95); }
  // a wingback chair, fully upholstered: skirt, seat cushion, tall back, wings and rolled arms
  function wingback(x,z,fx,fz,m,kind,name,ap){ const g=G(x,0,z,Math.atan2(fx,fz));
    for(const sx of [-1,1]) for(const sz of [-1,1]) Lt([[.02,0],[.028,.03],[.022,.07],[.03,.1]],WALD.V,sx*.27,0,sz*.25,g,10);
    rbox(.72,.24,.68,.04,m,0,.22,0,g); rbox(.58,.12,.56,.05,m,0,.4,.05,g);
    rbox(.66,.66,.14,.06,m,0,.78,-.27,g).rotation.x=-.08;
    for(const s of [-1,1]){ rbox(.1,.4,.34,.05,m,s*.32,.86,-.14,g).rotation.y=s*.25; rbox(.12,.2,.6,.06,m,s*.32,.46,.03,g); Cy(.075,.075,.13,m,s*.32,.5,.32,g,16).rotation.x=Math.PI/2; }
    pick(g,seatAt(x,z,faceYaw(fx,fz),kind,name,ap)); OB(x-.38,x+.38,z-.38,z+.38); return g; }
  { const x=25.98, z=5.16, n=Math.hypot(.35,1); wingback(x,z,.35/n,1/n,vWine,'kissa',NT('kissa.seat3',0),{x:26.62,z:5.86}); }
  // the round walnut table with a brass ring let into the top, by the chair and the chaise's foot; a lamp over it
  { const x=27.85, z=7.98, g=G(x,0,z); Cy(.28,.28,.035,WAL.H,0,.7,0,g,36); const ring=new THREE.Mesh(new THREE.TorusGeometry(.24,.004,4,48),brass); ring.rotation.x=Math.PI/2; ring.position.y=.718; g.add(ring);
    Cy(.27,.25,.06,WALD.H,0,.65,0,g,36); Lt([[.06,.02],[.05,.1],[.035,.2],[.05,.32],[.03,.45],[.04,.58],[.06,.62]],WALD.V,0,0,0,g,16);
    for(let i=0;i<3;i++){ const a=i/3*Math.PI*2; tube([[0,.12,0],[Math.cos(a)*.12,.08,Math.sin(a)*.12],[Math.cos(a)*.22,.02,Math.sin(a)*.22],[Math.cos(a)*.25,.03,Math.sin(a)*.25]],.02,WALD.H,g,14,6); }
    classicCup(scene,x+.1,.72,z-.08,{scale:1});
    { const b=G(x-.08,.718,z+.06,.4); B(.2,.05,.13,mat(0x6a3a1e,.4),0,.025,0,b); B(.2,.012,.13,new THREE.MeshStandardMaterial({roughness:.5,map:textCanvas(128,96,(c,w,h)=>{ c.fillStyle='#5a2e16'; c.fillRect(0,0,w,h); c.fillStyle='#e8d8a8'; c.fillRect(20,20,w-40,h-40); c.fillStyle='#a82820'; c.fillRect(28,30,w-56,8); c.fillStyle='#2a4a2a'; c.fillRect(28,52,w-56,14); })}),0,.056,0,b); }
    Lt([[0,0],[.06,0],[.065,.02],[.05,.025],[0,.02]],glassTint,x+.1,.718,z+.1,scene,20); { const cg=new THREE.Mesh(new THREE.CylinderGeometry(.007,.007,.11,8),mat(0x5a3418,.8)); cg.rotation.z=Math.PI/2; cg.position.set(x+.12,.745,z+.1); scene.add(cg); } TRAYS.push({x:x+.1,y:.718,z:z+.1});
    OB(x-.3,x+.3,z-.3,z+.3); }
  pendant(26.85,6.835,2.0,.17,4,5.5);   // the fire corner's lamp: over the rug, on the fireplace's axis
  // the lamp table beside the reading chair, between it and the chaise's head
  { const x=26.66, z=5.06, g=G(x,0,z); Cy(.2,.2,.03,WAL.H,0,.64,0,g,28); Lt([[.04,0],[.03,.1],[.022,.3],[.03,.48],[.04,.62]],WALD.V,0,0,0,g,14); Cy(.16,.18,.03,WALD.H,0,.015,0,g,24); Cy(.14,.14,.015,WALD.H,0,.24,0,g,24);
    for(let i=0;i<2;i++) B(.16-i*.02,.03,.11,mat([0x6a1e22,0x2a3a5a][i],.6),0,.255+i*.03,0,g);
    tableLamp(x,.655,z,6); OB(x-.21,x+.21,z-.21,z+.21); }
  rug(27.4,6.85,2.2,2.8,persian('#5a1a22','#1e3a2c','#c8a060'));

  /* ================= 東北：陳列櫃、落地鐘、棋桌 ================= */
  const lining=velvet(0x4a1820,0xa86070), glow=mat(0xfff0d8,.3,{emissive:0xffe0b0,emissiveIntensity:1.3});
  function vitrine(x){ const g=G(x,0,14.69,Math.PI), W=.86;
    rbox(W+.04,.1,.44,.01,WALD.H,0,.05,0,g); B(W,.62,.42,WALD.H,0,.41,0,g); for(const s of [-1,1]){ rbox(.36,.46,.02,.01,WAL.H,s*.205,.41,.215,g); B(.012,.03,.004,brass,s*.03,.55,.226,g); }
    rbox(W+.04,.05,.45,.01,WAL.H,0,.745,0,g);
    for(const sx of [-1,1]) for(const sz of [-1,1]) B(.05,1.23,.05,WALD.V,sx*(W/2-.025),1.385,sz*.185,g);
    B(W-.1,1.18,.006,glass,0,1.385,.2,g); for(const s of [-1,1]) B(.006,1.18,.34,glass,s*(W/2-.005),1.385,0,g);
    for(const xx of [-.39,0,.39]) B(.03,1.2,.025,WALD.V,xx,1.385,.21,g); for(const y of [.79,1.12,1.48,1.98]) B(W-.06,.025,.025,WALD.H,0,y,.21,g);
    for(const s of [-1,1]) B(.01,.06,.012,brass,s*.035,1.3,.228,g);
    B(W-.06,1.2,.01,lining,0,1.385,-.195,g);
    for(const y of [1.15,1.55]) B(W-.08,.01,.36,glassTint,0,y,0,g);
    B(W-.12,.012,.02,glow,0,1.965,.14,g);
    rbox(W+.06,.08,.46,.012,WALD.H,0,2.04,0,g); rbox(W+.14,.045,.52,.012,WAL.H,0,2.1,.01,g);
    const ped=new THREE.Shape(); ped.moveTo(-.38,0); ped.lineTo(.38,0); ped.quadraticCurveTo(.3,.22,0,.24); ped.quadraticCurveTo(-.3,.22,-.38,0); ext(ped,.04,WALD.H,g).position.set(0,2.12,.2);
    Lt([[0,0],[.04,0],[.05,.03],[.03,.07],[.04,.1],[.015,.14],[0,.15]],brass,0,2.33,.18,g,16);
    return g; }
  { const L=vitrine(30.66), Rt=vitrine(32.86), L0=.78, L1=1.16, L2=1.56;
    // the left one holds porcelain, the right one curios
    Lt([[0,0],[.04,0],[.07,.08],[.06,.17],[.03,.22],[.035,.26],[0,.26]],mat(0x9fb8a6,.2),-.22,L0,0,L,20);
    Lt([[0,0],[.045,0],[.08,.06],[.08,.14],[.05,.18],[.03,.19],[0,.21]],new THREE.MeshStandardMaterial({roughness:.2,map:textCanvas(128,64,(c,w,h)=>{ c.fillStyle='#f0f2f4'; c.fillRect(0,0,w,h); c.strokeStyle='#2a4a8a'; c.lineWidth=3; for(let x=0;x<w;x+=16){ c.beginPath(); c.arc(x,h/2,10,0,7); c.stroke(); } c.fillStyle='#2a4a8a'; c.fillRect(0,6,w,3); c.fillRect(0,h-9,w,3); })}),.18,L0,0,L,20);
    const plateM=new THREE.MeshStandardMaterial({roughness:.2,map:textCanvas(128,128,(c,w,h)=>{ c.fillStyle='#f4f2ee'; c.fillRect(0,0,w,h); c.strokeStyle='#2a4a8a'; c.lineWidth=4; c.beginPath(); c.arc(w/2,h/2,52,0,7); c.stroke(); c.beginPath(); c.arc(w/2,h/2,30,0,7); c.stroke(); for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; c.beginPath(); c.arc(w/2+Math.cos(a)*42,h/2+Math.sin(a)*42,6,0,7); c.stroke(); } })});
    for(const [x,y] of [[0,L1],[-.2,L2],[.2,L2]]){ Cy(.11,.11,.012,plateM,x,y+.11,-.12,L,28).rotation.x=Math.PI/2-.25; B(.06,.03,.05,WALD.H,x,y+.015,-.06,L); }
    for(const [x,y] of [[-.22,L1],[.22,L1]]) Lt([[0,0],[.025,0],[.03,.03],[.02,.08],[.028,.1],[.015,.15],[0,.16]],porcelain,x,y,0,L,16);
    Lt([[0,0],[.06,0],[.04,.02],[.03,.08],[.02,.1],[0,.1]],brass,-.2,L0,0,Rt,16);
    Sp(.085,new THREE.MeshStandardMaterial({roughness:.45,map:textCanvas(256,128,(c,w,h)=>{ c.fillStyle='#c8b07a'; c.fillRect(0,0,w,h); c.fillStyle='#8a6a3a'; for(let i=0;i<9;i++){ c.beginPath(); c.ellipse(R()*w,20+R()*(h-40),20+R()*40,10+R()*20,R()*3,0,7); c.fill(); } c.strokeStyle='rgba(60,40,20,.4)'; for(let x=0;x<w;x+=21){ c.beginPath(); c.moveTo(x,0); c.lineTo(x,h); c.stroke(); } for(let y=0;y<h;y+=16){ c.beginPath(); c.moveTo(0,y); c.lineTo(w,y); c.stroke(); } })}),-.2,L0+.19,0,Rt,20,14);
    { const r=new THREE.Mesh(new THREE.TorusGeometry(.095,.006,6,28,Math.PI),brass); r.position.set(-.2,L0+.19,0); r.rotation.y=Math.PI/2; Rt.add(r); }
    for(let i=0;i<6;i++) B(.035,.2-(i%3)*.02,.15,mat([0x6a1e22,0x2a3a5a,0x3a4a2a,0x5a3a1a,0x7a5a2a,0x2a2a2a][i],.6),.08+i*.04,L0+.1-(i%3)*.01,0,Rt);
    { const sh=G(0,L1,0,0,Rt); B(.36,.02,.06,WALD.H,0,.01,0,sh); Lt([[0,0],[.06,.02],[.08,.06],[.04,.1],[0,.1]],mat(0x7a5232,.6),0,.02,0,sh,12).scale.set(2,1,.45); for(const x of [-.06,.04]) Cy(.003,.003,.24,WALD.H,x,.2,0,sh,4); B(.1,.16,.002,cream,-.06,.22,0,sh); B(.08,.12,.002,cream,.04,.2,0,sh); }
    { Cy(.045,.045,.014,brass,-.22,L2+.01,-.05,Rt,24); const f=new THREE.Mesh(new THREE.CircleGeometry(.038,24),mat(0xf4ecd8,.4)); f.rotation.x=-Math.PI/2; f.position.set(-.22,L2+.018,-.05); Rt.add(f);
      // a pocket watch: twelve marks and two hands, Taipei time
      const wf=G(-.22,L2+.018,-.05,0,Rt), wm=mat(0x1a120c,.4); wf.rotation.x=-Math.PI/2; for(let k=0;k<12;k++){ const a=k*Math.PI/6, t=B(.0016,.006,.0006,wm,Math.sin(a)*.033,Math.cos(a)*.033,.0004,wf); t.rotation.z=-a; }
      const hd=(len,wd,z)=>{ const p=G(0,0,z,0,wf); B(wd,len,.0006,wm,0,len/2-.003,0,p); return p; }, h1=hd(.02,.003,.001), h2=hd(.03,.002,.002);
      ZL_DYN.push(h1,h2); ZL_ANIM.push(()=>{ const T=taipeiNow(); h1.rotation.z=-(T.min%720)/720*Math.PI*2; h2.rotation.z=-(T.min%60)/60*Math.PI*2; }); }
    Lt([[0,0],[.03,0],[.032,.02],[.018,.05],[.026,.09],[.02,.13],[0,.14]],mat(0x1a3a2a,.25),.18,L2,0,Rt,16);
    OB(30.2,33.34,14.46,14.92); }
  // the long-case clock between them: Taipei time on an enamel dial; the trunk is open behind a clear glass door, so the
  // long brass pendulum with its big bob and the two weights on their chains show, swinging a beat a second (18b ticks it)
  { const g=G(31.76,0,14.76,Math.PI);
    rbox(.52,.36,.3,.012,WALD.H,0,.18,0,g); rbox(.56,.04,.33,.01,WAL.H,0,.38,0,g);
    B(.38,1.02,.02,WALD.H,0,.9,-.11,g); for(const s of [-1,1]) B(.02,1.02,.24,WALD.H,s*.18,.9,0,g); B(.38,.02,.24,WALD.H,0,.4,0,g);
    B(.33,.98,.004,mat(0x7a5232,.75),0,.9,-.098,g);
    for(const s of [-1,1]) B(.08,1.02,.03,WALD.H,s*.15,.9,.105,g); B(.38,.16,.03,WALD.H,0,1.33,.105,g); B(.38,.24,.03,WALD.H,0,.51,.105,g);
    for(const [w,h,x,y] of [[.24,.02,0,1.245],[.24,.02,0,.635],[.02,.63,-.11,.94],[.02,.63,.11,.94]]) B(w,h,.012,WAL.H,x,y,.124,g);
    B(.21,.6,.004,new THREE.MeshStandardMaterial({color:0xf4fafa,transparent:true,opacity:.07,roughness:.02,metalness:.2,depthWrite:false}),0,.94,.122,g);
    for(const x of [-.085,.085]){ Cy(.0015,.0015,.3,brassD,x,1.24,-.02,g,4); Cy(.026,.026,.2,brass,x,.99,-.02,g,16); Sp(.012,brass,x,.88,-.02,g,8,6); }
    rbox(.5,.06,.32,.012,WAL.H,0,1.43,0,g); B(.46,.5,.28,WALD.H,0,1.7,0,g);
    const arch=new THREE.Shape(); arch.moveTo(-.25,0); arch.lineTo(.25,0); arch.lineTo(.25,.06); arch.quadraticCurveTo(.2,.2,0,.2); arch.quadraticCurveTo(-.2,.2,-.25,.06); arch.closePath(); ext(arch,.3,WALD.H,g).position.set(0,1.95,0);
    for(const x of [-.22,0,.22]) Lt([[0,0],[.025,0],[.03,.03],[.015,.06],[.02,.08],[0,.11]],brass,x,x?2.0:2.15,.05,g,14);
    for(const s of [-1,1]) Lt([[.02,0],[.028,.04],[.022,.4],[.03,.44],[.02,.46]],brass,s*.2,1.47,.13,g,12);
    const dial=new THREE.Mesh(new THREE.CircleGeometry(.15,40),new THREE.MeshStandardMaterial({roughness:.45,map:textCanvas(256,256,(c,w,h)=>{ c.fillStyle='#f3ead4'; c.fillRect(0,0,w,h); c.strokeStyle='#2a1c10'; c.lineWidth=3; c.beginPath(); c.arc(w/2,h/2,120,0,7); c.stroke(); c.beginPath(); c.arc(w/2,h/2,92,0,7); c.stroke();
      c.fillStyle='#1a120c'; c.font='bold 26px serif'; c.textAlign='center'; c.textBaseline='middle'; const N=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']; for(let i=0;i<12;i++){ const a=i/12*Math.PI*2; c.save(); c.translate(w/2+Math.sin(a)*106,h/2-Math.cos(a)*106); c.rotate(a); c.fillText(N[i],0,0); c.restore(); }
      for(let i=0;i<60;i++){ const a=i/60*Math.PI*2; c.fillRect(w/2+Math.sin(a)*121-1,h/2-Math.cos(a)*121-1,2,2); } })}));
    dial.position.set(0,1.72,.142); g.add(dial); const bez=new THREE.Mesh(new THREE.TorusGeometry(.152,.01,8,40),brass); bez.position.set(0,1.72,.142); g.add(bez);
    const handM=mat(0x0e0a08,.4), hand=(len,wd)=>{ const p=G(0,1.72,.148,0,g); const m=new THREE.Mesh(new THREE.BoxGeometry(wd,len,.004),handM); m.position.y=len/2-.02; p.add(m); return p; };
    const hh=hand(.09,.012), mh=hand(.13,.007), pend=G(0,1.36,.04,0,g); Cy(.006,.006,.6,brass,0,-.3,0,pend,8); B(.03,.06,.008,brass,0,-.56,0,pend);
    { const bob=Cy(.075,.075,.016,brass,0,-.62,0,pend,32); bob.rotation.x=Math.PI/2; const fc=new THREE.Mesh(new THREE.CircleGeometry(.06,28),mat(0xe8c870,.18,{metalness:.95})); fc.position.set(0,-.62,.0085); pend.add(fc); }
    ZL_DYN.push(hh,mh,pend); KISSA.clock={hh,mh,pend,x:31.76,z:14.6};
    ZL_ANIM.push(()=>{ const T=taipeiNow(); hh.rotation.z=-(T.min%720)/720*Math.PI*2; mh.rotation.z=-(T.min%60)/60*Math.PI*2; pend.rotation.z=Math.sin(performance.now()/1000*Math.PI)*.075; }); }
  // the poker table: round, green baize inside a padded leather rail and a walnut rim, a turned pedestal on four splayed
  // feet; four Thonet chairs round it; a frosted tulip pendant over it, as everywhere else. The cards and chips: 18c-guoting-poker.js
  { const cx=31.76, cz=12.78, g=G(cx,0,cz), top=.752;
    Cy(.62,.62,.04,WALD.H,0,.72,0,g,48); Cy(.6,.58,.05,WALD.H,0,.68,0,g,48);
    const rail=new THREE.Mesh(new THREE.TorusGeometry(.565,.045,10,64),leatherPlain); rail.rotation.x=Math.PI/2; rail.position.y=.765; g.add(rail);
    const felt=new THREE.MeshStandardMaterial({roughness:.95,map:textCanvas(256,256,(c,w,h)=>{ c.fillStyle='#1f5a3a'; c.fillRect(0,0,w,h); for(let i=0;i<900;i++){ c.fillStyle=`rgba(${R()<.5?0:60},${R()<.5?30:90},${R()<.5?20:60},.12)`; c.fillRect(R()*w,R()*h,2,2); }
      c.strokeStyle='rgba(230,210,150,.5)'; c.lineWidth=2; c.beginPath(); c.arc(w/2,h/2,74,0,7); c.stroke(); })});
    const f=new THREE.Mesh(new THREE.CircleGeometry(.53,64),felt); f.rotation.x=-Math.PI/2; f.position.y=top; g.add(f);
    Lt([[.07,.12],[.08,.16],[.05,.24],[.07,.34],[.05,.46],[.06,.56],[.09,.66]],WALD.V,0,0,0,g,18);
    for(let i=0;i<4;i++){ const a=i/4*Math.PI*2+Math.PI/4, c=Math.cos(a), s2=Math.sin(a); tube([[0,.16,0],[c*.14,.12,s2*.14],[c*.3,.04,s2*.3],[c*.35,.03,s2*.35]],.024,WALD.H,g,14,6); Sp(.022,brass,c*.35,.02,s2*.35,g,8,6); }
    OB(cx-.6,cx+.6,cz-.6,cz+.6);
    pendant(cx,cz,1.62,.18,1,5.5);
    KISSA.pokerT={cx,cz,top,r:.53}; }
  // four Thonet chairs with cane seats, one at each side of the table
  function thonet(x,z,ry,si){ const g=G(x,0,z,ry);
    Cy(.2,.19,.035,WALD.H,0,.45,0,g,28); Cy(.175,.175,.006,M.rattan,0,.47,0,g,28);
    for(const s of [-1,1]) tube([[s*.15,.44,.12],[s*.16,.2,.14],[s*.17,0,.16]],.015,WALD.H,g,8,6);
    for(const s of [-1,1]) tube([[s*.15,0,-.2],[s*.14,.25,-.16],[s*.14,.45,-.15],[s*.16,.7,-.2],[s*.13,.88,-.23],[s*.07,.94,-.23]],.016,WALD.H,g,24,6);
    tube([[-.08,.94,-.23],[0,.955,-.23],[.08,.94,-.23]],.016,WALD.H,g,8,6);
    tube([[-.11,.48,-.16],[-.13,.66,-.2],[0,.78,-.22],[.13,.66,-.2],[.11,.48,-.16]],.012,WALD.H,g,20,6);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.16,.01,6,28),WALD.H); ring.rotation.x=Math.PI/2; ring.position.set(0,.2,-.02); g.add(ring);
    pick(g,si); OB(x-.22,x+.22,z-.22,z+.22); }
  { const T=KISSA.pokerT, Rr=.86; KISSA.pokerSeats=[]; KISSA.pokerPos=[];
    // seats go round clockwise as seen from above: south (toward the room), west, north (the clock), east (the console)
    const AP=[{x:31.76,z:11.32},{x:30.42,z:12.3},{x:31.2,z:14.12},{x:32.66,z:11.7}];   // where each sitter stands up (clear of the console and the vitrines)
    [[0,-1],[-1,0],[0,1],[1,0]].forEach(([dx,dz],k)=>{ const x=T.cx+dx*Rr, z=T.cz+dz*Rr, si=seatAt(x,z,faceYaw(-dx,-dz),'poker',NT('kissa.seat2',1),AP[k]);
      thonet(x,z,Math.atan2(-dx,-dz),si); KISSA.pokerSeats.push(si); KISSA.pokerPos.push({x,z,dx,dz}); }); }
  rug(31.76,12.78,2.6,2.6,persian('#1e3a2c','#5a1a22','#c8a060'));
  // the console on the east wall: a frosted-glass lamp, a globe, books and a vase; a painting above
  { const g=G(33.15,0,12.77,-Math.PI/2), L=1.4;
    rbox(L,.035,.42,.01,WAL.H,0,.8,0,g); B(L-.08,.1,.36,WALD.H,0,.73,-.01,g); B(.3,.06,.01,WAL.H,0,.73,.17,g);
    for(const sx of [-1,1]) for(const sz of [-1,1]) Lt([[.018,0],[.024,.05],[.02,.3],[.028,.55],[.035,.68]],WALD.V,sx*(L/2-.06),0,sz*.15,g,12);
    B(L-.14,.02,.3,WALD.H,0,.16,0,g);
    { const gl=G(.42,.817,0,0,g); Cy(.07,.08,.02,brass,0,.01,0,gl,16); Cy(.008,.008,.22,brass,0,.13,0,gl,6); Sp(.1,new THREE.MeshStandardMaterial({roughness:.45,map:textCanvas(256,128,(c,w,h)=>{ c.fillStyle='#d4c28a'; c.fillRect(0,0,w,h); c.fillStyle='#9a7a42'; for(let i=0;i<10;i++){ c.beginPath(); c.ellipse(R()*w,15+R()*(h-30),15+R()*35,8+R()*20,R()*3,0,7); c.fill(); } c.strokeStyle='rgba(70,50,20,.35)'; for(let x=0;x<w;x+=21){ c.beginPath(); c.moveTo(x,0); c.lineTo(x,h); c.stroke(); } })}),0,.34,0,gl,24,16);
      const mer=new THREE.Mesh(new THREE.TorusGeometry(.11,.006,6,32),brass); mer.rotation.set(0,Math.PI/2,.4); mer.position.y=.34; gl.add(mer); }
    for(let i=0;i<4;i++) B(.24-i*.02,.035,.17-i*.01,mat([0x6a1e22,0x2a3a5a,0x3a4a2a,0x7a5a2a][i],.6),0,.835+i*.035,0,g).rotation.y=i*.15-.2;
    Lt([[0,0],[.03,0],[.045,.05],[.035,.1],[.015,.14],[.02,.17],[0,.17]],mat(0x9fb8a6,.25),.05,.97,0,g,16);
    tableLamp(33.15,.817,13.22,5); OB(32.92,33.37,12.05,13.49); }
  painting(33.355,1.78,12.77,-Math.PI/2,1.0,.7,0);

  /* ================= 東南：沙發談事區 ================= */
  // the camelback sofa against the south wall, facing the room: buttoned green velvet back, a carved walnut rail and crest,
  // rolled arms with carved volutes, three seat cushions, bolsters and two gold cushions, turned feet on brass casters
  { const cx=31.58, cz=5.13, g=G(cx,0,cz), W=2.1, D=.86;
    for(const x of [-.98,0,.98]) for(const z of [-.36,.36]){ Lt([[.022,0],[.03,.02],[.026,.06],[.034,.09],[.04,.12]],WALD.V,x,0,z,g,12); Sp(.016,brass,x,.012,z,g,8,6); }
    rbox(W,.2,D,.04,vGreen,0,.22,0,g); B(W-.12,.04,.03,WALD.H,0,.13,D/2-.005,g);
    ext(shp([[-.12,0],[-.08,.05],[0,.08],[.08,.05],[.12,0],[0,-.03]]),.03,WALD.H,g,.006).position.set(0,.16,D/2+.01);
    for(const x of [-.64,0,.64]) rbox(.62,.13,.66,.05,vGreen,x,.385,.07,g);
    const N=40, topY=x=>.66+.3*Math.exp(-Math.pow(x/.45,2)), pts=[[-W/2+.12,.3]]; for(let i=0;i<=N;i++){ const x=-W/2+.12+(W-.24)*i/N; pts.push([x,topY(x)]); } pts.push([W/2-.12,.3]);
    ext(shp(pts),.2,vGreenT,g,.03).position.z=-D/2+.12;
    tube(Array.from({length:N+1},(_,i)=>{ const x=-W/2+.14+(W-.28)*i/N; return [x,topY(x)+.03,-D/2+.15]; }),.02,WALD.H,g,60,8);
    ext(shp([[-.1,0],[-.09,.05],[-.05,.09],[0,.11],[.05,.09],[.09,.05],[.1,0]]),.03,WALD.H,g,.006).position.set(0,.99,-D/2+.15); Sp(.02,WALD.H,0,1.11,-D/2+.15,g);
    for(const s of [-1,1]){ const arm=new THREE.Shape(); arm.moveTo(-D/2+.04,.3); arm.lineTo(-D/2+.04,.68); arm.lineTo(.22,.64); arm.quadraticCurveTo(D/2+.07,.67,D/2+.07,.55); arm.quadraticCurveTo(D/2+.07,.45,D/2-.04,.48); arm.lineTo(D/2-.04,.3); arm.closePath();
      const m=ext(arm,.17,vGreen,g,.025); m.rotation.y=-Math.PI/2; m.position.x=s*(W/2-.085);
      Cy(.07,.07,.03,WALD.H,s*(W/2-.085),.55,D/2+.085,g,20).rotation.x=Math.PI/2; Sp(.025,WALD.H,s*(W/2-.085),.55,D/2+.1,g,10,8);
      Cy(.08,.08,.44,vWine,s*(W/2-.27),.54,.02,g,18).rotation.x=Math.PI/2; for(const e of [-1,1]) Sp(.03,gilt,s*(W/2-.27),.54,.02+e*.22,g,8,6);
      rbox(.38,.36,.12,.05,vGold,s*.42,.64,-.2,g).rotation.set(-.3,0,s*.08); }
    const sis=[-.54,0,.54].map(dx=>seatAt(cx+dx,cz+.05,Math.PI,'kissa',NT('kissa.seat',1),{x:cx+dx*.6,z:7.05}));
    g.traverse(o=>{ if(!o.isMesh) return; const lx=o.position.x, i=lx<-.35?0:lx>.35?2:1; o.userData={type:'seat',si:sis[i]}; pickables.push(o); });
    OB(cx-W/2,cx+W/2,4.7,cz+D/2); }
  // the two armchairs with carved walnut frames, facing each other across the coffee table
  function bergere(x,z,fx,fz){ const g=G(x,0,z,Math.atan2(fx,fz));
    for(const s of [-1,1]){ tube([[s*.26,.37,.2],[s*.28,.22,.24],[s*.25,.09,.23],[s*.27,0,.27]],.022,WALD.H,g,14,6); tube([[s*.25,.37,-.2],[s*.26,.18,-.24],[s*.28,0,-.29]],.022,WALD.H,g,10,6); }
    rbox(.62,.07,.56,.02,WALD.H,0,.38,0,g); rbox(.56,.1,.52,.04,vGreen,0,.46,.01,g);
    const o=new THREE.Shape(); o.moveTo(-.26,0); o.lineTo(.26,0); o.lineTo(.27,.36); o.quadraticCurveTo(.25,.53,0,.56); o.quadraticCurveTo(-.25,.53,-.27,.36); o.closePath();
    const i=new THREE.Path(); i.moveTo(-.21,.05); i.lineTo(.21,.05); i.lineTo(.22,.35); i.quadraticCurveTo(.2,.48,0,.5); i.quadraticCurveTo(-.2,.48,-.22,.35); i.closePath(); o.holes.push(i);
    const bk=G(0,.44,-.25,0,g); bk.rotation.x=-.12; ext(o,.04,WALD.H,bk,.006); ext(new THREE.Shape(i.getPoints(20)),.05,vGreenT,bk,.012).position.z=.012;
    ext(shp([[-.08,0],[-.06,.04],[0,.06],[.06,.04],[.08,0]]),.03,WALD.H,bk).position.set(0,.55,0);
    for(const s of [-1,1]){ tube([[s*.27,.4,.2],[s*.29,.55,.18],[s*.29,.62,.1]],.016,WALD.H,g,10,6); tube([[s*.29,.62,.12],[s*.285,.645,-.05],[s*.27,.66,-.21]],.018,WALD.H,g,12,6); rbox(.06,.03,.22,.012,vGreen,s*.285,.665,-.04,g); }
    return g; }
  { const z=6.38; pick(bergere(30.48,z,1,0),seatAt(30.48,z,-Math.PI/2,'kissa',NT('kissa.seat',1),{x:30.6,z:7.15})); pick(bergere(32.98,z,-1,0),seatAt(32.98,z,Math.PI/2,'kissa',NT('kissa.seat',1),{x:32.85,z:7.15}));
    OB(30.17,30.79,z-.33,z+.33); OB(32.67,33.29,z-.33,z+.33); }
  // the coffee table: walnut, a brass line let into the top, a shelf below; a silver coffee service and a small vase
  { const cx=31.68, cz=6.38, g=G(cx,0,cz); rbox(1.1,.035,.56,.01,WAL.H,0,.43,0,g);
    for(const [w,d,x,z] of [[1.0,.004,0,.23],[1.0,.004,0,-.23],[.004,.46,.5,0],[.004,.46,-.5,0]]) B(w,.003,d,brass,x,.449,z,g);
    B(1.0,.07,.46,WALD.H,0,.375,0,g); B(.95,.02,.42,WALD.H,0,.1,0,g);
    for(const sx of [-1,1]) for(const sz of [-1,1]){ Lt([[.016,0],[.024,.04],[.02,.15],[.028,.26],[.032,.34]],WALD.V,sx*.46,0,sz*.2,g,12); Cy(.018,.02,.03,brass,sx*.46,.015,sz*.2,g,10); }
    Cy(.2,.2,.01,silver,-.12,.452,0,g,32).scale.set(1,1,.65);
    Lt([[0,0],[.045,0],[.055,.03],[.05,.12],[.03,.16],[.034,.18],[0,.19]],silver,-.22,.457,0,g,20); tube([[-.17,.5,0],[-.13,.55,0],[-.11,.6,0]],.007,silver,g,8,6); tube([[-.27,.62,0],[-.31,.57,0],[-.29,.5,0]],.008,WALD.H,g,8,6);
    Lt([[0,0],[.03,0],[.035,.04],[.025,.06],[0,.06]],silver,-.04,.457,.06,g,16); Lt([[0,0],[.025,0],[.03,.035],[.02,.05],[0,.05]],silver,-.04,.457,-.06,g,16);
    classicCup(scene,cx+.15,.45,cz+.12,{scale:1}); classicCup(scene,cx+.22,.45,cz-.12,{scale:1});
    Lt([[0,0],[.025,0],[.035,.03],[.02,.08],[.012,.1],[.016,.12],[0,.12]],mat(0x6a2a4a,.25),cx+.4,.45,cz,scene,16); for(let i=0;i<3;i++) Sp(.02,mat([0xf0e0d0,0xd84a5a,0xe8b0c0][i],.6),cx+.4+(i-1)*.02,.6,cz+(i%2)*.02,scene,8,6);
    OB(cx-.55,cx+.55,cz-.28,cz+.28); pendant(cx,cz,1.85,.2,6,5.5); }
  rug(31.68,6.0,2.9,2.5,persian('#1e3a2c','#5a1a22','#c8a060'));
  floorLamp(30.36,5.05,0xd8b0a0);
  painting(33.355,1.72,6.835,-Math.PI/2,.62,.48,1);
  sconce(27.05,2.05,14.918,Math.PI); sconce(27.88,2.05,14.918,Math.PI);   // over the cake showcase
  sconce(30.82,1.78,4.682,0); sconce(32.34,1.78,4.682,0); sconce(26.25,1.82,4.682,0); sconce(27.85,1.82,4.682,0);
  // 天堂鳥標本：兩盞壁燈中間，沙發背後牆上的胡桃木層板（照齋主的照片：深紅枯木三叉座上一隻大天堂鳥，張翅、脇羽全開；齋主不要玻璃櫃）。
  // 層板離地 1.57 公尺，坐在沙發上的人頭不會碰到。脇羽、飛羽、身體各是一個網格，都用一般材質，可以合批
  function paradise(x,y,z,ry){ const W=.86, D=.3, g=G(x,y,z,ry), V=(a,b,c)=>new THREE.Vector3(a,b,c);
    let sd=77; const r=()=>((sd=sd*16807%2147483647)/2147483647), j=a=>(r()-.5)*2*a;
    rbox(W,.026,D,.007,WAL.H,0,.04,D/2,g); B(W-.05,.012,D-.03,WALD.H,0,.022,(D-.03)/2,g);   // the shelf
    for(const sx of [-1,1]){ tube([[sx*.3,-.16,.012],[sx*.3,-.13,.09],[sx*.3,-.04,.19],[sx*.3,.02,.25]],.008,bronze,g,16,6); B(.03,.2,.012,bronze,sx*.3,-.1,.006,g); }
    // a body drawn along a curve: pts [x,y,z,half width,half height]; rough: knots and hollows, for the wood
    const loft=(pts,m,ns=28,na=18,rough=0)=>{ const c=new THREE.CatmullRomCurve3(pts.map(p=>V(p[0],p[1],p[2])),false,'centripetal'), n=pts.length-1, p=[], u=[], ix=[], ph=r()*9;
      for(let i=0;i<=ns;i++){ const t=i/ns, q=c.getPoint(t), d=c.getTangent(t), f=t*n, k=Math.min(n-1,f|0), e=f-k, e2=e*e*(3-2*e), a=pts[k][3]+(pts[k+1][3]-pts[k][3])*e2, b=(pts[k][4]??pts[k][3])*(1-e2)+(pts[k+1][4]??pts[k+1][3])*e2;
        const s=V(0,1,0).cross(d); if(s.lengthSq()<.02) s.set(1,0,0).addScaledVector(d,-d.x); s.normalize(); const up=d.clone().cross(s);
        for(let l=0;l<=na;l++){ const th=l/na*Math.PI*2, w=1+rough*(.6*Math.sin(th*3+t*17+ph)+.5*Math.sin(th*2-t*41+ph*2)+.5*Math.sin(t*63+ph)), v=q.clone().addScaledVector(s,Math.cos(th)*a*w).addScaledVector(up,Math.sin(th)*b*w); p.push(v.x,v.y,v.z); u.push(l/na,t); } }
      for(let i=0;i<ns;i++) for(let l=0;l<na;l++){ const k=i*(na+1)+l; ix.push(k,k+1,k+na+1,k+1,k+na+2,k+na+1); }
      const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); geo.setAttribute('uv',new THREE.Float32BufferAttribute(u,2)); geo.setIndex(ix); geo.computeVertexNormals(); const o=new THREE.Mesh(geo,m); g.add(o); return o; };
    // many feathers in one mesh: add(centre line, side vector, width along it)
    const feathers=m=>{ const p=[], u=[], n=[], ix=[]; return {add(line,side,wid){ const b=p.length/3, k=line.length-1, nr=line[k].clone().sub(line[0]).cross(side).normalize(); const fl=nr.z<0; if(fl) nr.negate(); line.forEach((q,i)=>{ const w=wid(i/k)/2; for(const s of [-1,0,1]){ p.push(q.x+side.x*w*s+nr.x*w*(s?0:.18),q.y+side.y*w*s+nr.y*w*(s?0:.18),q.z+side.z*w*s+nr.z*w*(s?0:.18)); const e=nr.clone().addScaledVector(side,s*.35).normalize(); n.push(e.x,e.y,e.z); u.push((s+1)/2,i/k); } });
        for(let i=0;i<k;i++) for(const s of [0,1]){ const q=b+i*3+s; if(fl) ix.push(q,q+1,q+3,q+1,q+4,q+3); else ix.push(q,q+3,q+1,q+1,q+3,q+4); } },   // the front is the side the normal is on
      done(){ const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); geo.setAttribute('normal',new THREE.Float32BufferAttribute(n,3)); geo.setAttribute('uv',new THREE.Float32BufferAttribute(u,2)); geo.setIndex(ix); const o=new THREE.Mesh(geo,m); g.add(o); return o; }}; };
    // 枯木：a dark red root on three feet
    const wood=new THREE.MeshStandardMaterial({roughness:.5,map:textCanvas(128,256,(c,w,h)=>{ c.fillStyle='#35160f'; c.fillRect(0,0,w,h); for(let i=0;i<260;i++){ c.strokeStyle=r()<.5?'rgba(12,5,4,.5)':'rgba(120,48,30,.3)'; c.lineWidth=1+r()*3; const a=r()*w, b=r()*h; c.beginPath(); c.moveTo(a,b); c.quadraticCurveTo(a+j(8),b+14,a+j(10),b+20+r()*30); c.stroke(); } })});
    loft([[-.02,.27,.17,.012],[-.03,.255,.175,.026],[-.09,.225,.18,.022],[-.16,.19,.19,.025],[-.2,.13,.2,.019],[-.25,.085,.21,.021],[-.29,.06,.22,.012]],wood,60,14,.16);
    loft([[-.05,.235,.175,.018],[.01,.245,.17,.027],[.07,.2,.18,.02],[.13,.165,.19,.023],[.19,.11,.2,.021],[.24,.075,.21,.016],[.27,.06,.215,.011]],wood,60,14,.16);
    loft([[.0,.25,.16,.022],[.0,.2,.13,.018],[-.015,.13,.1,.016],[.01,.06,.08,.012]],wood,36,12,.14);
    loft([[.0,.22,.18,.016],[.015,.17,.2,.015],[.045,.145,.205,.006]],wood,20,10,.12);
    loft([[.01,.24,.17,.02],[.03,.275,.17,.017],[.045,.292,.165,.008]],wood,20,10,.14);
    // 身體：栗褐色
    const down=(a,b,c2)=>new THREE.MeshStandardMaterial({roughness:.78,map:textCanvas(256,256,(c,w,h)=>{ c.fillStyle=a; c.fillRect(0,0,w,h); for(let i=0;i<1500;i++){ c.strokeStyle=r()<.5?b:c2; c.lineWidth=1+r()*1.6; const q=r()*w, s=r()*h; c.beginPath(); c.moveTo(q,s); c.lineTo(q+j(3),s-6-r()*9); c.stroke(); } })});
    const maroon=down('#4a1c14','rgba(20,6,5,.35)','rgba(140,62,40,.28)'), yellow=down('#dba52a','rgba(150,92,14,.35)','rgba(255,226,120,.4)');
    loft([[0,.4,.085,.012],[0,.392,.105,.036,.032],[0,.372,.14,.052,.05],[.002,.345,.18,.052,.052],[.006,.325,.212,.038,.04],[.012,.315,.232,.028,.03]],maroon);
    loft([[.004,.334,.208,.026],[.012,.326,.226,.033,.032],[.024,.316,.245,.031,.031],[.038,.306,.258,.021,.022],[.046,.301,.265,.006]],yellow,24,20);   // 頭頂、頸背：黃
    loft([[.012,.296,.232,.012],[.022,.293,.247,.025,.022],[.036,.294,.259,.021,.019],[.05,.296,.267,.008]],new THREE.MeshPhysicalMaterial({color:0x0c5a36,roughness:.3,metalness:.35,sheen:1,sheenColor:new THREE.Color(0x38d08a),sheenRoughness:.3}),20,18);   // 臉、喉：金屬綠
    loft([[.04,.302,.262,.0105,.011],[.062,.296,.274,.0075,.008],[.082,.287,.281,.0045,.005],[.096,.277,.284,.001]],mat(0x8fa3b0,.35),16,12);   // 喙：灰藍
    for(const [ex,ey,ez] of [[.027,.314,.274],[.05,.314,.246]]){ Sp(.0062,mat(0xe8c832,.3),ex,ey,ez,g,10,8); Sp(.0042,mat(0x080606,.1),ex+.0015,ey,ez+.0032,g,10,8); }
    const leg=mat(0x6d5a52,.6); for(const s of [-1,1]){ tube([[s*.02,.325,.17],[s*.022,.3,.185],[s*.02,.272,.178]],.0045,leg,g,8,6); for(const k of [-1,0,1]) tube([[s*.02,.274,.178],[s*.02+k*.011,.277,.196],[s*.02+k*.015,.258,.208]],.003,leg,g,8,5); }
    // 翅膀：張開，微微下垂；初級、次級飛羽，上面兩層覆羽
    const vane=new THREE.MeshStandardMaterial({roughness:.7,side:THREE.DoubleSide,alphaTest:.5,map:textCanvas(64,256,(c,w,h)=>{ c.beginPath(); c.moveTo(w*.42,h); c.bezierCurveTo(0,h*.8,0,h*.3,w*.12,h*.12); c.quadraticCurveTo(w*.3,0,w*.5,0); c.quadraticCurveTo(w*.75,0,w*.9,h*.14); c.bezierCurveTo(w,h*.3,w,h*.8,w*.58,h); c.closePath(); c.clip(); c.fillStyle='#5a2418'; c.fillRect(0,0,w,h);
      for(let b=-20;b<h+30;b+=3) for(const s of [-1,1]){ c.strokeStyle=r()<.5?'rgba(25,8,6,.35)':'rgba(150,72,46,.25)'; c.lineWidth=1.4; c.beginPath(); c.moveTo(w/2,b+14); c.lineTo(w/2+s*w/2,b-6); c.stroke(); } c.strokeStyle='rgba(20,8,6,.8)'; c.lineWidth=3; c.beginPath(); c.moveTo(w/2,0); c.lineTo(w/2,h); c.stroke(); })});
    const wing=feathers(vane);  for(const s of [-1,1]){ const arm=new THREE.CatmullRomCurve3([V(s*.035,.365,.165),V(s*.1,.385,.165),V(s*.17,.378,.172),V(s*.215,.362,.17)]);
      const row=(n,t0,t1,L,wd,lift,sw)=>{ for(let i=0;i<n;i++){ const k=i/(n-1), t=t0+(t1-t0)*k, o=arm.getPoint(t).add(V(0,lift*.4,lift)), a=sw(k), d=V(s*Math.sin(a),-Math.cos(a)*.62,-Math.cos(a)*.5).normalize(), len=L(k)*(1+j(.03)), sd2=V(s*Math.cos(a),Math.sin(a),0).normalize();
        wing.add([0,.25,.5,.75,1].map(q=>o.clone().addScaledVector(d,len*q).add(V(0,-.018*q*q,0))),sd2,()=>wd); } };
      row(9,.6,1,k=>.13+.075*Math.sin(k*2.4),.03,0,k=>.75+k*.72); row(10,.06,.62,k=>.105+.03*k,.032,.002,k=>.12+k*.6);
      row(12,.05,.98,k=>.068+.03*k,.026,.006,k=>.12+k*1.3); row(13,.03,.96,k=>.036+.014*k,.021,.01,k=>.1+k*1.32);
      loft([[s*.03,.362,.168,.014],[s*.1,.386,.172,.012],[s*.17,.38,.179,.01],[s*.22,.361,.176,.004]],maroon,16,10); }
    wing.done();
    const tail=feathers(vane); for(let i=0;i<8;i++){ const a=(i-3.5)*.09; tail.add([0,.5,1].map(q=>V(Math.sin(a)*.15*q,.392-.09*q,.09-.035*q)),V(Math.cos(a),Math.sin(a),0),()=>.03); } tail.done();
    // 脇羽：根部栗紅，轉土黃、奶白，羽枝鬆散，成一把張開的扇子
    const lace=new THREE.MeshStandardMaterial({roughness:.9,side:THREE.DoubleSide,transparent:true,depthWrite:false,alphaTest:.02,map:textCanvas(256,1024,(c,w,h)=>{ const q=c.createLinearGradient(0,h,0,0); q.addColorStop(0,'#6a2a1c'); q.addColorStop(.1,'#b0703a'); q.addColorStop(.24,'#ecd6a8'); q.addColorStop(.5,'#f8efdd'); q.addColorStop(1,'#fffaf0');
      c.strokeStyle=q; c.lineCap='round'; for(let i=0;i<430;i++){ const k=Math.pow(r(),.8)*.86, b=h*(1-k), s=r()<.5?-1:1, sp=w*(.08+.38*Math.sin(Math.min(1,k*1.3)*Math.PI*.62))*(.3+r()*.7), ln=h*(.16+r()*.26); c.globalAlpha=.35+r()*.4; c.lineWidth=.8+r()*1.3; c.beginPath(); c.moveTo(w/2,b); c.bezierCurveTo(w/2+s*sp*.4,b-ln*.2,w/2+s*sp*.9,b-ln*.5,w/2+s*sp+j(12),Math.max(2+r()*90,b-ln)); c.stroke(); }
      c.globalAlpha=.9; c.lineWidth=3; c.beginPath(); c.moveTo(w/2,h); c.lineTo(w/2,h*.12); c.stroke(); })});
    const fan=feathers(lace), NP=84; for(let i=0;i<NP;i++){ const s=i%2?1:-1, k=(i>>1)/(NP/2-1), a=s*(-.05+1.58*Math.pow(k,.92)+j(.05)), lay=r(), L=(.37+.04*Math.sin(k*Math.PI)+j(.06))*(1+.12*k), o=V(s*(.012+.028*k),.378+j(.008),.07+lay*.045), droop=.03+.1*k*k+r()*.03, zz=-.04+lay*.055;
      fan.add(Array.from({length:10},(_,m)=>{ const t=m/9; return o.clone().add(V(Math.sin(a)*L*t,Math.cos(a)*L*t*(1-.05*t)-droop*t*t*t,zz*t)); }),V(Math.cos(a),-Math.sin(a),0),t=>.022+.05*Math.sin(Math.min(1,t*1.1)*Math.PI*.55)); }
    fan.done().renderOrder=1;
    // 兩根鐵絲般的中央尾羽
    const wire=mat(0x2a1a14,.6); tube([[.006,.39,.1],[.08,.36,.24],[.16,.25,.285],[.28,.14,.3],[.42,.075,.3],[.5,.062,.27]],.0013,wire,g,50,4); tube([[-.006,.39,.1],[-.09,.34,.23],[-.17,.22,.28],[-.3,.12,.3],[-.43,.07,.29],[-.5,.06,.25]],.0013,wire,g,50,4);
    return g; }
  paradise(31.58,1.57,4.684,0);
  softLight(31.6,1.8,5.3,2.6,4); softLight(27.0,1.8,5.3,2.2,4);
  // a newspaper rack by the sofa's end: a walnut frame with three wooden poles, papers folded over them (just for show)
  { const g=G(30.12,0,5.68,0), news=new THREE.MeshStandardMaterial({roughness:.95,side:THREE.DoubleSide,map:textCanvas(128,128,(c,w,h)=>{ c.fillStyle='#e8e2d0'; c.fillRect(0,0,w,h); c.fillStyle='#2a2622'; c.fillRect(10,10,w-20,14); c.fillStyle='rgba(40,36,30,.45)'; for(let y=34;y<h-8;y+=6) for(const x0 of [10,w/2+4]) c.fillRect(x0,y,w/2-14-(y%30?0:20),2); c.fillStyle='rgba(60,60,60,.35)'; c.fillRect(w/2+4,34,w/2-14,30); })});
    for(const x of [-.15,.15]){ B(.025,.72,.025,WALD.V,x,.36,-.06,g); B(.025,.72,.025,WALD.V,x,.36,.06,g); B(.025,.02,.14,WALD.H,x,.04,0,g); }
    for(let i=0;i<3;i++){ const y=.66-i*.06, zz=(i-1)*.035; const pl=Cy(.008,.008,.34,WAL.H,0,y,zz,g,8); pl.rotation.z=Math.PI/2; for(const s2 of [-1,1]){ const p=new THREE.Mesh(new THREE.PlaneGeometry(.26,.3-i*.04),news); p.position.set(0,y-(.15-i*.02),zz+s2*.006); g.add(p); } }
    OB(29.95,30.29,5.6,5.76); }
  // by the door from court 1, where the second palm stood: a bentwood coat stand, a Panama hat on one hook
  { const g=G(33.06,0,8.28); Lt([[0,0],[.16,0],[.17,.02],[.05,.04],[0,.05]],WALD.H,0,0,0,g,20); Cy(.018,.022,1.75,WALD.V,0,.9,0,g,10); Sp(.03,WALD.H,0,1.8,0,g,10,8);
    for(let i=0;i<6;i++){ const a=i/6*Math.PI*2, c=Math.cos(a), s2=Math.sin(a); tube([[c*.02,1.66,s2*.02],[c*.12,1.7,s2*.12],[c*.16,1.78,s2*.16],[c*.13,1.82,s2*.13]],.009,WALD.H,g,10,5); }
    for(let i=0;i<4;i++){ const a=i/4*Math.PI*2+.4; tube([[Math.cos(a)*.02,.4,Math.sin(a)*.02],[Math.cos(a)*.1,.3,Math.sin(a)*.1],[Math.cos(a)*.13,.2,Math.sin(a)*.13]],.008,WALD.H,g,8,5); }
    const straw=new THREE.MeshStandardMaterial({roughness:.85,side:THREE.DoubleSide,map:tex(128,64,(c,w,h)=>{ c.fillStyle='#e6d8b0'; c.fillRect(0,0,w,h); for(let y=0;y<h;y+=3){ c.fillStyle=`rgba(150,120,70,${.12+((y*7)%5)*.03})`; c.fillRect(0,y,w,1); } for(let x=0;x<w;x+=4){ c.fillStyle='rgba(255,250,230,.15)'; c.fillRect(x,0,1,h); } },2,1)});
    { const a=-Math.PI/2, hat=G(Math.cos(a)*.2,1.73,Math.sin(a)*.2,0,g); hat.rotation.set(-.35,0,0);   // tipped on its hook, crown up
      Lt([[0,0],[.19,0],[.2,.006],[.19,.01],[.07,.012],[0,.012]],straw,0,0,0,hat,32); Lt([[.068,.008],[.07,.06],[.064,.1],[.05,.115],[.02,.12],[0,.118]],straw,0,0,0,hat,28);
      const band=Cy(.071,.071,.025,mat(0x1a1612,.6),0,.025,0,hat,28); const dent=new THREE.Mesh(new THREE.BoxGeometry(.012,.01,.09),straw); dent.position.set(0,.118,0); hat.add(dent); }
    OB(32.88,33.24,8.1,8.46); }

  /* ================= 東門：一盆觀音棕竹 ================= */
  // 觀音棕竹 in a dark green glazed pot on a brass stand: a clump of slender canes, fans of narrow leaves at the top
  const potGlaze=new THREE.MeshStandardMaterial({roughness:.18,map:textCanvas(256,128,(c,w,h)=>{ const g=c.createLinearGradient(0,0,0,h); g.addColorStop(0,'#2e4a36'); g.addColorStop(.6,'#1e3628'); g.addColorStop(1,'#16261c'); c.fillStyle=g; c.fillRect(0,0,w,h);
    for(let i=0;i<40;i++){ const x=R()*w, len=10+R()*50; c.strokeStyle=`rgba(${80+R()*40|0},${120+R()*40|0},${90+R()*30|0},.35)`; c.lineWidth=2+R()*3; c.beginPath(); c.moveTo(x,0); c.lineTo(x+R()*4-2,len); c.stroke(); }
    c.fillStyle='rgba(200,170,90,.35)'; c.fillRect(0,0,w,3); })});
  function rhapis(x,z,seed){ const g=G(x,0,z,seed), rnd=(()=>{ let s=Math.floor(seed*1000)+7; return ()=>((s=s*16807%2147483647)/2147483647); })();
    for(let i=0;i<3;i++){ const a=i/3*Math.PI*2+.5; tube([[Math.cos(a)*.05,.1,Math.sin(a)*.05],[Math.cos(a)*.15,.05,Math.sin(a)*.15],[Math.cos(a)*.19,0,Math.sin(a)*.19]],.012,brass,g,10,6); }
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.17,.012,6,32),brass); ring.rotation.x=Math.PI/2; ring.position.y=.1; g.add(ring);
    Lt([[0,.1],[.13,.1],[.15,.13],[.19,.3],[.2,.45],[.21,.47],[.2,.48],[0,.48]],potGlaze,0,0,0,g,32);
    Cy(.19,.19,.01,mat(0x2a1e14,1),0,.465,0,g,24);
    const cane=mat(0x4a3a24,.85), node=mat(0x2e2418,.9), leaf=mat(0x2f5a2c,.6,{side:THREE.DoubleSide}), blade=new THREE.PlaneGeometry(.022,.2);
    for(let k=0;k<13;k++){ const a=rnd()*Math.PI*2, r0=rnd()*.12, h=.85+rnd()*.7, lean=.05+rnd()*.12, top=[Math.cos(a)*(r0+lean),.47+h,Math.sin(a)*(r0+lean)], bot=[Math.cos(a)*r0,.47,Math.sin(a)*r0];
      tube([bot,[(bot[0]+top[0])/2,.47+h/2,(bot[2]+top[2])/2],top],.006,cane,g,6,5);
      for(let y=.6;y<.47+h-.05;y+=.13){ const t=(y-.47)/h; const n=new THREE.Mesh(new THREE.TorusGeometry(.0065,.002,4,8),node); n.rotation.x=Math.PI/2; n.position.set(bot[0]+(top[0]-bot[0])*t,y,bot[2]+(top[2]-bot[2])*t); g.add(n); }
      const fans=2+Math.floor(rnd()*3);
      for(let f=0;f<fans;f++){ const t=1-f*.16, p=new THREE.Vector3(bot[0]+(top[0]-bot[0])*t,.47+h*t,bot[2]+(top[2]-bot[2])*t), fa=a+(rnd()-.5)*2.4, out=new THREE.Vector3(Math.cos(fa),0,Math.sin(fa));
        const pe=p.clone().addScaledVector(out,.07).add(new THREE.Vector3(0,.04,0)); tube([p.toArray(),pe.toArray()],.003,cane,g,3,4);
        const fan=new THREE.Group(); fan.position.copy(pe); fan.rotation.y=-fa+Math.PI/2; g.add(fan);
        const nb=6+Math.floor(rnd()*3); for(let b=0;b<nb;b++){ const s=(b/(nb-1)-.5)*2.4, m=new THREE.Mesh(blade,leaf); m.rotation.set(-.9-Math.abs(s)*.25,0,s); m.translateY(.1); fan.add(m); } } }
    OB(x-.22,x+.22,z-.22,z+.22); return g; }
  rhapis(33.06,11.32,.3);


  /* ================= 中央：古銅花臂吊燈 ================= */
  // an antique-bronze chandelier: a ceiling rose and chain, a turned stem, a frosted bowl beneath with a leafy collar, six
  // identical scrolled arms, evenly round and at one height, carrying frosted tulip shades that open upward
  { const x=29.4, z=9.8, y=2.5, g=G(x,y,z);
    const bowl=[[0,-.17],[.08,-.165],[.16,-.13],[.215,-.07],[.24,-.02],[.245,0]]; Lt(bowl,tulipM,0,0,0,g,40);
    const col=new THREE.Mesh(new THREE.TorusGeometry(.245,.014,8,48),bronze); col.rotation.x=Math.PI/2; g.add(col);
    Lt([[0,-.17],[.02,-.2],[.012,-.24],[.018,-.27],[0,-.29]],bronze,0,0,0,g,12);
    Lt([[0,0],[.07,0],[.06,.04],[.03,.08],[.035,.16],[.05,.2],[.03,.26],[.022,.4],[.04,.44],[.02,.5],[.025,.56],[0,.58]],bronze,0,0,0,g,20);
    for(let i=0;i<6;i++){ const a=i/6*Math.PI*2, c=Math.cos(a), s2=Math.sin(a), R2=.48, yt=.16, P=(r,yy)=>[c*r,yy,s2*r];
      tube([P(.03,.3),P(.14,.27),P(.26,.14),P(.36,.06),P(.44,.06),P(R2,.11),P(R2,yt-.02)],.013,bronze,g,40,7);
      tube([P(.26,.14),P(.27,.05),P(.22,.02),P(.2,.07)],.007,bronze,g,14,5);
      Lt([[0,0],[.035,0],[.04,.015],[.02,.03],[0,.03]],bronze,c*R2,yt-.03,s2*R2,g,14); tulip(g,c*R2,yt,s2*R2,1.05); }
    const top=ceilAt(x,z)-y; for(let yy=.62;yy<top-.04;yy+=.07){ const l=new THREE.Mesh(new THREE.TorusGeometry(.016,.005,5,10),bronzeD); l.scale.y=1.6; l.rotation.y=(Math.round(yy/.07)%2)?Math.PI/2:0; l.position.y=yy; g.add(l); }
    Cy(.1,.13,.05,bronze,0,top-.025,0,g,24); softLight(x,y+.1,z,16,10); }
}
// {% endraw %}

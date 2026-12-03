// {% raw %}
/* ================= 過廳：大正年間的喫茶室 =================
   The crossing hall between court 1 and court 2 (gateHall). Inside faces: x 25.43–33.37, z 4.68–14.92; the two main doors
   on z 9.8 (to court 2 at x 25.25, to court 1 at x 33.55), the side doors on x 29.4 (書僮房 at z 4.58, 洗衣間 at z 15.02).
   On the two long walls the solid brick runs z 5.74–7.93 and 11.67–13.86 between the windows. A cross of aisles
   (z ≈ 9.8 door to door, x ≈ 29.4 side door to side door) is kept clear; the four corners:
     西北 (low x, high z): the bar — an L counter at sill height (1.0 m), its short side turning to the wall under the window
       by the west door; behind it 阿春's aisle and the back-bar wrapping the corner (cup wall, siphons, roaster, scale, the
       upright brass espresso machine on the north run), a tap tower on the counter; the cake showcase and 阿春's trolley along the north wall.
     西南: the fireplace between the windows on the west wall (it can be lit: 18b-guoting-play.js); a buttoned leather chaise,
       a velvet wingback reading chair in the corner with its lamp, a round table.
     東北: two vitrines and a long-case clock on the end wall, the chess table (playable: 18b) with a third chair to watch.
     東南: the camelback sofa on the end wall facing the room, two carved-frame armchairs, the coffee table, the gramophone
       (GRAMO, 18-snacks-gramophone.js) in the corner by the sofa. Two 觀音棕竹 either side of the door from court 1.
   The red brick floor with a round carpet of majolica tiles (花磚) under the dome lamp; a dark wainscot all round.
   House rules: no marble anywhere (wood and brass); the bar serves coffee, fruit, cake and sundaes — no alcohol, no tea. */
SEAT_KIND.kissa={eye:1.1,pitch:-.1,front:true,sink:-.45,get label(){ return NT('kissa.label',0); },get hello(){ return NT('kissa.hello',0); },status:()=>NT('kissa.status',0)};
SEAT_KIND.kissabar={eye:1.36,pitch:-.2,front:true,sink:-.22,get label(){ return NT('kissa.label',1); },get hello(){ return NT('kissa.hello',1); },status:()=>NT('kissa.status',1)};
SEAT_KIND.chaise={eye:1.0,pitch:-.05,front:true,sink:-.48,get label(){ return NT('kissa.label2',0); },get hello(){ return NT('kissa.hello2',0); },status:()=>NT('kissa.status2',0)};
SEAT_KIND.chesswatch={eye:1.12,pitch:-.45,front:true,sink:-.44,get label(){ return NT('kissa.label3',0); },get hello(){ return NT('kissa.hello3',0); },status:()=>NT('kissa.status3',0)};
SEAT_KIND.chess={eye:1.12,pitch:-.5,front:true,sink:-.44,get label(){ return NT('kissa.label2',1); },get hello(){ return NT('kissa.hello2',1); },status:()=>NT('kissa.status2',1)};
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
  const R=(()=>{ let s=12345; return ()=>((s=s*16807%2147483647)/2147483647); })();
  const pick=(root,si)=>root.traverse(o=>{ if(o.isMesh){ o.userData={type:'seat',si}; pickables.push(o); } });
  const seatAt=(x,z,yaw,kind,name,ap)=>{ const si=addSeat(x,z,yaw,kind,name); SEATS[si].ap=ap; return si; };
  const faceYaw=(fx,fz)=>Math.atan2(-fx,-fz);   // the yaw of a seat facing (fx,fz)
  // hanging from the open roof: the 大通 tie beams (bottom 3.355) at four z, otherwise the boards under the tiles
  const BEAMS=[5.832,8.456,11.144,13.768], roofY=x=>3.39+2.7*Math.pow(1-Math.min(1,Math.abs(x-29.4)/5.62),1.26);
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
  // stained glass in a lead grid (u round the shade, v along it), emissive with its own map so it glows in its colours
  const stained=(rows,cols,seed)=>{ const hues=['#7a2436','#2a5a78','#4f7d36','#d6a33a','#a8452c','#3b6a5e','#c7802a','#5a3a7a'];
    return textCanvas(512,256,(c,w,h)=>{ c.fillStyle='#d9c48a'; c.fillRect(0,0,w,h); const cw=w/cols, rh=h/rows;
      for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){ const band=j%3===1; c.fillStyle=band?hues[(i+seed)%2?3:6]:hues[(i*3+j*5+seed)%hues.length]; c.fillRect(i*cw,j*rh,cw,rh);
        if(!band){ c.fillStyle='rgba(255,240,200,.25)'; c.beginPath(); c.ellipse(i*cw+cw/2,j*rh+rh/2,cw*.28,rh*.32,0,0,7); c.fill(); } }
      c.strokeStyle='#241a10'; c.lineWidth=4; for(let i=0;i<=cols;i++){ c.beginPath(); c.moveTo(i*cw,0); c.lineTo(i*cw,h); c.stroke(); } for(let j=0;j<=rows;j++){ c.beginPath(); c.moveTo(0,j*rh); c.lineTo(w,j*rh); c.stroke(); }
      c.lineWidth=3; for(let i=0;i<cols;i++){ c.beginPath(); c.moveTo(i*cw,0); c.quadraticCurveTo(i*cw+cw/2,rh*.9,(i+1)*cw,0); c.stroke(); } }); };
  const glassLamp=(rows,cols,seed)=>{ const t=stained(rows,cols,seed); return new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.55,roughness:.35,side:THREE.DoubleSide}); };
  const shadeSilk=c=>new THREE.MeshStandardMaterial({color:c,roughness:.85,emissive:0xffc890,emissiveIntensity:.5,side:THREE.DoubleSide});
  const bulb=mat(0xfff0d0,.3,{emissive:0xffd9a0,emissiveIntensity:1.2});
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
  // a hanging lamp: a stained-glass bell on a rod from the beam or roof boards above
  function pendant(x,z,yBot,r=.17,seed=0,light=6){ const g=G(x,yBot,z), h=r*1.05;
    Lt([[r,0],[r*.98,.03],[r*.8,h*.55],[r*.45,h*.92],[r*.12,h],[0,h+.005]],glassLamp(2,10,seed),0,0,0,g,28);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(r,.007,6,32),brass); rim.rotation.x=Math.PI/2; g.add(rim);
    Lt([[0,0],[.045,0],[.05,.03],[.03,.06],[.012,.09],[0,.1]],brass,0,h-.01,0,g,16);
    Sp(.035,bulb,0,h*.4,0,g);
    const top=ceilAt(x,z)-yBot, y0=h+.09; Cy(.004,.004,top-y0,brassD,0,(top+y0)/2,0,g,6); Cy(.04,.05,.03,brass,0,top-.015,0,g,16);
    if(light) softLight(x,yBot+.05,z,light,6); return g; }
  function tableLamp(x,y,z,seed=3){ const g=G(x,y,z);
    Lt([[0,0],[.08,0],[.085,.015],[.05,.03],[.02,.05],[.014,.2],[.022,.22],[.012,.3],[0,.3]],brass,0,0,0,g,20);
    Lt([[.2,.27],[.19,.3],[.13,.4],[.06,.45],[.02,.46],[0,.46]],glassLamp(2,12,seed),0,0,0,g,28);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(.2,.006,6,32),brass); rim.rotation.x=Math.PI/2; rim.position.y=.27; g.add(rim);
    Sp(.03,bulb,0,.33,0,g); softLight(x,y+.35,z,3.5,3.5); return g; }
  function floorLamp(x,z,shadeCol){ const g=G(x,0,z);
    for(let i=0;i<3;i++){ const a=i/3*Math.PI*2+.5; tube([[0,.14,0],[Math.cos(a)*.1,.08,Math.sin(a)*.1],[Math.cos(a)*.19,.02,Math.sin(a)*.19],[Math.cos(a)*.22,.035,Math.sin(a)*.22]],.012,brass,g,16,6); }
    Lt([[0,.12],[.04,.12],[.045,.16],[.02,.2],[.016,.7],[.035,.74],[.016,.78],[.014,1.3],[.03,1.33],[0,1.34]],brass,0,0,0,g,16);
    Lt([[.24,1.3],[.235,1.33],[.16,1.52],[.1,1.56],[0,1.56]],shadeSilk(shadeCol),0,0,0,g,32);
    const fringe=mat(0x8a5a3a,.8); for(let i=0;i<36;i++){ const a=i/36*Math.PI*2; Cy(.003,.003,.07,fringe,Math.cos(a)*.238,1.265,Math.sin(a)*.238,g,4); }
    softLight(x,1.42,z,3.8,4.5); return g; }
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
  // the mirror and a cup wall on the solid stretch of the west wall, shelves over the north run; the espresso machine
  // stands on the north run. Front of the west run faces +x, of the north run -z.
  { const g=G(25.435,0,13.07,Math.PI/2), L=2.7;   // local x runs toward -z: lx 1.35 at z 11.72, -1.35 at z 14.42
    B(L-.02,.08,.44,WALD.H,0,.04,.22,g); B(L,.8,.48,WALD.H,0,.48,.24,g); rbox(L+.04,.045,.53,.012,WAL.H,-.02,.905,.265,g);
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
    const sy=[1.28,1.62,1.96];
    for(const y of sy) for(const s of [-1,1]){ const cx=uc+s*uw/4, w=uw/2-.13; B(w,.02,.24,WAL.H,cx,y,.15,g); B(w,.012,.012,brass,cx,y+.05,.27,g); for(const k of [-1,1]) Cy(.004,.004,.05,brass,cx+k*(w/2-.01),y+.025,.27,g,5); }
    // top two shelves: the cup wall; lowest: bean jars on one side, syrups, sugar and creamers on the other
    let mi=0; for(const y of [sy[1],sy[2]]) for(const s of [-1,1]){ const cx=uc+s*uw/4, w=uw/2-.2; for(let i=0;i<6;i++) cupAt(g,cx-w/2+w*i/5,y+.01,.14,mi++,.5); }
    { const cx=uc+uw/4, w=uw/2-.24, names=String(NT('kissa.beans')||'').split(/[,，、]/).map(s=>s.trim()).filter(Boolean);
      for(let i=0;i<6;i++){ const x=cx-w/2+w*i/5; Lt([[0,0],[.045,0],[.048,.01],[.048,.13],[.035,.15],[.035,.16],[0,.16]],glass,x,sy[0]+.01,.14,g,16); Cy(.043,.043,.1,mat([0x6a4020,0x5a3418,0x3a2010,0x4a2a14,0x2e1a0c,0x24140a][i],.9),x,sy[0]+.065,.14,g,14); Cy(.04,.04,.02,brass,x,sy[0]+.18,.14,g,14);
        const lab=names[i]||''; if(lab){ const t=textCanvas(64,64,(c,w2,h2)=>{ c.fillStyle='#efe4c8'; c.fillRect(0,0,w2,h2); c.strokeStyle='#5a3a1a'; c.lineWidth=3; c.strokeRect(3,3,w2-6,h2-6); c.fillStyle='#2a1a0e'; c.font=F('bold',lab.length>3?13:17); c.textAlign='center'; c.textBaseline='middle'; c.fillText(lab,w2/2,h2/2); });
          const p=new THREE.Mesh(new THREE.PlaneGeometry(.06,.05),new THREE.MeshStandardMaterial({map:t,roughness:.9})); p.position.set(x,sy[0]+.08,.14+.049); g.add(p); } } }
    { const cx=uc-uw/4; [[0xc8202c,0xd84050],[0xe8c030,0xf0d860],[0x5aa040,0x80c060]].forEach(([c1,c2],i)=>{ const x=cx-.3+i*.14; Lt([[0,0],[.04,0],[.045,.02],[.045,.1],[.03,.13],[.014,.15],[.014,.19],[0,.19]],new THREE.MeshStandardMaterial({color:c1,roughness:.12,transparent:true,opacity:.85}),x,sy[0]+.01,.14,g,16); Cy(.016,.016,.02,mat(0xf0ece0,.8),x,sy[0]+.21,.14,g,10);
        const lbl=new THREE.Mesh(new THREE.PlaneGeometry(.06,.05),new THREE.MeshStandardMaterial({roughness:.8,map:textCanvas(64,64,(c,w,h)=>{ c.fillStyle='#f4ecd8'; c.fillRect(0,0,w,h); c.fillStyle='#'+c2.toString(16).padStart(6,'0'); c.beginPath(); c.arc(w/2,h/2,18,0,7); c.fill(); c.fillStyle='#3a6a2a'; c.beginPath(); c.ellipse(w/2+10,h/2-16,8,4,.6,0,7); c.fill(); })})); lbl.position.set(x,sy[0]+.07,.14+.047); g.add(lbl); });
      Lt([[0,0],[.045,0],[.05,.06],[.042,.1],[.02,.11],[.025,.13],[0,.13]],glass,cx+.16,sy[0]+.01,.14,g,16); for(let i=0;i<5;i++) B(.018,.018,.018,mat(0xfbf8f0,.8),cx+.15+(i%3)*.02-.02,sy[0]+.025+Math.floor(i/3)*.02,.14+(i%2)*.015,g);
      for(let i=0;i<3;i++){ Lt([[0,0],[.022,0],[.028,.03],[.024,.06],[.03,.07],[0,.07]],silver,cx+.27+i*.06,sy[0]+.01,.14,g,14); } }
    // cornice, a warm light under it on the cup wall, copper pots and a trailing ivy on top
    rbox(uw+.12,.08,.34,.015,WALD.H,uc,2.36,.16,g); rbox(uw+.2,.045,.4,.012,WAL.H,uc,2.42,.18,g); B(uw,.12,.03,WAL.H,uc,2.26,.3,g);
    B(uw-.12,.012,.02,mat(0xfff0d8,.3,{emissive:0xffe0b0,emissiveIntensity:1.3}),uc,2.19,.26,g);
    [[-.5,.11,.13],[-.2,.08,.1],[.95,.1,.12]].forEach(([x,r,h])=>{ Lt([[0,0],[r*.9,0],[r,h*.3],[r*.95,h],[r*1.02,h*1.05],[0,h]],copper,uc+x,2.44,.16,g,22); });
    { const pot=Lt([[0,0],[.07,0],[.09,.12],[.095,.13],[0,.13]],mat(0x9a4a2a,.8),uc+.45,2.44,.16,g,16); const leaf=mat(0x2f5a2a,.75,{side:THREE.DoubleSide});
      for(let k=0;k<7;k++){ const a=-.9+k*.3, len=.3+((k*37)%5)*.08, pts=[]; for(let i=0;i<=6;i++){ const t=i/6; pts.push([uc+.45+Math.sin(a)*(.08+t*.12),2.57-t*len*(t>.3?1.3:.2),.16+.12+t*.1]); }
        tube(pts,.003,leaf,g,12,4); for(let i=1;i<=6;i++){ const p=pts[i]; const l=new THREE.Mesh(new THREE.CircleGeometry(.022,5),leaf); l.position.set(...p); l.rotation.set(R()*2,R()*3,0); g.add(l); } } }
    softLight(26.0,2.0,12.8,3.5,4);
    // on the worktop: the scale under the corner window, the roaster, the kettle, three siphons, the hand mill
    { const s=G(-1.0,.93,.28,0,g); B(.2,.03,.12,WALD.H,0,.015,0,s); Cy(.01,.012,.22,brass,0,.14,0,s,8); B(.3,.008,.012,brass,0,.25,0,s); for(const k of [-1,1]){ Cy(.004,.004,.1,brass,k*.14,.2,0,s,4); Cy(.06,.04,.015,brass,k*.14,.14,0,s,18); } Cy(.02,.02,.03,brass,.06,.045,.03,s,10); }
    { const r=G(-.45,.93,.28,0,g); for(const k of [-1,1]) B(.012,.2,.14,iron,k*.1,.1,0,r); const dr=Cy(.065,.065,.18,iron,0,.17,0,r,18); dr.rotation.z=Math.PI/2; Cy(.03,.035,.04,brass,0,.03,0,r,12);
      tube([[.11,.17,0],[.15,.17,0],[.15,.24,0]],.006,iron,r,6,4); Cy(.01,.01,.04,WALD.H,.15,.26,0,r,8); Lt([[0,0],[.03,.01],[.035,.05],[0,.05]],brass,-.12,.25,0,r,12); }
    { const k=G(-.1,.93,.3,.6,g); Lt([[0,0],[.075,0],[.082,.03],[.075,.1],[.045,.13],[0,.135]],copper,0,0,0,k,24); Sp(.014,copper,0,.14,0,k);
      tube([[.06,.03,0],[.12,.05,0],[.15,.13,0],[.18,.17,0]],.007,copper,k,16,6); tube([[-.07,.12,0],[-.12,.11,0],[-.13,.05,0],[-.08,.03,0]],.008,WALD.H,k,12,6); }
    for(let i=0;i<3;i++){ const s=G(.25+i*.3,.93,.3,0,g); Cy(.055,.06,.014,brassD,0,.007,0,s); Cy(.005,.005,.42,brassD,-.075,.22,0,s,6); B(.075,.008,.01,brassD,-.04,.27,0,s);
      Lt([[0,0],[.032,0],[.036,.025],[.028,.045],[.01,.05],[0,.05]],glassTint,0,.015,0,s,16); Cy(.008,.01,.015,brass,0,.07,0,s,10);
      Lt([[0,0],[.03,.006],[.055,.04],[.058,.07],[.045,.1],[.02,.12],[.017,.13],[.017,.15],[0,.15]],glass,0,.11,0,s,20); Sp(.05,coffee,0,.165,0,s,14,10).scale.set(1,.55,1);
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.02,.004,6,14),brassD); ring.rotation.x=Math.PI/2; ring.position.y=.255; s.add(ring);
      Lt([[.01,0],[.01,.07],[.03,.08],[.04,.14],[.042,.19],[0,.19]],glass,0,.25,0,s,18); Cy(.036,.03,.03,coffee,0,.4,0,s,14); }
    { const m=G(1.18,.93,.3,0,g); B(.11,.11,.11,WAL.H,0,.055,0,m); B(.07,.03,.006,WALD.H,0,.04,.058,m); Sp(.007,brass,0,.04,.064,m);
      Lt([[0,0],[.055,0],[.06,.02],[.04,.05],[.012,.06],[0,.06]],brass,0,.11,0,m,16); Cy(.006,.006,.05,iron,0,.19,0,m,6); B(.1,.008,.012,iron,.05,.215,0,m); Cy(.012,.012,.035,WALD.H,.1,.23,0,m,8); }
    OB(25.43,25.96,11.72,14.42); }
  // the north run round the corner: the same cabinet, two shelves on the wall, and the espresso machine — an upright
  // brass boiler of the 1910s with a crowned dome, three group heads with wooden-handled filters, a gauge and steam wand
  { const g=G(26.145,0,14.918,Math.PI), L=1.43;   // local x runs toward −x: lx 0.715 at x 25.43, −0.715 at x 26.86
    B(L-.02,.08,.44,WALD.H,0,.04,.22,g); B(L,.8,.48,WALD.H,0,.48,.24,g); rbox(L+.02,.045,.53,.012,WAL.H,0,.905,.265,g);
    for(const x of [-.36,.36]){ rbox(L/2-.1,.6,.02,.01,WAL.H,x,.49,.49,g); Sp(.013,brass,x+(x<0?.24:-.24),.66,.505,g); }
    for(const y of [1.45,1.8]){ B(L-.3,.02,.22,WAL.H,-.12,y,.11,g); B(L-.3,.012,.012,brass,-.12,y+.05,.22,g); }
    for(let i=0;i<5;i++) cupAt(g,-.62+i*.21,1.46,.1,i+3,-.4);
    [[-.6,.05,.1],[-.35,.06,.12],[-.1,.05,.1],[.18,.07,.13]].forEach(([x,r,h])=>{ Lt([[0,0],[r*.9,0],[r,h*.4],[r*.8,h],[r*.85,h*1.05],[0,h]],x<0?silver:copper,x,1.81,.11,g,18); });
    for(const s of [-1,1]) rbox(.04,.05,.24,.01,WALD.H,-.12+s*(L-.3)/2,1.42,.11,g); for(const s of [-1,1]) rbox(.04,.05,.24,.01,WALD.H,-.12+s*(L-.3)/2,1.77,.11,g);
    const e=G(-.15,.93,.26,0,g);
    Lt([[0,0],[.2,0],[.21,.02],[.18,.05],[.17,.08],[0,.08]],brass,0,0,0,e,32);
    Lt([[.15,.08],[.155,.1],[.15,.6],[.16,.62],[.155,.64],[.15,.8],[.14,.83],[0,.83]],brass,0,0,0,e,32);
    for(const y of [.2,.42,.62]){ const b=new THREE.Mesh(new THREE.TorusGeometry(.153,.008,6,40),copper); b.rotation.x=Math.PI/2; b.position.y=y; e.add(b); }
    Lt([[.15,.83],[.13,.9],[.1,.96],[.06,1.0],[.03,1.02],[0,1.03]],copper,0,0,0,e,28);
    Lt([[0,1.02],[.03,1.02],[.04,1.05],[.02,1.08],[.035,1.12],[.03,1.16],[.012,1.2],[0,1.22]],brass,0,0,0,e,16); Sp(.03,brass,0,1.25,0,e,14,10);
    for(let i=0;i<4;i++){ const a=i/4*Math.PI*2; tube([[Math.cos(a)*.03,1.07,Math.sin(a)*.03],[Math.cos(a)*.07,1.12,Math.sin(a)*.07],[Math.cos(a)*.06,1.17,Math.sin(a)*.06]],.006,brass,e,8,4); }
    for(const a of [-.75,0,.75]){ const gx=Math.sin(a)*.17, gz=Math.cos(a)*.17, gh=G(gx,.36,gz,a,e); Cy(.03,.03,.06,brass,0,0,.02,gh,14).rotation.x=Math.PI/2; Cy(.032,.028,.03,brass,0,-.04,.05,gh,14);
      const hd=Cy(.009,.011,.1,WALD.H,0,-.05,.12,gh,8); hd.rotation.x=Math.PI/2; }
    { const gauge=G(0,.72,.155,0,e); Cy(.045,.045,.02,brass,0,0,0,gauge,24).rotation.x=Math.PI/2; const f=new THREE.Mesh(new THREE.CircleGeometry(.038,24),new THREE.MeshStandardMaterial({roughness:.4,map:textCanvas(64,64,(c,w,h)=>{ c.fillStyle='#f4ecd8'; c.fillRect(0,0,w,h); c.strokeStyle='#1a120c'; c.lineWidth=2; c.beginPath(); c.arc(w/2,h/2+6,24,Math.PI*1.15,Math.PI*1.85); c.stroke(); c.beginPath(); c.moveTo(w/2,h/2+6); c.lineTo(w/2+12,h/2-12); c.stroke(); })})); f.position.z=.011; gauge.add(f); }
    tube([[.14,.5,.05],[.22,.48,.08],[.25,.3,.1],[.24,.2,.1]],.006,brass,e,16,6); Cy(.012,.012,.03,WALD.H,.22,.52,.07,e,8);
    B(.36,.02,.14,brass,0,.08,.19,e); for(let i=-3;i<=3;i++) B(.004,.004,.12,brassD,i*.045,.092,.19,e);
    for(const x of [.42,.55]) cupAt(g,x,.93,.32,x>.5?1:4,.3); Lt([[0,0],[.035,0],[.04,.06],[.035,.1],[.045,.11],[0,.11]],silver,.48,.93,.12,g,16);
    OB(25.43,26.86,14.41,14.92); }
  // the counter, an L: the long side 1.4 m out from the wall with the stools, the short side turning to the wall under the
  // window by the west door, its top flush with the sill (1.0 m). Walnut, pale leaded glass toward the guests, a brass foot rail.
  const leaded=(()=>{ const t=textCanvas(256,256,(c,w,h)=>{ c.fillStyle='#c9a35e'; c.fillRect(0,0,w,h); for(let i=0;i<60;i++){ c.fillStyle=`rgba(${230+R()*25|0},${190+R()*40|0},${120+R()*40|0},.25)`; c.fillRect(R()*w,R()*h,20,20); }
      c.strokeStyle='#2a1e12'; c.lineWidth=3; for(let k=-8;k<9;k++){ c.beginPath(); c.moveTo(k*32,0); c.lineTo(k*32+h,h); c.stroke(); c.beginPath(); c.moveTo(k*32+w,0); c.lineTo(k*32+w-h,h); c.stroke(); }
      c.fillStyle='#e8d2a0'; c.beginPath(); c.ellipse(w/2,h/2,46,62,0,0,7); c.fill(); c.lineWidth=4; c.stroke();
      c.fillStyle='#5a7a4a'; for(const s of [-1,1]){ c.beginPath(); c.ellipse(w/2+s*16,h/2+20,9,20,s*.5,0,7); c.fill(); c.stroke(); }
      c.fillStyle='#a8505a'; c.beginPath(); c.arc(w/2,h/2-14,16,0,7); c.fill(); c.stroke(); c.lineWidth=6; c.strokeRect(3,3,w-6,h-6); });
    return new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.12,roughness:.3}); })();
  const TOP=1.0;
  function counterRun(cx,cz,ry,L,bays,rail){ const g=G(cx,0,cz,ry);
    B(L,.1,.56,WALD.H,0,.05,0,g); B(L,TOP-.15,.54,WALD.H,0,.1+(TOP-.15)/2,-.01,g);
    for(let k=0;k<bays;k++){ const bw=L/bays, x=-L/2+bw*(k+.5); for(const s of [-1,1]) B(.06,TOP-.27,.03,WAL.V,x+s*(bw/2-.03),.12+(TOP-.27)/2,.28,g); for(const y of [.15,TOP-.14]) B(bw,.05,.03,WAL.H,x,y,.28,g);
      B(bw-.14,.1,.025,WAL.H,x,.25,.285,g); B(bw-.16,TOP-.56,.012,leaded,x,.31+(TOP-.56)/2,.283,g); }
    if(rail){ tube([[-L/2+.02,.2,.44],[0,.2,.44],[L/2-.02,.2,.44]],.022,brass,g,8,10); for(const x of [-L/2+.15,0,L/2-.15]) B(.03,.1,.16,brass,x,.2,.37,g); }
    rbox(L+.1,.05,.74,.02,WAL.H,0,TOP-.025,.06,g); return g; }
  { const g=counterRun(27.15,12.04,Math.PI/2,2.18,4,true);
    const news=new THREE.MeshStandardMaterial({roughness:.95,map:textCanvas(64,128,(c,w,h)=>{ c.fillStyle='#e6dfcc'; c.fillRect(0,0,w,h); c.fillStyle='#2a2622'; c.fillRect(6,8,w-12,10); c.fillStyle='rgba(40,36,30,.5)'; for(let y=26;y<h-6;y+=5) c.fillRect(6+(y%15?0:20),y,(w-12)*(y%15?1:.5),2); })});
    for(const zz of [-.12,.1]){ B(.02,.02,.2,WALD.H,-1.1,.9,zz,g); B(.006,.36,.19,news,-1.102,.72,zz,g); }   // on the north end, toward the passage
    OB(26.84,27.59,10.94,13.14); }
  counterRun(26.15,11.25,Math.PI,1.4,2,false); OB(25.43,26.86,10.81,11.56);
  // the tap tower on the counter, like a beer font: polished brass with two porcelain-handled taps toward the guests;
  // what comes out is nitro cold brew and chocolate (18b-guoting-play.js pours them; names: back office kissa.taps)
  { const g=G(27.18,TOP,11.82,Math.PI/2); KISSA.taps=[];
    Cy(.06,.07,.02,brass,0,.01,0,g,24); Lt([[.035,0],[.03,.05],[.026,.3],[.032,.32],[.03,.34],[0,.35]],brass,0,.02,0,g,20);
    const bar=Cy(.028,.028,.3,brass,0,.34,0,g,20); bar.rotation.z=Math.PI/2; for(const s of [-1,1]) Sp(.03,brass,s*.15,.34,0,g,14,10);
    B(.36,.012,.14,brass,0,.004,.13,g); for(let i=-5;i<=5;i++) B(.003,.004,.12,brassD,i*.03,.012,.13,g);
    const names=String(NT('kissa.taps')||'').split(/[,，、]/).map(s=>s.trim());
    [-1,1].forEach((s,i)=>{ const x=s*.1; Cy(.012,.012,.05,brass,x,.31,.03,g,10).rotation.x=Math.PI/2; Lt([[0,0],[.012,0],[.01,.05],[.007,.07],[0,.07]],brass,x,.24,.05,g,12).rotation.x=Math.PI;
      const pv=G(x,.36,.05,0,g); Lt([[0,0],[.012,0],[.016,.04],[.02,.1],[.016,.13],[0,.135]],mat(i?0x5a2a18:0x1a1410,.25),0,0,0,pv,16);
      const lab=new THREE.Mesh(new THREE.PlaneGeometry(.034,.06),new THREE.MeshStandardMaterial({roughness:.6,map:textCanvas(64,128,(c,w,h)=>{ c.fillStyle='#efe4c8'; c.fillRect(0,0,w,h); c.strokeStyle='#b8923e'; c.lineWidth=4; c.strokeRect(3,3,w-6,h-6); c.fillStyle='#2a1a0e'; c.font=F('bold',22); vtext(c,names[i]||'',w/2,10,22,h-6,1.02); })}));
      lab.position.set(0,.07,.021); pv.add(lab); pv.traverse(o=>{ if(o.isMesh){ o.userData={type:'kissa',k:'tap',i}; pickables.push(o); } }); ZL_DYN.push(pv); KISSA.taps.push({pv,x:27.18+.05,z:11.82-x}); }); }
  // on the counter: a cake under a cloche at the turn by the door, a two-tier fruit stand, roses, cups at two places,
  // a parfait, the brass register at the far end
  { const T=TOP;
    { const g=G(26.0,T,11.22); Lt([[0,0],[.07,0],[.03,.02],[.025,.07],[.15,.08],[.15,.09],[0,.09]],porcelain,0,0,0,g,28);
      Cy(.11,.11,.08,cream,0,.13,0,g,28); for(let i=0;i<10;i++){ const a=i/10*Math.PI*2; Sp(.017,cream,Math.cos(a)*.09,.175,Math.sin(a)*.09,g,8,6); if(i%2) Sp(.014,straw,Math.cos(a)*.09,.195,Math.sin(a)*.09,g,8,6); }
      Lt([[0,.28],[.04,.275],[.1,.24],[.135,.17],[.145,.1],[.145,.09]],glass,0,0,0,g,28); Sp(.016,glass,0,.29,0,g); }
    { const g=G(26.55,T,11.2); for(let i=0;i<3;i++) Cy(.075,.07,.012,porcelain,0,.006+i*.013,0,g,20); for(let i=0;i<4;i++) B(.005,.002,.13,silver,.1+i*.012,.002,0,g); }
    { const g=G(27.12,T,12.32); Cy(.018,.025,.36,brass,0,.18,0,g,12); for(const [y,r] of [[.03,.16],[.26,.11]]){ Cy(r,r*.85,.02,porcelain,0,y,0,g,28); const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.004,6,32),gilt); ring.rotation.x=Math.PI/2; ring.position.y=y+.01; g.add(ring); }
      const fr=[[0xc83a2a,.03],[0xe8902a,.032],[0xb8c040,.028],[0x7a2a4a,.016],[0xd8b84a,.03]];
      for(let i=0;i<9;i++){ const a=i/9*Math.PI*2, [c,r]=fr[i%fr.length]; Sp(r,mat(c,.45),Math.cos(a)*.1,.07,Math.sin(a)*.1,g); }
      for(let i=0;i<5;i++){ const a=i/5*Math.PI*2, [c,r]=fr[(i+2)%fr.length]; Sp(r*.9,mat(c,.45),Math.cos(a)*.06,.3,Math.sin(a)*.06,g); } Sp(.03,mat(0xe8902a,.45),0,.33,0,g); }
    { const g=G(26.98,T,12.66); Lt([[0,0],[.04,0],[.05,.05],[.04,.12],[.025,.16],[.03,.2],[0,.2]],mat(0x2a4a7a,.2),0,0,0,g,20);
      for(let i=0;i<7;i++){ const a=i/7*Math.PI*2, r=.03+(i%3)*.02, top=[Math.cos(a)*r*1.6,.33+(i%2)*.06,Math.sin(a)*r*1.6]; tube([[0,.18,0],[Math.cos(a)*r,.26,Math.sin(a)*r],top],.003,mat(0x3a6a2a,.8),g,8,4); Sp(.024,mat([0xb01828,0xd84a5a,0xf0e0d0][i%3],.6),...top,g,10,8); } }
    for(const z of [11.98,12.6]){ classicCup(scene,27.42,T,z,{scale:1}); B(.03,.002,.12,silver,27.5,T+.002,z+.12); }
    { const g=G(27.43,T,13.03); Cy(.045,.05,.012,porcelain,0,.006,0,g,20); Lt([[0,.012],[.012,.012],[.006,.03],[.006,.07],[.02,.08],[.045,.17],[.05,.22],[0,.22]],glass,0,0,0,g,20);
      for(const [y0,y1,c] of [[.09,.12,0xc8202c],[.12,.15,0xf6efdc],[.15,.18,0xe8a02a],[.18,.215,0xf6efdc]]) Cy(.045*(y1/.22)+.005,.045*(y0/.22)+.004,y1-y0,mat(c,.5),0,(y0+y1)/2,0,g,16);
      Sp(.038,cream,0,.23,0,g,12,8).scale.set(1,.7,1); Sp(.013,straw,0,.265,0,g); B(.012,.07,.03,mat(0xd8b070,.7),.02,.26,0,g).rotation.z=-.3; }
    { const g=G(26.98,T,12.95,-Math.PI/2); const emb=new THREE.MeshStandardMaterial({metalness:.8,roughness:.35,color:0xc8a050,map:textCanvas(128,128,(c,w,h)=>{ c.fillStyle='#b08840'; c.fillRect(0,0,w,h); c.strokeStyle='#5a4018'; c.lineWidth=3; for(let i=0;i<6;i++){ c.beginPath(); c.arc(w/2,h/2,10+i*9,0,7); c.stroke(); } c.strokeRect(6,6,w-12,h-12); })});
      rbox(.32,.08,.3,.01,WALD.H,0,.04,0,g); rbox(.3,.16,.22,.012,emb,0,.16,-.03,g); B(.3,.1,.12,emb,0,.11,.1,g).rotation.x=-.5;
      for(let r=0;r<3;r++) for(let i=0;i<6;i++) Cy(.01,.01,.02,ivory,-.12+i*.048,.13+r*.025,.08+r*.02,g,8);
      rbox(.24,.08,.1,.01,emb,0,.28,-.05,g); B(.18,.05,.004,mat(0xf0e8d8,.6),0,.28,.002,g); Cy(.01,.01,.12,brass,.17,.14,0,g,8).rotation.z=Math.PI/2; Sp(.02,WALD.H,.24,.14,0,g); } }
  // four bentwood stools, seats at 0.7 m to suit the counter: green leather, a low hoop back, a brass foot ring
  { const x=27.98, SH=.7;
    for(const z of [11.47,12.0,12.53,13.06]){ const g=G(x,0,z,-Math.PI/2);
      Cy(.17,.16,.04,WAL.H,0,SH-.02,0,g,24); Lt([[0,0],[.15,0],[.165,.015],[.15,.045],[0,.055]],vGreen,0,SH,0,g,24);
      for(const [sx,sz] of [[1,1],[-1,1],[1,-1],[-1,-1]]) tube([[sx*.1,SH-.03,sz*.1],[sx*.14,SH*.55,sz*.14],[sx*.17,.12,sz*.17],[sx*.18,0,sz*.18]],.013,WAL.H,g,12,6);
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.155,.009,6,28),brass); ring.rotation.x=Math.PI/2; ring.position.y=.27; g.add(ring);
      for(const s of [-1,1]) tube([[s*.11,SH-.01,-.11],[s*.13,SH+.11,-.13],[s*.13,SH+.21,-.12]],.011,WAL.H,g,10,6);
      tube([[-.14,SH+.2,-.08],[-.09,SH+.23,-.15],[0,SH+.24,-.17],[.09,SH+.23,-.15],[.14,SH+.2,-.08]],.014,WAL.H,g,16,6);
      pick(g,seatAt(x,z,Math.PI/2,'kissabar',NT('kissa.seat',0),{x:28.47,z})); OB(x-.19,x+.19,z-.19,z+.19); } }
  // the cake showcase on the north wall beside the bar: a panelled base, a lit glass case, two decks of cakes
  { const g=G(27.465,0,14.6,Math.PI), W=1.07;
    B(W-.02,.08,.56,WALD.H,0,.04,0,g); B(W,.72,.6,WALD.H,0,.44,0,g); for(const s of [-1,1]) rbox(.44,.5,.02,.01,WAL.H,s*.25,.44,.305,g); rbox(W+.06,.04,.64,.01,WAL.H,0,.82,0,g);
    for(const sx of [-1,1]) for(const sz of [-1,1]) B(.03,.7,.03,WALD.V,sx*(W/2-.03),1.19,sz*.28,g);
    rbox(W+.04,.06,.62,.01,WALD.H,0,1.57,0,g); rbox(W+.1,.03,.68,.008,WAL.H,0,1.61,0,g);
    B(W-.06,.68,.006,glass,0,1.19,.29,g); for(const s of [-1,1]) B(.006,.68,.54,glass,s*(W/2-.01),1.19,0,g); B(W-.06,.68,.006,glass,0,1.19,-.29,g);
    B(W-.08,.01,.52,glassTint,0,1.19,0,g); B(W-.08,.012,.012,brass,0,1.19,.26,g);
    B(W-.1,.012,.03,mat(0xfff0d8,.3,{emissive:0xffe0b0,emissiveIntensity:1.4}),0,1.53,.18,g);
    const whole=(x,y,z,r,h,top,deco)=>{ Cy(r+.02,r+.02,.008,porcelain,x,y+.004,z,g,24); Cy(r,r,h,top,x,y+.008+h/2,z,g,24); for(let i=0;i<12;i++){ const a=i/12*Math.PI*2; Sp(.014,cream,x+Math.cos(a)*r*.82,y+.008+h+.006,z+Math.sin(a)*r*.82,g,8,6); if(deco&&i%2) Sp(.013,deco,x+Math.cos(a)*r*.82,y+.008+h+.02,z+Math.sin(a)*r*.82,g,8,6); } };
    whole(-.3,.84,0,.12,.09,cream,straw); whole(.05,.84,-.05,.1,.08,choco,mat(0xf0e6d6,.5));
    { const top=mat(0x5a3016,.6); B(.3,.075,.1,sponge,.3,.88,-.12,g); B(.3,.012,.1,top,.3,.922,-.12,g); for(let i=0;i<2;i++){ B(.05,.075,.1,sponge,.25+i*.11,.88,.1,g); B(.05,.012,.1,top,.25+i*.11,.922,.1,g); } }
    { const roll=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.22,20),[mat(0xc8904a,.7),new THREE.MeshStandardMaterial({roughness:.7,map:textCanvas(64,64,(c,w,h)=>{ c.fillStyle='#d8a85a'; c.fillRect(0,0,w,h); c.strokeStyle='#f6efdc'; c.lineWidth=5; c.beginPath(); for(let a=0;a<14;a+=.2){ const r=2+a*2; c.lineTo(w/2+Math.cos(a)*r,h/2+Math.sin(a)*r); } c.stroke(); })}),mat(0xd8a85a,.7)]); roll.rotation.z=Math.PI/2; roll.position.set(-.18,.89,.19); g.add(roll); }
    for(let i=0;i<3;i++){ const x=-.42+i*.12, y=1.195; Cy(.04,.04,.012,mat(0xd8b080,.7),x,y+.006,0,g,16); Lt([[.038,0],[.03,.03],[.032,.04],[.022,.07],[.024,.08],[.012,.1],[0,.11]],mat(0x7a4a2a,.85),x,y+.012,0,g,14); Sp(.008,cream,x,y+.12,0,g,6,5); Sp(.01,mat(0x5a2a14,.5),x+.01,y+.125,0,g,6,5); }
    { const x=-.02, y=1.195; Cy(.09,.09,.008,porcelain,x,y+.004,0,g,24); for(const [dx,dz] of [[-.035,-.03],[.03,-.03],[0,.03],[-.04,.035],[.04,.03]]){ Sp(.026,mat(0xd8a85a,.75),x+dx,y+.03,dz,g,10,8).scale.set(1,.8,1); Sp(.011,mat(0xf6f2ea,.9),x+dx,y+.05,dz,g,6,5); } }
    { const x=.25, y=1.195; Cy(.1,.09,.03,mat(0xc89858,.7),x,y+.015,0,g,24); Cy(.085,.085,.006,mat(0xf0e0b0,.4),x,y+.033,0,g,24);
      for(let i=0;i<12;i++){ const a=i/12*Math.PI*2, r=i%2?.055:.03; Sp(.013,mat([0xc8202c,0x3a2a5a,0xe8902a,0x7aa040][i%4],.4),x+Math.cos(a)*r,y+.04,Math.sin(a)*r,g,8,6); } }
    for(let i=0;i<2;i++){ const x=.42, z=-.07+i*.12, y=1.195; Lt([[0,0],[.03,0],[.026,.05],[.018,.055],[0,.056]],mat(0xf0c860,.35),x,y,z,g,16); Cy(.018,.018,.004,mat(0x6a3410,.3),x,y+.057,z,g,12); }
    OB(26.93,28.0,14.28,14.92); }
  // 阿春's serving trolley, parked beside the showcase: two walnut decks in brass, a folded cloth and a stack of trays
  { const g=G(28.34,0,14.67); KISSA.trolleyHome={x:28.34,z:14.67};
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
  // brass nails along the front, turned feet; a wine velvet bolster at the head and a plaid throw at the foot. It faces the fire.
  { const cx=27.42, cz=6.62, tilt=.12, g=G(cx,0,cz,-Math.PI/2+tilt), L=1.8, D=.72;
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
      rbox(.34,.05,.6,.02,t,.66,.45,.02,g).rotation.y=.12; }
    const si=seatAt(cx-.05,cz-.15,faceYaw(-Math.cos(tilt),Math.sin(tilt)),'chaise',NT('kissa.seat2',0),{x:26.72,z:6.6}); pick(g,si);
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
  { const x=27.42, z=7.98, g=G(x,0,z); Cy(.28,.28,.035,WAL.H,0,.7,0,g,36); const ring=new THREE.Mesh(new THREE.TorusGeometry(.24,.004,4,48),brass); ring.rotation.x=Math.PI/2; ring.position.y=.718; g.add(ring);
    Cy(.27,.25,.06,WALD.H,0,.65,0,g,36); Lt([[.06,.02],[.05,.1],[.035,.2],[.05,.32],[.03,.45],[.04,.58],[.06,.62]],WALD.V,0,0,0,g,16);
    for(let i=0;i<3;i++){ const a=i/3*Math.PI*2; tube([[0,.12,0],[Math.cos(a)*.12,.08,Math.sin(a)*.12],[Math.cos(a)*.22,.02,Math.sin(a)*.22],[Math.cos(a)*.25,.03,Math.sin(a)*.25]],.02,WALD.H,g,14,6); }
    classicCup(scene,x+.1,.72,z-.08,{scale:1});
    { const b=G(x-.08,.718,z+.06,.4); B(.2,.05,.13,mat(0x6a3a1e,.4),0,.025,0,b); B(.2,.012,.13,new THREE.MeshStandardMaterial({roughness:.5,map:textCanvas(128,96,(c,w,h)=>{ c.fillStyle='#5a2e16'; c.fillRect(0,0,w,h); c.fillStyle='#e8d8a8'; c.fillRect(20,20,w-40,h-40); c.fillStyle='#a82820'; c.fillRect(28,30,w-56,8); c.fillStyle='#2a4a2a'; c.fillRect(28,52,w-56,14); })}),0,.056,0,b); }
    Lt([[0,0],[.06,0],[.065,.02],[.05,.025],[0,.02]],glassTint,x+.1,.718,z+.1,scene,20); { const cg=new THREE.Mesh(new THREE.CylinderGeometry(.007,.007,.11,8),mat(0x5a3418,.8)); cg.rotation.z=Math.PI/2; cg.position.set(x+.12,.745,z+.1); scene.add(cg); }
    OB(x-.3,x+.3,z-.3,z+.3); pendant(x,z,1.75,.17,4,5.5); }
  // the lamp table beside the reading chair, between it and the chaise's head
  { const x=26.66, z=5.06, g=G(x,0,z); Cy(.2,.2,.03,WAL.H,0,.64,0,g,28); Lt([[.04,0],[.03,.1],[.022,.3],[.03,.48],[.04,.62]],WALD.V,0,0,0,g,14); Cy(.16,.18,.03,WALD.H,0,.015,0,g,24); Cy(.14,.14,.015,WALD.H,0,.24,0,g,24);
    for(let i=0;i<2;i++) B(.16-i*.02,.03,.11,mat([0x6a1e22,0x2a3a5a][i],.6),0,.255+i*.03,0,g);
    tableLamp(x,.655,z,6); OB(x-.21,x+.21,z-.21,z+.21); }
  rug(27.3,6.85,2.0,2.8,persian('#6a1e22','#1e2a3e','#d8b070'));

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
    { Cy(.045,.045,.014,brass,-.22,L2+.01,-.05,Rt,24); const f=new THREE.Mesh(new THREE.CircleGeometry(.038,24),mat(0xf4ecd8,.4)); f.rotation.x=-Math.PI/2; f.position.set(-.22,L2+.018,-.05); Rt.add(f); }
    Lt([[0,0],[.03,0],[.032,.02],[.018,.05],[.026,.09],[.02,.13],[0,.14]],mat(0x1a3a2a,.25),.18,L2,0,Rt,16);
    OB(30.2,33.34,14.46,14.92); }
  // the long-case clock between them: Taipei time on an enamel dial, the pendulum swinging behind a glass door
  { const g=G(31.76,0,14.76,Math.PI);
    rbox(.52,.36,.3,.012,WALD.H,0,.18,0,g); rbox(.56,.04,.33,.01,WAL.H,0,.38,0,g);
    B(.38,1.02,.24,WALD.H,0,.9,0,g); rbox(.26,.66,.012,.004,WAL.H,0,.94,.125,g); B(.2,.58,.006,glass,0,.94,.134,g);
    rbox(.5,.06,.32,.012,WAL.H,0,1.43,0,g); B(.46,.5,.28,WALD.H,0,1.7,0,g);
    const arch=new THREE.Shape(); arch.moveTo(-.25,0); arch.lineTo(.25,0); arch.lineTo(.25,.06); arch.quadraticCurveTo(.2,.2,0,.2); arch.quadraticCurveTo(-.2,.2,-.25,.06); arch.closePath(); ext(arch,.3,WALD.H,g).position.set(0,1.95,0);
    for(const x of [-.22,0,.22]) Lt([[0,0],[.025,0],[.03,.03],[.015,.06],[.02,.08],[0,.11]],brass,x,x?2.0:2.15,.05,g,14);
    for(const s of [-1,1]) Lt([[.02,0],[.028,.04],[.022,.4],[.03,.44],[.02,.46]],brass,s*.2,1.47,.13,g,12);
    const dial=new THREE.Mesh(new THREE.CircleGeometry(.15,40),new THREE.MeshStandardMaterial({roughness:.45,map:textCanvas(256,256,(c,w,h)=>{ c.fillStyle='#f3ead4'; c.fillRect(0,0,w,h); c.strokeStyle='#2a1c10'; c.lineWidth=3; c.beginPath(); c.arc(w/2,h/2,120,0,7); c.stroke(); c.beginPath(); c.arc(w/2,h/2,92,0,7); c.stroke();
      c.fillStyle='#1a120c'; c.font='bold 26px serif'; c.textAlign='center'; c.textBaseline='middle'; const N=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']; for(let i=0;i<12;i++){ const a=i/12*Math.PI*2; c.save(); c.translate(w/2+Math.sin(a)*106,h/2-Math.cos(a)*106); c.rotate(a); c.fillText(N[i],0,0); c.restore(); }
      for(let i=0;i<60;i++){ const a=i/60*Math.PI*2; c.fillRect(w/2+Math.sin(a)*121-1,h/2-Math.cos(a)*121-1,2,2); } })}));
    dial.position.set(0,1.72,.142); g.add(dial); const bez=new THREE.Mesh(new THREE.TorusGeometry(.152,.01,8,40),brass); bez.position.set(0,1.72,.142); g.add(bez);
    const handM=mat(0x0e0a08,.4), hand=(len,wd)=>{ const p=G(0,1.72,.148,0,g); const m=new THREE.Mesh(new THREE.BoxGeometry(wd,len,.004),handM); m.position.y=len/2-.02; p.add(m); return p; };
    const hh=hand(.09,.012), mh=hand(.13,.007), pend=G(0,1.3,.07,0,g); Cy(.004,.004,.42,brass,0,-.21,0,pend,6); Cy(.065,.065,.012,brass,0,-.44,0,pend,24).rotation.x=Math.PI/2;
    ZL_DYN.push(hh,mh,pend); KISSA.clock={hh,mh,pend};
    ZL_ANIM.push(()=>{ const T=taipeiNow(); hh.rotation.z=-(T.min%720)/720*Math.PI*2; mh.rotation.z=-(T.min%60)/60*Math.PI*2; pend.rotation.z=Math.sin(performance.now()/1000*Math.PI)*.07; }); }
  // the chess table: an inlaid board, a turned pedestal on four splayed feet; the game just begun (1.e4 e5 2.Nf3)
  { const cx=31.76, cz=12.78, g=G(cx,0,cz);
    rbox(.66,.035,.66,.012,WALD.H,0,.725,0,g); B(.58,.08,.58,WALD.H,0,.665,0,g); for(const rz of [.295,-.295]) Sp(.012,brass,0,.665,rz,g,8,6);
    Lt([[.06,.12],[.07,.16],[.045,.24],[.06,.34],[.04,.46],[.05,.56],[.07,.62]],WALD.V,0,0,0,g,18);
    for(let i=0;i<4;i++){ const a=i/4*Math.PI*2+Math.PI/4, c=Math.cos(a), s=Math.sin(a); tube([[0,.16,0],[c*.12,.12,s*.12],[c*.25,.04,s*.25],[c*.29,.03,s*.29]],.022,WALD.H,g,14,6); Sp(.02,brass,c*.29,.02,s*.29,g,8,6); }
    const light=mat(0xd8b884,.4), dark=mat(0x4a2a16,.4), sq=.055, top=.744;
    for(let f=0;f<8;f++) for(let r=0;r<8;r++) B(sq,.004,sq,(f+r)%2?light:dark,.1925-f*sq,top,-.1925+r*sq,g);
    for(const [w,d,x,z] of [[8*sq+.02,.006,0,4*sq+.007],[8*sq+.02,.006,0,-4*sq-.007],[.006,8*sq+.02,4*sq+.007,0],[.006,8*sq+.02,-4*sq-.007,0]]) B(w,.003,d,brass,x,top,z,g);
    const prof={p:[[0,0],[.017,0],[.017,.004],[.012,.008],[.008,.012],[.005,.024],[.01,.027],[.005,.029],[0,.03]],
      r:[[0,0],[.019,0],[.019,.005],[.014,.01],[.012,.038],[.016,.041],[.016,.052],[0,.052]],
      n:[[0,0],[.019,0],[.019,.005],[.014,.01],[.011,.022],[.015,.025],[0,.025]],
      b:[[0,0],[.018,0],[.018,.005],[.012,.01],[.007,.032],[.012,.035],[.007,.038],[.011,.048],[.008,.056],[.003,.062],[0,.064]],
      q:[[0,0],[.02,0],[.02,.005],[.014,.01],[.008,.042],[.014,.046],[.009,.05],[.014,.064],[.01,.066],[0,.068]],
      k:[[0,0],[.02,0],[.02,.005],[.014,.01],[.008,.046],[.014,.05],[.009,.054],[.013,.068],[0,.07]]};
    const piece=(t,f,r,black)=>{ const x=.1925-f*sq, z=-.1925+r*sq, y=top+.002, m=black?ebony:ivory; Lt(prof[t],m,x,y,z,g,14);
      if(t==='p') Sp(.009,m,x,y+.036,z,g,10,8);
      if(t==='r') for(let i=0;i<4;i++){ const a=i/4*Math.PI*2; B(.007,.008,.007,m,x+Math.cos(a)*.011,y+.056,z+Math.sin(a)*.011,g); }
      if(t==='n'){ const fw=black?-1:1; B(.014,.032,.02,m,x,y+.04,z+fw*.002,g).rotation.x=fw*.25; B(.013,.013,.026,m,x,y+.055,z+fw*.009,g).rotation.x=fw*.35; for(const s of [-1,1]) B(.004,.01,.006,m,x+s*.004,y+.064,z-fw*.002,g); }
      if(t==='b') Sp(.004,m,x,y+.066,z,g,6,5);
      if(t==='q'){ for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; Sp(.003,m,x+Math.cos(a)*.011,y+.069,z+Math.sin(a)*.011,g,5,4); } Sp(.005,m,x,y+.072,z,g,6,5); }
      if(t==='k'){ B(.004,.018,.004,m,x,y+.078,z,g); B(.012,.004,.004,m,x,y+.081,z,g); } };
    const back=['r','n','b','q','k','b','n','r'];
    for(let f=0;f<8;f++){ if(f!==6) piece(back[f],f,0,0); piece(back[f],f,7,1); piece('p',f,f===4?3:1,0); piece('p',f,f===4?4:6,1); }
    piece('n',5,2,0);
    OB(cx-.34,cx+.34,cz-.34,cz+.34); pendant(cx,cz,1.62,.18,1,5.5); }
  // two Thonet chairs with cane seats, either side of the board
  function thonet(x,z,ry,si){ const g=G(x,0,z,ry);
    Cy(.2,.19,.035,WALD.H,0,.45,0,g,28); Cy(.175,.175,.006,M.rattan,0,.47,0,g,28);
    for(const s of [-1,1]) tube([[s*.15,.44,.12],[s*.16,.2,.14],[s*.17,0,.16]],.015,WALD.H,g,8,6);
    for(const s of [-1,1]) tube([[s*.15,0,-.2],[s*.14,.25,-.16],[s*.14,.45,-.15],[s*.16,.7,-.2],[s*.13,.88,-.23],[s*.07,.94,-.23]],.016,WALD.H,g,24,6);
    tube([[-.08,.94,-.23],[0,.955,-.23],[.08,.94,-.23]],.016,WALD.H,g,8,6);
    tube([[-.11,.48,-.16],[-.13,.66,-.2],[0,.78,-.22],[.13,.66,-.2],[.11,.48,-.16]],.012,WALD.H,g,20,6);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.16,.01,6,28),WALD.H); ring.rotation.x=Math.PI/2; ring.position.set(0,.2,-.02); g.add(ring);
    pick(g,si); OB(x-.22,x+.22,z-.24,z+.24); }
  { const cx=31.76; KISSA.chessSeats=[seatAt(cx,12.14,Math.PI,'chess',NT('kissa.seat2',1),{x:cx,z:11.6}),seatAt(cx,13.42,0,'chess',NT('kissa.seat2',1),{x:cx,z:13.96})];
    thonet(cx,12.14,0,KISSA.chessSeats[0]); thonet(cx,13.42,Math.PI,KISSA.chessSeats[1]);
    KISSA.watchSeat=seatAt(32.42,12.78,Math.PI/2,'chesswatch',NT('kissa.seat3',1),{x:32.45,z:13.9}); thonet(32.42,12.78,-Math.PI/2,KISSA.watchSeat); }
  rug(31.76,12.78,2.1,2.2,persian('#1e2a44','#6a1e22','#d8b070'));
  // the console on the east wall: a stained-glass lamp, a globe, books and a vase; a painting above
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
    const sis=[-.64,0,.64].map(dx=>seatAt(cx+dx,cz+.05,Math.PI,'kissa',NT('kissa.seat',1),{x:cx+dx*.6,z:7.05}));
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
  rug(31.68,6.0,2.9,2.5,(c,w,h)=>{ c.fillStyle='#24182c'; c.fillRect(0,0,w,h); c.strokeStyle='#c8a050'; c.lineWidth=5; c.strokeRect(14,14,w-28,h-28); c.lineWidth=2; c.strokeRect(28,28,w-56,h-56);
    c.fillStyle='rgba(200,160,80,.12)'; for(let y=50;y<h-40;y+=44) for(let x=50;x<w-40;x+=44){ c.beginPath(); c.moveTo(x,y-14); c.quadraticCurveTo(x+12,y,x,y+14); c.quadraticCurveTo(x-12,y,x,y-14); c.fill(); } });
  floorLamp(30.36,5.05,0xd8b0a0); floorLamp(33.12,7.04,0xd8b0a0);
  painting(33.355,1.72,6.835,-Math.PI/2,.62,.48,1);

  /* ================= 東門：兩盆觀音棕竹；門閂靠牆立 ================= */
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
  rhapis(33.06,11.32,.3); rhapis(33.06,8.28,1.1);
  // both main doors' bars, which used to lie on the floor along the wall, now stand leaning beside the south frame (z ≈ 8.7)
  const leanBar=(key,side)=>{ const d=DOORS[key]; if(!(d&&d.bar&&d.pose)) return; const base=d.pose;
    d.pose=function(dd){ base.call(this,dd); const t=dd.barK, b=dd.bar, Rx=side*1.1, Ry=.75, Rz=-.22; b.position.set(Rx*(1-t),Ry+(1.2-Ry)*t,Rz+(-.27-Rz)*t); b.rotation.z=side*(Math.PI/2-.06)*(1-t); }; d.pose(d); };
  leanBar('d20',-1); leanBar('d23',1);

  /* ================= 中央：彩色玻璃穹頂吊燈 ================= */
  { const x=29.4, z=9.8, y=2.72, g=G(x,y,z), r=.5;
    Lt([[r,0],[r*.99,.03],[r*.9,.14],[r*.72,.26],[r*.45,.34],[r*.2,.38],[0,.39]],glassLamp(6,24,2),0,0,0,g,48);
    for(const yy of [0,.14]){ const t=new THREE.Mesh(new THREE.TorusGeometry(yy?r*.9:r,.012,8,64),brass); t.rotation.x=Math.PI/2; t.position.y=yy; g.add(t); }
    for(let i=0;i<48;i++){ const a=i/48*Math.PI*2; for(let k=0;k<3;k++) Sp(.009,glassTint,Math.cos(a)*r,-.03-k*.025,Math.sin(a)*r,g,6,4); }
    Lt([[0,.37],[.12,.37],[.1,.42],[.06,.46],[.04,.52],[.05,.56],[0,.6]],brass,0,0,0,g,20);
    for(const [dx,dz] of [[0,0],[.15,0],[-.075,.13],[-.075,-.13]]) Sp(.04,bulb,dx,.12,dz,g);
    const top=ceilAt(x,z)-y; for(let yy=.62;yy<top-.04;yy+=.07){ const l=new THREE.Mesh(new THREE.TorusGeometry(.016,.005,5,10),brassD); l.scale.y=1.6; l.rotation.y=(Math.round(yy/.07)%2)?Math.PI/2:0; l.position.y=yy; g.add(l); }
    Cy(.08,.11,.05,brass,0,top-.025,0,g,20);
    softLight(x,y,z,16,10); }
}
// {% endraw %}

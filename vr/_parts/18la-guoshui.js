// {% raw %}
/* ================= 二進的兩間過水：製茶室、廁所與貓房 =================
   兩間都照「還沒對調」的座標寫（製茶室 z 15.17–23.6、廁所與貓房 z -4.0–4.43），整組放進 TURN，繞南廳中心（9.8, 9.8）轉半圈，就到對面那間；OB、addSeat、貓的地點、鏡子也跟著換算。
   所以實際上製茶室在 z -4.0–4.43（門 dprep），廁所與貓房在 z 15.17–23.6（門 dstore）。要再對調，把 SWAP 改成 false，並把貓洞、焙茶機、燈區、傭人的地點換回來。
   製茶室（程式裡叫 store）：頭家許龍江的製茶室。照做茶的順序：進門左手兩座萎凋架（竹笳藶），再過去是浪菁機；右手焙籠、焙茶機（18l-nanting.js）、
   揉捻機、瓦斯炒菁機；窗下揀茶。茶葉都裝在竹編的柑仔裡。浪菁機、炒菁機、揉捻機點了會轉一陣子。
   廁所與貓房（程式裡叫 prep）：進門是前室，左右兩扇門。x 小於 10.55 的那邊是廁所，洗手台、烘手機、擦手巾在外間，裡頭一個小便斗、一間獨立的免治馬桶，風格放柔：灰泥牆、淡青磁磚、圓角、和紙燈；
   其餘 L 形是貓房，和前室一樣不另做內裝，就是三合院原本的磚牆、樑、紅地磚，傢俱用宅裡的木色、竹編和藍布。
   貓從南廳牆腳的貓洞（CAT_HOLE，02-compound-lights.js）進前室，再鑽貓房門下的小門；牠們可以待的地方列在 CAT_SPOTS，18n-cats.js 會拿去用。
   廁所的門、馬桶、竹筒和鏡子登記在 WC（12-kitchen-dining.js），動作在 16-talk.js。說明文字在後台 texts 的 gs…。 */
const CAT_SPOTS=[];   // {x,z,h 離地,ap:[起跳 x,z],via:[[x,z,h]…] 中途踩的幾階,poses,yaw,high,sec 待幾秒,far 不急著去}
{ const world=scene, wOB=OB, wSeat=addSeat, SWAP=true, TURN=new THREE.Group(), turnX=v=>SWAP?19.6-v:v, turnA=a=>SWAP?a+Math.PI:a; if(SWAP){ TURN.position.set(19.6,0,19.6); TURN.rotation.y=Math.PI; } world.add(TURN); TURN.updateMatrixWorld(true);
{ const scene=TURN, OB=(a,b,c,d)=>SWAP?wOB(turnX(b),turnX(a),turnX(d),turnX(c)):wOB(a,b,c,d), addSeat=(x,z,yaw,...r)=>wSeat(turnX(x),turnX(z),turnA(yaw),...r);
  for(const [key,title,body] of [
    ['gswither','萎凋架','採回來的茶菁攤在竹笳藶上，一層一層插進架子，讓水分慢慢走掉。'],
    ['gsdrum','浪菁機','竹編的滾筒，慢慢轉，讓葉緣互相碰撞，香氣就出來了。'],
    ['gspan','炒菁機','瓦斯燒熱滾筒，把茶菁炒熟，發酵到這裡停住。'],
    ['gsroll','揉捻機','炒好的葉子放進桶裡壓著轉，揉出茶汁，葉子捲成條。'],
    ['gsbake','焙籠','竹編的焙籠架在炭火上，茶葉放中間那層，慢火焙。'],
    ['gskam','柑仔','竹編的柑仔，裝茶葉用。淺的攤著晾，深的收著等焙。'],
    ['gspick','揀茶','坐在窗下，把茶梗和黃片一根一根揀出來。'],
    ['gstree','貓跳臺','柱子纏劍麻繩，可以磨爪子，一階一階跳上去，最高那格是牠們的瞭望台。'],
    ['gslitter','貓砂盆','三個分開放，每天早晚鏟。'],
    ['gsnest','貓窩','竹籃鋪軟墊，隨牠們挑。'],
    ['gsbowl','貓的碗','一碗飼料，一碗水，離砂盆遠遠的。']]) if(!VRT[key]||!String(VRT[key].body||'').trim()) VRT[key]={key,title,body};
  const m=(c,r=.6,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r},o));
  const sh=o=>{ o.castShadow=true; o.receiveShadow=true; return o; };
  const B=(w,h,d,mt,x,y,z,g=scene)=>sh(box(w,h,d,mt,x,y,z,g));
  const C=(r1,r2,h,mt,x,y,z,g=scene,s=16)=>{ const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,s),mt); o.position.set(x,y,z); g.add(o); return sh(o); };
  const L=(pts,mt,x,y,z,g=scene,s=32)=>{ const o=lathe(pts,mt,s); o.position.set(x,y,z); g.add(o); return sh(o); };
  const mound=(pts,mt,x,y,z,g=scene,s=32)=>L([...pts].reverse(),mt,x,y,z,g,s);   // 朝上的面：茶堆、軟墊（從外往中間畫，面才朝上）
  const heap=(rx,ry,rz,mt,x,y,z,g=scene)=>{ const o=new THREE.Mesh(new THREE.SphereGeometry(1,24,8,0,Math.PI*2,0,Math.PI/2),mt); o.scale.set(rx,ry,rz); o.position.set(x,y,z); g.add(o); return sh(o); };
  const ring=(r,t,mt,x,y,z,g=scene,s=36)=>{ const o=new THREE.Mesh(new THREE.TorusGeometry(r,t,6,s),mt); o.rotation.x=Math.PI/2; o.position.set(x,y,z); g.add(o); return sh(o); };
  const disc=(r,mt,x,y,z,g=scene,s=32)=>{ const o=new THREE.Mesh(new THREE.CircleGeometry(r,s),mt); o.rotation.x=-Math.PI/2; o.position.set(x,y,z); g.add(o); o.receiveShadow=true; return o; };
  const tube=(pts,r,mt,g=scene,seg=20)=>{ const o=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),seg,r,8,false),mt); g.add(o); return sh(o); };
  const grp=(x,z,yaw=0,y=0,p=scene)=>{ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=yaw; p.add(g); return g; };
  const HITM=new THREE.MeshBasicMaterial({visible:false}), hit=(t,w,h,d,x,y,z)=>{ const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),HITM); o.position.set(x,y,z); o.userData={type:t}; scene.add(o); pickables.push(o); };
  const X0=7.79, X1=11.81, XM=(X0+X1)/2;

  /* ---- 竹編：一條壓一條的篾片；茶葉 */
  const weave=(base,seed)=>ctex(256,256,(g,w,h)=>{ const R=rnd(seed), n=16, s=w/n; g.fillStyle='#5e4320'; g.fillRect(0,0,w,h);
    for(let i=0;i<n;i++) for(let j=0;j<n;j++){ const up=(i+j)%2, x=i*s, y=j*s; g.fillStyle=shade(base,(R()-.5)*.10+(up?.02:-.03)); if(up) g.fillRect(x-1,y+1.4,s+2,s-2.8); else g.fillRect(x+1.4,y-1,s-2.8,s+2);
      g.fillStyle='rgba(255,236,190,.18)'; if(up) g.fillRect(x,y+3,s,1.5); else g.fillRect(x+3,y,1.5,s); g.fillStyle='rgba(50,30,8,.28)'; if(up){ g.fillRect(x,y,1.6,s); g.fillRect(x+s-1.6,y,1.6,s); } else { g.fillRect(x,y,s,1.6); g.fillRect(x,y+s-1.6,s,1.6); } } });
  const wvT=weave('#c39a5a',811), wv=(u,v,c=0xffffff)=>m(c,.72,{map:texRep(wvT,u,v),side:THREE.DoubleSide});
  const wvDisc=wv(5,5), wvRim=wv(16,.6), wvSmall=wv(9,.6), wvDeep=wv(9,3), wvDk=wv(9,3,0xb98a55), cane=m(0xa87c42,.65), caneD=m(0x7d5a2c,.7);
  const leafTex=(cols,seed,lw,lh,n)=>ctex(256,256,(g,w,h)=>{ const R=rnd(seed); g.fillStyle=cols[0]; g.fillRect(0,0,w,h); for(let i=0;i<n;i++){ g.save(); g.translate(R()*w,R()*h); g.rotate(R()*6.3); g.fillStyle=shade(cols[Math.floor(R()*cols.length)],(R()-.5)*.09); g.beginPath(); g.ellipse(0,0,lw*(.6+R()*.8),lh*(.6+R()*.7),0,0,Math.PI*2); g.fill(); g.strokeStyle='rgba(20,24,8,.25)'; g.lineWidth=1; g.beginPath(); g.moveTo(-lw,0); g.lineTo(lw,0); g.stroke(); g.restore(); } });
  const freshM=m(0xffffff,.8,{map:leafTex(['#4f6a2c','#5f7c34','#6d8a40','#7c9548','#456026'],821,15,6,620)}), teaM=m(0xffffff,.9,{map:leafTex(['#2b2a1c','#38351f','#443e26','#232417','#51452a'],823,5,3.6,2600)});
  const FRESH=[], BALLS=[];   // 散在表面的葉子和茶粒：[x,y,z,半徑,幾片,隆起]
  // 淺的柑仔：平底、斜邊、兩道篾圈；fill 1 茶菁、2 毛茶
  function kam(x,y,z,r,h=.07,fill=0,g=null,n=0){ const q=g||grp(x,z,0,y), u=.02; disc(r-.02,wvDisc,0,u*.4,0,q); L([[r-.02,.004],[r,h*.6],[r+.012,h]],r>.4?wvRim:wvSmall,0,0,0,q,40); ring(r+.012,.009,cane,0,h,0,q,40); ring(r+.002,.006,caneD,0,h*.55,0,q,40); ring(r-.015,.007,caneD,0,.008,0,q,40);
    if(fill){ const e=h*(fill===1?.75:.55); mound([[0,e+.028],[r*.35,e+.022],[r*.7,e+.006],[r-.03,e-.012],[r-.012,e-.03]],fill===1?freshM:teaM,0,0,0,q,36); if(n) (fill===1?FRESH:BALLS).push([x,y+e,z,r-.05,n,.028]); } return q; }
  // 深的茶簍：收口的竹簍，兩個提耳
  function deep(x,z,r,h,fill=2,mt=wvDeep,y=0){ const q=grp(x,z,x*3+z,y); L([[0,.006],[r*.80,.006],[r*.86,.02],[r*1.0,h*.55],[r*.93,h*.92],[r*.95,h]],mt,0,0,0,q,36); for(const [rr,hh] of [[r*.96,h],[r*1.01,h*.55],[r*.85,.014]]) ring(rr,.011,cane,0,hh,0,q,36);
    for(const e of [-1,1]) tube([[-.07,h-.02,e*r*.93],[-.05,h+.06,e*r*.99],[.05,h+.06,e*r*.99],[.07,h-.02,e*r*.93]],.009,caneD,q,14);
    if(fill){ mound([[0,h*.86],[r*.5,h*.84],[r*.92,h*.78]],fill===1?freshM:teaM,0,0,0,q,28); (fill===1?FRESH:BALLS).push([x,y+h*.81,z,r*.84,fill===1?40:150,h*.05]); } return q; }

  /* ---- 三合院原本的牆：紅磚牆裙以上刷白，跟南廳同一種做法。ends：[z,洞左,洞右,洞底,洞頂,墊片深]；roofY 是屋頂下緣的高度 */
  const lime=(u,v)=>m(0xfff8ea,.93,{map:texRep(T.white,u,v)}), woodD=m(0x4a3020,.6), roofY=x=>3.5+1.05*Math.pow(1-Math.abs((x-XM)/(XM-X0))*.93,1.26);
  const limeWalls=(Z0,Z1,ends)=>{ for(const [x,s] of [[X0,1],[X1,-1]]){ B(.02,2.6,Z1-Z0+.1,lime(4,1.3),x+s*.01,2.22,(Z0+Z1)/2); B(.035,.045,Z1-Z0+.1,woodD,x+s*.018,.915,(Z0+Z1)/2); }
    for(const [z,a,b,y0,y1,pad] of ends){ const sp=new THREE.Shape(), low=y0>.95, h=new THREE.Path(); sp.moveTo(X0,.92); if(!low){ sp.lineTo(a,.92); sp.lineTo(a,y1); sp.lineTo(b,y1); sp.lineTo(b,.92); } sp.lineTo(X1,.92); for(let k=0;k<=20;k++){ const x=XM+(1-2*k/20)*(XM-X0); sp.lineTo(x,roofY(x)); } sp.closePath();
      if(low){ h.moveTo(a,y0); h.lineTo(a,y1); h.lineTo(b,y1); h.lineTo(b,y0); h.closePath(); sp.holes.push(h); } const w=new THREE.Mesh(new THREE.ExtrudeGeometry(sp,{depth:.02,bevelEnabled:false}),lime(.5,.5)); w.position.z=z; w.receiveShadow=true; scene.add(w); for(const x of [a,b]) B(.08,3.95-y1,.012,lime(.1,.5),x,(3.95+y1)/2,z+pad); } };   // 後面墊一片，窗角門角的接縫才不透磚
  const pendant=(x,z,shade)=>{ C(.006,.006,1.1,m(0x25221f,.55),x,3.35,z,scene,6); L([[.03,.16],[.05,.13],[.19,0]],shade,x,2.68,z); const b=new THREE.Mesh(new THREE.SphereGeometry(.05,14,10),m(0xfff1d6,.5,{emissive:0xffdca6,emissiveIntensity:.9})); b.position.set(x,2.73,z); scene.add(b); };

  /* ================= 製茶室 ================= */
  { const Z0=15.17, Z1=23.6, wood=m(0xffffff,.6,{map:texRep(T.cypress,1,1),color:0xc79a6a});
    const st=m(0xb9b5aa,.42,{metalness:.25}), st2=m(0x8d8a82,.4,{metalness:.55}), iron=m(0x4d5a52,.6,{metalness:.2}), blk=m(0x25221f,.55), red=m(0x8a2f25,.45), dkIn=m(0x5a564e,.45,{metalness:.5,side:THREE.DoubleSide});
    limeWalls(Z0,Z1,[[Z1-.02,8.89,10.71,1.0,2.5,.012],[Z0,9.07,10.53,.92,2.83,.008]]);
    // 兩盞搪瓷工作燈
    for(const z of [17.6,21.4]) pendant(XM,z,m(0x3d5648,.4,{side:THREE.DoubleSide}));

    // ---- 萎凋架：角鐵架，每座七層，一層一片直徑一公尺的竹笳藶
    { const W=1.08, D=1.0, RX=X1-.03-D/2; for(const [k,zc] of [[0,16.22],[1,17.38]]){ const q=grp(RX,zc); for(const a of [-1,1]) for(const b of [-1,1]) B(.035,2.02,.035,iron,a*(D/2-.02),1.01,b*(W/2-.02),q); for(const a of [-1,1]){ B(D,.03,.03,iron,0,2.0,a*(W/2-.02),q); B(.03,.03,W,iron,a*(D/2-.02),2.0,0,q); B(.03,.03,W,iron,a*(D/2-.02),.12,0,q); }
        for(let i=0;i<7;i++){ const y=.24+i*.255; for(const b of [-1,1]) B(D,.022,.028,iron,0,y,b*(W/2-.05),q); const out=k===0&&i===3?.16:k===1&&i===4?.1:0; kam(RX-out,y+.012,zc,.485,.045,i===6&&k?0:1,null,i>1?46:20); } }
      OB(RX-D/2,X1,15.68,17.92); hit('gswither',D,2.05,2.26,RX,1.03,16.8); }

    // ---- 浪菁機：竹編滾筒架在四個輪子上，馬達在一頭
    const GS={}; { const cx=11.28, zc=19.42, r=.4, len=1.6, y=.92, spin=grp(cx,zc,0,y); ZL_DYN.push(spin);
      const dr=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,40,1,true),wv(11,7)); dr.rotation.x=Math.PI/2; spin.add(sh(dr)); for(const z of [-len/2,-len/4,0,len/4,len/2]){ const o=new THREE.Mesh(new THREE.TorusGeometry(r+.006,Math.abs(z)>.7?.022:.013,6,40),Math.abs(z)>.7?st2:cane); o.position.z=z; spin.add(sh(o)); }
      for(let i=0;i<8;i++){ const a=i*Math.PI/4; B(.03,.03,len,cane,Math.cos(a)*(r+.008),Math.sin(a)*(r+.008),0,spin).rotation.z=a; } for(const e of [-1,1]) for(let i=0;i<3;i++){ const o=B(r*2,.03,.02,st2,0,0,e*(len/2-.01),spin); o.rotation.z=i*Math.PI/3; }
      B(.02,.3,.5,cane,r+.022,0,.1,spin); B(.03,.05,.12,blk,r+.036,.1,.1,spin);   // 投料的小門
      heap(.24,.13,len/2-.06,freshM,cx-.02,y-r+.06,zc);
      C(.022,.022,len+.36,st2,cx,y,zc).rotation.x=Math.PI/2; for(const e of [-1,1]){ const z=zc+e*(len/2+.12); for(const a of [-1,1]){ const p=B(.05,1.0,.05,iron,cx+a*.2,.46,z); p.rotation.z=a*.36; } B(.62,.05,.05,iron,cx,.18,z); B(.12,.1,.08,iron,cx,y,z); } for(const a of [-1,1]) B(.05,.05,len+.24,iron,cx+a*.33,.1,zc);
      B(.3,.24,.24,m(0x3f6b58,.5),cx+.1,.3,zc-len/2-.02); C(.09,.09,.05,blk,cx+.1,.3,zc-len/2-.16).rotation.x=Math.PI/2; B(.12,.2,.06,st,cx-.24,1.08,zc-len/2-.12); C(.016,.016,.02,red,cx-.24,1.12,zc-len/2-.155).rotation.x=Math.PI/2;
      kam(cx-.02,.13,zc+.15,.36,.07,1,null,30); GS.gsdrum={g:spin,until:0,v:0,max:1.5}; OB(cx-.43,X1,zc-len/2-.2,zc+len/2+.17); hit('gsdrum',.9,1.35,len+.4,cx,.7,zc); }

    // ---- 揀茶：窗下一張長桌、兩張竹凳，桌上大柑仔；牆上掛著空的
    { const tx=9.72, tz=23.27, w=1.7; B(w,.045,.62,wood,tx,.72,tz); B(w-.1,.07,.52,woodD,tx,.665,tz); for(const a of [-1,1]) for(const b of [-1,1]) B(.06,.7,.06,woodD,tx+a*(w/2-.08),.35,tz+b*.23); OB(tx-w/2,tx+w/2,tz-.31,Z1);
      kam(tx-.45,.745,tz-.01,.3,.06,2,null,260); kam(tx+.28,.745,tz-.03,.27,.055,2,null,200); kam(tx+.68,.745,tz+.12,.12,.04,2,null,30); hit('gspick',w,.3,.62,tx,.85,tz);
      for(const x of [tx-.42,tx+.34]){ const z=22.68; L([[0,.4],[.15,.4],[.165,.385],[.155,.36]],wvSmall,x,0,z); disc(.15,wvDisc,x,.402,z); for(let i=0;i<4;i++){ const a=i*Math.PI/2+.78, p=C(.013,.015,.38,cane,x+Math.cos(a)*.125,.19,z+Math.sin(a)*.125,scene,8); p.rotation.set(Math.sin(a)*.12,0,-Math.cos(a)*.12); } ring(.135,.008,caneD,x,.14,z); OB(x-.1,x+.1,z-.1,z+.1); }
      kam(11.13,.8,23.38,.17,.05,2,null,60);   // 矮櫃上，阿翔搬進來的兩箱茶旁邊
      for(const [z,y,r] of [[21.55,1.95,.36],[22.42,1.72,.3],[22.28,2.36,.22]]){ const q=grp(X1-.03,z,0,y); q.rotation.z=Math.PI/2; kam(0,0,0,r,.05,0,q); } }
    // ---- 茶簍與疊起來的柑仔，靠窗的角落
    deep(8.12,23.31,.25,.46,2); deep(8.1,22.76,.24,.42,2,wvDk); deep(8.58,23.1,.2,.36,1); for(let i=0;i<4;i++) kam(8.1,.004+i*.062,22.2,.3-i*.004,.06,i===3?2:0,null,i===3?240:0);
    OB(X0,8.42,21.88,Z1); OB(8.42,8.78,22.95,Z1); hit('gskam',.95,.6,1.75,8.25,.3,22.85);

    // ---- 炒菁機：不鏽鋼外殼、鐵滾筒，口朝走道；底下一排瓦斯火，煙管上屋頂
    { const x=8.4, z=21.05, y=1.02, r=.4; const jk=C(r+.07,r+.07,.86,st,x-.08,y,z,scene,36); jk.rotation.z=Math.PI/2; jk.geometry=new THREE.CylinderGeometry(r+.07,r+.07,.86,36,1,true); jk.material=m(0xb9b5aa,.42,{metalness:.25,side:THREE.DoubleSide});
      const back=C(r+.07,r+.07,.02,st,x-.5,y,z,scene,36); back.rotation.z=Math.PI/2; const lip=new THREE.Mesh(new THREE.RingGeometry(r-.06,r+.072,36),st); lip.rotation.y=Math.PI/2; lip.position.set(x+.352,y,z); scene.add(lip); for(const u of [-.42,.35]){ const o=new THREE.Mesh(new THREE.TorusGeometry(r+.072,.012,6,36),st2); o.rotation.y=Math.PI/2; o.position.set(x+u,y,z); scene.add(sh(o)); }
      const spin=grp(x-.08,z,0,y); ZL_DYN.push(spin); const inn=new THREE.Mesh(new THREE.CylinderGeometry(r-.05,r,.86,32,1,true),dkIn); inn.rotation.z=-Math.PI/2; spin.add(inn); for(let i=0;i<4;i++){ const a=i*Math.PI/2, f=B(.8,.05,.012,dkIn,0,Math.cos(a)*(r-.055),Math.sin(a)*(r-.055),spin); f.rotation.x=a; }
      const bk=new THREE.Mesh(new THREE.CircleGeometry(r,28),m(0x4a463f,.5)); bk.rotation.y=Math.PI/2; bk.position.set(x-.48,y,z); scene.add(bk); heap(.34,.12,.2,freshM,x-.06,y-r+.075,z); 
      for(const a of [-1,1]) for(const b of [-.42,.28]) B(.06,.5,.06,iron,x+b,.25,z+a*.36); B(.86,.3,.88,st,x-.08,.42,z); B(.6,.06,.02,blk,x-.08,.5,z-.45); const flame=m(0x2c4f86,.5,{emissive:0x4f8dff,emissiveIntensity:0}); for(let i=0;i<9;i++) B(.02,.04,.012,flame,x-.32+i*.06,.51,z-.462);
      B(.16,.3,.24,st,x-.3,.86,z-.58); B(.02,.12,.14,blk,x-.215,.92,z-.58); C(.022,.022,.02,red,x-.21,.8,z-.62).rotation.z=Math.PI/2; C(.022,.022,.02,m(0x3f7a50,.4),x-.21,.8,z-.54).rotation.z=Math.PI/2; C(.05,.05,.02,m(0xf0ece0,.3),x+.1,y+.485,z).rotation.x=0;
      C(.075,.075,2.4,st2,x-.32,2.6,z,scene,20); for(const h of [1.62,2.5,3.3]) ring(.08,.008,st,x-.32,h,z); tube([[X0+.02,.12,z+.2],[x-.4,.12,z+.2],[x-.3,.3,z+.1]],.014,m(0xc79a2c,.5),scene,14);
      B(.5,.03,.6,wood,x+.66,.3,z); for(const a of [-1,1]) for(const b of [-1,1]) B(.04,.29,.04,woodD,x+.66+a*.2,.145,z+b*.25); kam(x+.66,.316,z,.28,.07,1,null,60);   // 出菁時接在口下
      GS.gspan={g:spin,until:0,v:0,max:2.6,ax:'x',flame}; OB(X0,x+.92,z-.5,z+.5); hit('gspan',1.0,1.6,1.1,x-.05,.85,z); }

    // ---- 揉捻機（望月式）：圓盤上三支曲柄帶著桶子繞圈，桶蓋用手輪往下壓
    { const x=8.42, z=19.25, R=.46, y=.62, rib=m(0x9c8258,.55); L([[0,0],[.3,0],[R,.05],[R+.05,.1],[R+.05,.125],[R+.02,.125],[R-.03,.07],[.1,.035],[0,.035]],m(0xc4b79a,.5,{metalness:.1}),x,y,z,scene,48); for(let i=0;i<12;i++){ const a=i*Math.PI/6, o=B(.26,.014,.022,rib,x+Math.cos(a)*.25,y+.055,z+Math.sin(a)*.25); o.rotation.set(0,-a+.5,.06); }
      C(.13,.2,y,iron,x,y/2,z,scene,24); C(.3,.32,.05,iron,x,.025,z,scene,28); B(.26,.24,.3,m(0x3f6b58,.5),x-.36,.16,z-.2); const P=[]; for(let i=0;i<3;i++){ const a=i*Math.PI*2/3+.5, px=x+Math.cos(a)*.52, pz=z+Math.sin(a)*.52; C(.035,.045,.98,iron,px,.49,pz,scene,14); C(.05,.05,.03,st2,px,.99,pz); P.push([px,pz]); }
      const mv=grp(x,z,0,0); ZL_DYN.push(mv); const tub=L([[.2,.74],[.205,1.12],[.215,1.12],[.21,.74]],m(0xb99b5e,.4,{metalness:.35,side:THREE.DoubleSide}),0,0,0,mv,36); for(const h of [.76,.92,1.11]) ring(.212,.009,st2,0,h,0,mv); disc(.195,teaM,0,1.03,0,mv,24);
      ring(.235,.016,iron,0,1.0,0,mv); for(let i=0;i<3;i++){ const a=i*Math.PI*2/3+.5, o=B(.3,.03,.05,iron,Math.cos(a)*.38,1.0,Math.sin(a)*.38,mv); o.rotation.y=-a; C(.028,.028,.07,st2,Math.cos(a)*.52,1.02,Math.sin(a)*.52,mv,12); }
      for(const e of [-1,1]) C(.014,.014,.5,st2,e*.225,1.24,0,mv,10); B(.5,.035,.05,iron,0,1.48,0,mv); C(.014,.014,.4,st2,0,1.4,0,mv,10); C(.185,.185,.02,wood,0,1.19,0,mv,28); { const o=ring(.11,.011,red,0,1.6,0,mv,28); for(let i=0;i<2;i++) B(.21,.012,.014,red,0,1.6,0,mv).rotation.y=i*Math.PI/2; }
      GS.gsroll={g:mv,until:0,v:0,max:3.2,x,z,ph:0}; mv.position.set(x+.075,0,z); OB(X0,x+.56,z-.56,z+.56); hit('gsroll',1.1,1.65,1.1,x,.83,z);
      // 揉好的茶用布巾包成球
      const cloth=m(0xe7dfcc,.95); B(.5,.3,.42,woodD,8.07,.15,18.42); for(const [dx,dz,r] of [[-.1,-.06,.12],[.12,.07,.11]]){ const o=new THREE.Mesh(new THREE.SphereGeometry(r,18,14),cloth); o.scale.y=.86; o.position.set(8.07+dx,.3+r*.84,18.42+dz); scene.add(sh(o)); C(.018,.034,.05,cloth,8.07+dx,.3+r*1.72+.015,18.42+dz,scene,10); } OB(X0,8.32,18.2,18.66); }

    // ---- 焙籠：腰身收細的竹籠，坐在炭坑上
    { const br=mBrick(.9,.35); for(const z of [15.72,16.5]){ const x=8.2; C(.35,.37,.24,br,x,.12,z,scene,28); ring(.33,.025,m(0x8c5a44,.9),x,.24,z); const q=grp(x,z,z,.25); L([[.33,0],[.3,.12],[.255,.3],[.27,.42],[.33,.62],[.335,.64]],wv(12,5),0,0,0,q,40); for(const [r,h] of [[.335,.64],[.258,.3],[.332,.006]]) ring(r,.011,cane,0,h,0,q,40); mound([[0,.585],[.2,.57],[.31,.54]],teaM,0,0,0,q,32); BALLS.push([x,.25+.565,z,.28,230,.03]); }
      OB(X0,8.57,15.36,16.86); hit('gsbake',.75,.92,1.5,8.2,.46,16.11); }

    // ---- 散在表面的葉子與茶粒
    { const R=rnd(97), o=new THREE.Object3D(), c=new THREE.Color(), nF=FRESH.reduce((s,q)=>s+q[4],0), nB=BALLS.reduce((s,q)=>s+q[4],0);
      const lg=new THREE.BufferGeometry(); lg.setAttribute('position',new THREE.Float32BufferAttribute([-.035,0,0,-.008,.004,.012,-.008,.004,-.012,.014,.006,.010,.014,.006,-.010,.036,.0,0],3)); lg.setIndex([0,1,2,1,3,2,2,3,4,3,5,4]); lg.computeVertexNormals();
      const F=new THREE.InstancedMesh(lg,m(0xffffff,.7,{side:THREE.DoubleSide}),nF), G=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.0062,0),m(0xffffff,.85),nB);
      const lay=(M,L0,cols,flat)=>{ let i=0; for(const [x,y,z,r,n,up] of L0) for(let k=0;k<n;k++){ const a=R()*6.283, d=Math.sqrt(R())*r; o.position.set(x+Math.cos(a)*d,y+up*(1-d/r)+(flat?.006:.003)+R()*.006,z+Math.sin(a)*d); o.rotation.set((R()-.5)*(flat?.9:6),R()*6.283,(R()-.5)*(flat?.9:6)); const s=flat?.8+R()*.5:.7+R()*.8; o.scale.set(s,flat?s:s*.8,s); o.updateMatrix(); M.setMatrixAt(i,o.matrix); M.setColorAt(i,c.set(cols[Math.floor(R()*cols.length)])); i++; } M.castShadow=false; M.receiveShadow=true; scene.add(M); };
      lay(F,FRESH,['#5f7c34','#6f8d42','#83994c','#4d6a2a'],1); lay(G,BALLS,['#2e2d1c','#3d3921','#4c4529','#262718'],0); }

    // 點了就轉：慢慢起步，四十秒後慢慢停
    const say=window.__dThing; window.__dThing=t=>{ if(say) say(t); if(GS[t]) GS[t].until=performance.now()+40000; };
    let last=performance.now(); ZL_ANIM.push(()=>{ const now=performance.now(), dt=Math.min(.1,(now-last)/1000); last=now; for(const k in GS){ const Q=GS[k], on=now<Q.until; if(!on&&Q.v<.01) continue; Q.v+=((on?Q.max:0)-Q.v)*Math.min(1,dt*(on?.9:.7)); if(Q.ph!=null){ Q.ph+=Q.v*dt; Q.g.position.set(Q.x+.075*Math.cos(Q.ph),0,Q.z+.075*Math.sin(Q.ph)); } else Q.g.rotation[Q.ax||'z']+=Q.v*dt; if(Q.flame) Q.flame.emissiveIntensity=1.6*Q.v/Q.max; } });
    window.__GS=GS; }

  /* ================= 廁所與貓房 ================= */
  { const Z0=-4.0, Z1=4.43, CY=3.0, PZ=2.9, PX=10.55, QZ=-.25;   // PZ 前室的隔牆、PX 廁所與貓房走道之間、QZ 廁所的後牆
    const chrome=m(0xd9dde0,.25,{metalness:.35}), towel=m(0xf6f3ee,.95), indigo=m(0x5d6f7d,.95), cotton=m(0xdccfb4,.97), rope=m(0xffffff,.95,{map:texRep(ctex(64,64,(g,w,h)=>{ const R=rnd(5); for(let y=0;y<h;y+=8){ g.fillStyle=shade('#c4a878',(R()-.5)*.05); g.fillRect(0,y,w,8); g.fillStyle='rgba(80,56,24,.55)'; g.fillRect(0,y+6.5,w,1.5); for(let x=0;x<w;x+=5){ g.fillStyle='rgba(255,240,205,.22)'; g.fillRect(x,y+1,2,5); } } }),2,5)});
    const cy=m(0xffffff,.58,{map:ctex(256,512,grainDraw('#96643e','84,48,24','176,122,78',167,{lines:110}))}), cyD=m(0xffffff,.55,{map:ctex(256,512,grainDraw('#66402a','44,24,14','124,80,52',169,{lines:110}))});   // 傢俱跟宅裡的木頭一個顏色
    limeWalls(Z0,Z1,[[Z0,8.89,10.71,1.0,2.5,.008],[Z1-.02,9.07,10.53,.92,2.83,.012]]);
    // 隔牆砌到屋頂，朝貓房和前室的那面一樣是紅磚牆裙、刷白；朝廁所的那面在廁所裡另外貼
    const DW={x0:9.52,x1:10.34}, DC={x0:10.8,x1:11.6}, DH=2.12, DS={x0:8.2,x1:8.88};
    const gable=(z,a,b,doors)=>{ const sp=new THREE.Shape(); sp.moveTo(a,0); for(const D of doors){ sp.lineTo(D.x0,0); sp.lineTo(D.x0,DH); sp.lineTo(D.x1,DH); sp.lineTo(D.x1,0); } sp.lineTo(b,0); for(let k=0;k<=20;k++){ const x=b+(a-b)*k/20; sp.lineTo(x,roofY(x)); } sp.closePath(); const w=new THREE.Mesh(new THREE.ExtrudeGeometry(sp,{depth:.1,bevelEnabled:false}),lime(.5,.5)); w.position.z=z-.05; scene.add(sh(w)); };
    const dado=(ax,at,n,a,b)=>{ const l=b-a, c=(a+b)/2; if(ax==='x'){ B(.012,.9,l,mBrick(l,.9),at+n*.006,.45,c); B(.035,.045,l,woodD,at+n*.018,.915,c); } else { B(l,.9,.012,mBrick(l,.9),c,.45,at+n*.006); B(l,.045,.035,woodD,c,.915,at+n*.018); } };
    gable(PZ,X0,X1,[DW,DC]); gable(QZ,X0,PX+.05,[]); { const h=roofY(PX), l=PZ-QZ-.1; B(.1,h,l,lime(1.4,2),PX,h/2,(PZ+QZ)/2); }
    for(const [a,b] of [[X0,DW.x0],[DW.x1,DC.x0],[DC.x1,X1]]) dado('z',PZ+.05,1,a,b); for(const [a,b] of [[PX+.05,DC.x0],[DC.x1,X1]]) dado('z',PZ-.05,-1,a,b); dado('x',PX+.05,1,QZ-.05,PZ-.05); dado('z',QZ-.05,-1,X0,PX+.05);
    OB(X0,DW.x0-.1,PZ-.05,PZ+.05); OB(DW.x1+.1,DC.x0-.1,PZ-.05,PZ+.05); OB(DC.x1+.1,X1,PZ-.05,PZ+.05); OB(PX-.05,PX+.05,QZ,PZ-.05); OB(X0,PX+.05,QZ-.05,QZ+.05);
    for(const D of [DW,DC]){ for(const x of [D.x0,D.x1]) B(.05,DH,.14,cyD,x,DH/2,PZ); B(D.x1-D.x0+.05,.05,.14,cyD,(D.x0+D.x1)/2,DH,PZ); }
    pendant(XM,-1.9,wvDk); pendant(9.0,3.7,wvDk);

    // 門：往房裡開；貓房的上半是玻璃，底下一個貓走的小門
    const door=(x,z,extra,build)=>{ const pv=grp(x-.022,z), tag={type:'wcdoor',i:WC.doors.length}, ind=m(0x3a8a4a,.35,{emissive:0x1a5a2a,emissiveIntensity:.4}); const P=(...a)=>{ const o=B(...a,pv); o.userData=tag; pickables.push(o); return o; }; build(P,pv,tag,ind); const Q=Object.assign({pv,open:true,stall:true,side:1,ind,si:-1},extra); WC.doors.push(Q); ZL_DYN.push(pv); return Q; };
    const lw=D=>D.x1-D.x0-.045, H=DH-.05;
    door(DC.x1,PZ-.02,{stall:false,ind:null},(P,pv)=>{ const w=lw(DC), fw=.24; P(.09,H,.036,cyD,-.045,H/2+.02,0); P(.09,H,.036,cyD,-w+.045,H/2+.02,0); for(const [y,h] of [[H-.03,.1],[.98,.1],[.46,.1]]) P(w-.18,h,.036,cyD,-w/2,y,0); P(w-.18,.44,.022,cyD,-w/2,.72,0); const gl=P(w-.18,H-1.1,.008,m(0xdfe9e6,.08,{transparent:true,opacity:.22}),-w/2,(H+1.0)/2-.01,0); gl.castShadow=false; B(.03,H-1.1,.026,cyD,-w/2,(H+1.0)/2,0,pv); B(w-.18,.03,.026,cyD,-w/2,(H+1.0)/2,0,pv);
      for(const e of [-1,1]) P((w-.18-fw)/2,.4,.022,cyD,-w/2+e*(fw/2+(w-.18-fw)/4),.21,0); P(fw,.05,.022,cyD,-w/2,.385,0); for(const s of [-1,1]) B(.014,.24,.016,m(0x25221f,.5),-w+.045,1.02,s*.028,pv); const fp=B(fw-.01,.33,.006,m(0xcfd8d2,.2,{transparent:true,opacity:.35}),-w/2,.19,0,pv); fp.castShadow=false; });

    // ---- 前室：一張長凳、掛鉤
    B(1.0,.045,.34,cy,8.42,.43,PZ+.27); for(const e of [-1,1]) B(.045,.41,.3,cy,8.42+e*.42,.205,PZ+.27); OB(7.92,8.92,PZ,PZ+.44); B(.9,.07,.02,cyD,8.42,1.62,PZ+.06); for(let i=0;i<5;i++) C(.011,.011,.07,cane,8.06+i*.18,1.62,PZ+.1,scene,10).rotation.x=Math.PI/2;

    // ---- 廁所：暖白的灰泥牆，下半截貼細長的淡青磁磚；門楣、鏡子、檯角都收成圓的。馬桶自己一間，小便斗在它隔壁
    { const xa=X0+.02, xb=PX-.05, za=QZ+.05, zb=PZ-.05, LH=1.1, LP=.08, SX=9.12, SZ=1.3, SR=.22;
      const cream=m(0xf8ecdb,.92), creamD=m(0xf7efe3,.7), porc=m(0xf9f5ee,.2), ivory=m(0xf4ebdd,.32), bamboo=m(0xc2a66a,.75), bambooD=m(0x9a7f4a,.75), W=m(0xfaf8f3,.3), gl=m(0xfff2dc,.6,{emissive:0xffd9a8,emissiveIntensity:1.0}), warm=m(0xfff0dc,.6,{emissive:0xffe0b8,emissiveIntensity:.85});
      const oakT=ctex(256,512,grainDraw('#d9b98d','150,105,60','246,226,190',163,{lines:120})), oak=m(0xffffff,.5,{map:oakT}), oakH=m(0xffffff,.5,{map:(()=>{ const t=oakT.clone(); t.needsUpdate=true; t.rotation=Math.PI/2; return t; })()}), oakF=m(0xffffff,.5,{map:texRep(oakT,1,.6)});
      const pick=(o,u)=>{ o.userData=u; pickables.push(o); return o; }, rrect=(w,h,r,x=0,y=0,P=THREE.Shape)=>{ const s=new P(), a=x-w/2, b=x+w/2, c=y, d=y+h; s.moveTo(a+r,c); s.lineTo(b-r,c); s.absarc(b-r,c+r,r,-Math.PI/2,0); s.lineTo(b,d-r); s.absarc(b-r,d-r,r,0,Math.PI/2); s.lineTo(a+r,d); s.absarc(a+r,d-r,r,Math.PI/2,Math.PI); s.lineTo(a,c+r); s.absarc(a+r,c+r,r,Math.PI,Math.PI*1.5); return s; };
      const ext=(s,d,mt,x,y,z,g=scene,bv=0)=>{ const o=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:bv>0,bevelSize:bv,bevelThickness:bv,bevelSegments:4,curveSegments:20}),mt); o.position.set(x,y,z); g.add(o); return sh(o); };
      // 地：米色大磚；牆的上半是灰泥，下半的磁磚厚八公分，上緣一道平台，底下藏燈
      const tiles=ctex(512,512,(g,w,h)=>{ g.fillStyle='#d6cab8'; g.fillRect(0,0,w,h); const R=rnd(21); for(let i=0;i<2;i++) for(let j=0;j<2;j++){ const x=i*256+2, y=j*256+2, v=230+(R()-.5)*8; g.fillStyle=`rgb(${v|0},${v-11|0},${v-28|0})`; g.fillRect(x,y,252,252); for(let k=0;k<2200;k++){ g.fillStyle=R()<.5?`rgba(255,250,240,${R()*.18})`:`rgba(150,135,110,${R()*.12})`; const d=.8+R()*2.4; g.fillRect(x+R()*250,y+R()*250,d,d); } } });
      { const f=new THREE.Mesh(new THREE.PlaneGeometry(xb-X0,PZ-za),m(0xfff3e0,.4,{map:texRep(tiles,(xb-X0)/1.2,(PZ-za)/1.2)})); f.rotation.x=-Math.PI/2; f.position.set((X0+xb)/2,.008,(za+PZ)/2); f.receiveShadow=true; pick(f,{type:'floor'}); scene.add(f); B(xb-X0,.04,zb-za,m(0xf8f3ea,.95),(X0+xb)/2,CY+.02,(za+zb)/2); }
      const slipT=ctex(256,256,(g,w,h)=>{ const R=rnd(77); g.fillStyle='#efe8d8'; g.fillRect(0,0,w,h); for(let i=0;i<8;i++) for(let j=0;j<2;j++){ const x=i*32+1.5, y=j*128+1.5; g.fillStyle=shade('#dfe0cc',(R()-.5)*.035); g.beginPath(); g.roundRect(x,y,29,125,6); g.fill(); g.fillStyle='rgba(255,255,255,.28)'; g.fillRect(x+5,y+6,4,112); g.fillStyle='rgba(120,135,120,.12)'; g.fillRect(x+23,y+6,4,112); } });
      const slip=l=>m(0xffffff,.34,{map:texRep(slipT,l/.4,LH/.4)});
      const face=(ax,at,n,a,b,low=true)=>{ const l=b-a, c=(a+b)/2, P=(t,h,mt,off,y,ll=l)=>ax==='x'?B(t,h,ll,mt,at+n*off,y,c):B(ll,h,t,mt,c,y,at+n*off); P(.02,CY,cream,.01,CY/2); if(low){ P(LP,LH,slip(l),LP/2,LH/2); P(LP+.03,.02,creamD,LP/2+.015,LH+.01); P(.006,.008,gl,LP+.024,LH-.006,l-.04); } };
      face('x',X0+.02,1,za,zb); face('x',xb,-1,za,2.0); face('x',xb,-1,2.0,zb,false); face('z',za,1,xa,SX-.05); face('z',za,1,SX+.05,xb); for(const [a,b] of [[xa,DW.x0-.02],[DW.x1+.02,xb]]) face('z',zb,-1,a,b,false); B(DW.x1-DW.x0+.04,CY-DH-.02,.02,cream,(DW.x0+DW.x1)/2,(CY+DH+.02)/2,zb-.01);

      // 馬桶間：轉角是圓的，門洞是拱的
      const arch=(D,g,P)=>{ const s=new P(), c=(D.x0+D.x1)/2, r=(D.x1-D.x0)/2+g; s.moveTo(c-r,0); s.lineTo(c-r,DH-r+g); s.absarc(c,DH-r+g,r,Math.PI,0,true); s.lineTo(c+r,0); s.closePath(); return s; };
      B(.1,CY,SZ+.05-SR-za,cream,SX,CY/2,(za+SZ+.05-SR)/2); { const s=new THREE.Shape(), cx=SX+.05-SR, cz=-(SZ+.05-SR); s.absarc(cx,cz,SR,-Math.PI/2,0); s.absarc(cx,cz,SR-.1,0,-Math.PI/2,true); s.closePath(); const o=ext(s,CY,cream,0,0,0); o.rotation.x=-Math.PI/2; }
      { const c=(DS.x0+DS.x1)/2, r=(DS.x1-DS.x0)/2, x1=SX+.05-SR, s=new THREE.Shape(); s.moveTo(X0,0); s.lineTo(DS.x0,0); s.lineTo(DS.x0,DH-r); s.absarc(c,DH-r,r,Math.PI,0,true); s.lineTo(DS.x1,0); s.lineTo(x1,0); s.lineTo(x1,CY); s.lineTo(X0,CY); s.closePath(); ext(s,.1,cream,0,0,SZ-.05); }
      { const s=arch(DS,.035,THREE.Shape); s.holes.push(arch(DS,-.004,THREE.Path)); ext(s,.13,oak,0,0,SZ-.065); } OB(SX-.05,SX+.05,za,SZ+.05); OB(X0,DS.x0-.16,SZ-.05,SZ+.05); OB(DS.x1+.12,SX,SZ-.05,SZ+.05);
      const stall=door(DS.x1,SZ-.02,{},(P,pv,tag,ind)=>{ const w=lw(DS); pick(ext(arch({x0:-w,x1:0},-.004,THREE.Shape),.034,oakF,0,.012,-.017,pv),tag); for(const s of [-1,1]) L([[0,-.02],[.02,-.016],[.022,0],[.02,.016],[0,.02]],m(0xb98a5a,.5),-w+.07,1.0,s*.036,pv,16); B(.05,.016,.006,ind,-w+.08,1.16,.021,pv,tag); });
      const wcD=door(DW.x1,PZ-.02,{},(P,pv,tag,ind)=>{ const w=lw(DW); P(w,H,.02,cyD,-w/2,H/2+.02,.01); P(w,H,.018,oak,-w/2,H/2+.02,-.009); for(const s of [-1,1]) L([[0,-.02],[.02,-.016],[.022,0],[.02,.016],[0,.02]],m(0xb98a5a,.5),-w+.07,1.0,s*.038,pv,16); B(.05,.016,.006,ind,-w+.08,1.16,.024,pv,tag); });

      // 免治馬桶
      { const tx=8.44, g=grp(tx,za+LP,Math.PI), tag={type:'wcseat',i:WC.seats.length}, S=(...a)=>{ const o=box(...a,g); pick(o,tag); return sh(o); }, zf=-.36;   // 這組的 -z 朝房裡
        const si=addSeat(tx,za+LP+.42,Math.PI,'wc',NT('wc.seat')); SEATS[si].ap={x:turnX(tx),z:turnX(za+LP+.98)}; stall.si=si; OB(tx-.2,tx+.2,za,za+LP+.62);
        pick(L([[0,0],[.14,0],[.12,.2],[.16,.36]],porc,0,0,zf+.06,g),tag); const bowl=new THREE.Mesh(new THREE.SphereGeometry(.19,22,12,0,Math.PI*2,0,Math.PI/2),porc); bowl.rotation.x=Math.PI; bowl.scale.set(1,.55,1.3); bowl.position.set(0,.42,zf-.02); g.add(bowl); pick(bowl,tag);
        S(.34,.06,.24,porc,0,.42,zf+.2); pick(ext(rrect(.4,.42,.07),.13,porc,0,.46,-.175,g,.02),tag); box(.05,.012,.02,chrome,-.13,.8,-.2,g); const seat=new THREE.Mesh(new THREE.TorusGeometry(.165,.028,8,26),W); seat.rotation.x=Math.PI/2; seat.scale.set(1,1.3,1); seat.position.set(0,.45,zf-.02); g.add(seat);
        S(.36,.07,.14,W,0,.46,zf+.22); const led=m(0x9ad0ff,.3,{emissive:0x4aa8ff,emissiveIntensity:0}); box(.03,.006,.015,led,.12,.497,zf+.18,g);
        const lid=grp(0,zf+.16,0,.48,g), lp=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.022,26),W); lp.scale.z=1.3; lp.position.z=-.24; lid.add(lp); pick(lp,tag); WC.seats.push({lid,led,open:false,si}); ZL_DYN.push(lid);
        // 紙捲、遙控、平台上一盆小草；高處一扇圓窗，借貓房那邊的天光
        const wx=SX-.05; C(.055,.055,.1,towel,wx-.07,.74,za+.62).rotation.z=Math.PI/2; B(.12,.014,.014,oak,wx-.06,.74,za+.62); pick(B(.016,.2,.06,W,X0+.02+LP+.008,.88,za+.66),tag); for(let k=0;k<4;k++) B(.004,.012,.022,m(k?0xc8ccd0:0x4a8ad0,.3),X0+.02+LP+.018,.94-k*.03,za+.66);
        const wn=new THREE.Mesh(new THREE.CircleGeometry(.2,36),m(0xf6f4ee,.4,{emissive:0xf0ebe0,emissiveIntensity:.5})); wn.position.set(tx,2.2,za+.024); scene.add(wn); const rg=new THREE.Mesh(new THREE.TorusGeometry(.205,.016,8,40),oak); rg.position.set(tx,2.2,za+.026); scene.add(rg); B(.014,.4,.016,oak,tx,2.2,za+.03); B(.4,.014,.016,oakH,tx,2.2,za+.03);
        const sl=new THREE.PointLight(0xffdcb2,.8,3,1.7); sl.position.set(tx,2.6,.55); scene.add(sl); }

      // 小便斗：圓角的白瓷，掛在牆上；站定一會兒，外面的門會自己關
      { const ux=9.8, g=grp(ux,za+LP,0,.4), ut={type:'wcuri',x:turnX(ux),z:turnX(za+LP+.62),fz:turnX(za)}; wcD.uri=turnX(ux); wcD.uz=[turnX(za+LP+1.0),turnX(za)]; OB(ux-.2,ux+.2,za,za+LP+.3);
        const s=rrect(.36,.68,.16); s.holes.push(rrect(.25,.5,.11,0,.09,THREE.Path)); pick(ext(s,.24,porc,0,0,.02,g,.015),ut); pick(ext(rrect(.3,.6,.13,0,.04),.03,m(0xeeeae2,.25),0,0,.02,g),ut); const b=new THREE.Mesh(new THREE.SphereGeometry(.125,22,10,0,Math.PI*2,Math.PI/2,Math.PI/2),porc); b.material=m(0xf2eee6,.2,{side:THREE.DoubleSide}); b.scale.set(1,.7,.95); b.position.set(0,.2,.15); g.add(b); C(.014,.014,.006,chrome,0,.122,.15,g,14); C(.014,.014,.05,chrome,0,.53,.07,g,14).rotation.x=Math.PI/2; const e=new THREE.Mesh(new THREE.CircleGeometry(.016,18),m(0x55585a,.2)); e.position.set(0,.635,.276); g.add(e);
        const mt=ext(rrect(.62,.46,.12),.012,cotton,ux,.01,za+LP+.86); mt.rotation.x=-Math.PI/2; const y=LH+.02; L([[0,0],[.03,0],[.042,.05],[.02,.11],[.022,.14],[.014,.14],[.012,.11]],m(0x9db0a6,.35),ux+.42,y,za+.05); for(const [a,h] of [[.1,.22],[-.08,.28],[.02,.34]]) tube([[ux+.42,y+.12,za+.05],[ux+.42+a*.4,y+.12+h*.5,za+.06],[ux+.42+a,y+.12+h,za+.09]],.003,m(0x7a8a58,.8),scene,8); }

      // 洗手台：圓角的橡木台、象牙白的瓷碗、竹筒出水，上面一面圓鏡
      const bx=8.62, bz=zb-.27, cw=1.46, top=(y,w,d,t)=>{ const s=new THREE.Shape(), r=.17; s.moveTo(-w/2,0); s.lineTo(w/2,0); s.lineTo(w/2,d-r); s.absarc(w/2-r,d-r,r,0,Math.PI/2); s.lineTo(-w/2+r,d); s.absarc(-w/2+r,d-r,r,Math.PI/2,Math.PI); s.closePath(); const o=ext(s,t,oakF,bx,y,zb); o.rotation.x=-Math.PI/2; };
      { top(.735,cw,.5,.05); top(.22,cw-.08,.45,.03); for(const e of [-1,1]) for(const z of [zb-.05,zb-.33]) C(.022,.022,.735,oak,bx+e*(cw/2-.09),.367,z); OB(bx-cw/2,bx+cw/2,zb-.5,zb);
        for(let i=0;i<4;i++) for(let k=0;k<(i<3?2:1);k++){ const o=C(.055,.055,.3,i%2?towel:cotton,bx-.5+i*.125,.31+k*.105,zb-.22,scene,16); o.rotation.x=Math.PI/2; } { const q=grp(bx+.4,zb-.22,0,.25); L([[0,.004],[.15,.004],[.17,.12],[.175,.22]],wv(8,2),0,0,0,q); ring(.175,.008,cane,0,.22,0,q); mound([[0,.21],[.1,.215],[.165,.17]],towel,0,0,0,q); }   // 右邊的簍子收用過的手巾
        const bowl={type:'wcbowl'}, tag={type:'wcspout',i:WC.spouts.length}; pick(L([[0,0],[.16,0],[.24,.05],[.262,.13],[.255,.165],[.235,.165],[.2,.1],[0,.08]],ivory,bx,.785,bz),bowl); const py=.92, pool=disc(.215,m(0xb4c6c4,.05,{transparent:true,opacity:.7}),bx,py,bz);
        const pipe=pick(C(.024,.024,.27,bamboo,bx,1.17,zb-.135,scene,12),tag); pipe.rotation.x=Math.PI/2; for(const d of [.05,.2]){ const n=new THREE.Mesh(new THREE.TorusGeometry(.025,.005,5,12),bambooD); n.position.set(bx,1.17,zb-d); scene.add(n); } const tip=pick(C(.02,.024,.07,bamboo,bx,1.145,bz+.01,scene,12),tag); tip.rotation.x=-.6;
        const stM=m(0xeaf4f8,.05,{transparent:true,opacity:.8,emissive:0x8aa8b8,emissiveIntensity:.25}), sm=new THREE.Mesh(new THREE.CylinderGeometry(.006,.009,.2,8,1,true),stM); sm.position.set(bx,1.02,bz+.02); sm.visible=false; scene.add(sm); const rip=[]; for(let k=0;k<3;k++){ const r=new THREE.Mesh(new THREE.RingGeometry(.03,.036,24),new THREE.MeshBasicMaterial({color:0xf2f8fa,transparent:true,opacity:0,depthWrite:false})); r.rotation.x=-Math.PI/2; r.position.set(bx,py+.002,bz+.02); scene.add(r); rip.push(r); } WC.spouts.push({on:false,st:sm,rip}); ZL_DYN.push(sm,...rip);
        L([[0,0],[.032,0],[.036,.1],[.028,.13],[.012,.14]],m(0x9db0a6,.35),bx+.38,.785,zb-.18); C(.006,.006,.04,chrome,bx+.38,.94,zb-.18,scene,8); B(.011,.011,.05,chrome,bx+.38,.958,zb-.2);
        // 乾淨的擦手巾：一卷一卷疊在竹盤上
        { const q=grp(bx-.48,zb-.26,0,.785); L([[0,.004],[.13,.004],[.145,.03]],wvSmall,0,0,0,q); ring(.145,.007,cane,0,.03,0,q); [[-.066,.045],[0,.045],[.066,.045],[-.033,.1],[.033,.1],[0,.155]].forEach(([x,y],i)=>{ const o=C(.032,.032,.19,i%3===1?cotton:towel,x,y,0,q,16); o.rotation.x=Math.PI/2; }); }
        const MR=.4, my=1.74, mz=zb-.045; WC.addMirror({x:turnX(bx),y:my,z:turnX(mz),geo:new THREE.CircleGeometry(MR,48),back:SWAP,room:p=>{ const x=turnX(p.x), z=turnX(p.z); return x>X0&&x<PX&&z>QZ&&z<PZ+.6; }}); C(MR+.05,MR+.05,.012,warm,bx,my,zb-.028,scene,48).rotation.x=Math.PI/2; { const o=new THREE.Mesh(new THREE.TorusGeometry(MR+.006,.014,8,56),oak); o.position.set(bx,my,mz); scene.add(sh(o)); }
        const pl=new THREE.PointLight(0xffe8cc,.6,2.6,2); pl.position.set(bx,1.95,zb-.6); scene.add(pl);
        const r=ext(rrect(1.1,.5,.14),.012,cotton,bx,.01,zb-.56); r.rotation.x=-Math.PI/2; }

      // 洗手台旁的牆：烘手機、掛著的擦手巾
      { const wx=X0+.04, q=grp(wx,2.06,Math.PI/2,1.2), dt={type:'wcdry'}; pick(ext(rrect(.25,.34,.09),.13,ivory,0,0,.015,q,.018),dt); const f=ext(rrect(.17,.05,.024,0,.21),.006,oakH,0,0,.16,q); pick(f,dt); B(.15,.006,.05,m(0x4a4640,.6),0,-.02,.08,q); const led=m(0xffe2b0,.4,{emissive:0xffc070,emissiveIntensity:0}); C(.008,.008,.006,led,0,.12,.166,q,14).rotation.x=Math.PI/2;
        const air=new THREE.Mesh(new THREE.CylinderGeometry(.05,.1,.3,18,1,true),new THREE.MeshBasicMaterial({color:0xfff0d8,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide})); air.position.set(0,-.18,.08); q.add(air); ZL_DYN.push(air); WC.dryer={led,air,t:0};
        const z=1.64, y=1.46; for(const e of [-1,1]) C(.009,.009,.09,oak,wx+.045,y,z+e*.17,scene,10).rotation.z=Math.PI/2; C(.011,.011,.42,oak,wx+.085,y,z,scene,12).rotation.x=Math.PI/2; for(const [d,h] of [[.017,.4],[-.017,.3]]) B(.012,h,.28,towel,wx+.085+d,y-h/2+.005,z); C(.022,.022,.28,towel,wx+.085,y,z,scene,14).rotation.x=Math.PI/2; for(const o of [.3,.33]) B(.014,.012,.282,m(0x9db0a6,.95),wx+.102,y-o,z); }
      // 門後牆角一盆蕨
      { const cx=10.22, z=1.62; C(.15,.15,.03,oak,cx,.4,z,scene,28); for(let i=0;i<3;i++) C(.014,.012,.39,oak,cx+Math.cos(i*2.1)*.1,.195,z+Math.sin(i*2.1)*.1,scene,8); OB(cx-.13,cx+.13,z-.13,z+.13);
        L([[0,0],[.08,0],[.11,.08],[.115,.17],[.1,.17],[.095,.1]],m(0xc9b79c,.6),cx,.415,z); disc(.1,m(0x3a2c1e,1),cx,.57,z); const gr=m(0x6b8752,.8,{side:THREE.DoubleSide}), R=rnd(7); for(let i=0;i<17;i++){ const a=i*2.4, l=.2+R()*.16, q=grp(cx,z,a,.57), s=new THREE.Shape(); s.moveTo(0,0); s.quadraticCurveTo(l*.4,.035,l,0); s.quadraticCurveTo(l*.4,-.035,0,0); const f=new THREE.Mesh(new THREE.ShapeGeometry(s,5),gr); f.rotation.set(-Math.PI/2+(R()-.5)*.6,-.7-R()*.55,0); q.add(sh(f)); } }
      // 光：一盞和紙圓燈、沿天花板一圈微光
      { const o=new THREE.Mesh(new THREE.SphereGeometry(.17,28,18),m(0xfff6e8,.9,{emissive:0xffe4bf,emissiveIntensity:.62})); o.scale.y=.86; o.position.set(9.72,2.5,1.75); scene.add(o); for(let i=-3;i<=3;i++) ring(.171*Math.sqrt(1-(i/4)*(i/4)),.0016,m(0xd8c4a0,.9),9.72,2.5+i*.0365,1.75); C(.004,.004,.36,oak,9.72,2.82,1.75,scene,6); const lp=new THREE.PointLight(0xffd9ae,1.1,4.6,1.6); lp.position.set(9.72,2.25,1.75); scene.add(lp);
        const cove=m(0xfff4e2,.8,{emissive:0xffdcb0,emissiveIntensity:.38}); for(const [a,b,c,d] of [[xa+.02,xb-.02,SZ+.05,zb-.02],[SX+.05,xb-.02,za+.02,SZ+.05]]){ B(b-a,.02,.03,cove,(a+b)/2,CY-.02,c===za+.02?c+.02:d-.02); B(.03,.02,d-c,cove,b-.02,CY-.02,(c+d)/2); } B(.03,.02,zb-SZ-.07,cove,xa+.04,CY-.02,(zb+SZ+.05)/2); } }

    // ---- 貓房
    { const xa=X0+.02, xb=X1-.02, za=Z0+.02, zq=QZ-.05, pad=(x,y,z,w,d,g=scene,mt=cotton)=>{ const o=B(w,.03,d,mt,x,y,z,g); return o; }, spot=(x,z,h,ap,via,poses,yaw,o={})=>CAT_SPOTS.push(Object.assign({x:turnX(x),z:turnX(z),h,ap:ap&&ap.map(turnX),via:via.map(q=>[turnX(q[0]),turnX(q[1]),q[2]]),poses,yaw:turnA(yaw)},o));
      const post=(x,z,y0,y1,r=.045)=>{ C(r,r,y1-y0,rope,x,(y0+y1)/2,z,scene,18); }, plat=(x,y,z,w,d)=>{ B(w,.03,d,cy,x,y-.045,z); pad(x,y-.015,z,w-.03,d-.03); };   // y 是貓踩的高度
      const house=(x,y,z,w,h,d,yaw)=>{ const g=grp(x,z,yaw,y), t=.02, s=new THREE.Shape(); s.moveTo(-w/2,0); s.lineTo(w/2,0); s.lineTo(w/2,h); s.lineTo(-w/2,h); s.closePath(); const c=new THREE.Path(); c.absarc(0,h*.47,.135,0,Math.PI*2); s.holes.push(c); const f=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:24}),cy); f.position.z=d/2-t; g.add(sh(f)); B(w,h,t,cy,0,h/2,-d/2+t/2,g); for(const e of [-1,1]) B(t,h,d-t*2,cy,e*(w/2-t/2),h/2,0,g); B(w,t,d,cy,0,h-t/2,0,g); B(w-.04,t,d-.04,cy,0,t/2,0,g); pad(0,.035,0,w-.06,d-.06,g,indigo); return g; };
      // 跳臺：四根劍麻柱、四層，最高 1.9
      B(1.02,.05,.98,cy,8.4,.025,-3.42); house(8.12,.05,-3.46,.42,.4,.42,Math.PI/2); post(8.7,-3.08,.05,.44); post(8.03,-3.72,.45,.94); post(8.74,-3.76,.05,1.4); post(8.1,-3.02,.05,1.84); plat(8.7,.5,-3.1,.42,.4); plat(8.16,1.0,-3.56,.44,.42); plat(8.68,1.46,-3.62,.4,.4);
      { const q=grp(8.18,-3.2,0,1.84); L([[0,.0],[.2,0],[.235,.05],[.245,.1]],wv(10,1),0,0,0,q); ring(.246,.011,cane,0,.1,0,q); mound([[0,.05],[.16,.05],[.225,.08]],indigo,0,0,0,q); B(.36,.03,.36,cy,0,-.015,0,q); }
      tube([[8.9,.44,-3.0],[8.9,.36,-2.98],[8.9,.27,-2.99]],.003,cane,scene,6); { const b=new THREE.Mesh(new THREE.SphereGeometry(.028,12,10),m(0xa8483a,.95)); b.position.set(8.9,.25,-2.99); scene.add(sh(b)); }
      OB(xa,8.93,za,-2.9); hit('gstree',1.05,1.95,1.05,8.4,1.0,-3.42); const TA=[9.22,-2.62], t1=[8.7,-3.1,.5], t2=[8.16,-3.56,1.0], t3=[8.68,-3.62,1.46], t4=[8.18,-3.2,1.9];
      spot(...t1,TA,[],['sit','loaf'],.9); spot(...t2,TA,[t1],['loaf','sit'],1.2,{high:true}); spot(...t3,TA,[t1,t2],['sit','sphinx'],.7,{high:true}); spot(...t4,TA,[t1,t2,t3],['curl','loaf'],.5,{high:true});
      // 沿牆的貓道，從最高那層走過去
      for(const [z,l] of [[-2.35,.8],[-1.25,.9]]){ B(.27,.03,l,cy,xa+.135,1.905,z); pad(xa+.135,1.935,z,.24,l-.04); for(const e of [-1,1]) B(.2,.14,.022,cy,xa+.1,1.82,z+e*(l/2-.12)); } spot(xa+.14,-2.35,1.95,TA,[t1,t2,t3,t4],['sphinx','loaf'],1.57,{high:true}); spot(xa+.14,-1.25,1.95,TA,[t1,t2,t3,t4,[xa+.14,-2.35,1.95]],['side','sphinx'],0,{high:true});
      // 窗台：曬太陽
      { const y=.93, z=za+.2; B(1.66,.035,.38,cy,XM,y-.06,z); pad(XM,y-.022,z,1.6,.34); for(const e of [-1,1]) B(.03,.2,.3,cy,XM+e*.6,y-.17,z-.02); OB(XM-.83,XM+.83,za,za+.4); for(const x of [9.4,10.2]) spot(x,z,y,[x,-3.28],[],['side','sphinx','sit','loaf'],Math.PI*(x<9.8?.5:-.5)); }
      // 右邊牆上一階一階上去，最後是小屋
      { const S1=[11.62,-1.25,.5], S2=[11.62,-1.8,.92], S3=[11.62,-2.35,1.34], S4=[11.6,-2.92,1.76], ap=[11.1,-1.15]; for(const [x,z,y] of [S1,S2,S3]){ plat(x,y,z,.32,.42); B(.2,.12,.022,cy,x+.06,y-.12,z); } house(11.58,1.72,-2.94,.42,.38,.4,-Math.PI/2); B(.36,.12,.022,cy,11.6,1.66,-2.94); OB(11.46,X1,-3.1,-1.04); spot(...S1,ap,[],['sit','loaf'],-1.57); spot(...S3,ap,[S1,S2],['sit','sphinx'],-1.57,{high:true}); spot(11.58,-2.94,1.765,ap,[S1,S2,S3],['curl','loaf'],-1.57,{high:true}); }
      // 地上的窩：兩個竹籃、一個竹編的圓頂小屋
      for(const [x,z,mt] of [[8.17,-2.2,indigo],[8.17,-1.48,cotton]]){ const q=grp(x,z,z); L([[0,.006],[.23,.006],[.27,.06],[.285,.15]],wv(11,1.4),0,0,0,q,40); ring(.286,.013,cane,0,.15,0,q,40); ring(.232,.01,caneD,0,.01,0,q,40); mound([[0,.06],[.17,.062],[.24,.09],[.27,.11]],mt,0,0,0,q,32); spot(x,z,.062,[8.78,z],[],['curl','curl','side'],1.57,{nest:true}); } OB(xa,8.44,-2.5,-1.2);
      { const x=11.44, z=-2.42, q=grp(x,z,-Math.PI/2), g=new THREE.SphereGeometry(.31,36,18,Math.PI*.5+.5,Math.PI*2-1.0,0,Math.PI*.5); const o=new THREE.Mesh(g,wv(9,4)); o.scale.y=1.25; o.position.y=.03; q.add(sh(o)); ring(.31,.013,cane,0,.03,0,q,40); C(.02,.03,.04,cane,0,.43,0,q,12); for(const e of [-1,1]) tube([[Math.sin(e*.5)*.31,.03,Math.cos(.5)*.31],[Math.sin(e*.5)*.285,.2,Math.cos(.5)*.285],[Math.sin(e*.5)*.16,.35,Math.cos(.5)*.16],[0,.42,0]],.011,cane,q,14); mound([[0,.05],[.2,.052],[.29,.03]],indigo,0,0,0,q,32); spot(x+.02,z,.052,[11.08,z],[],['curl','loaf'],-1.57,{nest:true}); hit('gsnest',.62,.44,.62,x,.22,z); }
      hit('gsnest',.62,.2,1.34,8.17,.1,-1.84);
      // 三個砂盆：一個有罩的、兩個開的，分開放
      const sand=m(0xffffff,1,{map:ctex(128,128,(g,w,h)=>{ g.fillStyle='#cfc4ae'; g.fillRect(0,0,w,h); speck(g,w,h,3000,['#b8ab92','#e6dcc8','#a89a80'],.8,[1,3]); })}), tray=m(0x7a5238,.4);
      const box2=(x,z,hood)=>{ const w=.52, d=.42, g=grp(x,z); for(const e of [-1,1]){ B(w,.15,.018,tray,0,.085,e*(d/2),g); B(.018,.15,d,tray,e*(w/2),.085,0,g); } B(w,.015,d,tray,0,.018,0,g); B(w-.03,.05,d-.03,sand,0,.05,0,g); for(const e of [-1,1]) B(w+.03,.014,.035,tray,0,.163,e*d/2,g); for(const e of [-1,1]) B(.035,.014,d,tray,e*w/2,.163,0,g);
        if(hood){ B(.02,.36,d+.06,cy,-w/2-.03,.18,0,g); B(.02,.36,d+.06,cy,w/2+.03,.18,0,g); B(w+.08,.36,.02,cy,0,.18,d/2+.03,g); B(w+.08,.02,d+.08,cy,0,.44,0,g); for(const e of [-1,1]) for(const f of [-1,1]) B(.03,.08,.03,cy,e*(w/2+.02),.4,f*(d/2+.01),g); } else { const s=B(.2,.012,.025,cy,.14,.175,d/2-.02,g); s.rotation.y=.5; B(.09,.02,.08,cy,.03,.17,d/2-.08,g); } };
      box2(8.17,-.58,true); box2(9.22,-.58,false); box2(11.45,-3.62,false); OB(xa,8.47,-.85,zq); OB(8.96,9.48,-.8,zq); OB(11.19,xb,za,-3.4); for(const [x,z,ap] of [[8.17,-.6,[8.72,-1.08]],[9.22,-.6,[9.22,-1.08]],[11.45,-3.62,[11.02,-3.14]]]) spot(x,z,.078,ap,[],['sit'],Math.atan2(ap[0]-x,ap[1]-z),{sec:9,far:1.5}); hit('gslitter',.62,.46,.5,8.17,.23,-.58); hit('gslitter',.56,.22,.46,9.22,.11,-.58); hit('gslitter',.56,.22,.46,11.45,.11,-3.62);
      // 走道牆邊的碗
      { const x=xb-.13, z=.75; B(.24,.025,.66,cy,x,.13,z); for(const e of [-1,1]) B(.2,.12,.03,cy,x,.06,z+e*.27); for(const [dz,c] of [[-.18,m(0x8a6a44,.95)],[.18,m(0x9eb4b8,.05,{transparent:true,opacity:.7})]]){ L([[0,.004],[.06,.004],[.085,.045],[.08,.05],[.055,.014],[0,.014]],m(0x7d9a94,.35),x,.143,z+dz); disc(.072,c,x,.178,z+dz); } OB(x-.1,X1,z-.33,z+.33); hit('gsbowl',.28,.24,.7,x,.13,z); spot(11.28,z-.18,0,null,[],['crouch'],Math.PI/2,{sec:9,far:1}); }
      // 磨爪：一根直的、一塊平的；圓草蓆
      C(.17,.17,.03,cy,10.05,.015,-.62,scene,28); post(10.05,-.62,.03,.86,.055); C(.07,.07,.03,cy,10.05,.875,-.62); OB(9.98,10.12,-.69,-.55); B(.24,.035,.5,cy,10.72,.018,-3.3); B(.2,.01,.46,rope,10.72,.04,-3.3);
      { C(.74,.74,.014,wv(7,7,0xe2cfa0),9.9,.012,-2.05,scene,56); ring(.74,.011,cane,9.9,.014,-2.05,scene,56); spot(9.7,-2.2,.024,null,[],['side','loaf','sphinx'],.6); spot(10.3,-1.8,.024,null,[],['sit','side'],-2.2); } } }
} }
// {% endraw %}

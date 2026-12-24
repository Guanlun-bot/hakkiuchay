// {% raw %}
/* ================= 二進的兩間過水：製茶室、廁所與貓房 =================
   兩間都照「還沒對調」的座標寫（製茶室 z 15.17–23.6、廁所與貓房 z -4.0–4.43），整組放進 TURN，繞南廳中心（9.8, 9.8）轉半圈，就到對面那間；OB、addSeat、貓的地點、鏡子也跟著換算。
   所以實際上製茶室在 z -4.0–4.43（門 dprep），廁所與貓房在 z 15.17–23.6（廁所掛布簾，貓房走後門 dcatB）。要再對調，把 SWAP 改成 false，並把貓洞、焙茶機、燈區、傭人的地點換回來。
   製茶室（程式裡叫 store）：頭家許龍江的製茶室。照做茶的順序：進門左手兩座萎凋架（竹笳藶），再過去是浪菁機；右手焙籠、焙茶機（18l-nanting.js）、
   揉捻機、瓦斯炒菁機；窗下揀茶。茶葉都裝在竹編的柑仔裡。浪菁機、炒菁機、揉捻機點了會轉一陣子。
   廁所與貓房（程式裡叫 prep）：中間一道實牆（QZ），不開門。前半是廁所，從南廳進來掛長布簾，靠隔牆兩間免治馬桶、一格小便斗，洗手台、烘手機、擦手巾在前面。
   後半是貓房，不另做內裝，就是三合院原本的磚牆、紅地磚，傢俱用宅裡的木色、竹編和藍布。人從宅後的後門（dcatB，從洗衣間後門走過去）進出，
   下雨天走和室松林圖裡的暗門（dsecret，04-zhiliao.js）；門洞的位置都在 CATR（02-compound-lights.js）。兩間都有平的天花板（CY）。
   貓走自己的路（CAT_TUNNEL）：跳臺、空中步道、鑽天花板的小口、從廁所上面走到南廳門上的氣窗，再踩木階下來。牠們可以待的地方列在 CAT_SPOTS，18n-cats.js 會拿去用。
   廁所的門、馬桶、竹筒和鏡子登記在 WC（12-kitchen-dining.js），動作在 16-talk.js。說明文字在後台 texts 的 gs…。 */
const CAT_TUNNEL={}, CAT_SPOTS=[];   // {x,z,h 離地,ap:[起跳 x,z],via:[[x,z,h]…] 中途踩的幾階,poses,yaw,high,sec 待幾秒,far 不急著去}
{ const world=scene, wOB=OB, wSeat=addSeat, SWAP=true, TURN=new THREE.Group(), turnX=v=>SWAP?19.6-v:v, turnA=a=>SWAP?a+Math.PI:a; if(SWAP){ TURN.position.set(19.6,0,19.6); TURN.rotation.y=Math.PI; } world.add(TURN); TURN.updateMatrixWorld(true);
{ const scene=TURN, OB=(a,b,c,d)=>SWAP?wOB(turnX(b),turnX(a),turnX(d),turnX(c)):wOB(a,b,c,d), addSeat=(x,z,yaw,...r)=>wSeat(turnX(x),turnX(z),turnA(yaw),...r), wDais=(a,b,c,d,h)=>DAIS.push({x0:Math.min(turnX(a),turnX(b)),x1:Math.max(turnX(a),turnX(b)),z0:Math.min(turnX(c),turnX(d)),z1:Math.max(turnX(c),turnX(d)),h});
  for(const [key,title,body] of [
    ['gswither','萎凋架','採回來的茶菁攤在竹笳藶上，一層一層插進架子，讓水分慢慢走掉。'],
    ['gsdrum','浪菁機','竹編的滾筒，慢慢轉，讓葉緣互相碰撞，香氣就出來了。'],
    ['gspan','炒菁機','瓦斯燒熱滾筒，把茶菁炒熟，發酵到這裡停住。'],
    ['gsroll','揉捻機','炒好的葉子放進桶裡壓著轉，揉出茶汁，葉子捲成條。'],
    ['gsbake','焙籠','竹編的焙籠架在炭火上，茶葉放中間那層，慢火焙。'],
    ['gskam','柑仔','竹編的柑仔，裝茶葉用。淺的攤著晾，深的收著等焙。'],
    ['gspick','揀茶','坐在窗下，把茶梗和黃片一根一根揀出來。'],
    ['gswisteria','燕與藤','歌川廣重的木版畫，十九世紀。兩隻燕子，一串垂下來的藤花。'],
    ['gstree','貓跳臺','五根劍麻繩柱，一階一階上去，最高那層接到牆上的空中步道。'],
    ['gslitter','貓砂盆','三格收在矮櫃裡，每天早晚有人來鏟。'],
    ['gsnest','貓床','六張，一隻一張，床頭掛著自己的名字。'],
    ['gssky','空中步道','從跳臺頂上沿著牆走，鑽進天花板的小口，從廁所上面走到南廳。'],
    ['gsvent','氣窗','有一格是空的，貓從這裡進出。牠們走的是天花板上面的路。'],
    ['gsscr','貓抓板','牠們要磨爪子，磨這裡，不磨椅子。'],
    ['gsfount','貓咪飲水機','水一直在流，貓愛喝活水。'],
    ['gsbowl','貓的碗','一隻貓兩個碗，白的放飼料，青的放罐頭。罐頭早晚各開一次。']]) if(!VRT[key]||!String(VRT[key].body||'').trim()) VRT[key]={key,title,body};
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
  const limeWalls=(Z0,Z1,ends,gap)=>{ for(const [x,s] of [[X0,1],[X1,-1]]) for(const [a,b] of gap&&s<0?[[Z0-.05,gap[0]],[gap[1],Z1+.05]]:[[Z0-.05,Z1+.05]]){ B(.02,2.6,b-a,lime((b-a)/2.1,1.3),x+s*.01,2.22,(a+b)/2); B(.035,.045,b-a,woodD,x+s*.018,.915,(a+b)/2); } if(gap) B(.02,3.52-gap[2],gap[1]-gap[0],lime(.4,.7),X1-.01,(3.52+gap[2])/2,(gap[0]+gap[1])/2);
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
  { const Z0=-4.0, Z1=4.43, CY=3.3, QZ=.05, SKZ=[19.6-CATR.secret.z1,19.6-CATR.secret.z0];   // CY 天花板、QZ 廁所與貓房的隔牆、SKZ 暗門
    const chrome=m(0xd9dde0,.25,{metalness:.35}), towel=m(0xf6f3ee,.95), indigo=m(0x5d6f7d,.95), cotton=m(0xdccfb4,.97), rope=m(0xffffff,.95,{map:texRep(ctex(64,64,(g,w,h)=>{ const R=rnd(5); for(let y=0;y<h;y+=8){ g.fillStyle=shade('#c4a878',(R()-.5)*.05); g.fillRect(0,y,w,8); g.fillStyle='rgba(80,56,24,.55)'; g.fillRect(0,y+6.5,w,1.5); for(let x=0;x<w;x+=5){ g.fillStyle='rgba(255,240,205,.22)'; g.fillRect(x,y+1,2,5); } } }),2,5)});
    const cy=m(0xffffff,.58,{map:ctex(256,512,grainDraw('#96643e','84,48,24','176,122,78',167,{lines:110}))}), cyD=m(0xffffff,.55,{map:ctex(256,512,grainDraw('#66402a','44,24,14','124,80,52',169,{lines:110}))});   // 傢俱跟宅裡的木頭一個顏色
    limeWalls(Z0,Z1,[[Z0,9.22,10.38,.92,2.48,.008]],[SKZ[0]-.05,SKZ[1]+.05,CATR.secret.h+.05]);
    const DW={x0:9.2,x1:10.4}, DH=2.12;
    const dado=(ax,at,n,a,b)=>{ const l=b-a, c=(a+b)/2; if(ax==='x'){ B(.012,.9,l,mBrick(l,.9),at+n*.006,.45,c); B(.035,.045,l,woodD,at+n*.018,.915,c); } else { B(l,.9,.012,mBrick(l,.9),c,.45,at+n*.006); B(l,.045,.035,woodD,c,.915,at+n*.018); } };
    B(X1-X0+.3,CY+.02,.1,lime(1.6,1.4),XM,(CY+.02)/2,QZ); dado('z',QZ-.05,-1,X0-.14,X1+.14); OB(X0-.2,X1+.2,QZ-.05,QZ+.05);
    pendant(XM,-1.9,wvDk);
    // 馬桶間的門：往房裡開
    const door=(x,z,extra,build)=>{ const pv=grp(x-.022,z), tag={type:'wcdoor',i:WC.doors.length}, ind=m(0x3a8a4a,.35,{emissive:0x1a5a2a,emissiveIntensity:.4}); const P=(...a)=>{ const o=B(...a,pv); o.userData=tag; pickables.push(o); return o; }; build(P,pv,tag,ind); const Q=Object.assign({pv,open:true,stall:true,side:1,ind,si:-1},extra); WC.doors.push(Q); ZL_DYN.push(pv); return Q; };
    const lw=D=>D.x1-D.x0-.045, H=DH-.05;
    // ---- 廁所：做法跟一進的廁所一樣：素面米白牆、一道矮台、淺橡木。靠隔牆兩間馬桶間（各寬 1.3 公尺，有門）和一格小便斗；前面是洗手台。大門不裝門，掛長布簾
    { const xa=X0+.02, xb=X1-.02, za=QZ+.05, zb=4.4, LH=1.1, LP=.08, SZ=1.72, ST=[{a:xa,b:9.13,c:8.48,x0:8.12,x1:8.84},{a:9.23,b:10.53,c:9.88,x0:9.52,x1:10.24}];   // ST 兩間馬桶間：左右牆、馬桶、門洞
      const cream=m(0xf8ecdb,.92), creamD=m(0xf7efe3,.7), porc=m(0xf9f5ee,.2), ivory=m(0xf4ebdd,.32), bamboo=m(0xc2a66a,.75), bambooD=m(0x9a7f4a,.75), W=m(0xfaf8f3,.3), gl=m(0xfff2dc,.6,{emissive:0xffd9a8,emissiveIntensity:1.0});
      const oakT=ctex(256,512,grainDraw('#d9b98d','150,105,60','246,226,190',163,{lines:120})), oak=m(0xffffff,.5,{map:oakT}), oakH=m(0xffffff,.5,{map:(()=>{ const t=oakT.clone(); t.needsUpdate=true; t.rotation=Math.PI/2; return t; })()});
      const pick=(o,u)=>{ o.userData=u; pickables.push(o); return o; }, rrect=(w,h,r,x=0,y=0,P=THREE.Shape)=>{ const s=new P(), a=x-w/2, b=x+w/2, c=y, d=y+h; s.moveTo(a+r,c); s.lineTo(b-r,c); s.absarc(b-r,c+r,r,-Math.PI/2,0); s.lineTo(b,d-r); s.absarc(b-r,d-r,r,0,Math.PI/2); s.lineTo(a+r,d); s.absarc(a+r,d-r,r,Math.PI/2,Math.PI); s.lineTo(a,c+r); s.absarc(a+r,c+r,r,Math.PI,Math.PI*1.5); return s; };
      const ext=(s,d,mt,x,y,z,g=scene,bv=0)=>{ const o=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:bv>0,bevelSize:bv,bevelThickness:bv,bevelSegments:4,curveSegments:20}),mt); o.position.set(x,y,z); g.add(o); return sh(o); };
      // 地：米色大磚；牆是素面米白，下半厚八公分，上緣一道平台，底下藏燈
      const tiles=ctex(512,512,(g,w,h)=>{ g.fillStyle='#d6cab8'; g.fillRect(0,0,w,h); const R=rnd(21); for(let i=0;i<2;i++) for(let j=0;j<2;j++){ const x=i*256+2, y=j*256+2, v=230+(R()-.5)*8; g.fillStyle=`rgb(${v|0},${v-11|0},${v-28|0})`; g.fillRect(x,y,252,252); for(let k=0;k<2200;k++){ g.fillStyle=R()<.5?`rgba(255,250,240,${R()*.18})`:`rgba(150,135,110,${R()*.12})`; const d=.8+R()*2.4; g.fillRect(x+R()*250,y+R()*250,d,d); } } });
      { const f=new THREE.Mesh(new THREE.PlaneGeometry(X1-X0,Z1-za+.05),m(0xfff3e0,.4,{map:texRep(tiles,(X1-X0)/1.2,(Z1-za)/1.2)})); f.rotation.x=-Math.PI/2; f.position.set(XM,.008,(za+Z1+.05)/2); f.receiveShadow=true; pick(f,{type:'floor'}); scene.add(f); B(X1-X0,.04,Z1-za+.05,m(0xf8f3ea,.95),XM,CY+.02,(za+Z1+.05)/2); }
      const face=(ax,at,n,a,b,low=true)=>{ const l=b-a, c=(a+b)/2, P=(t,h,mt,off,y,ll=l)=>ax==='x'?B(t,h,ll,mt,at+n*off,y,c):B(ll,h,t,mt,c,y,at+n*off); P(.02,CY,cream,.01,CY/2); if(low){ P(LP,LH,cream,LP/2,LH/2); P(LP+.03,.02,creamD,LP/2+.015,LH+.01); P(.006,.008,gl,LP+.024,LH-.006,l-.04); } };
      face('x',X0+.02,1,za,zb); face('x',xb,-1,za,zb); for(const [a,b] of [[xa,ST[0].b],[ST[1].a,ST[1].b],[10.63,xb]]) face('z',za,1,a,b); for(const [a,b] of [[xa,DW.x0-.13],[DW.x1+.13,xb]]) face('z',zb,-1,a,b,false); B(1.46,CY-2.8,.02,cream,(DW.x0+DW.x1)/2,(CY+2.8)/2,zb-.01);
      { const x0=9.15, x1=10.45; B(x1-x0,.4,.16,woodD,XM,2.55,4.585); B(x1-x0,.05,.2,cyD,XM,2.33,4.585); }   // 門洞上半的木板，和隔壁製茶室的門一樣高

      // 馬桶間：平常門關著，走近自己開，坐下就關
for(const x of [9.18,10.58]){ B(.1,CY,SZ-.05-za,cream,x,CY/2,(za+SZ-.05)/2); OB(x-.05,x+.05,za,SZ+.05); }
      { const sp=new THREE.Shape(), x1=10.63; sp.moveTo(xa,0); for(const D of ST){ sp.lineTo(D.x0,0); sp.lineTo(D.x0,DH); sp.lineTo(D.x1,DH); sp.lineTo(D.x1,0); } sp.lineTo(x1,0); sp.lineTo(x1,CY); sp.lineTo(xa,CY); sp.closePath(); const w=new THREE.Mesh(new THREE.ExtrudeGeometry(sp,{depth:.1,bevelEnabled:false}),cream); w.position.z=SZ-.05; scene.add(sh(w)); }
      for(const D of ST){ for(const x of [D.x0,D.x1]) B(.04,DH,.13,oak,x,DH/2,SZ); B(D.x1-D.x0+.04,.04,.13,oakH,(D.x0+D.x1)/2,DH,SZ); OB(D.a-.05,D.x0-.15,SZ-.05,SZ+.05); OB(D.x1+.15,D.b+.05,SZ-.05,SZ+.05); }
      const pull=(w,y,pv,d)=>{ for(const s of [-1,1]){ B(.014,.3,.014,chrome,-w+.07,y,s*(d+.022),pv); for(const e of [-.12,.12]) B(.012,.012,.024,chrome,-w+.07,y+e,s*(d+.01),pv); } };
      const stalls=ST.map(DS=>door(DS.x1,SZ-.02,{near:[turnX((DS.x0+DS.x1)/2),turnX(SZ),1.0]},(P,pv,tag,ind)=>{ const w=lw(DS); P(w,H,.036,oak,-w/2,H/2+.02,0); pull(w,1.0,pv,.018); B(.05,.016,.006,ind,-w+.08,1.24,.021,pv,tag); }));
      // 大門：兩片長布簾，有人走近往兩邊收
      { const PC=4.52, w0=(DW.x1-DW.x0+.05)/2, h=2.2, cl=m(0xffffff,.95,{side:THREE.DoubleSide,map:ctex(128,384,(g,w,hh)=>{ const R=rnd(31); g.fillStyle='#e7dcc8'; g.fillRect(0,0,w,hh); for(let y=0;y<hh;y+=2){ g.fillStyle=`rgba(160,140,110,${.04+R()*.06})`; g.fillRect(0,y,w,1); } for(let x=0;x<w;x+=3){ g.fillStyle='rgba(255,255,255,.06)'; g.fillRect(x,0,1,hh); } g.fillStyle='rgba(140,112,80,.35)'; g.fillRect(0,hh-9,w,2); })});
        const rod=C(.011,.011,DW.x1-DW.x0+.1,cyD,(DW.x0+DW.x1)/2,2.27,PC,scene,10); rod.rotation.z=Math.PI/2; const N=[], cx=turnX((DW.x0+DW.x1)/2), cz=turnX(PC); let k=0;
        for(const e of [-1,1]){ const g=new THREE.PlaneGeometry(w0,h,28,1), P=g.attributes.position; for(let i=0;i<P.count;i++) P.setZ(i,Math.sin((P.getX(i)/w0+.5)*Math.PI*7)*.013); g.translate(-e*w0/2,-h/2,0); g.computeVertexNormals(); const o=new THREE.Mesh(g,cl); o.position.set(e>0?DW.x1+.03:DW.x0-.03,2.275,PC); o.userData={type:'block'}; pickables.push(o); scene.add(sh(o)); ZL_DYN.push(o); N.push(o); }
        ZL_ANIM.push(dt=>{ const on=Math.hypot(ME.x-cx,ME.z-cz)<1?1:0; k+=(on-k)*Math.min(1,(dt||.016)*5); for(const o of N){ o.scale.x=1-.68*k; o.scale.z=1+1.6*k; } }); }

      // 免治馬桶
      for(const [k,D] of ST.entries()){ const tx=D.c, stall=stalls[k], g=grp(tx,za+LP,Math.PI), tag={type:'wcseat',i:WC.seats.length}, S=(...a)=>{ const o=box(...a,g); pick(o,tag); return sh(o); }, zf=-.36;   // 這組的 -z 朝房裡
        const si=addSeat(tx,za+LP+.42,Math.PI,'wc',NT('wc.seat')); SEATS[si].ap={x:turnX(tx),z:turnX(za+LP+.98)}; stall.si=si; OB(tx-.2,tx+.2,za,za+LP+.62);
        pick(L([[0,0],[.14,0],[.12,.2],[.16,.36]],porc,0,0,zf+.06,g),tag); const bowl=new THREE.Mesh(new THREE.SphereGeometry(.19,22,12,0,Math.PI*2,0,Math.PI/2),porc); bowl.rotation.x=Math.PI; bowl.scale.set(1,.55,1.3); bowl.position.set(0,.42,zf-.02); g.add(bowl); pick(bowl,tag);
        S(.34,.06,.24,porc,0,.42,zf+.2); pick(ext(rrect(.4,.42,.04),.13,porc,0,.46,-.175,g,.02),tag); box(.05,.012,.02,chrome,-.13,.8,-.2,g); const seat=new THREE.Mesh(new THREE.TorusGeometry(.165,.028,8,26),W); seat.rotation.x=Math.PI/2; seat.scale.set(1,1.3,1); seat.position.set(0,.45,zf-.02); g.add(seat);
        S(.36,.07,.14,W,0,.46,zf+.22); const led=m(0x9ad0ff,.3,{emissive:0x4aa8ff,emissiveIntensity:0}); box(.03,.006,.015,led,.12,.497,zf+.18,g);
        const lid=grp(0,zf+.16,0,.48,g), lp=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.022,26),W); lp.scale.z=1.3; lp.position.z=-.24; lid.add(lp); pick(lp,tag); WC.seats.push({lid,led,open:false,si}); ZL_DYN.push(lid);
        // 紙捲、遙控、高處一扇小窗，借貓房那邊的天光
        const wx=D.b, wl=k?D.a:X0+.02+LP; C(.055,.055,.1,towel,wx-.07,.74,za+.62).rotation.z=Math.PI/2; B(.12,.014,.014,oak,wx-.06,.74,za+.62); pick(B(.016,.2,.06,W,wl+.008,.88,za+.66),tag); for(let k=0;k<4;k++) B(.004,.012,.022,m(k?0xc8ccd0:0x4a8ad0,.3),wl+.018,.94-k*.03,za+.66);
        { const w=.8, h=.34, y=2.35; B(w,h,.012,m(0xf6f4ee,.4,{emissive:0xf0ebe0,emissiveIntensity:.5}),tx,y,za+.026); for(const e of [-1,1]){ B(w+.05,.03,.035,oakH,tx,y+e*h/2,za+.036); B(.03,h+.03,.035,oak,tx+e*w/2,y,za+.036); } B(.02,h,.03,oak,tx,y,za+.036); }
        const sl=new THREE.PointLight(0xffdcb2,.8,3,1.7); sl.position.set(tx,2.8,.95); scene.add(sl); }

      // 小便斗：圓角的白瓷，掛在牆上
      { const ux=11.2, g=grp(ux,za+LP,0,.4), ut={type:'wcuri',x:turnX(ux),z:turnX(za+LP+.62),fz:turnX(za)}; OB(ux-.2,ux+.2,za,za+LP+.3);
        const s=rrect(.36,.68,.06); s.holes.push(rrect(.25,.5,.05,0,.09,THREE.Path)); pick(ext(s,.24,porc,0,0,.02,g,.015),ut); pick(ext(rrect(.3,.6,.05,0,.04),.03,m(0xeeeae2,.25),0,0,.02,g),ut); const b=new THREE.Mesh(new THREE.SphereGeometry(.125,22,10,0,Math.PI*2,Math.PI/2,Math.PI/2),porc); b.material=m(0xf2eee6,.2,{side:THREE.DoubleSide}); b.scale.set(1,.7,.95); b.position.set(0,.2,.15); g.add(b); C(.014,.014,.006,chrome,0,.122,.15,g,14); C(.014,.014,.05,chrome,0,.53,.07,g,14).rotation.x=Math.PI/2; const e=new THREE.Mesh(new THREE.CircleGeometry(.016,18),m(0x55585a,.2)); e.position.set(0,.635,.276); g.add(e);
        const mt=ext(rrect(.6,.44,.02),.012,cotton,ux,.01,za+LP+.86); mt.rotation.x=-Math.PI/2;
        // 上方掛一幅花鳥：歌川廣重《燕與藤》（大都會美術館開放資料，館藏 36726）
        const W=.4, HH=W*998/760, y=1.78, pz=za+.02, t=new THREE.TextureLoader().load('painting-wisteria.jpg'); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=MAXANI; B(W+.11,HH+.11,.012,m(0xf6f1e6,.95),ux,y,pz+.008); const pic=new THREE.Mesh(new THREE.PlaneGeometry(W,HH),m(0xffffff,.85,{map:t})); pic.position.set(ux,y,pz+.016); scene.add(pic); for(const e of [-1,1]){ B(W+.14,.02,.026,oakH,ux,y+e*(HH/2+.06),pz+.013); B(.02,HH+.14,.026,oak,ux+e*(W/2+.06),y,pz+.013); } hit('gswisteria',W+.14,HH+.14,.04,ux,y,pz+.02); }

      // 洗手台：橡木台下一格開著的物櫃，只放毛巾；石碗、竹筒出水、一面方鏡
      const bx=8.42, bz=zb-.27, cw=1.0;
      { const D=.46, z=zb-D/2; B(cw,.05,.48,oakH,bx,.76,zb-.24); for(const e of [-1,1]) B(.03,.615,D,oak,bx+e*(cw/2-.015),.4275,z); B(cw-.06,.03,D,oakH,bx,.135,z); B(cw-.06,.025,D-.02,oakH,bx,.44,z); B(cw-.06,.6,.015,oak,bx,.43,zb-.01); B(cw-.02,.12,.03,oakH,bx,.06,zb-.2);
        for(const [y,n] of [[.15,4],[.4525,4]]) for(const x of [-.29,0,.29]) for(let i=0;i<n;i++) B(.24,.045,.3,(x?i%2:(i+1)%2)?cotton:towel,bx+x,y+.0235+i*.048,z-.03);
        OB(bx-cw/2,bx+cw/2,zb-.48,zb);
        const bowl={type:'wcbowl'}, tag={type:'wcspout',i:WC.spouts.length}; pick(L([[0,0],[.2,0],[.25,.05],[.265,.14],[.245,.17],[.19,.17],[.17,.1],[0,.08]],m(0x8f8b84,.95,{map:T.granite}),bx,.785,bz),bowl); const py=.92, pool=disc(.187,m(0xb4c6c4,.05,{transparent:true,opacity:.7}),bx,py,bz);
        const pipe=pick(C(.024,.024,.27,bamboo,bx,1.17,zb-.135,scene,12),tag); pipe.rotation.x=Math.PI/2; for(const d of [.05,.2]){ const n=new THREE.Mesh(new THREE.TorusGeometry(.025,.005,5,12),bambooD); n.position.set(bx,1.17,zb-d); scene.add(n); } const tip=pick(C(.02,.024,.07,bamboo,bx,1.145,bz+.01,scene,12),tag); tip.rotation.x=-.6;
        const stM=m(0xeaf4f8,.05,{transparent:true,opacity:.8,emissive:0x8aa8b8,emissiveIntensity:.25}), sm=new THREE.Mesh(new THREE.CylinderGeometry(.006,.009,.2,8,1,true),stM); sm.position.set(bx,1.02,bz+.02); sm.visible=false; scene.add(sm); const rip=[]; for(let k=0;k<3;k++){ const r=new THREE.Mesh(new THREE.RingGeometry(.03,.036,24),new THREE.MeshBasicMaterial({color:0xf2f8fa,transparent:true,opacity:0,depthWrite:false})); r.rotation.x=-Math.PI/2; r.position.set(bx,py+.002,bz+.02); scene.add(r); rip.push(r); } WC.spouts.push({on:false,st:sm,rip}); ZL_DYN.push(sm,...rip);
        L([[0,0],[.032,0],[.036,.1],[.028,.13],[.012,.14]],m(0xf4f2ee,.3),bx+.38,.785,zb-.18); C(.006,.006,.04,chrome,bx+.38,.94,zb-.18,scene,8); B(.011,.011,.05,chrome,bx+.38,.958,zb-.2);
        WC.addMirror({x:turnX(bx),y:1.74,z:turnX(zb-.045),w:.8,h:.8,back:SWAP,room:p=>{ const x=turnX(p.x), z=turnX(p.z); return x>X0&&x<X1&&z>QZ&&z<Z1; }}); B(.8,.8,.01,oak,bx,1.74,zb-.03); for(const e of [-1,1]){ B(.84,.02,.03,oakH,bx,1.74+e*.41,zb-.035); B(.02,.84,.03,oak,bx+e*.41,1.74,zb-.035); }
        const pl=new THREE.PointLight(0xffe8cc,.6,2.6,2); pl.position.set(bx,1.95,zb-.6); scene.add(pl);
        const r=ext(rrect(.9,.5,.02),.012,cotton,bx,.01,zb-.56); r.rotation.x=-Math.PI/2; }

      // 洗手台旁的牆：烘手機、掛著的擦手巾
      { const wx=X0+.04, q=grp(wx,3.55,Math.PI/2,1.2), dt={type:'wcdry'}; pick(ext(rrect(.25,.32,.035),.13,ivory,0,0,.015,q,.018),dt); const f=ext(rrect(.17,.05,.024,0,.21),.006,oakH,0,0,.16,q); pick(f,dt); B(.15,.006,.05,m(0x4a4640,.6),0,-.02,.08,q); const led=m(0xffe2b0,.4,{emissive:0xffc070,emissiveIntensity:0}); C(.008,.008,.006,led,0,.12,.166,q,14).rotation.x=Math.PI/2;
        const air=new THREE.Mesh(new THREE.CylinderGeometry(.05,.1,.3,18,1,true),new THREE.MeshBasicMaterial({color:0xfff0d8,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide})); air.position.set(0,-.18,.08); q.add(air); ZL_DYN.push(air); WC.dryer={led,air,t:0};
        const z=3.1, y=1.46; for(const e of [-1,1]) C(.009,.009,.09,oak,wx+.045,y,z+e*.17,scene,10).rotation.z=Math.PI/2; C(.011,.011,.42,oak,wx+.085,y,z,scene,12).rotation.x=Math.PI/2; for(const [d,h] of [[.017,.4],[-.017,.3]]) B(.012,h,.28,towel,wx+.085+d,y-h/2+.005,z); C(.022,.022,.28,towel,wx+.085,y,z,scene,14).rotation.x=Math.PI/2; for(const o of [.3,.33]) B(.014,.012,.282,m(0xcfc0a6,.95),wx+.102,y-o,z); }
      // 光：天花板正中一片方燈，四周一道細木邊
      { const lx=XM, lz=3.05; B(.5,.03,.5,m(0xfff6e8,.8,{emissive:0xffe4bf,emissiveIntensity:.7}),lx,CY-.02,lz); for(const e of [-1,1]){ B(.54,.04,.02,oakH,lx,CY-.02,lz+e*.26); B(.02,.04,.54,oak,lx+e*.26,CY-.02,lz); } const lp=new THREE.PointLight(0xffd9ae,1.7,5.4,1.5); lp.position.set(lx,2.7,lz); scene.add(lp);
        for(const [a,b,z] of [[xa,xb,zb-.015],[xa,xb,SZ+.065]]) B(b-a,.05,.03,oakH,(a+b)/2,CY-.025,z); for(const x of [xa+.03,xb-.015]) B(.03,.05,zb-SZ-.05,oak,x,CY-.025,(zb+SZ+.05)/2); } }

    // ---- 貓房
    { const xa=X0+.02, xb=X1-.02, za=Z0+.02, zq=QZ-.05, pad=(x,y,z,w,d,g=scene,mt=cotton)=>{ const o=B(w,.03,d,mt,x,y,z,g); return o; }, spot=(x,z,h,ap,via,poses,yaw,o={})=>CAT_SPOTS.push(Object.assign({x:turnX(x),z:turnX(z),h,ap:ap&&ap.map(turnX),via:via.map(q=>[turnX(q[0]),turnX(q[1]),q[2],q[3]]),poses,yaw:turnA(yaw)},o));
      const post=(x,z,y0,y1,r=.045)=>{ C(r,r,y1-y0,rope,x,(y0+y1)/2,z,scene,18); }, plat=(x,y,z,w,d)=>{ B(w,.03,d,cy,x,y-.045,z); pad(x,y-.015,z,w-.03,d-.03); };   // y 是貓踩的高度
      const rimM=m(0xb8a283,.98), cush=[m(0x55636c,.98),m(0xe4d9c3,.98)], label=t=>{ const p=new THREE.Mesh(new THREE.PlaneGeometry(.15,.05),m(0xffffff,.6,{map:textCanvas(300,100,(g,w,h)=>{ g.fillStyle='#d9c08a'; g.fillRect(0,0,w,h); g.strokeStyle='#8a6a38'; g.lineWidth=5; g.strokeRect(6,6,w-12,h-12); g.fillStyle='#3a2616'; g.font='600 54px "Noto Serif TC",serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(t,w/2,h/2+3); })})); return p; };
      // 從後門看進來：左邊跳臺、躺式貓抓板、飲水機，正對面貓床和碗架，右邊砂盆和暗門；中間空著
      // 跳臺：窗邊左角，五根劍麻柱、一個小屋、五層，最高那層接空中步道
      const SKY=2.15, TA=[9.3,-2.72], t1=[8.72,-2.62,.5], t2=[8.1,-3.0,.94], t3=[8.72,-3.62,1.34], t4=[8.1,-3.7,1.81], t5=[8.08,-2.86,SKY,1];
      B(1.14,.05,1.56,cy,8.4,.025,-3.17); post(8.72,-2.62,.05,.44); post(8.1,-3.05,.45,.88,.04); post(8.76,-3.66,.05,1.28); post(8.02,-3.78,.05,1.7); post(8.12,-2.52,.05,2.09); plat(8.72,.5,-2.62,.44,.44); plat(8.1,.94,-3.05,.46,.46); plat(8.72,1.34,-3.62,.46,.44); plat(8.1,1.76,-3.7,.46,.44); plat(8.08,SKY,-2.72,.5,.7);
      { const w=.52, h=.4, d=.52, g=grp(8.12,-3.1,Math.PI/2,.05), s=new THREE.Shape(); s.moveTo(-w/2,0); s.lineTo(w/2,0); s.lineTo(w/2,h); s.lineTo(-w/2,h); s.closePath(); const c=new THREE.Path(); c.absarc(0,h*.47,.14,0,Math.PI*2); s.holes.push(c); const f=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false,curveSegments:24}),cy); f.position.z=d/2-.02; g.add(sh(f)); for(const e of [-1,1]) B(.02,h,d-.04,cy,e*(w/2-.01),h/2,0,g); B(w,h,.02,cy,0,h/2,-d/2+.01,g); B(w,.02,d,cy,0,h-.01,0,g); pad(0,.02,0,w-.06,d-.06,g,indigo); }
      { const q=grp(8.1,-3.7,0,1.75); L([[0,0],[.19,0],[.225,.05],[.235,.1]],wv(10,1),0,0,0,q); ring(.236,.011,cane,0,.1,0,q); mound([[0,.05],[.16,.05],[.215,.08]],indigo,0,0,0,q); }   // 第四層一個竹籃
      tube([[8.92,.44,-2.5],[8.92,.36,-2.48],[8.92,.27,-2.49]],.003,cane,scene,6); { const b=new THREE.Mesh(new THREE.SphereGeometry(.028,12,10),m(0xa8483a,.95)); b.position.set(8.92,.25,-2.49); scene.add(sh(b)); }
      OB(xa,8.98,za,-2.39); hit('gstree',1.15,2.1,1.55,8.4,1.05,-3.17);
      spot(...t1,TA,[],['sit','loaf'],.9); spot(...t2,TA,[t1],['loaf','sit'],1.2,{high:true}); spot(...t3,TA,[t1,t2],['sit','sphinx'],.7,{high:true}); spot(...t4,TA,[t1,t2,t3],['curl','loaf'],.5,{high:true});

      // 空中步道：跳臺頂 → 左牆 → 隔牆（一小段藤圈）→ 一塊小木板 → 天花板的小口 HT。離地 2.15，人從底下走
      const rail=(ax,at,a,b,n)=>{ const l=b-a, c=(a+b)/2; if(ax==='x'){ B(.28,.03,l,cy,at,SKY-.045,c); B(.22,.012,l-.06,cotton,at,SKY-.022,c); B(.02,.05,l,cyD,at+n*.13,SKY-.01,c); for(let z=a+.2;z<b;z+=.75) B(.22,.12,.022,cyD,at-n*.02,SKY-.12,z); } else { B(l,.03,.28,cy,c,SKY-.045,at); B(l-.06,.012,.22,cotton,c,SKY-.022,at); B(l,.05,.02,cyD,c,SKY-.01,at+n*.13); for(let x=a+.2;x<b;x+=.75) B(.022,.12,.22,cyD,x,SKY-.12,at-n*.02); } };
      const WX0=xa+.15, WZ=zq-.15, HT={x0:9.45,x1:10.1,z0:zq-.52,z1:zq-.04}, AY=CY+.06; rail('x',WX0,-2.4,zq,1); rail('z',WZ,xa+.29,8.95,-1);
      for(let i=0;i<4;i++){ const o=new THREE.Mesh(new THREE.TorusGeometry(.17,.009,6,20,Math.PI),cane); o.scale.y=1.95; o.rotation.y=Math.PI/2; o.position.set(8.3+i*.13,SKY-.03,WZ); scene.add(sh(o)); } for(const a of [.6,1.57,2.54]){ const o=C(.006,.006,.43,cane,8.495,SKY-.03+Math.sin(a)*.17*1.95,WZ+Math.cos(a)*.17,scene,6); o.rotation.z=Math.PI/2; }
      const u1=[9.22,WZ,2.74], u2=[9.78,WZ,AY,1], v1=[10.13,4.55,AY,1], v2=[10.13,4.9,AY,1]; plat(9.22,2.74,WZ,.36,.28); B(.022,.12,.2,cyD,9.22,2.62,WZ+.02);
      const LT=.56, s1=[11.5,-2.2,LT], AR=[10.95,-2.2], k4=[WX0,WZ,SKY,1], k5=[8.85,WZ,SKY,1], TL=[t1,t2,t3,t4,t5];
      spot(...t5.slice(0,3),TA,[t1,t2,t3,t4],['sit','sphinx'],1.2,{high:true,sky:1}); spot(WX0,-1.3,SKY,TA,TL,['sphinx','loaf'],1.57,{high:true,sky:1}); spot(8.1,WZ,SKY,TA,[...TL,k4],['side','sphinx'],Math.PI,{high:true,sky:1});
      hit('gssky',.34,.3,2.3,WX0,SKY,-1.25); hit('gssky',1.1,.3,.34,8.45,SKY,WZ);

      // 天花板：平的木板，順著房間長的方向鋪，三根細樑；靠隔牆一個小口，收一圈木框
      { const bd=ctex(512,512,(g,w,h)=>{ const R=rnd(43); for(let i=0;i<4;i++){ const x=i*128, v=(R()-.5)*14; g.fillStyle=`rgb(${182+v|0},${138+v|0},${96+v|0})`; g.fillRect(x,0,128,h); for(let k=0;k<26;k++){ g.fillStyle=`rgba(${R()<.6?'104,66,38':'226,186,140'},${.05+R()*.12})`; g.fillRect(x+R()*126,0,.8+R()*2.4,h); } g.fillStyle='rgba(60,36,20,.55)'; g.fillRect(x,0,2.5,h); } }); bd.wrapS=bd.wrapT=THREE.RepeatWrapping; bd.repeat.set(1.25,.5);
        const sp=new THREE.Shape(), h=new THREE.Path(), zt=QZ-.05; sp.moveTo(X0-.1,-zt); sp.lineTo(X1+.1,-zt); sp.lineTo(X1+.1,-Z0+.05); sp.lineTo(X0-.1,-Z0+.05); sp.closePath(); h.moveTo(HT.x0,-HT.z0); h.lineTo(HT.x1,-HT.z0); h.lineTo(HT.x1,-HT.z1); h.lineTo(HT.x0,-HT.z1); h.closePath(); sp.holes.push(h);
        const o=new THREE.Mesh(new THREE.ShapeGeometry(sp),m(0xffffff,.75,{map:bd,side:THREE.DoubleSide})); o.rotation.x=-Math.PI/2; o.position.y=CY; scene.add(sh(o));
        for(const z of [-3.3,-2.2,-1.1]) B(X1-X0,.09,.075,cy,XM,CY-.045,z); for(const x of [X0+.045,X1-.045]) B(.05,.05,QZ-Z0-.05,cy,x,CY-.025,(Z0+QZ-.05)/2); B(X1-X0,.05,.05,cy,XM,CY-.025,Z0+.045);
        const cx=(HT.x0+HT.x1)/2, cz=(HT.z0+HT.z1)/2, w=HT.x1-HT.x0, d=HT.z1-HT.z0; for(const e of [-1,1]){ B(w+.08,.1,.035,cyD,cx,CY+.025,cz+e*(d/2+.017)); B(.035,.1,d,cyD,cx+e*(w/2+.017),CY+.025,cz); } }

      // 天花板上面：一條木板從小口通到南廳門上的氣窗；氣窗一排直木條，靠邊那格是空的，外面一小塊踏板，再幾塊窄木階靠牆下來
      { const V=CATR.vent, zi=4.49, zo=4.70, y0=V.y0, y1=V.y1, x0=V.w0, x1=V.w1, dk=m(0x2a1e16,.95); B(1.1,.03,4.6,cy,9.9,CY+.045,2.2); B(1.12,.4,.02,dk,x0+.3-.05,3.52,2.6).visible=true;
        const fr=(w,h,x,y)=>B(w,h,.3,woodD,x,y,(zi+zo)/2+.01); fr(x1-x0,.03,(x0+x1)/2,y0+.005); fr(x1-x0,.03,(x0+x1)/2,y1-.005); fr(.03,y1-y0,x0+.01,(y0+y1)/2); fr(.03,y1-y0,x1-.01,(y0+y1)/2); fr(.03,y1-y0,9.92,(y0+y1)/2);
        for(let x=x0+.09;x<9.88;x+=.075) B(.02,y1-y0,.025,cyD,x,(y0+y1)/2,zo-.01); for(const y of [y0+.11,y1-.11]) B(9.92-x0,.018,.02,cyD,(x0+9.92)/2,y,zo-.012);
        for(const e of [0,1]) B(x1-x0+.12,.05,.03,cyD,(x0+x1)/2,e?y1+.02:y0-.02,zo+.01); for(const x of [x0-.035,x1+.035]) B(.05,y1-y0+.09,.03,cyD,x,(y0+y1)/2,zo+.01); hit('gsvent',x1-x0,y1-y0,.05,(x0+x1)/2,(y0+y1)/2,zo+.03);
        const zs=zo+.13, st=[[10.13,y0+.0,.36],[10.76,2.76],[10.98,2.2],[10.76,1.64],[10.98,1.08],[10.76,.52]], P=st.map(([x,y])=>[x,zs,y+.03]); for(const [x,y,w=.27] of st){ B(w,.026,.23,cyD,x,y+.013,zo+.125); B(w-.06,.07,.02,cyD,x,y-.035,zo+.02); }
        P[0][3]=1; const g0=[10.8,5.35], up=[...P].reverse(); CAT_TUNNEL.pts=[...TL,k4,k5,u1,u2,v1,P[0],...P.slice(1)].map(q=>[turnX(q[0]),turnX(q[1]),q[2],q[3]]); CAT_TUNNEL.a={x:turnX(TA[0]),z:turnX(TA[1])}; CAT_TUNNEL.b={x:turnX(g0[0]),z:turnX(g0[1])};
        spot(...P[0].slice(0,3),g0,up.slice(0,-1),['sit','sphinx'],0,{high:true,sky:1,far:2}); }

      // 貓床：靠隔牆一座矮櫃，兩層六格，一隻一張：厚墊、靠背的包布、床頭的名牌
      { const W=.64, H=.43, D=.48, x0=xa+.06, z0=zq-D, zc=zq-D/2; B(W*3+.03,.06,D-.04,cyD,x0+W*1.5,.03,zc); for(let j=0;j<=2;j++) B(W*3+.03,.025,D,cy,x0+W*1.5,.07+j*H,zc); for(let i=0;i<=3;i++) B(.025,H*2,D,cy,x0+i*W,.07+H,zc); B(W*3,H*2,.012,cyD,x0+W*1.5,.07+H,zq-.006);
        for(let k=0;k<6;k++){ const i=k%3, j=k>2?1:0, x=x0+W*(i+.5), y=.0825+j*H, mt=cush[(i+j)%2], g=grp(x,zc,0,y), v=VRT['cat'+(k+1)];
          const R=(w,d,r)=>{ const s=new THREE.Shape(), a=w/2, b=d/2; s.moveTo(-a+r,-b); s.lineTo(a-r,-b); s.absarc(a-r,-b+r,r,-Math.PI/2,0); s.lineTo(a,b-r); s.absarc(a-r,b-r,r,0,Math.PI/2); s.lineTo(-a+r,b); s.absarc(-a+r,b-r,r,Math.PI/2,Math.PI); s.lineTo(-a,-b+r); s.absarc(-a+r,-b+r,r,Math.PI,Math.PI*1.5); return s; }, bev=(s,d,b,mt,y)=>{ const o=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:8}),mt); o.rotation.x=-Math.PI/2; o.position.y=y; g.add(sh(o)); };
          bev(R(W-.09,D-.09,.09),.03,.014,mt,.014); const rim=R(W-.07,D-.07,.1); rim.holes.push(R(W-.17,D-.17,.07)); bev(rim,.03,.012,rimM,.03); { const b=B(W-.14,.13,.035,rimM,0,.135,D/2-.045,g); b.rotation.x=.12; }
          const p=label(String(v&&v.title||['柑仔','虎仔','火炭','襪仔','毛筆','花布'][k])); p.rotation.y=Math.PI; p.position.set(x,.07+j*H+(j?0:0),z0-.004); p.scale.set(.85,.5,1); scene.add(p); B(.14,.034,.006,m(0xb79a5c,.4,{metalness:.4}),x,.07+j*H,z0-.0005);
          spot(x,zc-.01,y+.062,[x,z0-.3],[],['curl','curl','side','loaf'],Math.PI,{nest:k+1,bias:c=>c.kind===k?-5:14}); }
        OB(xa,x0+W*3+.03,z0,zq); hit('gsnest',W*3,H*2+.1,D+.02,x0+W*1.5,.5,zc); }

      // 貓抓板：後門邊一片直的、左牆邊一座躺著磨的
      { const g=grp(10.82,za,0,.08); B(.4,.86,.022,cy,0,.43,.011,g); B(.32,.78,.02,rope,0,.43,.028,g); hit('gsscr',.42,.9,.06,10.82,.5,za+.03); }
      { const x=8.1, z=-1.86, s=new THREE.Shape(); s.moveTo(-.4,0); s.lineTo(.4,0); s.lineTo(.4,.2); s.bezierCurveTo(.2,.06,-.1,.08,-.4,.24); s.closePath(); const o=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.26,bevelEnabled:false,curveSegments:16}),m(0xffffff,.95,{map:texRep(ctex(64,64,(g,w,h)=>{ g.fillStyle='#b98f5c'; g.fillRect(0,0,w,h); for(let y=0;y<h;y+=8){ g.fillStyle='rgba(90,58,26,.35)'; g.fillRect(0,y,w,2); } }),1,3)})); o.rotation.y=Math.PI/2; o.position.set(x-.13,0,z); scene.add(sh(o)); OB(xa,x+.15,z-.41,z+.41); hit('gsscr',.3,.26,.82,x,.13,z); spot(x,z-.05,.105,[8.62,z],[],['side','loaf'],0); }

      // 砂盆：右牆一座矮櫃，三格
      const sand=m(0xffffff,1,{map:ctex(128,128,(g,w,h)=>{ g.fillStyle='#cfc4ae'; g.fillRect(0,0,w,h); speck(g,w,h,3000,['#b8ab92','#e6dcc8','#a89a80'],.8,[1,3]); })}), tray=m(0x7a5238,.4);
      { const W=.73, D=.54, z0=za+.03, cx=xb-D/2; B(D,.03,W*3+.03,cy,cx,LT-.032,z0+W*1.5); pad(cx,LT-.0149,z0+W*1.5,D-.08,W*3-.1); B(.012,LT-.05,W*3,cyD,xb-.006,LT/2,z0+W*1.5); B(D,.02,W*3,cyD,cx,.01,z0+W*1.5); for(let i=0;i<=3;i++) B(D,LT-.05,.025,cy,cx,LT/2-.02,z0+i*W);
        for(let i=0;i<3;i++){ const z=z0+W*(i+.5), g=grp(cx,z); B(D-.06,.06,.015,tray,0,.055,-.34,g); B(D-.06,.06,.015,tray,0,.055,.34,g); B(.015,.13,.7,tray,-D/2+.03,.09,0,g); B(D-.08,.05,.66,sand,0,.06,0,g); B(D,.1,W-.03,cy,0,LT-.1,0,g).scale.x=.04; g.children[g.children.length-1].position.x=-D/2+.011; const s=B(.02,.012,.2,cy,-D/2+.02,.165,.12,g); s.rotation.x=.12; B(.08,.02,.09,cy,-D/2+.05,.15,.24,g); spot(cx,z,.088,[10.95,z],[],['sit'],-Math.PI/2,{sec:9,far:1.5}); hit('gslitter',.56,LT,W-.04,cx,LT/2,z); }
        OB(xb-D,xb,z0,z0+W*3+.015); spot(...s1,AR,[],['loaf','sit'],-1.57); }

      // 碗架：靠隔牆，貓床旁邊，六組，一隻一組：白碗飼料、青碗罐頭
      { const z=zq-.14, x0=9.94, S=.28, y=.11, white=m(0xf1ece0,.3), cel=m(0x8fa8a2,.35), dry=m(0xffffff,.95,{map:ctex(64,64,(g,w,h)=>{ g.fillStyle='#6f4c2c'; g.fillRect(0,0,w,h); const R=rnd(9); for(let i=0;i<150;i++){ g.fillStyle=shade('#94683e',(R()-.5)*.2); g.beginPath(); g.arc(R()*w,R()*h,3.2,0,7); g.fill(); g.strokeStyle='rgba(50,28,10,.5)'; g.lineWidth=.8; g.stroke(); } })}), wet=m(0xb27a5c,.55), WET=[];
        B(S*6,.025,.26,cy,x0+S*3,y-.0125,z); for(const e of [.1,3,5.9]) B(.03,y-.025,.22,cyD,x0+S*e,(y-.025)/2,z); const bw=(mt,x)=>L([[0,.004],[.045,.004],[.066,.038],[.062,.042],[.042,.012],[0,.012]],mt,x,y,z-.06,scene,24);
        for(let i=0;i<6;i++){ const x=x0+S*(i+.5); bw(white,x-.069); mound([[0,.036],[.035,.034],[.056,.03]],dry,x-.069,y,z-.06,scene,20); bw(cel,x+.069); const w=mound([[0,.044],[.02,.042],[.038,.034],[.05,.026]],wet,x+.069,y,z-.06,scene,18); w.visible=false; ZL_DYN.push(w); WET.push(w); }
        hit('gsbowl',S*6,.2,.28,x0+S*3,.12,z); OB(x0,x0+S*6,zq-.2,zq);
        // 罐頭：照作息裡「開罐頭」的時間（阿恩，後台 plan.lai），開了四分鐘後六碗都有，貓一隻一隻吃完
        const T=Object.values(typeof DPLAN!=='undefined'?DPLAN:{}).flat().filter(e=>e.k==='開罐頭').map(e=>e.at+4), since=()=>{ const t=taipeiNow().min; return Math.min(999,...T.map(a=>(t-a+1440)%1440)); }; let nx=0, was=false; const full=i=>{ const q=since(); return q<22+i*4; };
        ZL_ANIM.push(()=>{ const n=performance.now(); if(n<nx) return; nx=n+2000; WET.forEach((w,i)=>w.visible=full(i)); const on=since()<8; if(on&&!was&&window.__CATS) for(const c of window.__CATS.cats) if(c.st==='rest') c.until=Math.min(c.until,c.t+Math.random()*70); was=on; });
        for(let i=0;i<6;i++){ const x=x0+S*(i+.5)+.069; spot(x,z-.48,0,null,[],['eat'],0,{sec:22,far:1,bias:c=>c.kind===i?(full(i)?-45:0):30}); }
        // 飲水機：白瓷的，水從上面的小碟滿出來，流回底下的盤子。放在左牆，離碗和砂盆都遠一點
        const x=xa+.15, fz=-1.27; L([[0,0],[.12,0],[.135,.02],[.14,.075],[.128,.08],[.12,.045],[0,.04]],white,x,0,fz,scene,32); disc(.122,m(0xa9c0c2,.05,{transparent:true,opacity:.75}),x,.066,fz); L([[.05,.04],[.036,.1],[.03,.15],[.07,.175],[.074,.186],[.066,.184],[0,.172]],white,x,0,fz,scene,28); disc(.066,m(0xb9cfd0,.04,{transparent:true,opacity:.8}),x,.1835,fz);
        const wf=new THREE.Mesh(new THREE.CylinderGeometry(.0745,.092,.115,28,1,true),m(0xdcecef,.05,{transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false})); wf.position.set(x,.126,fz); scene.add(wf); const rp=[]; for(let i=0;i<3;i++){ const r=new THREE.Mesh(new THREE.RingGeometry(.016,.0185,24),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.3,depthWrite:false})); r.rotation.x=-Math.PI/2; r.position.set(x,.1845,fz); scene.add(r); rp.push(r); } ZL_DYN.push(wf,...rp);
        ZL_ANIM.push(()=>{ const w=performance.now()/1000; wf.material.opacity=.26+.05*Math.sin(w*9); rp.forEach((r,i)=>{ const ph=(w*.7+i/3)%1; r.scale.setScalar(1+ph*2.6); r.material.opacity=.4*(1-ph); }); });
        OB(xa,x+.06,fz-.12,fz+.12); hit('gsfount',.3,.22,.32,x,.11,fz); spot(x+.55,fz,0,null,[],['eat'],-Math.PI/2,{sec:9,far:1}); }

      // 和室的暗門，貓房這一側：木框、一塊踏階
      { const [a,b]=SKZ, h=CATR.secret.h, x=X1+.02, c=(a+b)/2; for(const z of [a-.025,b+.025]) B(.22,h+.05,.05,cyD,x+.03,(h+.05)/2,z); B(.22,.05,b-a+.1,cyD,x+.03,h+.025,c); B(.3,.125,b-a,cy,X1+.0,.0625,c); wDais(X1-.15,X1+.17,a,b,.125); }

      // 中間一片圓草蓆
      { C(.74,.74,.014,wv(7,7,0xe2cfa0),9.9,.012,-2.05,scene,56); ring(.74,.011,cane,9.9,.014,-2.05,scene,56); spot(9.7,-2.2,.024,null,[],['side','loaf','sphinx'],.6); spot(10.3,-1.8,.024,null,[],['sit','side'],-2.2); } } }
} }
// {% endraw %}

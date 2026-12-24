// {% raw %}
/* ================= 二進的兩間過水：製茶室、廁所與貓房 =================
   西過水（z 15.17–23.6，程式裡叫 store）：頭家許龍江的製茶室。照做茶的順序：進門左手兩座萎凋架（竹笳藶），再過去是浪菁機；右手焙籠、焙茶機（18l-nanting.js）、
   揉捻機、瓦斯炒菁機；窗下揀茶。茶葉都裝在竹編的柑仔裡。浪菁機、炒菁機、揉捻機點了會轉一陣子。
   東過水（z -4.0–4.43，程式裡叫 prep）：進門是前室，左右兩扇門。x 小於 10.55 的那邊是廁所，做法跟一進的廁所一樣（米白牆、淺橡木、石碗、竹筒出水、免治馬桶），大一倍；其餘 L 形是貓房。
   貓從南廳牆腳的貓洞（CAT_HOLE，02-compound-lights.js）進前室，再鑽貓房門下的小門；牠們可以待的地方列在 CAT_SPOTS，18n-cats.js 會拿去用。
   廁所的門、馬桶、竹筒和鏡子登記在 WC（12-kitchen-dining.js），動作在 16-talk.js。說明文字在後台 texts 的 gs…。 */
const CAT_SPOTS=[];   // {x,z,h 離地,ap:[起跳 x,z],via:[[x,z,h]…] 中途踩的幾階,poses,yaw,high,sec 待幾秒,far 不急著去}
{ for(const [key,title,body] of [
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

  /* ================= 製茶室 ================= */
  { const Z0=15.17, Z1=23.6, lime=(u,v)=>m(0xfff8ea,.93,{map:texRep(T.white,u,v)}), wood=m(0xffffff,.6,{map:texRep(T.cypress,1,1),color:0xc79a6a}), woodD=m(0x4a3020,.6);
    const st=m(0xb9b5aa,.42,{metalness:.25}), st2=m(0x8d8a82,.4,{metalness:.55}), iron=m(0x4d5a52,.6,{metalness:.2}), blk=m(0x25221f,.55), red=m(0x8a2f25,.45), dkIn=m(0x5a564e,.45,{metalness:.5,side:THREE.DoubleSide});
    // 牆：紅磚牆裙以上刷白，跟南廳同一種做法
    for(const [x,s] of [[X0,1],[X1,-1]]){ B(.02,2.6,Z1-Z0+.1,lime(4,1.3),x+s*.01,2.22,(Z0+Z1)/2); B(.035,.045,Z1-Z0+.1,woodD,x+s*.018,.915,(Z0+Z1)/2); }
    for(const [z,a,b,y0,y1] of [[Z1-.02,8.89,10.71,1.0,2.5],[Z0,9.07,10.53,.92,2.83]]){ const sp=new THREE.Shape(), low=y0>.95?.92:0, h=new THREE.Path(); sp.moveTo(X0,.92); if(!low){ sp.lineTo(a,.92); sp.lineTo(a,y1); sp.lineTo(b,y1); sp.lineTo(b,.92); } sp.lineTo(X1,.92); for(let k=0;k<=20;k++){ const u=1-2*k/20; sp.lineTo(XM+u*(XM-X0),3.5+1.05*Math.pow(1-Math.abs(u)*.93,1.26)); } sp.closePath();
      if(low){ h.moveTo(a,y0); h.lineTo(a,y1); h.lineTo(b,y1); h.lineTo(b,y0); h.closePath(); sp.holes.push(h); } const w=new THREE.Mesh(new THREE.ExtrudeGeometry(sp,{depth:.02,bevelEnabled:false}),lime(.5,.5)); w.position.z=z; w.receiveShadow=true; scene.add(w); for(const x of [a,b]) B(.08,3.95-y1,.012,lime(.1,.5),x,(3.95+y1)/2,low?z+.012:z+.008); }   // 後面墊一片，窗角門角的接縫才不透磚
    // 兩盞搪瓷工作燈
    const enamel=m(0x3d5648,.4,{side:THREE.DoubleSide}), glow=m(0xfff1d6,.5,{emissive:0xffdca6,emissiveIntensity:.9}); for(const z of [17.6,21.4]){ C(.006,.006,1.1,blk,XM,3.35,z,scene,6); L([[.03,.16],[.05,.13],[.19,0]],enamel,XM,2.68,z); const b=new THREE.Mesh(new THREE.SphereGeometry(.05,14,10),glow); b.position.set(XM,2.73,z); scene.add(b); }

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
  { const Z0=-3.99, Z1=4.43, CY=3.0, PZ=2.9, PX=10.55, QZ=-.25, T2=.05;   // PZ 前室的隔牆、PX 廁所與貓房走道之間、QZ 廁所的後牆
    const cream=m(0xefe7d9,.88), creamD=m(0xf4ede1,.7), chrome=m(0xd9dde0,.25,{metalness:.35}), porc=m(0xf7f4ee,.2), bamboo=m(0xc2a66a,.75), bambooD=m(0x9a7f4a,.75), stone=m(0xffffff,.8,{map:T.granite}), towel=m(0xf6f3ee,.95), sage=m(0x8b9880,.95), oatm=m(0xd8ccb4,.97), rope=m(0xffffff,.95,{map:texRep(ctex(64,64,(g,w,h)=>{ const R=rnd(5); for(let y=0;y<h;y+=8){ g.fillStyle=shade('#c4a878',(R()-.5)*.05); g.fillRect(0,y,w,8); g.fillStyle='rgba(80,56,24,.55)'; g.fillRect(0,y+6.5,w,1.5); for(let x=0;x<w;x+=5){ g.fillStyle='rgba(255,240,205,.22)'; g.fillRect(x,y+1,2,5); } } }),2,5)});
    const oakT=ctex(256,512,grainDraw('#d9b98d','150,105,60','246,226,190',163,{lines:120})), oak=m(0xffffff,.5,{map:oakT}), oakH=m(0xffffff,.5,{map:(()=>{ const t=oakT.clone(); t.needsUpdate=true; t.rotation=Math.PI/2; return t; })()});
    const tiles=ctex(512,512,(g,w,h)=>{ g.fillStyle='#cbc1b0'; g.fillRect(0,0,w,h); const R=rnd(21); for(let i=0;i<2;i++) for(let j=0;j<2;j++){ const x=i*256+2, y=j*256+2, v=228+(R()-.5)*10; g.fillStyle=`rgb(${v|0},${v-9|0},${v-22|0})`; g.fillRect(x,y,252,252); for(let k=0;k<2200;k++){ g.fillStyle=R()<.5?`rgba(255,250,240,${R()*.18})`:`rgba(150,135,110,${R()*.12})`; const d=.8+R()*2.4; g.fillRect(x+R()*250,y+R()*250,d,d); } } });
    { const t=texRep(tiles,(X1-X0)/1.2,(Z1-Z0)/1.2), f=new THREE.Mesh(new THREE.PlaneGeometry(X1-X0,Z1-Z0),m(0xfff3e0,.34,{map:t})); f.rotation.x=-Math.PI/2; f.position.set(XM,.008,(Z0+Z1)/2); f.receiveShadow=true; f.userData={type:'floor'}; scene.add(f); pickables.push(f); }
    B(X1-X0,.04,Z1-Z0,m(0xf6f3ec,.95),XM,CY+.02,(Z0+Z1)/2);
    // 外牆內面：兩側、窗牆（留窗）、門牆（留門和貓洞）
    for(const [x,s] of [[X0,1],[X1,-1]]) B(.03,CY,Z1-Z0,cream,x+s*.015,CY/2,(Z0+Z1)/2);
    { const w0=8.89, w1=10.71, y0=1.0, y1=2.5, z=Z0+.015; B(w0-X0,CY,.03,cream,(X0+w0)/2,CY/2,z); B(X1-w1,CY,.03,cream,(X1+w1)/2,CY/2,z); B(w1-w0+.04,y0,.03,cream,XM,y0/2,z); B(w1-w0+.04,CY-y1,.03,cream,XM,(CY+y1)/2,z); }
    { const z=Z1-.012, a=9.09, b=10.51, H=CAT_HOLE; B(a-X0,CY,.024,cream,(X0+a)/2,CY/2,z); B(b-a+.04,CY-2.81,.024,cream,XM,(CY+2.81)/2,z); B(X1-H.w1-.03,CY,.024,cream,(X1+H.w1+.03)/2,CY/2,z); B(H.w1-b+.03,CY-H.h-.03,.024,cream,(H.w1+.03+b)/2,(CY+H.h+.03)/2,z); }
    // 隔牆：[軸, 位置, 起, 迄]，門的上方另補
    const wall=(ax,at,a,b)=>{ const l=b-a, c=(a+b)/2; if(ax==='x'){ B(.1,CY,l,cream,at,CY/2,c); OB(at-.05,at+.05,a,b); } else { B(l,CY,.1,cream,c,CY/2,at); OB(a+(a>X0+.01?.1:0),b-(b<X1-.01?.1:0),at-.05,at+.05); } };
    const DW={x0:9.52,x1:10.34}, DC={x0:10.8,x1:11.6}, DH=2.12;
    wall('z',PZ,X0,DW.x0); wall('z',PZ,DW.x1,DC.x0); wall('z',PZ,DC.x1,X1); for(const D of [DW,DC]){ const w=D.x1-D.x0, c=(D.x0+D.x1)/2; B(w+.04,CY-DH,.1,cream,c,(DH+CY)/2,PZ); for(const x of [D.x0,D.x1]) B(.035,DH,.13,oak,x,DH/2,PZ); B(w+.035,.035,.13,oakH,c,DH,PZ); }
    wall('x',PX,QZ,PZ-.05); wall('z',QZ,X0,PX+.05);
    // 光：沿天花板一圈微光、嵌燈
    const cove=m(0xfff4e2,.8,{emissive:0xffdcb0,emissiveIntensity:.38}), lampM=m(0xffffff,.3,{emissive:0xffe6c4,emissiveIntensity:.7}); for(const [a,b,c,d] of [[X0+.03,PX-.05,QZ+.05,PZ-.05],[X0+.03,X1-.03,PZ+.05,Z1-.03],[X0+.03,X1-.03,Z0+.03,QZ-.05]]){ for(const z of [c+.02,d-.02]) B(b-a,.02,.03,cove,(a+b)/2,CY-.02,z); for(const x of [a+.02,b-.02]) B(.03,.02,d-c,cove,x,CY-.02,(c+d)/2); }
    for(const [x,z] of [[8.6,1.9],[9.9,1.0],[8.9,3.65],[10.7,3.65],[11.2,1.3],[8.8,-1.6],[10.8,-1.6]]){ const d=new THREE.Mesh(new THREE.CircleGeometry(.05,20),lampM); d.rotation.x=Math.PI/2; d.position.set(x,CY-.003,z); scene.add(d); }

    // 門：往房裡開；貓房的上半是玻璃，底下一個貓走的小門
    const leaf=(D,cat)=>{ const w=D.x1-D.x0-.045, pv=grp(D.x1-.022,PZ-.02); const tag={type:'wcdoor',i:WC.doors.length}, P=(...a)=>{ const o=B(...a,pv); o.userData=tag; pickables.push(o); return o; }, H=DH-.05;
      if(!cat){ P(w,H,.036,oak,-w/2,H/2+.02,0); for(const s of [-1,1]) B(.012,.34,.014,chrome,-w+.07,1.0,s*.032,pv); }
      else { P(.09,H,.036,oak,-.045,H/2+.02,0); P(.09,H,.036,oak,-w+.045,H/2+.02,0); for(const [y,h] of [[H-.03,.1],[.98,.1],[.46,.1]]) P(w-.18,h,.036,oakH,-w/2,y,0); P(w-.18,.44,.022,oak,-w/2,.72,0); const gl=P(w-.18,H-1.1,.008,m(0xdfe9e6,.08,{transparent:true,opacity:.22}),-w/2,(H+1.0)/2-.01,0); gl.castShadow=false;
        const fw=.24; for(const e of [-1,1]) P((w-.18-fw)/2,.4,.022,oak,-w/2+e*(fw/2+(w-.18-fw)/4),.21,0); P(fw,.05,.022,oak,-w/2,.385,0); for(const s of [-1,1]) B(.012,.3,.014,chrome,-w+.045,1.02,s*.028,pv);
        const fp=B(fw-.01,.33,.006,m(0xcfd8d2,.2,{transparent:true,opacity:.35}),-w/2,.19,0,pv); fp.castShadow=false; }
      const ind=m(0x3a8a4a,.35,{emissive:0x1a5a2a,emissiveIntensity:.4}); if(!cat) B(.05,.016,.006,ind,-w+.07,1.26,.021,pv,tag); const Q={pv,open:true,stall:!cat,side:1,ind:cat?null:ind,si:-1}; WC.doors.push(Q); ZL_DYN.push(pv); return Q; };
    const wcD=leaf(DW,false); leaf(DC,true);

    // ---- 前室：一張長凳、掛鉤
    B(1.0,.045,.34,oakH,8.42,.43,PZ+.25); for(const e of [-1,1]) B(.045,.41,.3,oak,8.42+e*.42,.205,PZ+.25); OB(7.92,8.92,PZ,PZ+.42); B(.9,.07,.02,oakH,8.42,1.62,PZ+.06); for(let i=0;i<5;i++) C(.011,.011,.07,bamboo,8.06+i*.18,1.62,PZ+.1,scene,10).rotation.x=Math.PI/2;

    // ---- 廁所
    { const xa=X0+.03, xb=PX-.05, za=QZ+.05, zb=PZ-.05, LH=1.1, LP=.08, gl=m(0xfff2dc,.6,{emissive:0xffd9a8,emissiveIntensity:1.0});
      // 1.1 公尺高的矮台，底下藏燈
      B(LP,LH,zb-za,cream,xa+LP/2,LH/2,(za+zb)/2); B(LP+.03,.014,zb-za,creamD,xa+LP/2+.015,LH+.007,(za+zb)/2); B(.006,.008,zb-za-.04,gl,xa+LP+.024,LH-.006,(za+zb)/2); B(xb-xa,LH,LP,cream,(xa+xb)/2,LH/2,za+LP/2); B(xb-xa,.014,LP+.03,creamD,(xa+xb)/2,LH+.007,za+LP/2+.015); B(xb-xa-.04,.008,.006,gl,(xa+xb)/2,LH-.006,za+LP+.024);
      // 後牆高處一排毛玻璃，借貓房那邊的天光
      { const w=2.1, c=(xa+xb)/2, y=2.45; B(w,.34,.012,m(0xf2f5f6,.4,{emissive:0xe8eef2,emissiveIntensity:.5}),c,y,za+.008); for(const s of [-1,1]) B(w+.06,.03,.04,oakH,c,y+s*.185,za+.015); for(let i=0;i<=4;i++) B(.03,.4,.04,oak,c-w/2+i*w/4,y,za+.015); }
      // 洗手台：長橡木台、石碗、竹筒出水，上面一面大鏡子
      const bx=8.62, bz=zb-.27; { const w=1.46; B(w,.05,.5,oakH,bx,.76,zb-.25); B(w-.06,.03,.44,oakH,bx,.24,zb-.24); for(const e of [-1,1]) B(.045,.74,.46,oak,bx+e*(w/2-.03),.37,zb-.24); OB(bx-w/2,bx+w/2,zb-.5,zb);
        for(let i=0;i<4;i++) for(let k=0;k<(i<3?2:1);k++){ const o=C(.055,.055,.3,i%2?towel:sage,bx-.5+i*.125,.31+k*.105,zb-.24,scene,16); o.rotation.x=Math.PI/2; } { const q=grp(bx+.4,zb-.24,0,.255); L([[0,.004],[.15,.004],[.17,.12],[.175,.22]],wv(8,2),0,0,0,q); ring(.175,.008,cane,0,.22,0,q); mound([[0,.21],[.1,.215],[.165,.17]],towel,0,0,0,q); }
        const bowl={type:'wcbowl'}, tag={type:'wcspout',i:WC.spouts.length}, pk=(o,u)=>{ o.userData=u; pickables.push(o); return o; }; pk(L([[0,0],[.2,0],[.25,.05],[.265,.14],[.245,.17],[.19,.17],[.17,.1],[0,.08]],m(0x8f8b84,.95,{map:T.granite}),bx,.785,bz),bowl); const py=.93, pool=disc(.185,m(0x9eb4b8,.05,{transparent:true,opacity:.75}),bx,py,bz);
        const pipe=pk(C(.024,.024,.27,bamboo,bx,1.2,zb-.135,scene,12),tag); pipe.rotation.x=Math.PI/2; for(const d of [.05,.2]){ const n=new THREE.Mesh(new THREE.TorusGeometry(.025,.005,5,12),bambooD); n.position.set(bx,1.2,zb-d); scene.add(n); } const tip=pk(C(.02,.024,.07,bamboo,bx,1.175,bz+.01,scene,12),tag); tip.rotation.x=-.6;
        const stM=m(0xeaf4f8,.05,{transparent:true,opacity:.8,emissive:0x8aa8b8,emissiveIntensity:.25}), sm=new THREE.Mesh(new THREE.CylinderGeometry(.006,.009,.22,8,1,true),stM); sm.position.set(bx,1.04,bz+.02); sm.visible=false; scene.add(sm); const rip=[]; for(let k=0;k<3;k++){ const r=new THREE.Mesh(new THREE.RingGeometry(.03,.036,24),new THREE.MeshBasicMaterial({color:0xf2f8fa,transparent:true,opacity:0,depthWrite:false})); r.rotation.x=-Math.PI/2; r.position.set(bx,py+.002,bz+.02); scene.add(r); rip.push(r); } WC.spouts.push({on:false,st:sm,rip}); ZL_DYN.push(sm,...rip);
        L([[0,0],[.032,0],[.036,.1],[.028,.13],[.012,.14]],m(0xe9e4d8,.3),bx+.42,.785,zb-.18); C(.006,.006,.04,chrome,bx+.42,.94,zb-.18,scene,8); B(.011,.011,.05,chrome,bx+.42,.958,zb-.2); L([[0,0],[.035,0],[.045,.05],[.02,.12],[.022,.15],[.014,.15],[.012,.12]],m(0x7d9a94,.35),bx-.5,.785,zb-.16); for(const [a,h] of [[.2,.3],[-.15,.36],[.05,.42]]) tube([[bx-.5,.9,zb-.16],[bx-.5+a*.4,.9+h*.5,zb-.17],[bx-.5+a,.9+h,zb-.2]],.004,m(0x6a7a48,.8),scene,8);
        WC.addMirror({x:bx,y:1.72,z:zb-.03,w:1.0,h:.76,room:p=>p.x>X0&&p.x<PX&&p.z>QZ&&p.z<PZ+.6}); for(const s of [-1,1]){ B(1.06,.025,.03,oakH,bx,1.72+s*.392,zb-.02); B(.025,.8,.03,oak,bx+s*.515,1.72,zb-.02); }
        B(.7,.03,.05,m(0xfff4e2,.6,{emissive:0xffe2ba,emissiveIntensity:.9}),bx,2.2,zb-.04); const pl=new THREE.PointLight(0xffe8cc,.6,2.6,2); pl.position.set(bx,1.95,zb-.6); scene.add(pl);
        B(.02,.02,.5,chrome,xa+LP+.05,1.32,2.0); for(const e of [-1,1]) B(.05,.02,.02,chrome,xa+.07,1.32,2.0+e*.24); B(.025,.62,.36,towel,xa+LP+.052,1.03,2.0); }
      // 馬桶：靠後牆，臉朝洗手台；旁邊一道橡木格柵擋著
      { const tx=8.42, g=grp(tx,za+LP,Math.PI), tag={type:'wcseat',i:WC.seats.length}, W=m(0xfafaf7,.3), S=(...a)=>{ const o=box(...a,g); o.userData=tag; pickables.push(o); return sh(o); }, zf=-.36;   // 這組的 -z 朝房裡
        const si=addSeat(tx,za+LP+.42,Math.PI,'wc',NT('wc.seat')); SEATS[si].ap={x:tx,z:za+LP+1.0}; wcD.si=si; OB(tx-.2,tx+.2,za,za+LP+.62);
        const ft=L([[0,0],[.14,0],[.12,.2],[.16,.36]],porc,0,0,zf+.06,g); ft.userData=tag; pickables.push(ft); const bowl=new THREE.Mesh(new THREE.SphereGeometry(.19,22,12,0,Math.PI*2,0,Math.PI/2),porc); bowl.rotation.x=Math.PI; bowl.scale.set(1,.55,1.3); bowl.position.set(0,.42,zf-.02); bowl.userData=tag; g.add(bowl); pickables.push(bowl);
        S(.34,.06,.24,porc,0,.42,zf+.2); S(.4,.4,.18,porc,0,.66,-.1); S(.42,.03,.2,porc,0,.875,-.1); box(.05,.012,.02,chrome,-.15,.82,-.2,g); const seat=new THREE.Mesh(new THREE.TorusGeometry(.165,.028,8,26),W); seat.rotation.x=Math.PI/2; seat.scale.set(1,1.3,1); seat.position.set(0,.45,zf-.02); g.add(seat);
        S(.36,.07,.14,W,0,.46,zf+.22); const led=m(0x9ad0ff,.3,{emissive:0x4aa8ff,emissiveIntensity:0}); box(.03,.006,.015,led,.12,.497,zf+.18,g);
        const lid=grp(0,zf+.16,0,.48,g), lp=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.022,26),W); lp.scale.z=1.3; lp.position.z=-.24; lp.userData=tag; lid.add(lp); pickables.push(lp); WC.seats.push({lid,led,open:false,si}); ZL_DYN.push(lid);
        // 格柵、紙捲、遙控
        const sx=9.16, z1=za+1.28; for(const z of [za+LP+.02,z1]) B(.045,1.86,.045,oak,sx,.93,z); for(const y of [.1,1.84]) B(.04,.05,1.2,oakH,sx,y,(za+LP+z1)/2); for(let i=0;i<17;i++) B(.018,1.7,.03,oak,sx,.97,za+LP+.075+i*.0665); OB(sx-.03,sx+.03,za,z1);
        C(.055,.055,.1,towel,sx-.09,.72,za+.62).rotation.z=Math.PI/2; B(.1,.014,.014,chrome,sx-.06,.72,za+.62); const rc=B(.016,.2,.06,W,xa+LP+.01,.86,za+.62); rc.userData=tag; pickables.push(rc); for(let k=0;k<4;k++) B(.004,.012,.022,m(k?0xc8ccd0:0x4a8ad0,.3),xa+LP+.02,.92-k*.03,za+.62); }
      // 後牆右邊：長凳、一盆蕨
      { const cx=9.88, z=za+LP+.2; B(1.0,.05,.38,oakH,cx,.42,z); for(const e of [-1,1]) B(.05,.4,.34,oak,cx+e*.42,.2,z); for(let i=0;i<3;i++) B(.3,.045,.24,i%2?sage:towel,cx-.26,.468+i*.046,z); OB(cx-.5,cx+.5,za,z+.19);
        L([[0,0],[.08,0],[.11,.08],[.115,.17],[.1,.17],[.095,.1]],m(0x8f9a8c,.5),cx+.27,.445,z); disc(.1,m(0x3a2c1e,1),cx+.27,.6,z); const gr=m(0x5c7a45,.8,{side:THREE.DoubleSide}), R=rnd(7); for(let i=0;i<15;i++){ const a=i*2.4, l=.2+R()*.16, q=grp(cx+.27,z,a,.6), s=new THREE.Shape(); s.moveTo(0,0); s.quadraticCurveTo(l*.4,.035,l,0); s.quadraticCurveTo(l*.4,-.035,0,0); const f=new THREE.Mesh(new THREE.ShapeGeometry(s,5),gr); f.rotation.set(-Math.PI/2+(R()-.5)*.6,-.7-R()*.55,0); q.add(sh(f)); } }
      { const r=B(1.15,.018,.6,oatm,bx,.018,zb-.86); for(const e of [-1,1]) B(1.15,.02,.03,sage,bx,.019,zb-.86+e*.24); } }

    // ---- 貓房
    { const xa=X0+.03, xb=X1-.03, za=Z0+.03, zq=QZ-.05, pad=(x,y,z,w,d,g=scene,mt=oatm)=>{ const o=B(w,.03,d,mt,x,y,z,g); return o; }, spot=(x,z,h,ap,via,poses,yaw,o={})=>CAT_SPOTS.push(Object.assign({x,z,h,ap,via,poses,yaw},o));
      const post=(x,z,y0,y1,r=.045)=>{ C(r,r,y1-y0,rope,x,(y0+y1)/2,z,scene,18); }, plat=(x,y,z,w,d)=>{ B(w,.03,d,oakH,x,y-.045,z); pad(x,y-.015,z,w-.03,d-.03); };   // y 是貓踩的高度
      const house=(x,y,z,w,h,d,yaw)=>{ const g=grp(x,z,yaw,y), t=.02, s=new THREE.Shape(); s.moveTo(-w/2,0); s.lineTo(w/2,0); s.lineTo(w/2,h); s.lineTo(-w/2,h); s.closePath(); const c=new THREE.Path(); c.absarc(0,h*.47,.135,0,Math.PI*2); s.holes.push(c); const f=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:24}),oak); f.position.z=d/2-t; g.add(sh(f)); B(w,h,t,oak,0,h/2,-d/2+t/2,g); for(const e of [-1,1]) B(t,h,d-t*2,oak,e*(w/2-t/2),h/2,0,g); B(w,t,d,oakH,0,h-t/2,0,g); B(w-.04,t,d-.04,oakH,0,t/2,0,g); pad(0,.035,0,w-.06,d-.06,g,sage); return g; };
      // 跳臺：四根劍麻柱、四層，最高 1.9
      B(1.02,.05,.98,oakH,8.4,.025,-3.42); house(8.12,.05,-3.46,.42,.4,.42,Math.PI/2); post(8.7,-3.08,.05,.44); post(8.03,-3.72,.45,.94); post(8.74,-3.76,.05,1.4); post(8.1,-3.02,.05,1.84); plat(8.7,.5,-3.1,.42,.4); plat(8.16,1.0,-3.56,.44,.42); plat(8.68,1.46,-3.62,.4,.4);
      { const q=grp(8.18,-3.2,0,1.84); L([[0,.0],[.2,0],[.235,.05],[.245,.1]],wv(10,1),0,0,0,q); ring(.246,.011,cane,0,.1,0,q); mound([[0,.05],[.16,.05],[.225,.08]],sage,0,0,0,q); B(.36,.03,.36,oakH,0,-.015,0,q); }
      tube([[8.9,.44,-3.0],[8.9,.36,-2.98],[8.9,.27,-2.99]],.003,cane,scene,6); { const b=new THREE.Mesh(new THREE.SphereGeometry(.028,12,10),m(0xa8483a,.95)); b.position.set(8.9,.25,-2.99); scene.add(sh(b)); }
      OB(xa,8.93,za,-2.9); hit('gstree',1.05,1.95,1.05,8.4,1.0,-3.42); const TA=[9.22,-2.62], t1=[8.7,-3.1,.5], t2=[8.16,-3.56,1.0], t3=[8.68,-3.62,1.46], t4=[8.18,-3.2,1.9];
      spot(...t1,TA,[],['sit','loaf'],.9); spot(...t2,TA,[t1],['loaf','sit'],1.2,{high:true}); spot(...t3,TA,[t1,t2],['sit','sphinx'],.7,{high:true}); spot(...t4,TA,[t1,t2,t3],['curl','loaf'],.5,{high:true});
      // 沿牆的貓道，從最高那層走過去
      for(const [z,l] of [[-2.35,.8],[-1.25,.9]]){ B(.27,.03,l,oak,xa+.135,1.905,z); pad(xa+.135,1.935,z,.24,l-.04); for(const e of [-1,1]) B(.2,.14,.022,oak,xa+.1,1.82,z+e*(l/2-.12)); } spot(xa+.14,-2.35,1.95,TA,[t1,t2,t3,t4],['sphinx','loaf'],1.57,{high:true}); spot(xa+.14,-1.25,1.95,TA,[t1,t2,t3,t4,[xa+.14,-2.35,1.95]],['side','sphinx'],0,{high:true});
      // 窗台：曬太陽
      { const y=.93, z=za+.2; B(1.66,.035,.38,oakH,XM,y-.06,z); pad(XM,y-.022,z,1.6,.34); for(const e of [-1,1]) B(.03,.2,.3,oak,XM+e*.6,y-.17,z-.02); OB(XM-.83,XM+.83,za,za+.4); for(const x of [9.4,10.2]) spot(x,z,y,[x,-3.28],[],['side','sphinx','sit','loaf'],Math.PI*(x<9.8?.5:-.5)); }
      // 右邊牆上一階一階上去，最後是小屋
      { const S1=[11.62,-1.25,.5], S2=[11.62,-1.8,.92], S3=[11.62,-2.35,1.34], S4=[11.6,-2.92,1.76], ap=[11.1,-1.15]; for(const [x,z,y] of [S1,S2,S3]){ plat(x,y,z,.32,.42); B(.2,.12,.022,oak,x+.06,y-.12,z); } house(11.58,1.72,-2.94,.42,.38,.4,-Math.PI/2); B(.36,.12,.022,oak,11.6,1.66,-2.94); OB(11.46,X1,-3.1,-1.04); spot(...S1,ap,[],['sit','loaf'],-1.57); spot(...S3,ap,[S1,S2],['sit','sphinx'],-1.57,{high:true}); spot(11.58,-2.94,1.765,ap,[S1,S2,S3],['curl','loaf'],-1.57,{high:true}); }
      // 地上的窩：兩個竹籃、一個竹編的圓頂小屋
      for(const [x,z,mt] of [[8.17,-2.2,sage],[8.17,-1.48,oatm]]){ const q=grp(x,z,z); L([[0,.006],[.23,.006],[.27,.06],[.285,.15]],wv(11,1.4),0,0,0,q,40); ring(.286,.013,cane,0,.15,0,q,40); ring(.232,.01,caneD,0,.01,0,q,40); mound([[0,.06],[.17,.062],[.24,.09],[.27,.11]],mt,0,0,0,q,32); spot(x,z,.062,[8.78,z],[],['curl','curl','side'],1.57,{nest:true}); } OB(xa,8.44,-2.5,-1.2);
      { const x=11.44, z=-2.42, q=grp(x,z,-Math.PI/2), g=new THREE.SphereGeometry(.31,36,18,Math.PI*.5+.5,Math.PI*2-1.0,0,Math.PI*.5); const o=new THREE.Mesh(g,wv(9,4)); o.scale.y=1.25; o.position.y=.03; q.add(sh(o)); ring(.31,.013,cane,0,.03,0,q,40); C(.02,.03,.04,cane,0,.43,0,q,12); for(const e of [-1,1]) tube([[Math.sin(e*.5)*.31,.03,Math.cos(.5)*.31],[Math.sin(e*.5)*.285,.2,Math.cos(.5)*.285],[Math.sin(e*.5)*.16,.35,Math.cos(.5)*.16],[0,.42,0]],.011,cane,q,14); mound([[0,.05],[.2,.052],[.29,.03]],sage,0,0,0,q,32); spot(x+.02,z,.052,[11.08,z],[],['curl','loaf'],-1.57,{nest:true}); hit('gsnest',.62,.44,.62,x,.22,z); }
      hit('gsnest',.62,.2,1.34,8.17,.1,-1.84);
      // 三個砂盆：一個有罩的、兩個開的，分開放
      const sand=m(0xffffff,1,{map:ctex(128,128,(g,w,h)=>{ g.fillStyle='#cfc4ae'; g.fillRect(0,0,w,h); speck(g,w,h,3000,['#b8ab92','#e6dcc8','#a89a80'],.8,[1,3]); })}), tray=m(0x8d9a94,.45);
      const box2=(x,z,hood)=>{ const w=.52, d=.42, g=grp(x,z); for(const e of [-1,1]){ B(w,.15,.018,tray,0,.085,e*(d/2),g); B(.018,.15,d,tray,e*(w/2),.085,0,g); } B(w,.015,d,tray,0,.018,0,g); B(w-.03,.05,d-.03,sand,0,.05,0,g); for(const e of [-1,1]) B(w+.03,.014,.035,tray,0,.163,e*d/2,g); for(const e of [-1,1]) B(.035,.014,d,tray,e*w/2,.163,0,g);
        if(hood){ B(.02,.36,d+.06,oak,-w/2-.03,.18,0,g); B(.02,.36,d+.06,oak,w/2+.03,.18,0,g); B(w+.08,.36,.02,oak,0,.18,d/2+.03,g); B(w+.08,.02,d+.08,oakH,0,.44,0,g); for(const e of [-1,1]) for(const f of [-1,1]) B(.03,.08,.03,oak,e*(w/2+.02),.4,f*(d/2+.01),g); } else { const s=B(.2,.012,.025,oak,.14,.175,d/2-.02,g); s.rotation.y=.5; B(.09,.02,.08,oak,.03,.17,d/2-.08,g); } };
      box2(8.17,-.58,true); box2(9.22,-.58,false); box2(11.45,-3.62,false); OB(xa,8.47,-.85,zq); OB(8.96,9.48,-.8,zq); OB(11.19,xb,za,-3.4); for(const [x,z,ap] of [[8.17,-.6,[8.72,-1.08]],[9.22,-.6,[9.22,-1.08]],[11.45,-3.62,[11.02,-3.14]]]) spot(x,z,.078,ap,[],['sit'],Math.atan2(ap[0]-x,ap[1]-z),{sec:9,far:1.5}); hit('gslitter',.62,.46,.5,8.17,.23,-.58); hit('gslitter',.56,.22,.46,9.22,.11,-.58); hit('gslitter',.56,.22,.46,11.45,.11,-3.62);
      // 走道牆邊的碗
      { const x=xb-.13, z=.75; B(.24,.025,.66,oakH,x,.13,z); for(const e of [-1,1]) B(.2,.12,.03,oak,x,.06,z+e*.27); for(const [dz,c] of [[-.18,m(0x8a6a44,.95)],[.18,m(0x9eb4b8,.05,{transparent:true,opacity:.7})]]){ L([[0,.004],[.06,.004],[.085,.045],[.08,.05],[.055,.014],[0,.014]],m(0x7d9a94,.35),x,.143,z+dz); disc(.072,c,x,.178,z+dz); } OB(x-.1,X1,z-.33,z+.33); hit('gsbowl',.28,.24,.7,x,.13,z); spot(11.28,z-.18,0,null,[],['crouch'],Math.PI/2,{sec:9,far:1}); }
      // 磨爪：一根直的、一塊平的；圓地毯
      C(.17,.17,.03,oakH,10.05,.015,-.62,scene,28); post(10.05,-.62,.03,.86,.055); C(.07,.07,.03,oakH,10.05,.875,-.62); OB(9.98,10.12,-.69,-.55); B(.24,.035,.5,oak,10.72,.018,-3.3); B(.2,.01,.46,rope,10.72,.04,-3.3);
      { const rg=[[.78,sage],[.7,oatm]]; rg.forEach(([r,mt],i)=>C(r,r,.012,mt,9.9,.014+i*.004,-2.05,scene,48)); spot(9.7,-2.2,.024,null,[],['side','loaf','sphinx'],.6); spot(10.3,-1.8,.024,null,[],['sit','side'],-2.2); } } }
}
// {% endraw %}

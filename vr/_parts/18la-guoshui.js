// {% raw %}
/* ================= 二進過水的製茶室 =================
   西過水（z 15.17–23.6，程式裡叫 store）：頭家許龍江的製茶室。照做茶的順序：進門左手兩座萎凋架（竹笳藶），再過去是浪菁機；右手焙籠、焙茶機（18l-nanting.js）、
   揉捻機、瓦斯炒菁機；窗下揀茶。茶葉都裝在竹編的柑仔裡。浪菁機、炒菁機、揉捻機點了會轉一陣子。說明文字在後台 texts 的 gs…。 */
{ for(const [key,title,body] of [
    ['gswither','萎凋架','採回來的茶菁攤在竹笳藶上，一層一層插進架子，讓水分慢慢走掉。'],
    ['gsdrum','浪菁機','竹編的滾筒，慢慢轉，讓葉緣互相碰撞，香氣就出來了。'],
    ['gspan','炒菁機','瓦斯燒熱滾筒，把茶菁炒熟，發酵到這裡停住。'],
    ['gsroll','揉捻機','炒好的葉子放進桶裡壓著轉，揉出茶汁，葉子捲成條。'],
    ['gsbake','焙籠','竹編的焙籠架在炭火上，茶葉放中間那層，慢火焙。'],
    ['gskam','柑仔','竹編的柑仔，裝茶葉用。淺的攤著晾，深的收著等焙。'],
    ['gspick','揀茶','坐在窗下，把茶梗和黃片一根一根揀出來。']]) if(!VRT[key]||!String(VRT[key].body||'').trim()) VRT[key]={key,title,body};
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
}
// {% endraw %}

// {% raw %}
/* ================= 教室的擺設 =================
   兩個書僮用這間教室的樣子（黑板、講桌、桌椅在 12 的檔尾；黑板與投影的操作在 13）：東牆一幅斗安鄉掛圖、一條晾字的繩子；
   朝院子的牆上兩幅裱好的大字；門邊的布告板（課表、阿睿畫的火車、阿恩畫的山）；後排靠東牆那張是他們的桌子，左右各有自己的功課；
   書包、矮書櫃上的地球儀、算盤、筆架、木頭小火車；黑板上方的掛鐘走臺北時間。
   都貼著牆或放在桌面、櫃面上，走道、講台和擦黑板的位置不放東西。字都在後台 npc 的 cls.*。
   The papers share one picture (PAPER), so that they are drawn in one go. The map's land is vr/cls-map.jpg (tools/make-cls-map.py). */
{ const TXT={'cls.map':['斗安 福尾 吳厝 若葉 渡頭 羅灣 里亞 卡拉洛安 芎蕉寮 磺水嶺 斗灣潭 大陂溪 太平洋 中央山脈 學鳩齋','斗安鄉全圖'],
    'cls.art':['學','鳩'],'cls.copy':['天地玄黃 宇宙洪荒 日月盈昃','寒來暑往 秋收冬藏 閏餘成歲'],'cls.sign':['阿睿','阿恩'],
    'cls.plan':['課表 一 二 三 四 五','讀經 習字 讀經 習字 讀經｜國文 數學 自然 數學 國文｜習字 地理 國文 歷史 圖畫'],
    'cls.line':['芎蕉寮 吳厝 福尾 斗安 渡頭 羅灣','山海線'],'cls.book':['數學習作','國文']};
  for(const k in TXT) if(!NPC_TXT[k]) NPC_TXT[k]=TXT[k];
  const words=(s,sep=/[ \u3000、]+/)=>String(s||'').split(sep).map(t=>t.trim()).filter(Boolean);
  const {x0:X0,x1:X1,z1:Z1,h:PH}=CLS_PLAT, Z0=15.6, XC=(X0+X1)/2;
  const m=(c,r=.8,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r},o));
  const sh=o=>{ o.castShadow=o.receiveShadow=true; return o; };
  const G=(x,y,z,yaw=0,p=scene)=>{ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=yaw; p.add(g); return g; };
  const B=(w,h,d,mt,x,y,z,g=scene)=>sh(box(w,h,d,mt,x,y,z,g));
  const C=(r1,r2,h,mt,x,y,z,g=scene,s=14)=>{ const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,s),mt); o.position.set(x,y,z); g.add(o); return sh(o); };
  const L=(pts,mt,x,y,z,g=scene,s=24)=>{ const o=lathe(pts,mt,s); o.position.set(x,y,z); g.add(o); return sh(o); };
  const tube=(pts,r,mt,g=scene,seg=16,rs=6)=>{ const o=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),seg,r,rs,false),mt); g.add(o); return sh(o); };
  // a cushion-edged block (bags, pencil case)
  const soft=(w,h,d,r,mt,x,y,z,g)=>{ const s=new THREE.Shape(), a=w/2-r, b=h/2-r; s.moveTo(-a,-b-r); s.lineTo(a,-b-r); s.quadraticCurveTo(a+r,-b-r,a+r,-b); s.lineTo(a+r,b); s.quadraticCurveTo(a+r,b+r,a,b+r); s.lineTo(-a,b+r); s.quadraticCurveTo(-a-r,b+r,-a-r,b); s.lineTo(-a-r,-b); s.quadraticCurveTo(-a-r,-b-r,-a,-b-r);
    const e=Math.min(r,d*.4)*.6, q=new THREE.ExtrudeGeometry(s,{depth:d-2*e,bevelEnabled:true,bevelThickness:e,bevelSize:e,bevelOffset:-e,bevelSegments:3,curveSegments:6}); q.translate(0,0,-(d-2*e)/2); const o=new THREE.Mesh(q,mt); o.position.set(x,y,z); g.add(o); return sh(o); };
  const wood=WD_WAL, dark=WD_WALD, pale=WD_HHD, brassM=m(0xb5945b,.35,{metalness:.45}), cord=m(0xb9a57c,.95), ink=m(0x1d1c1b,.45), bamboo=m(0xb18a4c,.6), silk=m(0xb9b39b,.9), cream=m(0xefe6cf,.9);

  /* ---------------- the papers, all on one picture ---------------- */
  const KAI='"Kaiti TC","BiauKai","STKaiti","KaiTi","DFKai-SB","TW-Kai","Noto Serif TC","Noto Serif CJK TC",serif', INK='#1f1c1a', PEN='#3b4a63', RED='#b23a2c';
  const A=2048, R={}; const cv=document.createElement('canvas'); cv.width=cv.height=A; const q=cv.getContext('2d');
  const PT=new THREE.CanvasTexture(cv); PT.colorSpace=THREE.SRGBColorSpace; PT.anisotropy=MAXANI; const PAPER=new THREE.MeshStandardMaterial({map:PT,roughness:.92,side:THREE.DoubleSide});
  for(let i=0;i<6;i++) R['s'+i]=[i*341+2,2,332,470];
  Object.assign(R,{big0:[2,482,500,500],big1:[512,482,500,500],plan:[1022,482,500,340],train:[1532,482,512,340],hill:[1022,832,500,340],math:[2,992,640,450],now:[652,992,332,470],b0:[2,1472,250,350],b1:[262,1472,250,350],globe:[1024,1536,1024,512]});
  // one character in a boy's hand: 阿睿 quick and a little crooked, 阿恩 slow and heavy
  function hand(ch,x,y,s,who,r,c=INK){ q.save(); q.translate(x+(r()-.5)*s*.07,y+(r()-.5)*s*.07); q.rotate((r()-.5)*(who?.07:.19)); q.transform(1,0,who?0:-.05,1,0,0); const k=.94+r()*.12; q.scale(k*(who?1.04:.96),k); q.font=`600 ${s}px ${KAI}`; q.textAlign='center'; q.textBaseline='middle'; q.fillStyle=q.strokeStyle=c; q.lineJoin='round'; q.fillText(ch,0,0); if(who){ q.lineWidth=s*.035; q.strokeText(ch,0,0); } q.restore(); }
  const sheet=(a,c,sd)=>{ const [x,y,w,h]=a, r=rnd(sd); q.save(); q.beginPath(); q.rect(x-1,y-1,w+2,h+2); q.clip(); q.fillStyle=c; q.fillRect(x-1,y-1,w+2,h+2); for(let i=0;i<w*h/900;i++){ q.fillStyle=r()<.5?'rgba(140,110,70,.07)':'rgba(255,255,250,.16)'; q.fillRect(x+r()*w,y+r()*h,2+r()*7,1); } return r; };
  // practice paper: red squares crossed corner to corner, a margin for the name; done: how many characters are written
  function practice(a,tx,who,sd,done=4){ const r=sheet(a,'#f1e9d3',sd), [x,y,w,h]=a, s=146, gx=x+20, gy=y+20; q.strokeStyle='rgba(188,72,54,.55)';
    for(let i=0;i<2;i++) for(let j=0;j<3;j++){ const X=gx+i*s, Y=gy+j*s*.98, S=s*.98; q.lineWidth=2.4; q.setLineDash([]); q.strokeRect(X,Y,s,S); q.lineWidth=1; q.setLineDash([6,5]); q.beginPath(); q.moveTo(X,Y); q.lineTo(X+s,Y+S); q.moveTo(X+s,Y); q.lineTo(X,Y+S); q.moveTo(X+s/2,Y); q.lineTo(X+s/2,Y+S); q.moveTo(X,Y+S/2); q.lineTo(X+s,Y+S/2); q.stroke(); } q.setLineDash([]);
    const cs=[...tx], at=k=>[gx+(k<2?1.5:.5)*s,gy+(k%2+.5)*s*.98]; cs.slice(0,done).forEach((ch,k)=>hand(ch,...at(k),s*.8,who,r)); if(done>=4){ [...NT('cls.sign',who)].slice(0,3).forEach((ch,k)=>hand(ch,gx+s*.5,gy+s*1.96+42+k*44,38,who,r)); const k=Math.floor(r()*4), [cx,cy]=at(k); q.strokeStyle='rgba(188,52,38,.8)'; q.lineWidth=5; q.beginPath(); q.ellipse(cx,cy,s*.47,s*.45,r(),.2,6.3); q.stroke(); } q.restore(); }
  function paint(){ q.clearRect(0,0,A,A); q.textBaseline='middle';
    [0,1].forEach(w=>{ const L=words(NT('cls.copy',w)); for(let i=0;i<3;i++) practice(R['s'+(i*2+w)],L[i]||'',w,31+i*7+w); const r=sheet(R['big'+w],'#efe5cb',61+w), [x,y,W,H]=R['big'+w]; hand([...NT('cls.art',w)][0]||'',x+W*.48,y+H*.48,390,w,r); const sg=[...NT('cls.sign',w)]; sg.forEach((ch,k)=>hand(ch,x+34,y+H-40-(sg.length-1-k)*34,30,w,r)); q.fillStyle=RED; q.fillRect(x+20,y+H-22,28,18); q.restore(); });
    practice(R.now,words(NT('cls.copy',1))[1]||'',1,97,2);
    // the week's lessons
    { const [x,y,w,h]=R.plan; sheet(R.plan,'#f6f1e2',5); const H=words(NT('cls.plan',0)), rows=words(NT('cls.plan',1),/[｜|]/).map(t=>words(t)); const x0=x+20, y0=y+66, n=Math.max(1,H.length-1), cw=(w-40)/n, rh=(h-84)/(rows.length+1); q.fillStyle=INK; q.textAlign='center'; q.font=`700 32px ${KAI}`; q.fillText(H[0]||'',x+w/2,y+36); q.strokeStyle='#8a7a5e'; q.lineWidth=2;
      for(let j=0;j<=rows.length+1;j++){ q.beginPath(); q.moveTo(x0,y0+j*rh); q.lineTo(x0+n*cw,y0+j*rh); q.stroke(); } for(let i=0;i<=n;i++){ q.beginPath(); q.moveTo(x0+i*cw,y0); q.lineTo(x0+i*cw,y0+(rows.length+1)*rh); q.stroke(); }
      for(let i=0;i<n;i++){ q.fillStyle='#7a3b2c'; q.font=`700 28px ${KAI}`; q.fillText(H[i+1]||'',x0+(i+.5)*cw,y0+rh/2); q.fillStyle=INK; q.font=`600 30px ${KAI}`; rows.forEach((o,j)=>q.fillText(o[i]||'',x0+(i+.5)*cw,y0+(j+1.5)*rh)); } q.restore(); }
    // 阿睿: the train that stops at every station of the line, in crayon
    { const [x,y,w,h]=R.train, r=sheet(R.train,'#f7f3e8',9), wob=()=>(r()-.5)*3; q.textAlign='center'; q.lineCap='round';
      for(let i=0;i<70;i++){ q.strokeStyle=`rgba(120,170,205,${.12+r()*.16})`; q.lineWidth=7; const X=x+r()*w, Y=y+14+r()*70; q.beginPath(); q.moveTo(X,Y); q.lineTo(X+50,Y-6+wob()); q.stroke(); }
      const ty=y+92, tb=y+196; q.fillStyle='#f3f1ea'; q.strokeStyle='#33302c'; q.lineWidth=4; q.beginPath(); q.moveTo(x+26,tb); q.lineTo(x+w-116,tb); q.quadraticCurveTo(x+w-34,tb,x+w-40,tb-34); q.quadraticCurveTo(x+w-66,ty+6,x+w-130,ty); q.lineTo(x+26,ty+wob()); q.closePath(); q.fill(); q.stroke();
      q.save(); q.clip(); for(let X=x+20;X<x+w;X+=7){ q.strokeStyle=`rgba(202,62,44,${.6+r()*.35})`; q.lineWidth=7; q.beginPath(); q.moveTo(X,tb-34+wob()); q.lineTo(X+5,tb-3+wob()); q.stroke(); } q.restore();
      for(let i=0;i<7;i++){ q.fillStyle='#6d93ad'; q.fillRect(x+48+i*46,ty+22+wob(),32,34); q.strokeRect(x+48+i*46,ty+22+wob(),32,34); } q.fillStyle='#38485a'; q.beginPath(); q.moveTo(x+w-122,ty+16); q.lineTo(x+w-92,ty+20); q.lineTo(x+w-58,ty+56); q.lineTo(x+w-122,ty+56); q.fill();
      for(const X of [70,120,235,285,370,412]){ q.beginPath(); q.arc(x+X,tb+9,11,0,7); q.fillStyle='#55504a'; q.fill(); q.stroke(); } q.beginPath(); q.moveTo(x+12,tb+22); q.lineTo(x+w-12,tb+24); q.stroke();
      const S=words(NT('cls.line',0)), n=Math.max(2,S.length), px=i=>x+44+i*(w-88)/(n-1); q.strokeStyle=RED; q.lineWidth=6; q.beginPath(); q.moveTo(px(0),y+252); q.lineTo(px(n-1),y+254); q.stroke(); S.forEach((t,i)=>{ q.beginPath(); q.arc(px(i),y+253,8,0,7); q.fillStyle='#fff'; q.fill(); q.lineWidth=4; q.stroke(); [...t].forEach((ch,k)=>hand(ch,px(i)+(k-(t.length-1)/2)*24,y+284,24,0,r,PEN)); });
      [...NT('cls.line',1)].forEach((ch,k)=>hand(ch,x+40+k*36,y+38,36,0,r,PEN)); q.font=`600 20px ${KAI}`; q.fillStyle=PEN; q.fillText(NT('cls.sign',0),x+w-36,y+h-18); q.restore(); }
    // 阿恩: the mountains above 中興 and the river, in watercolour
    { const [x,y,w,h]=R.hill, r=sheet(R.hill,'#f4efe0',13), g=q.createLinearGradient(0,y,0,y+h*.6); g.addColorStop(0,'rgba(222,160,110,.75)'); g.addColorStop(1,'rgba(246,226,190,.2)'); q.fillStyle=g; q.fillRect(x+16,y+16,w-32,h*.7); q.fillStyle='rgba(214,92,56,.85)'; q.beginPath(); q.arc(x+w*.7,y+88,25,0,7); q.fill();
      [['rgba(118,138,168,.75)',120,58],['rgba(82,112,122,.8)',164,46],['rgba(58,92,74,.88)',212,34]].forEach(([c,Y,am],j)=>{ q.fillStyle=c; q.beginPath(); q.moveTo(x+16,y+h-16); const p=r()*6; for(let i=0;i<=40;i++){ const u=i/40; q.lineTo(x+16+u*(w-32),y+Y-am*(Math.abs(Math.sin(u*5+p))*.8+Math.sin(u*13+p*2)*.22)+(r()-.5)*5); } q.lineTo(x+w-16,y+h-16); q.fill(); });
      q.fillStyle='rgba(150,192,204,.95)'; q.beginPath(); q.moveTo(x+w*.5,y+196); q.quadraticCurveTo(x+w*.36,y+236,x+w*.52,y+262); q.quadraticCurveTo(x+w*.62,y+290,x+w*.4,y+h-16); q.lineTo(x+w*.72,y+h-16); q.quadraticCurveTo(x+w*.72,y+282,x+w*.58,y+250); q.quadraticCurveTo(x+w*.46,y+226,x+w*.53,y+196); q.fill();
      for(let i=0;i<3;i++){ const X=x+92+i*46, Y=y+262+i*9; q.fillStyle='#8a5a3c'; q.fillRect(X,Y,28,18); q.fillStyle='#4c342a'; q.beginPath(); q.moveTo(X-6,Y); q.lineTo(X+14,Y-16); q.lineTo(X+34,Y); q.fill(); } q.fillStyle='#e8dfca'; q.font=`600 20px ${KAI}`; q.textAlign='center'; q.fillText(NT('cls.sign',1),x+w-46,y+h-32); q.restore(); }
    // the open exercise book: sums in pencil, marked in red
    { const [x,y,w,h]=R.math, r=sheet(R.math,'#f8f5ea',21); q.textAlign='left'; for(let p=0;p<2;p++){ const X=x+p*w/2; for(let j=0;j<11;j++){ q.fillStyle='rgba(110,140,170,.3)'; q.fillRect(X+22,y+52+j*36,w/2-44,1.5); }
        const S=p?['(3)  x＋7＝19','      x＝19－7','      x＝12','','(4)  3x＝45','      x＝15']:['(1)  24×15＝360','(2)  1.7＋2.2＝3.9','      3.9＋0.8＝4.7','','      8.0－4.7＝3.3']; S.forEach((t,j)=>{ q.font=`500 25px ${KAI}`; q.fillStyle='#4a4a4e'; q.save(); q.translate(X+30,y+70+j*36+(r()-.5)*4); q.rotate((r()-.5)*.02); q.fillText(t,0,0); q.restore(); });
        q.strokeStyle=RED; q.lineWidth=4; for(const Y of p?[120,240]:[66,160]){ q.beginPath(); q.moveTo(X+w/2-74,y+Y); q.lineTo(X+w/2-62,y+Y+14); q.lineTo(X+w/2-36,y+Y-18); q.stroke(); } }
      { q.strokeStyle='#5a5a60'; q.lineWidth=2.5; q.beginPath(); q.moveTo(x+60,y+h-60); q.lineTo(x+210,y+h-60); q.lineTo(x+130,y+h-150); q.closePath(); q.stroke(); } const g=q.createLinearGradient(x+w/2-30,0,x+w/2+30,0); g.addColorStop(0,'rgba(90,70,40,0)'); g.addColorStop(.5,'rgba(90,70,40,.35)'); g.addColorStop(1,'rgba(90,70,40,0)'); q.fillStyle=g; q.fillRect(x+w/2-30,y,60,h); q.restore(); }
    [['b0','#d98a3a','#f7edd6'],['b1','#5f8a7a','#f3ecd8']].forEach(([k,c,p],i)=>{ const [x,y,w,h]=R[k]; sheet(R[k],c,41+i); q.fillStyle=p; q.fillRect(x+60,y+46,w-120,150); q.fillStyle='rgba(255,255,255,.18)'; for(let j=0;j<5;j++) q.fillRect(x,y+236+j*20,w,8); const t=[...NT('cls.book',i)]; q.fillStyle=INK; q.textAlign='center'; q.font=`700 ${t.length>2?32:46}px ${KAI}`; t.forEach((ch,j)=>q.fillText(ch,x+w/2,y+122+(j-(t.length-1)/2)*(t.length>2?35:56))); q.restore(); });
    // the globe: the lands by longitude and latitude, near enough for its size
    { const [x,y,w,h]=R.globe, P=(o,a)=>[x+(o+180)/360*w,y+(90-a)/180*h]; q.save(); q.beginPath(); q.rect(x,y,w,h); q.clip(); q.fillStyle='#8fb3bd'; q.fillRect(x,y,w,h); q.strokeStyle='rgba(240,236,220,.5)'; q.lineWidth=1.5; for(let o=-180;o<=180;o+=30){ q.beginPath(); q.moveTo(...P(o,90)); q.lineTo(...P(o,-90)); q.stroke(); } for(let a=-60;a<=60;a+=30){ q.beginPath(); q.moveTo(...P(-180,a)); q.lineTo(...P(180,a)); q.stroke(); }
      const LAND=[['#d8c48a',[-168,66,-140,70,-95,72,-80,64,-94,58,-82,52,-78,60,-62,58,-56,51,-66,44,-76,36,-81,26,-90,30,-97,26,-96,18,-88,20,-84,10,-78,8,-92,14,-106,22,-114,31,-124,40,-128,51,-150,60]],['#c9d09a',[-78,8,-62,10,-50,0,-35,-7,-40,-22,-56,-36,-66,-54,-74,-50,-71,-20,-81,-5]],['#e0cd96',[-16,14,-17,28,-6,35,10,37,32,31,43,12,51,11,40,-4,40,-16,32,-28,19,-34,12,-18,9,4,-8,5]],
        ['#c7b98a',[-9,37,-9,43,-1,44,2,50,8,54,10,58,5,60,14,68,28,71,44,67,70,72,105,77,140,73,178,68,162,60,156,52,142,54,140,46,128,39,126,35,122,39,120,34,122,29,114,22,108,19,109,12,104,10,100,14,103,2,97,16,90,22,80,14,77,8,72,20,60,25,51,27,57,20,44,13,35,29,36,36,27,37,23,37,14,45,16,38,8,44,0,39]],['#d9b98a',[114,-22,122,-17,132,-12,142,-11,146,-19,153,-28,148,-38,138,-34,130,-32,116,-34]],['#efece0',[-52,82,-22,80,-24,70,-44,60,-54,70]],['#efece0',[-180,-78,-60,-74,0,-70,90,-66,180,-78,180,-90,-180,-90]],
        ['#d0c48e',[130,32,136,35,141,41,140,35]],['#c9d09a',[96,5,105,-6,115,-8,106,-3]],['#c9d09a',[109,1,117,7,118,-3,111,-3]],['#c9d09a',[131,-1,141,-3,150,-10,138,-8]],['#c9d09a',[120,18,126,8,122,8]],['#e0cd96',[44,-24,50,-15,48,-25]],['#c7b98a',[-5,50,1,52,-4,58]]];
      for(const [c,p] of LAND){ q.fillStyle=c; q.strokeStyle='rgba(110,90,60,.7)'; q.lineWidth=2; q.beginPath(); for(let i=0;i<p.length;i+=2) q[i?'lineTo':'moveTo'](...P(p[i],p[i+1])); q.closePath(); q.fill(); q.stroke(); }
      q.fillStyle=RED; q.beginPath(); q.ellipse(...P(121,23.7),3.4,6,.3,0,7); q.fill(); q.restore(); }
    PT.needsUpdate=true; }
  // a piece of the picture as a sheet w by h, facing +z; bend: how far its lower edge curls out
  const uvTo=(ge,a)=>{ const U=ge.attributes.uv; for(let i=0;i<U.count;i++) U.setXY(i,(a[0]+U.getX(i)*a[2])/A,1-(a[1]+(1-U.getY(i))*a[3])/A); return ge; };
  function paper(k,w,h,x,y,z,g,bend=0){ const ge=uvTo(new THREE.PlaneGeometry(w,h,1,bend?8:1),R[k]); if(bend){ const P=ge.attributes.position; for(let i=0;i<P.count;i++){ const v=.5-P.getY(i)/h; P.setZ(i,bend*v*v); } ge.computeVertexNormals(); } const o=new THREE.Mesh(ge,PAPER); o.position.set(x,y,z); o.receiveShadow=true; g.add(o); return o; }
  // the same lying on a table; turn 0: its top toward +z, for someone sitting on the −z side
  const flat=(k,w,h,x,y,z,g,turn=0)=>{ const o=paper(k,w,h,x,y,z,g); o.rotation.set(-Math.PI/2,0,Math.PI+turn); return o; };

  /* ---------------- 東牆：斗安鄉掛圖、晾著的字 ---------------- */
  const east=(z,y=0)=>G(X1-.014,y,z,-Math.PI/2);
  { const W=1640, H=1500, mc=document.createElement('canvas'); mc.width=W; mc.height=H; const c=mc.getContext('2d'), mt=new THREE.CanvasTexture(mc); mt.colorSpace=THREE.SRGBColorSpace; mt.anisotropy=MAXANI; const im=new Image();
    // where each name stands on the picture (kilometres, as in vr/douan: x from −3.4 over 11.3, y over 10), its size and kind
    const AT=[[5.05,5.2,56],[2.75,5.25,42],[1.0,5.38,42],[2.0,6.62,36],[5.5,6.62,40],[7.0,5.08,40],[6.6,5.55,36],[7.0,7.52,36],[-1.7,6.05,36],[7.1,8.3,38],[4.7,7.36,30,'w'],[1.6,7.7,42,'w'],[7.72,2.4,40,'v'],[-2.5,1.9,54,'v'],[6.0,7.98,38,'h']];
    const draw=()=>{ c.fillStyle='#e9dfc3'; c.fillRect(0,0,W,H); const mx=52, mw=W-104, my=70, mh=H-122; if(im.complete&&im.naturalWidth) c.drawImage(im,mx,my,mw,mh); c.strokeStyle='#4b3c2a'; c.lineWidth=6; c.strokeRect(mx,my,mw,mh); c.lineWidth=2; c.strokeRect(mx-10,my-10,mw+20,mh+20);
      const X=x=>mx+(x+3.4)/11.3*mw, Y=y=>my+y/10*mh, N=words(NT('cls.map',0)); c.textAlign='center'; c.textBaseline='middle'; c.lineJoin='round';
      AT.forEach(([x,y,s,k],i)=>{ const t=[...(N[i]||'')]; if(!t.length) return; c.font=`700 ${s}px "Noto Serif TC","Noto Serif CJK TC",serif`; c.strokeStyle='rgba(246,240,222,.85)'; c.lineWidth=7; c.fillStyle=k==='w'||(k==='v'&&i===12)?'#2f5f74':k==='h'?'#a5301f':'#2b241c'; if(k==='h'){ c.beginPath(); c.arc(X(6.5),Y(7.84),11,0,7); c.fill(); }
        const put=(ch,px,py)=>{ c.strokeText(ch,px,py); c.fillText(ch,px,py); }; if(k==='v') t.forEach((ch,j)=>put(ch,X(x),Y(y)+j*s*1.5)); else put(t.join(''),X(x),Y(y)); });
      const T=[...NT('cls.map',1)], tw=74, th=T.length*62+36; c.fillStyle='#f3ebd3'; c.fillRect(mx+26,my+26,tw,th); c.strokeStyle='#4b3c2a'; c.lineWidth=3; c.strokeRect(mx+26,my+26,tw,th); c.fillStyle='#2b241c'; c.font='700 48px "Noto Serif TC","Noto Serif CJK TC",serif'; T.forEach((ch,j)=>c.fillText(ch,mx+26+tw/2,my+26+50+j*62));
      { const x=mx+mw-70, y=my+110; c.strokeStyle=c.fillStyle='#4b3c2a'; c.lineWidth=3; c.beginPath(); c.moveTo(x,y+50); c.lineTo(x,y-40); c.stroke(); c.beginPath(); c.moveTo(x,y-60); c.lineTo(x-13,y-18); c.lineTo(x+13,y-18); c.fill(); }
      mt.needsUpdate=true; };
    im.onload=draw; im.src='cls-map.jpg'; draw(); try{ LATE.push(new Promise(r=>{ im.addEventListener('load',r); im.addEventListener('error',r); })); }catch{} document.fonts&&document.fonts.load&&document.fonts.load('700 40px "Noto Serif TC"',NT('cls.map',0)+NT('cls.map',1)).then(draw).catch(()=>{});
    const g=east(20.32,2.02), w=1.74, h=w*H/W; const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:mt,roughness:.9})); o.position.z=.026; o.receiveShadow=true; g.add(o); B(w,h,.004,cream,0,0,.022,g);
    for(const e of [-1,1]){ const rod=C(.016,.016,w+.1,dark.H,0,e*(h/2+.006),.028,g,14); rod.rotation.z=Math.PI/2; for(const s of [-1,1]) C(.022,.022,.03,brassM,s*(w/2+.055),e*(h/2+.006),.028,g,14).rotation.z=Math.PI/2; }
    for(const s of [-1,1]) tube([[s*w*.36,h/2+.02,.028],[s*w*.18,h/2+.1,.022],[0,h/2+.18,.018]],.003,cord,g,6,5); C(.007,.007,.05,brassM,0,h/2+.182,.02,g,10).rotation.x=Math.PI/2; }
  { const g=east(17.62,0), y0=2.42, half=1.62, sag=x=>y0-.075*(1-(x/half)**2);
    tube(Array.from({length:13},(_,i)=>{ const x=-half+i*half/6; return [x,sag(x),.07]; }),.0028,cord,g,36,5); for(const s of [-1,1]){ C(.008,.008,.09,brassM,s*half,y0,.04,g,10).rotation.x=Math.PI/2; }
    for(let i=0;i<6;i++){ const x=-1.3+i*.52, y=sag(x), p=G(x,y,.07,(i%3-1)*.07,g); p.rotation.z=(i*7%5-2)*.008; paper('s'+i,.4,.566,0,-.275,.004,p,.028+(i%3)*.012); for(const s of [-1,1]) B(.011,.052,.018,pale.V,s*.15,-.006,.004,p); } }

  /* ---------------- 朝院子的牆：兩幅大字；矮書櫃上的東西 ---------------- */
  for(const w of [0,1]){ const g=G(w?23.2:26.02,1.98,Z0+.014,0), W=.62, H=1.12; B(W,H,.006,silk,0,0,.012,g); B(W-.06,.012,.008,cream,0,H/2-.17,.013,g); B(W-.06,.012,.008,cream,0,-H/2+.17,.013,g); paper('big'+w,.52,.52,0,.02,.0165,g);
    const a=C(.009,.009,W+.03,dark.H,0,H/2,.014,g,10); a.rotation.z=Math.PI/2; const b=C(.016,.016,W+.02,dark.H,0,-H/2-.008,.02,g,14); b.rotation.z=Math.PI/2; for(const s of [-1,1]) C(.021,.021,.03,ink,s*(W/2+.022),-H/2-.008,.02,g,14).rotation.z=Math.PI/2;
    tube([[-W*.3,H/2+.006,.014],[0,H/2+.1,.012],[W*.3,H/2+.006,.014]],.0025,cord,g,8,5); C(.006,.006,.04,brassM,0,H/2+.1,.014,g,8).rotation.x=Math.PI/2; }
  { const T=.8, zt=Z0+.19;
    // the globe, on a turned foot, its axis leaning in a brass half ring; this side of the world to the room
    { const g=G(25.72,T,zt,0), r=.118, yc=.2; L([[0,0],[.07,0],[.074,.01],[.05,.02],[.018,.032],[.013,.05],[.018,.062],[0,.066]],dark.V,0,0,0,g,28); const t=G(0,yc,0,0,g); t.rotation.z=-.41; const ge=uvTo(new THREE.SphereGeometry(r,40,28),[R.globe[0]+1,R.globe[1]+1,R.globe[2]-2,R.globe[3]-2]), b=new THREE.Mesh(ge,PAPER); b.rotation.y=-Math.PI/2-120*Math.PI/180+Math.PI*.04; t.add(sh(b)); const ar=new THREE.Mesh(new THREE.TorusGeometry(r+.012,.0045,8,36,Math.PI),brassM); ar.rotation.z=Math.PI/2; ar.rotation.y=0; t.add(sh(ar)); for(const s of [-1,1]) C(.004,.004,.022,brassM,0,s*(r+.004),0,t,8); C(.007,.007,.05,brassM,-.028,.075,0,g,8).rotation.z=.5; }
    // an abacus leaning on the wall
    { const g=G(25.18,T,zt-.1,0), W=.36, H=.17; g.rotation.x=-.16; for(const y of [.01,H-.01]) B(W,.02,.026,dark.H,0,y,.02,g); for(const s of [-1,1]) B(.02,H,.026,dark.V,s*(W/2-.01),H/2,.02,g); B(W-.03,.01,.022,dark.H,0,H*.66,.02,g); const ge=new THREE.SphereGeometry(.0105,10,7); ge.scale(1,.62,1); const bd=m(0x6b2f22,.4), n=11, v=[3,0,1,4,2,0,3,1,0,2,4]; for(let i=0;i<n;i++){ const x=(i-(n-1)/2)*.0295; C(.0018,.0018,H-.03,bamboo,x,H/2,.02,g,6); const put=y=>{ const o=new THREE.Mesh(ge,bd); o.position.set(x,y,.02); g.add(o); o.castShadow=true; }; for(let k=0;k<5;k++) put(.0275+k*.0132+(k>=5-v[i]?.0125:0)); for(let k=0;k<2;k++) put(H*.66+.013+k*.0132+(i%3?.007:0)); } }
    // 阿睿's wooden train, three cars, red below and white above like the one he drew
    { const g=G(24.42,T,zt+.05,.06), red=m(0xb8402f,.5), wht=m(0xeee8d8,.5), gls=m(0x33424f,.25); for(let i=0;i<3;i++){ const x=(i-1)*.172, e=i-1; B(.158,.022,.05,red,x,.028,0,g); B(e?.136:.158,.036,.05,wht,x-e*.011,.057,0,g); if(e){ const n=B(.03,.034,.047,wht,x+e*.062,.05,0,g); n.rotation.z=-e*.62; const gl=B(.018,.02,.04,gls,x+e*.068,.062,0,g); gl.rotation.z=-e*.62; } for(let k=0;k<4;k++) B(.02,.017,.0515,gls,x-e*.014+(k-1.5)*.03,.06,0,g); for(const wx of [-.048,.048]) for(const s of [-1,1]) C(.011,.011,.007,ink,x+wx,.011,s*.02,g,14).rotation.x=Math.PI/2; if(i<2) B(.018,.007,.012,ink,x+.086,.024,0,g); } }
    // brushes hung up to dry, and the pile of exercise books
    { const g=G(26.2,T,zt-.02,0); for(const s of [-1,1]){ B(.05,.014,.11,dark.H,s*.13,.007,0,g); C(.007,.009,.25,dark.V,s*.13,.135,0,g,10); } const t=C(.007,.007,.31,dark.H,0,.262,0,g,10); t.rotation.z=Math.PI/2; [[-.08,.15,.0045],[-.03,.17,.006],[.025,.14,.004],[.075,.16,.0055]].forEach(([x,l,r],i)=>{ C(r,r,l,i%2?bamboo:dark.V,x,.236-l/2,0,g,8); const h=C(r*1.05,.0006,.036,i===1?ink:m(0xcdbb98,.9),x,.236-l-.018,0,g,8); C(.0012,.0012,.026,cord,x,.247,0,g,5); }); }
    { const g=G(24.0,T,zt,0), cs=[0xd98a3a,0x5f8a7a,0xc9b27a,0x8b9bb0]; let y=0; for(let i=0;i<7;i++){ const b=B(.18,.007,.25,m(cs[i%4],.85),(i%3-1)*.006,y+.0035,0,g); b.rotation.y=(i*5%7-3)*.02; y+=.0078; } } }

  /* ---------------- 門邊：布告板；掛鉤、書包、掃把 ---------------- */
  const west=(z,y=0)=>G(X0+.012,y,z,Math.PI/2);
  { const g=west(16.42,1.62), W=1.02, H=.86, cork=ctex(256,256,(c,w,h)=>{ c.fillStyle='#b98f5e'; c.fillRect(0,0,w,h); speck(c,w,h,2600,['#8d6538','#d9b483','#a67a48','#75512c'],.6,[1,4]); });
    B(W,H,.014,m(0xffffff,.95,{map:cork}),0,0,.01,g); for(const s of [-1,1]){ B(W+.06,.03,.028,wood.H,0,s*H/2,.014,g); B(.03,H+.03,.028,wood.V,s*(W/2+.015),0,.014,g); }
    const pin=(x,y,c)=>{ const o=new THREE.Mesh(new THREE.SphereGeometry(.0085,10,8),m(c,.35)); o.position.set(x,y,.024); g.add(o); };
    [['plan',.46,.313,-.25,.2,.012],['train',.46,.305,.255,.215,-.03],['hill',.46,.313,.235,-.2,.024]].forEach(([k,w,h,x,y,r],i)=>{ const o=paper(k,w,h,x,y,.0185+i*.0006,g); o.rotation.z=r; pin(x-(i?w*.42:0),y+h/2-.018,[0xb23a2c,0x3f6a8a,0xc99a3a][i]); if(i) pin(x+w*.42,y+h/2-.018-r*-.4,[0,0x3f6a8a,0xc99a3a][i]); });
    { const o=paper('s4',.2,.283,-.36,-.19,.0185,g); o.rotation.z=.03; pin(-.36,-.06,0xb23a2c); const p=paper('s1',.2,.283,-.13,-.2,.0185,g); p.rotation.z=-.025; pin(-.13,-.07,0x5f8a7a); } }
  { const g=west(18.7,1.6); B(.5,.07,.02,wood.H,0,0,.01,g); for(const x of [-.08,.17]){ const p=C(.009,.011,.075,wood.V,x,.004,.055,g,12); p.rotation.x=Math.PI/2-.18; const k=new THREE.Mesh(new THREE.SphereGeometry(.015,12,9),wood.V); k.position.set(x,.011,.093); g.add(sh(k)); }
    // 阿睿's school bag, orange and navy, hung by its loop
    { const b=G(-.08,-.06,.075,0,g), or=m(0xc9702e,.85), nv=m(0x2f3b52,.85), zip=m(0x1f2530,.6), tag=m(0xe9dfc3,.8); soft(.29,.4,.12,.055,nv,0,-.23,.0,b); soft(.27,.37,.05,.05,or,0,-.225,.068,b); soft(.22,.17,.05,.03,nv,0,-.31,.1,b); B(.19,.005,.004,zip,0,-.25,.127,b); tube([[-.125,-.17,.09],[-.115,-.075,.092],[0,-.045,.094],[.115,-.075,.092],[.125,-.17,.09]],.0035,zip,b,20,5); tube([[-.03,-.05,.0],[-.022,.045,.0],[0,.062,.0],[.022,.045,.0],[.03,-.05,.0]],.006,zip,b,14,6); for(const s of [-1,1]) tube([[s*.08,-.06,-.03],[s*.17,-.16,-.035],[s*.165,-.32,-.035],[s*.1,-.42,-.02]],.011,zip,b,16,6); B(.045,.03,.003,tag,.07,-.12,.095,b); }
    // a sun hat for the courtyard
    const straw=m(0xcdae72,.95), band=m(0x4a5a4c,.9), hat=(x)=>{ const h=G(x,-.045,.085,0,g); h.rotation.x=Math.PI/2-.16; L([[.15,0],[.148,.006],[.085,.012],[.078,.03],[.07,.075],[.05,.092],[0,.096]],straw,0,-.03,0,h,30); L([[.081,.012],[.081,.034],[.078,.034]],band,0,-.03,0,h,30); }; hat(.17); }
  { const g=G(X0+.13,0,Z0+.14,0), st=C(.011,.012,1.2,bamboo,0,.78,-.02,g,10); st.rotation.set(-.05,0,.03); const br=L([[.0,.3],[.022,.3],[.03,.25],[.075,.06],[.09,.0],[0,.0]],m(0xa9854a,1),.015,.0,.01,g,16); br.scale.z=.5; for(const y of [.2,.235]){ const o=new THREE.Mesh(new THREE.TorusGeometry(.043-(y-.2)*.3,.003,5,18),m(0x7a3a2a,.9)); o.rotation.x=Math.PI/2; o.scale.y=.52; o.position.set(.015,y,.01); g.add(o); } }

  /* ---------------- 黑板上方的鐘 ---------------- */
  { const g=G(XC,3.36,Z1-.012,Math.PI), D=ctex(256,256,(c,w)=>{ c.fillStyle='#f3ecd8'; c.fillRect(0,0,w,w); c.translate(128,128); c.fillStyle='#2b2520'; for(let i=0;i<60;i++){ c.save(); c.rotate(i*Math.PI/30); c.fillRect(i%5?-1:-3,-112,i%5?2:6,i%5?7:18); c.restore(); } });
    const rim=new THREE.Mesh(new THREE.TorusGeometry(.17,.02,12,48),dark.H); rim.position.z=.03; g.add(sh(rim)); const bk=C(.17,.17,.03,dark.H,0,0,.012,g,40); bk.rotation.x=Math.PI/2; const f=new THREE.Mesh(new THREE.CircleGeometry(.162,40),m(0xffffff,.6,{map:D})); f.position.z=.029; g.add(f);
    const hands=[[.085,.011],[.125,.007]].map(([l,w],i)=>{ const p=G(0,0,.034+i*.003,0,g); B(w,l,.002,ink,0,l/2-.015,0,p); NPC_DYN.push(p); return p; }); C(.009,.009,.012,brassM,0,0,.036,g,12).rotation.x=Math.PI/2;
    let last=-1; ZL_ANIM.push(()=>{ const t=taipeiNow().min; if(t===last) return; last=t; hands[0].rotation.z=-(t%720)/720*Math.PI*2; hands[1].rotation.z=-(t%60)/60*Math.PI*2; }); }

  /* ---------------- 書僮的桌子（後排靠東牆，CLS_ROOM.kids）：阿睿坐靠牆的一邊，阿恩坐靠走道的一邊 ---------------- */
  { const {x:kx,z:kz,y:T}=CLS_ROOM.kids, g=G(kx,T,kz), or=m(0xd98a3a,.85), gr=m(0x5f8a7a,.85), pencil=m(0xd9a93a,.5);
    // 阿睿: the sums in front of him, the reader under his elbow, a pencil case with its zip open, a pencil and a rubber
    { const x=.36; for(const s of [-1,1]){ const b=B(.158,.006,.222,cream,x+s*.08,.0045,-.09,g); b.rotation.z=s*.02; } flat('math',.32,.225,x,.0098,-.09,g); B(.17,.012,.24,gr,x-.2,.006,.12,g).rotation.y=.12; flat('b1',.17,.24,x-.2,.0126,.12,g,.12); const pc=soft(.2,.055,.075,.025,m(0x35506a,.85),x+.13,.0375,.16,g); pc.rotation.set(-Math.PI/2,0,.1); pc.position.y=.038; const p=C(.0034,.0034,.17,pencil,x+.05,.0145,-.06,g,6); p.rotation.set(Math.PI/2,0,.5); B(.036,.012,.018,m(0xe8e4da,.8),x+.2,.006,.04,g).rotation.y=.3; }
    // 阿恩: practice paper on a felt with a weight across its top, two characters done; inkstone, ink stick, a brush on its rest
    { const x=-.36; B(.3,.003,.4,m(0x5d6158,1),x,.0015,-.03,g); flat('now',.24,.34,x,.0036,-.04,g); B(.2,.012,.02,dark.H,x,.0098,.118,g); L([[0,0],[.05,0],[.053,.004],[.053,.018],[.046,.018],[.043,.011],[0,.011]],ink,x-.21,.0,-.02,g,28); { const w=new THREE.Mesh(new THREE.CircleGeometry(.041,24),m(0x0c0c0d,.12)); w.rotation.x=-Math.PI/2; w.position.set(x-.21,.0125,-.02); g.add(w); } B(.012,.012,.06,ink,x-.21,.006,.075,g).rotation.y=.2; B(.03,.014,.012,m(0x9fb5ad,.35),x-.21,.007,-.13,g); const br=C(.0042,.0042,.19,bamboo,x-.21,.0185,-.17,g,8); br.rotation.set(Math.PI/2,0,0); const tip=C(.0006,.0052,.034,ink,x-.21,.0185,-.062,g,8); tip.rotation.x=Math.PI/2; }
    // in the shelf below: their other books, on edge and lying down
    { const y=.608-T; [[.018,0xc9b27a],[.012,0xd98a3a],[.022,0x7b4a3c],[.01,0x8b9bb0]].forEach(([h,c],i)=>{ B(.18,h,.23,m(c,.85),.42+(i%2)*.01,y+[.009,.024,.041,.057][i],.12,g).rotation.y=(i-1.5)*.03; }); [[.02,0x3d4a5e],[.014,0x5f8a7a],[.012,0xc9b27a]].forEach(([h,c],i)=>{ B(.18,h,.23,m(c,.85),-.42,y+[.01,.027,.04][i],.12,g).rotation.y=(1-i)*.04; }); }
    // 阿恩's cloth bag on the hook at the aisle side: plain dark cloth, a red and white woven band
    { const b=G(-.745,-.13,-.1,-Math.PI/2,g), cl=m(0x34383a,.95), rd=m(0xa5382c,.95), wh=m(0xe6ddc6,.95); soft(.3,.27,.06,.03,cl,0,-.29,.034,b); B(.292,.045,.004,rd,0,-.24,.066,b); for(let i=0;i<9;i++){ const d=B(.02,.02,.003,wh,-.128+i*.032,-.24,.0675,b); d.rotation.z=Math.PI/4; } for(const y of [-.212,-.268]) B(.292,.006,.004,wh,0,y,.066,b); tube([[-.13,-.17,.03],[-.07,-.04,.018],[0,.006,.012],[.07,-.04,.018],[.13,-.17,.03]],.008,cl,b,18,6); } }

  paint(); if(document.fonts&&document.fonts.load){ const t=Object.keys(TXT).map(k=>NT(k,0)+NT(k,1)).join(''); Promise.all([600,700].map(w=>document.fonts.load(w+' 40px "Noto Serif TC"',t))).then(paint).catch(()=>{}); } }
// {% endraw %}

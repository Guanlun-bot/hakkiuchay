// {% raw %}
/* ================= 南廳：家族聚會的廳（鋼琴、家史） =================
   Inside faces: x 5.8 (the door to the 第三進, the 正廳 straight beyond) to 13.8 (the door to the garden), z 4.68 (東) to 14.92 (西).
   The axis (z 9.8) stays clear, so the Buddha is seen from the garden door.
   東, by the garden: the grand piano, the player facing the garden, its lid open to the hall. 西, across from it: the family's settee and four armchairs, the raincoat and the hat of the crossing on the wall behind.
   Toward the 佛堂, high on the two side walls, the forebears, as the old houses hang them (六堆祖宗畫像的調查: the men on the 龍邊, the women
   on the 虎邊, the eldest innermost, 40–60 cm, wood and glass); under them the medicine chest with the old teas and its counter (東), and (西) the 南管 on its little stage, facing the family's seats. */
// what the one who fills the prescriptions needs: where to stand, the swing gate, where the scale and the paper lie
const HERB={};
// the five instruments on the little stage, each in a group of its own (I) on its chair (home), so that whoever plays can take it up (18m-music.js)
const NANGUAN={};
{ const X0=5.8, X1=13.8, Z0=4.68, Z1=14.92, XC=9.8, ZC=9.8;
  // every word shown here can be changed in the back office (npc › nt.*; the notes one reads on a click: texts › nt…)
  const NTT={'nt.herbs.0':['當歸 川芎 白芍 熟地 黃耆 黨參 白朮 茯苓 甘草 桂枝 陳皮 半夏 枳殼 厚朴 蒼朮 木香 砂仁 肉桂 乾薑 大棗 枸杞 菊花 決明 薄荷',''],
    'nt.herbs.1':['桑葉 連翹 銀花 防風 荊芥 白芷 羌活 獨活 柴胡 葛根 升麻 黃芩 黃連 黃柏 梔子 知母 麥冬 天冬 沙參 玉竹 石斛 百合 生地 玄參',''],
    'nt.herbs.2':['杜仲 續斷 牛膝 桑枝 木瓜 秦艽 山藥 蓮子 芡實 薏仁 扁豆 山楂 神麴 麥芽 遠志 酸棗 柏子 合歡 茯神 菖蒲 丹參 紅花 桃仁 益母',''],
    'nt.herbs.3':['鬱金 薑黃 車前 澤瀉 桔梗 麻黃 紫蘇 藁本 辛夷 細辛 香薷 蔓荊 射干 青蒿 赤芍 丹皮 紫草 大黃 火麻 木通 滑石 瞿麥 石韋 萆薢',''],
    'nt.herbs.4':['茵陳 虎杖 附子 吳萸 丁香 良薑 花椒 茴香 青皮 佛手 香附 烏藥 沉香 檀香 川楝 柿蒂 萊菔 地榆 槐花 側柏 茅根 三七 茜草 蒲黃',''],
    'nt.herbs.5':['艾葉 白及 延胡 乳香 沒藥 莪朮 三稜 澤蘭 蘇木 貝母 瓜蔞 天麻 鉤藤 巴戟 鎖陽 菟絲 益智 黃精 女貞 桑椹 五味 烏梅 訶子 覆盆',''],
    'nt.herbs.6':['金櫻 前胡 紫菀 款冬 百部 杏仁 蘇子 白果 藿香 佩蘭 桂圓 羅漢 玫瑰 荷葉 竹葉 蘆根 白薇 地膚 牛蒡 蒼耳 威靈 狗脊 桑寄 仙茅',''],
    'nt.herbs.big':['甘草 黃耆 當歸 茯苓 菊花 紅棗 艾葉 陳皮 山楂 枸杞 薄荷 桑葉 玉竹 百合 紅花 肉桂',''],
    'nt.jars':['紅棗 枸杞 菊花 桂圓 百合 陳皮 人蔘 靈芝 蓮子',''],
    'nt.teas':['老烏龍｜1976；老包種｜1981；凍頂｜1979；鐵觀音｜1985；老紅茶｜1968；普洱｜1988；白毫｜1983；陳皮茶｜1991；六堡｜1978；紅水烏龍｜1990',''],
    'nt.board':['許合發','學鳩齋'],
    'nt.plaque.w':['德重鄉邦','許海潮先生當選鄉長誌慶｜立法院院長　黃國書　敬題｜中華民國五十三年吉旦'],
    'nt.plaque.e':['世濟其美','許海潮先生當選鄉長誌慶｜竹石市市長　黃正元　敬題｜中華民國五十三年吉旦'],
    'nt.plaque.sw':['斯文在茲','許俊雄先生當選鄉長誌慶｜竹石縣縣長　蔡明德　敬題｜中華民國七十九年吉旦'],
    'nt.plaque.se':['德重鄉邦','許俊雄先生當選立法委員誌慶｜行政院院長　蕭萬長　敬題｜中華民國八十七年十二月吉旦'],
    'nt.family':['許宅落成全家合影','民國四十四年'],
    'nt.photo':['第四屆立法委員就職合影','中華民國八十八年二月一日'],
    'nt.map':['大陂溪 渡頭 許合發渡 水仙宮 卡拉洛安 鐵橋 斗安渡頭圖',''],
    'nt.banner':['御前清客',''],
    'nt.soc':['遏雲軒','竹石'],
    'nt.oven':['溫度 °C，定時，電源，風量，焙茶機',''],
    'nt.seat':['坐下','坐下歇一會兒，對面就是南管。'],
    'nt.bench':['琴凳','在鋼琴前坐下。'],
    'nt.status':['在南廳坐著','坐在鋼琴前']};
  for(const k in NTT) if(!NPC_TXT[k]) NPC_TXT[k]=NTT[k];
  const words=(k,sep=/[ \u3000、]+/)=>String(NT(k,0)||'').split(sep).map(t=>t.trim()).filter(Boolean);
  const m=(c,r=.6,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r},o));
  const sh=o=>{ o.castShadow=true; o.receiveShadow=true; return o; };
  const B=(w,h,d,mt,x,y,z,g=scene)=>sh(box(w,h,d,mt,x,y,z,g));
  const C=(r1,r2,h,mt,x,y,z,g=scene,s=14)=>{ const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,s),mt); o.position.set(x,y,z); g.add(o); return sh(o); };
  const L=(pts,mt,x,y,z,g=scene,s=26)=>{ const o=lathe(pts,mt,s); o.position.set(x,y,z); g.add(o); return sh(o); };
  const tube=(pts,r,mt,g,seg=16,rs=7)=>{ const o=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),seg,r,rs,false),mt); g.add(o); return sh(o); };
  const grp=(x,z,yaw=0,y=0,p=scene)=>{ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=yaw; p.add(g); return g; };
  const roof=x=>3.39+2.7*Math.pow(1-Math.min(1,Math.abs(x-XC)/5.62),1.26);
  const KY=woodPair('#7d4c2d','52,24,8',.4), ky=KY.H, kyV=KY.V;                   // a shade under the 正廳's 櫸木
  const dark=m(0x3a2416,.45), brass=m(0xa98a55,.38,{metalness:.75}), porc=m(0xf1eee6,.2), celadon=m(0x93a89c,.25,{side:THREE.DoubleSide}), blue=m(0x3f5672,.3), linen=m(0x8b7d62,.95), paperM=m(0xe9dfc8,.95);
  const SERIF='"Noto Serif TC","Noto Serif CJK TC",serif', LI='Reisho,ReishoFull,'+SERIF;

  /* ---- the two side walls: lime above the brick dado, a wooden cap between, the door left open in the middle */
  { const D=.86, lime=()=>new THREE.MeshStandardMaterial({map:texRep(T.white,.5,.5),color:0xfff6e6,roughness:.93});
    for(const s of [-1,1]){ const g=grp(XC,s<0?Z0:Z1,s<0?0:Math.PI), sp=new THREE.Shape(), a=4;
      sp.moveTo(-a,.92); sp.lineTo(-D,.92); sp.lineTo(-D,2.98); sp.lineTo(D,2.98); sp.lineTo(D,.92); sp.lineTo(a,.92); for(let k=0;k<=24;k++){ const u=a-2*a*k/24; sp.lineTo(u,Math.min(3.62,roof(XC+u)-.03)); } sp.closePath();
      const w=new THREE.Mesh(new THREE.ExtrudeGeometry(sp,{depth:.02,bevelEnabled:false}),lime()); w.receiveShadow=true; g.add(w);
      for(const e of [-1,1]) B(a-D,.045,.035,ky,e*(a+D)/2,.915,.016,g); } }

  const PLAMP=[], ebonyN=m(0x14100d,.6), bone2=m(0xe6dcc4,.4), rope2=m(0x5a3a22,1);

  /* ---- the family's seats: a long settee with its back to the garden wall, two armchairs down each side, a low table between; the settee looks straight across the side aisle at the 南管 */
  const pad=m(0x7d8272,.95), padD=m(0x6b705f,.95);
  function soft(w,h,d,mt,x,y,z,g){ const r=Math.min(.03,h/2-.002), q=new THREE.Shape(), a=w/2-r, b=d/2-r; q.moveTo(-a,-b); q.lineTo(a,-b); q.lineTo(a,b); q.lineTo(-a,b); q.closePath(); const e=new THREE.ExtrudeGeometry(q,{depth:Math.max(.001,h-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:3}); e.rotateX(-Math.PI/2); e.translate(0,-(h-2*r)/2,0); const o=new THREE.Mesh(e,mt); o.position.set(x,y,z); g.add(o); return sh(o); }
  function settee(x,z,yaw,n){ const g=grp(x,z,yaw), cw=.6, W=n*cw+.14, S=.36, D=.68;            // n places wide, arms and a slatted back in the house's wood
    B(W,.05,D-.06,ky,0,S,0,g); for(const e of [-1,1]){ B(.055,.62,.055,kyV,e*(W/2-.03),.31,D/2-.04,g); B(.055,.84,.055,kyV,e*(W/2-.03),.42,-D/2+.04,g); B(.075,.03,D+.02,ky,e*(W/2-.03),.635,0,g); B(.03,.04,D-.1,ky,e*(W/2-.03),.2,0,g); for(const f of [-.12,.06]) B(.018,.24,.05,kyV,e*(W/2-.03),.5,f,g); }
    B(W-.05,.06,.035,ky,0,.83,-D/2+.04,g); B(W-.08,.035,.03,ky,0,.46,-D/2+.04,g); const c=Math.round(W/.115); for(let i=1;i<c;i++) B(.03,.34,.014,kyV,-W/2+i*W/c,.64,-D/2+.04,g);
    for(let i=0;i<n;i++){ const u=(i-(n-1)/2)*cw; soft(cw-.012,.1,D-.13,pad,u,S+.075,.035,g); const b=soft(cw-.03,.36,.1,padD,u,S+.3,-D/2+.125,g); b.rotation.x=-.12; }
    const t=Math.abs(Math.cos(yaw))>.5; OB(x-(t?W:D)/2,x+(t?W:D)/2,z-(t?D:W)/2,z+(t?D:W)/2); return g; }
  { const x=11.84, zc=12.77; settee(13.38,zc,-Math.PI/2,3); for(const x2 of [12.07,11.22]) for(const e of [-1,1]) settee(x2,zc+e*1.22,e>0?Math.PI:0,1);
    const g=grp(x,zc,-Math.PI/2), y=.42; B(.82,.035,.58,ky,0,y,0,g); B(.74,.05,.5,dark,0,y-.04,0,g); B(.7,.02,.46,ky,0,.15,0,g); for(const a of [-1,1]) for(const b of [-1,1]) B(.045,y,.045,kyV,a*.36,y/2,b*.24,g);
    // the family album lying open, and a dish of oranges
    { const al=textCanvas(512,320,(q,w,h)=>{ q.fillStyle='#3a3229'; q.fillRect(0,0,w,h); const R=rnd(8); for(const [X,Y,a,b] of [[24,24,96,72],[136,40,92,120],[28,124,90,70],[40,220,150,76],[286,30,190,130],[290,186,84,106],[392,196,88,68]]){ q.fillStyle='#e9dfc6'; q.fillRect(X,Y,a,b); const s=q.createLinearGradient(0,Y,0,Y+b); s.addColorStop(0,'#cbb88f'); s.addColorStop(1,'#8d7650'); q.fillStyle=s; q.fillRect(X+5,Y+5,a-10,b-10); q.fillStyle='#4a3a28'; for(let k=0;k<3;k++){ const u=X+a*(.28+k*.22), v=Y+b*(.42+R()*.08); q.beginPath(); q.arc(u,v,b*.07,0,7); q.fill(); q.fillRect(u-b*.09,v+b*.08,b*.18,Y+b-7-v-b*.08); } } q.fillStyle='rgba(0,0,0,.4)'; q.fillRect(253,0,6,h); });
      const o=grp(-.15,.02,Math.PI+.06,y+.018,g); B(.46,.022,.29,m(0x4e3226,.8),0,.011,0,o); const p=new THREE.Mesh(new THREE.PlaneGeometry(.44,.275),new THREE.MeshStandardMaterial({map:al,roughness:.8})); p.rotation.x=-Math.PI/2; p.position.y=.0235; o.add(p); }
    L([[0,0],[.05,0],[.11,.035],[.125,.065],[.122,.067],[.1,.035],[0,.014]],celadon,.255,y+.018,0,g,32); for(let i=0;i<5;i++){ const o=new THREE.Mesh(new THREE.SphereGeometry(.036,14,10),m(0xc98235,.6)), a=i*1.57; o.position.set(.255+(i<4?Math.cos(a)*.048:0),y+(i<4?.075:.125),i<4?Math.sin(a)*.048:0); g.add(sh(o)); }
    OB(x-.29,x+.29,zc-.41,zc+.41); }
  /* ---- 南管: the 上四管 and the clapper, five chairs in a horseshoe, its mouth to the family's seats so that the master of the house and the clapper look at one another. The singer with the 拍板 sits at the back in the middle;
     on the singer's right 琵琶 then 三弦, on the left 洞簫 then 二弦. Each instrument rests on its player's chair */
  const DH=.34;                                                // the height of the 南管's little stage
  function chair(x,z,yaw){ const g=grp(x,z,yaw,DH), S=.47;
    B(.52,.035,.45,ky,0,S,0,g); B(.46,.03,.39,linen,0,S+.03,.005,g);
    for(const e of [-1,1]){ B(.036,S,.036,kyV,e*.235,S/2,.2,g); B(.02,.05,.38,ky,e*.235,S-.05,0,g); B(.022,.022,.38,ky,e*.235,.17,0,g);
      tube([[e*.235,0,-.2],[e*.235,S,-.2],[e*.232,S+.28,-.215],[e*.225,S+.56,-.26]],.018,kyV,g,14); }
    B(.45,.05,.02,ky,0,S-.05,.2,g); B(.45,.022,.03,ky,0,.12,.2,g); B(.45,.022,.022,ky,0,.22,-.2,g);
    tube([[-.29,S+.55,-.255],[-.15,S+.575,-.27],[0,S+.585,-.275],[.15,S+.575,-.27],[.29,S+.55,-.255]],.02,ky,g,16);   // the crest rail
    const sp=new THREE.Mesh(new THREE.BoxGeometry(.16,.55,.014,1,8,1),kyV), P=sp.geometry.attributes.position; for(let i=0;i<P.count;i++){ const q=P.getY(i)/.55+.5; P.setZ(i,P.getZ(i)-.2-.075*q*q); } sp.geometry.computeVertexNormals(); sp.position.y=S+.295; g.add(sh(sp));   // the splat, following the back
    OB(x-.27,x+.27,z-.25,z+.25); }
  const CX=6.97, CZ=12.77;
  // the stage: a deck of boards two steps high, its front framed into five lacquered panels with one worn gold line in each, a broad step in the middle, and a low rail
  // down the two sides between short posts. Nothing overhead: the 御前清客 and the society's silks behind are all the backdrop it needs
  { const x0=X0+.02, x1=8.34, hw=1.5, n=8, w=(x1-x0)/n, xm=(x0+x1)/2, T=.035, SW=1.16, SD=.32, SH=DH/2;
    B(x1-x0-.1,DH-T,hw*2-.1,dark,xm-.05,(DH-T)/2,CZ); for(let i=0;i<n;i++) B(w-.004,T,hw*2,kyV,x0+(i+.5)*w,DH-T/2,CZ);
    B(.045,.05,hw*2+.07,kyV,x1+.01,DH-.025,CZ); for(const e of [-1,1]) B(x1-x0+.03,.05,.045,ky,xm+.015,DH-.025,CZ+e*(hw+.012));      // the edge moulding
    // the skirt, seen from the family's seats and from the two sides
    const pan=(a)=>{ const W=Math.round(256*a), t=ctex(W,256,(q,w,h)=>{ q.fillStyle='#5a2118'; q.fillRect(0,0,w,h); const R=rnd(17); for(let k=0;k<500;k++){ q.fillStyle=`rgba(${R()<.5?'20,6,4':'150,70,44'},.12)`; q.fillRect(R()*w,R()*h,2+R()*26,1.5); }
      q.strokeStyle='#a98140'; q.lineWidth=5; const m=34, c=26; q.beginPath(); q.moveTo(m+c,m); q.lineTo(w-m-c,m); q.quadraticCurveTo(w-m-c,m+c,w-m,m+c); q.lineTo(w-m,h-m-c); q.quadraticCurveTo(w-m-c,h-m-c,w-m-c,h-m); q.lineTo(m+c,h-m); q.quadraticCurveTo(m+c,h-m-c,m,h-m-c); q.lineTo(m,m+c); q.quadraticCurveTo(m+c,m+c,m+c,m); q.stroke(); }); return new THREE.MeshStandardMaterial({map:t,roughness:.6}); };
    const skirt=(g,W,k)=>{ const h=DH-.05, u=W/k, mt=pan((u-.05)/(h-.09)); B(W,.05,.03,ky,0,.025,0,g); B(W,.035,.03,ky,0,h-.0175,0,g); for(let i=0;i<=k;i++) B(.05,h-.08,.028,kyV,-W/2+.025+i*(W-.05)/k,.05+(h-.085)/2,0,g);
      for(let i=0;i<k;i++){ const o=new THREE.Mesh(new THREE.PlaneGeometry(u-.05,h-.085),mt); o.position.set(-W/2+u*(i+.5),.05+(h-.085)/2,.002); o.receiveShadow=true; g.add(o); } };
    skirt(grp(x1-.025,CZ,Math.PI/2),hw*2-.04,5); for(const e of [-1,1]) skirt(grp(xm-.02,CZ+e*(hw-.03),e>0?0:Math.PI),x1-x0-.06,4);
    // the step
    B(SD-.02,SH-.03,SW-.06,dark,x1+SD/2-.01,(SH-.03)/2,CZ); B(SD+.02,.032,SW,kyV,x1+SD/2,SH-.016,CZ);
    // posts and side rails, knee-high above the boards
    const RH=.36, xb=6.5, bud=[[0,0],[.03,0],[.034,.012],[.022,.024],[.034,.05],[.03,.075],[.012,.098],[0,.106]];
    for(const e of [-1,1]){ const z=CZ+e*(hw-.045), a=x1-.045; for(const x of [xb,(xb+a)/2,a]){ B(.055,RH,.055,kyV,x,DH+RH/2,z); L(bud,ky,x,DH+RH,z,scene,20); }
      B(a-xb,.035,.04,ky,(a+xb)/2,DH+RH-.05,z); B(a-xb,.025,.028,ky,(a+xb)/2,DH+.075,z); for(let i=1;i<14;i++) if(i!==7) C(.009,.009,RH-.13,ky,xb+(a-xb)*i/14,DH+.08+(RH-.13)/2,z,scene,8); OB(xb-.03,a+.03,z-.03,z+.03); }
    DAIS.push({x0,x1:x1+.02,z0:CZ-hw-.02,z1:CZ+hw+.02,h:DH},{x0:x1,x1:x1+SD+.02,z0:CZ-SW/2,z1:CZ+SW/2,h:SH}); }
  { const O=grp(CX,CZ,Math.PI/2,DH), snd=m(0xd6ae72,.55), rosew=m(0x4a261b,.35), bone=m(0xe6dcc4,.4), silk=m(0xe9e0c6,.6), bam=m(0xb98d4c,.45), node=m(0x8a6432,.5), snake=ctex(128,128,(q,w,h)=>{ q.fillStyle='#8d8468'; q.fillRect(0,0,w,h); for(let j=0;j<9;j++) for(let i=0;i<9;i++){ const x=i*16+(j%2)*8, y=j*16, k=Math.hypot(x-64,y-64)<34; q.fillStyle=k?'#3a3224':(i+j)%3?'#6f664c':'#a89e80'; q.beginPath(); q.moveTo(x,y-8); q.lineTo(x+7,y); q.lineTo(x,y+8); q.lineTo(x-7,y); q.fill(); } });
    // a seat at (x,z) in the horseshoe, turned by yaw; returns a group standing on the cushion, leaning into the back
    const seat=(who,x,z,yaw,lean=-.2)=>{ chair(CX+z,CZ-x,yaw+Math.PI/2); const g=grp(x,z,yaw,.517,O); const t=grp(0,-.06,0,0,g); t.rotation.x=lean; const I=grp(0,0,0,0,t); NANGUAN[who]={I,home:t,at:{x:CX+z,z:CZ-x},yaw:yaw+Math.PI*1.5}; NPC_DYN.push(I); return I; };
    const peg=(g,x,y,z,s)=>{ const o=C(.006,.009,.075,rosew,x+s*.042,y,z,g,8); o.rotation.z=Math.PI/2; };
    // 琵琶: pear body, a flat soundboard with two crescents, the neck bent sharply back
    { const g=seat('pipa',-.82,-.12,Math.PI/2-.35), sh2=(k)=>{ const u=new THREE.Shape(), w=.148*k; u.moveTo(0,.005); u.bezierCurveTo(w*.9,.005,w*1.12,.1,w,.19); u.bezierCurveTo(w*.86,.31,.034*k,.4,.021*k,.54); u.lineTo(-.021*k,.54); u.bezierCurveTo(-.034*k,.4,-w*.86,.31,-w,.19); u.bezierCurveTo(-w*1.12,.1,-w*.9,.005,0,.005); return u; };
      const bk=new THREE.Mesh(new THREE.ExtrudeGeometry(sh2(.93),{depth:.018,bevelEnabled:true,bevelThickness:.02,bevelSize:.011,bevelSegments:4,curveSegments:20}),rosew); bk.position.z=.012; g.add(sh(bk)); const fr=new THREE.Mesh(new THREE.ExtrudeGeometry(sh2(.97),{depth:.004,bevelEnabled:false,curveSegments:20}),snd); fr.position.z=.05; g.add(sh(fr));
      B(.04,.17,.026,rosew,0,.6,.04,g); { const h=grp(0,.02,0,.685,g); h.rotation.x=-1.0; B(.042,.17,.03,rosew,0,.075,-.01,h); B(.062,.03,.034,rosew,0,.17,-.01,h); for(let k=0;k<4;k++) peg(h,0,.03+k*.034,-.01,k%2?1:-1); }
      for(const e of [-1,1]){ const o=new THREE.Mesh(new THREE.TorusGeometry(.026,.0035,6,16,Math.PI),ebonyN); o.position.set(e*.065,.21,.0555); o.rotation.z=e<0?Math.PI/2:-Math.PI/2; g.add(o); }
      B(.105,.013,.012,rosew,0,.085,.06,g); for(let k=0;k<9;k++) B(.05-k*.0014,.0045,.008,bone,0,.335+k*.021,.058,g); for(let k=0;k<4;k++) B(.036-k*.001,.007,.012,bone,0,.545+k*.036,.058,g); for(let k=0;k<4;k++) tube([[(k-1.5)*.017,.085,.067],[(k-1.5)*.0085,.68,.066]],.0008,silk,g,1,4); }
    // 三弦: a small rounded box, snakeskin on both faces, a long bare neck
    { const g=seat('sanxian',-.9,.72,Math.PI/2-.12,-.16), u=new THREE.Shape(), a=.078, r=.045; u.moveTo(-a+r,-a); u.lineTo(a-r,-a); u.quadraticCurveTo(a,-a,a,-a+r); u.lineTo(a,a-r); u.quadraticCurveTo(a,a,a-r,a); u.lineTo(-a+r,a); u.quadraticCurveTo(-a,a,-a,a-r); u.lineTo(-a,-a+r); u.quadraticCurveTo(-a,-a,-a+r,-a);
      const bx=new THREE.Mesh(new THREE.ExtrudeGeometry(u,{depth:.062,bevelEnabled:true,bevelThickness:.005,bevelSize:.005,bevelSegments:2}),rosew); bx.position.set(0,.09,.005); g.add(sh(bx)); const sk=new THREE.ShapeGeometry(u), uv=sk.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)/(2*a)+.5,uv.getY(i)/(2*a)+.5); const sf=new THREE.Mesh(sk,new THREE.MeshStandardMaterial({map:snake,roughness:.45})); sf.scale.setScalar(.95); sf.position.set(0,.09,.0732); g.add(sf);
      B(.027,.75,.024,rosew,0,.54,.05,g); B(.036,.15,.03,rosew,0,.975,.045,g); B(.056,.05,.022,rosew,0,1.07,.04,g); for(let k=0;k<3;k++) peg(g,0,.93+k*.042,.045,k%2?1:-1); B(.036,.008,.012,bone,0,.055,.08,g); for(let k=0;k<3;k++) tube([[(k-1)*.009,.03,.082],[(k-1)*.007,.915,.066]],.0008,silk,g,1,4); }
    // 二弦: a little barrel of 林投 root, a slim rod, the bow hung through the strings
    { const g=seat('erxian',.9,.72,-Math.PI/2+.12,-.14); const bd=C(.047,.052,.105,m(0x6b4426,.5),0,.052,.05,g,20); bd.rotation.x=Math.PI/2; const fc=C(.044,.044,.004,snd,0,.052,.105,g,20); fc.rotation.x=Math.PI/2; C(.0085,.0105,.74,rosew,0,.44,.05,g,10); B(.018,.05,.03,rosew,0,.82,.045,g); for(let k=0;k<2;k++){ const o=C(.006,.01,.1,rosew,0,.68+k*.075,.005,g,8); o.rotation.x=Math.PI/2; } for(const e of [-1,1]) tube([[e*.005,.06,.11],[e*.004,.56,.075],[e*.003,.66,.052]],.0008,silk,g,3,4);
      const bow=NANGUAN.erxian.bow=grp(0,0,0,0,g); tube([[-.27,.15,.085],[0,.215,.088],[.25,.185,.085]],.0045,bam,bow,12); tube([[-.27,.15,.085],[.25,.17,.085]],.0022,silk,bow,1,5); }
    // 洞簫: a bamboo root flute, one 尺 eight, lying across the arms of its chair's cushion
    { const g=seat('xiao',.82,-.12,-Math.PI/2+.35,0), f=NANGUAN.xiao.f=grp(0,.1,.22,.006,g); const o=C(.0145,.0185,.55,bam,0,.017,0,f,16); o.rotation.z=Math.PI/2; for(const x of [-.24,-.2,-.165,-.06,.06,.17]){ const n=C(x<-.1?.0205:.0175,x<-.1?.0205:.0175,.006,node,x,.017,0,f,16); n.rotation.z=Math.PI/2; } for(let k=0;k<5;k++) C(.0042,.0042,.002,ebonyN,-.13+k*.042+(k>2?.02:0),.0345,0,f,8); for(const x of [-.02,.1]){ const n=C(.0168,.0168,.012,m(0x7a2e25,.7),x,.017,0,f,16); n.rotation.z=Math.PI/2; } }
    // 拍板: five long slips of hard wood on one cord, fanned on the middle chair
    { const g=seat('pai',0,-.78,0,0), slips=NANGUAN.pai.slips=[]; for(let k=0;k<5;k++){ const q=grp(-.02,.09,1.35+(k-2)*.11,.008+k*.0115,g); slips.push(q); B(.055,.0095,.27,k%2?rosew:m(0x5c3020,.35),0,0,0,q); C(.004,.004,.011,silk,0,0,-.115,q,8); } tube([[.09,.035,.06],[.15,.02,.11],[.12,.008,.17],[.17,.004,.19]],.003,m(0x8a3428,.8),g,14,6); } }

  /* ---- behind the 南管, what a society sets out for a formal playing: the 御前清客 hanging on the wall, and before the two windows the society's embroidered
     flag (彩旗) on the player's left and the round parasol (涼傘) on the right. 竹石遏雲軒 is the society from the county town that 許海潮 lent the hall to for
     its practice. Silks sixty years old: the reds gone to brick, the golds to straw */
  { const YEL=m(0xb98f3e,.85), RED=m(0x8f2f24,.8,{side:THREE.DoubleSide}), pole=m(0x3a2115,.45), SOC=NT('nt.soc',0), TOWN=NT('nt.soc',1);
    // silk embroidery: a ground, scrolling stems with flowers, leaves and small clouds couched in gold
    const silk=(q,X,Y,W,H,ground,sd,dens=1)=>{ const R=rnd(sd); q.save(); q.beginPath(); q.rect(X,Y,W,H); q.clip(); q.fillStyle=ground; q.fillRect(X,Y,W,H); for(let y=Y;y<Y+H;y+=3){ q.fillStyle=`rgba(${y%2?'255,200,140':'40,8,4'},.05)`; q.fillRect(X,y,W,1); }
      const n=Math.round(W*H/5200*dens), C1=['#d9b45c','#c9907a','#7f9a80','#5f7f8c','#e0c7a0','#b86a58'];
      for(let i=0;i<n;i++){ const x=X+R()*W, y=Y+R()*H, r=9+R()*13, a0=R()*6.28; q.strokeStyle='rgba(212,176,92,.75)'; q.lineWidth=2; q.beginPath(); q.moveTo(x,y); q.bezierCurveTo(x+(R()-.5)*90,y+(R()-.5)*60,x+(R()-.5)*120,y+(R()-.5)*90,x+(R()-.5)*130,y+(R()-.5)*110); q.stroke();
        for(let k=0;k<3;k++){ const a=R()*6.28, d=r*1.5; q.fillStyle=k%2?'#6f8a68':'#87a08a'; q.beginPath(); q.ellipse(x+Math.cos(a)*d,y+Math.sin(a)*d,r*.62,r*.24,a,0,7); q.fill(); }
        const c=C1[Math.floor(R()*C1.length)]; for(let k=0;k<6;k++){ const a=a0+k*1.047; q.fillStyle=c; q.beginPath(); q.ellipse(x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5,r*.5,r*.33,a,0,7); q.fill(); q.strokeStyle='rgba(232,204,130,.8)'; q.lineWidth=1.2; q.stroke(); } q.fillStyle='#e6c878'; q.beginPath(); q.arc(x,y,r*.22,0,7); q.fill(); } q.restore(); };
    const lettered=(w,h,draw,txt)=>{ const t=textCanvas(w,h,()=>{}), go=()=>{ draw(t.image.getContext('2d')); t.needsUpdate=true; }; go(); if(document.fonts&&document.fonts.load) document.fonts.load('200px Reisho',txt).then(()=>document.fonts.load('200px ReishoFull',txt)).then(go).catch(()=>{}); return t; };
    const ink=(q,ch,x,y,fs,fill='#1b110c',halo='rgba(222,186,104,.95)')=>{ q.font=`${fs}px `+LI; q.textAlign='center'; q.textBaseline='middle'; q.lineJoin='round'; q.strokeStyle=halo; q.lineWidth=fs*.075; q.strokeText(ch,x,y); q.fillStyle=fill; q.fillText(ch,x,y); };
    const cl=(t,o={})=>new THREE.MeshStandardMaterial(Object.assign({map:t,roughness:.82,side:THREE.DoubleSide},o));
    const fringeT=ctex(256,64,(q,w,h)=>{ q.clearRect(0,0,w,h); const R=rnd(4); q.fillStyle='#a67f38'; q.fillRect(0,0,w,12); for(let x=0;x<w;x+=2.6){ q.strokeStyle=R()<.5?'#c39a4a':'#96702e'; q.lineWidth=2; q.beginPath(); q.moveTo(x,8); q.lineTo(x+(R()-.5)*3,h-2-R()*7); q.stroke(); } }), fr=(rx)=>{ const t=fringeT.clone(); t.wrapS=THREE.RepeatWrapping; t.repeat.set(rx,1); t.needsUpdate=true; return cl(t,{alphaTest:.4}); };
    // a hanging cloth with a slight fall of folds
    const cloth=(w,h,mt,x,y,z,g,wv=.008,seg=26)=>{ const ge=new THREE.PlaneGeometry(w,h,seg,4), P=ge.attributes.position; for(let i=0;i<P.count;i++) P.setZ(i,Math.sin(P.getX(i)/w*17)*wv*(.55-P.getY(i)/h)); ge.computeVertexNormals(); const o=new THREE.Mesh(ge,mt); o.position.set(x,y,z); g.add(sh(o)); return o; };
    // 御前清客, read from the right
    { const g=grp(X0+.012,CZ,Math.PI/2,.08), W=1.42, H=.8, t=lettered(1420,800,q=>{ silk(q,0,0,1420,800,'#5e3a44',3,1.1); q.fillStyle='#c39a4a'; q.fillRect(0,0,1420,34); silk(q,92,92,1236,616,'#a04228',9,1.1); { const v=q.createLinearGradient(0,220,0,580); v.addColorStop(0,'rgba(150,60,36,0)'); v.addColorStop(.3,'rgba(150,60,36,.62)'); v.addColorStop(.7,'rgba(150,60,36,.62)'); v.addColorStop(1,'rgba(150,60,36,0)'); q.fillStyle=v; q.fillRect(108,200,1204,400); } q.strokeStyle='#d0a955'; q.lineWidth=9; q.strokeRect(92,92,1236,616); q.lineWidth=3; q.strokeRect(108,108,1204,584); [...NT('nt.banner',0)].slice(0,4).reverse().forEach((ch,i)=>ink(q,ch,262+i*299,400,246)); },NT('nt.banner',0));
      cloth(W,H,cl(t),0,2.32,.045,g); cloth(W,.13,fr(9),0,2.32-H/2-.06,.05,g); const r=C(.012,.012,W+.12,pole,0,2.32+H/2,.04,g,10); r.rotation.z=Math.PI/2; for(const e of [-1,1]) L([[0,-.03],[.018,-.015],[.02,0],[.018,.015],[0,.03]],YEL,e*(W/2+.07),2.32+H/2,.04,g,12); }
    const stand=(q,h)=>{ L([[0,0],[.19,0],[.2,.02],[.17,.045],[.06,.06],[.035,.11],[.022,.14],[0,.14]],pole,0,0,0,q,28); C(.0135,.017,h,pole,0,h/2+.05,0,q,12); L([[0,0],[.022,.005],[.03,.03],[.016,.055],[.02,.07],[.008,.1],[0,.16]],brass,0,h+.04,0,q,16); };
    // the flag: a cross-bar draped in red, a valance with the beast's face, and the society's name down the middle
    { const q=grp(6.1,CZ+1.12,Math.PI/2,DH), W=.6, top=2.42; stand(q,2.62); const r=C(.011,.011,W+.16,pole,0,top,.03,q,10); r.rotation.z=Math.PI/2; for(const e of [-1,1]) tube([[e*(W/2+.06),top,.03],[0,top+.2,.005]],.0045,RED,q,2,5);
      const v=textCanvas(768,384,(k,w,h)=>{ silk(k,0,0,w,h,'#7a3a2c',21,.7); k.strokeStyle='#d0a955'; k.lineWidth=8; k.strokeRect(10,10,w-20,h-20); const G='#cfa553', D='#2a140e', cx=w/2, P=(f,c,l=0)=>{ k.beginPath(); f(); if(c){ k.fillStyle=c; k.fill(); } if(l){ k.strokeStyle=G; k.lineWidth=l; k.stroke(); } };
        for(const e of [-1,1]){ for(let n=0;n<4;n++) P(()=>{ k.moveTo(cx+e*(150+n*34),150-n*4); k.bezierCurveTo(cx+e*(190+n*40),96-n*6,cx+e*(230+n*38),120,cx+e*(236+n*36),58+n*12); k.bezierCurveTo(cx+e*(262+n*34),120,cx+e*(230+n*36),176,cx+e*(170+n*36),182); },n%2?'#5f7f72':'#7d5a34',4);   // the mane, in locks
          P(()=>{ k.moveTo(cx+e*34,168); k.bezierCurveTo(cx+e*60,92,cx+e*150,70,cx+e*214,112); k.bezierCurveTo(cx+e*160,112,cx+e*96,130,cx+e*60,186); },'#4f6f66',6);                   // brow
          P(()=>k.ellipse(cx+e*112,186,50,33,e*.22,0,7),'#d8c08a',6); P(()=>k.arc(cx+e*104,190,21,0,7),D); P(()=>k.arc(cx+e*110,184,5,0,7),'#f0e2b8'); }
        P(()=>{ k.moveTo(cx-26,170); k.quadraticCurveTo(cx,150,cx+26,170); k.quadraticCurveTo(cx+30,220,cx+74,238); k.quadraticCurveTo(cx+66,274,cx,266); k.quadraticCurveTo(cx-66,274,cx-74,238); k.quadraticCurveTo(cx-30,220,cx-26,170); },'#a5643a',6); for(const e of [-1,1]) P(()=>k.ellipse(cx+e*34,246,13,8,e*.3,0,7),D);
        P(()=>{ k.moveTo(cx-170,276); k.quadraticCurveTo(cx,306,cx+170,276); k.quadraticCurveTo(cx+130,356,cx,360); k.quadraticCurveTo(cx-130,356,cx-170,276); },D,6); for(let n=-4;n<=4;n++) P(()=>{ const x=cx+n*30, y=294-Math.abs(n)*1.5, b=Math.abs(n)===3?34:18; k.moveTo(x-13,y); k.lineTo(x+13,y); k.lineTo(x,y+b); },'#e4d5a6'); });
      const t=lettered(600,1024,k=>{ silk(k,0,0,600,1024,'#4d3038',33,1.1); silk(k,130,0,340,1024,'#8e3526',35,.55); k.strokeStyle='#d0a955'; k.lineWidth=7; k.strokeRect(130,-10,340,1020); k.strokeRect(8,-10,584,1024); [...TOWN].forEach((ch,i)=>ink(k,ch,i?68:532,86,84,'#e4c884','rgba(40,14,8,.9)')); [...SOC].forEach((ch,i)=>ink(k,ch,300,210+i*280,226,'#e8cd88','rgba(40,14,8,.9)')); },TOWN+SOC);
      cloth(W,1.02,cl(t),0,top-.3-.51,.03,q,.012); cloth(W,.1,fr(4),0,top-1.32-.045,.034,q,.012); cloth(W+.02,.3,cl(v),0,top-.15,.044,q,.006); cloth(W+.02,.07,fr(4),0,top-.325,.047,q,.006);
      for(const e of [-1,1]) cloth(.09,.62,RED,e*(W/2+.035),top-.3,.05,q,.02,8); const dr=C(.024,.024,W+.12,RED,0,top+.004,.032,q,12); dr.rotation.z=Math.PI/2; }
    // the parasol: three rings of embroidered silk, each with its fringe, under a red crown
    { const q=grp(6.13,CZ-1.14,Math.PI/2,DH), r=.255, top=2.36; stand(q,2.56);
      const ring=(y,h,rr,t)=>{ const o=new THREE.Mesh(new THREE.CylinderGeometry(rr,rr+.006,h,40,1,true),cl(t)); o.position.y=y-h/2; o.rotation.y=-Math.PI/2; q.add(sh(o)); const f=new THREE.Mesh(new THREE.CylinderGeometry(rr+.007,rr+.011,.075,40,1,true),fr(9)); f.position.y=y-h-.022; q.add(sh(f)); const b=new THREE.Mesh(new THREE.TorusGeometry(rr+.004,.007,6,40),YEL); b.rotation.x=Math.PI/2; b.position.y=y; q.add(b); };
      const a=lettered(1600,256,k=>{ silk(k,0,0,1600,256,'#7d3a2a',51,.7); k.fillStyle='#c39a4a'; k.fillRect(0,0,1600,10); k.fillRect(0,246,1600,10); for(let rep=0;rep<2;rep++) [...(TOWN+SOC)].reverse().forEach((ch,i)=>ink(k,ch,rep*800+400+(i-2)*108,130,112,'#e8cd88','rgba(40,14,8,.9)')); },TOWN+SOC);
      const b=textCanvas(1600,340,(k,w,h)=>{ silk(k,0,0,w,h,'#9c4128',61,1.2); k.fillStyle='#c39a4a'; k.fillRect(0,h-10,w,10); }), c=textCanvas(1600,340,(k,w,h)=>{ silk(k,0,0,w,h,'#56363e',71,1.2); k.fillStyle='#c39a4a'; k.fillRect(0,h-10,w,10); });
      ring(top-.72,.36,r-.012,c); ring(top-.34,.36,r-.004,b); ring(top-.0,.27,r+.004,a);
      const cr=new THREE.Mesh(new THREE.ConeGeometry(r+.012,.11,40,1,true),RED); cr.position.y=top+.053; q.add(sh(cr)); for(const y of [top-.02,top-.72]) for(let k=0;k<3;k++){ const o=C(.005,.005,r*1.98,pole,0,y,0,q,6); o.rotation.set(Math.PI/2,0,k*1.047); } for(const e of [-1,1]) cloth(.1,.5,RED,e*(r+.02),top-.2,.02,q,.02,8); }
    OB(X0,6.3,CZ+.92,CZ+1.32); OB(X0,6.35,CZ-1.36,CZ-.92); }

  /* ---- the grand piano: 1.86 m, satin black. Local +z runs from the keyboard to the tail, local −x is the player's right (treble) */
  const PIX=12.1, PIZ=6.95;                                          // the middle of its keyboard end: the tail to the east wall, under the group picture; whoever plays faces that wall
  /* its stage, after the western manner: one low platform in the corner, its free corner rounded, a tread running round it; ivory panels with a gilt line, a walnut edge, herringbone oak on top */
  const PH=.24;                                                      // the height of its floor
  { const ax=10.95, bz=8.15, rr=1.15, TR=.27, wal=m(0x4a2c1c,.45), gilt=m(0xb08d4a,.4,{metalness:.7});
    // the free edge, o metres outside the platform's own: along the hall, round the corner, along the axis to the garden wall
    const edge=o=>{ const P=[[ax-o,Z0+.012]], cx=ax+rr, cz=bz-rr, r=rr+o; for(let i=0;i<=28;i++){ const a=Math.PI-i/28*Math.PI/2; P.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r]); } P.push([X1-.012,bz+o]); return P; };
    const plate=(o,y,t,mt)=>{ const S=new THREE.Shape(), P=edge(o); S.moveTo(X1-.012,Z0+.012); for(const p of P) S.lineTo(p[0],p[1]); S.closePath(); const q=new THREE.ExtrudeGeometry(S,{depth:t,bevelEnabled:false}); q.rotateX(Math.PI/2); const e=new THREE.Mesh(q,mt); e.position.y=y; scene.add(e); return sh(e); };   // its top at y
    const oak=ctex(1000,1000,(q,w,h)=>{ const R=rnd(88), n=5, u=100, col=['#9a6c3f','#a67747','#8f6238','#ad7f4e','#96693c'], pl=(x,y,a,b,c,sd)=>{ for(const X of [x,x-w]) for(const Y of [y,y-h]){ q.fillStyle=c; q.fillRect(X,Y,a,b); const G=rnd(sd); q.strokeStyle='rgba(66,38,16,.2)'; q.lineWidth=1.5; for(let i=0;i<7;i++){ const t=G()*u; q.beginPath(); if(a>b){ q.moveTo(X,Y+t); q.lineTo(X+a,Y+t+G()*8-4); } else { q.moveTo(X+t,Y); q.lineTo(X+t+G()*8-4,Y+b); } q.stroke(); } q.strokeStyle='rgba(40,22,10,.6)'; q.lineWidth=2.5; q.strokeRect(X,Y,a,b); } };
      for(let y=0;y<2*n;y++){ pl(y*u,y*u,n*u,u,col[Math.floor(R()*5)],y+1); pl(y*u,((y+1)%(2*n))*u,u,n*u,col[Math.floor(R()*5)],y+31); } });
    oak.wrapS=oak.wrapT=THREE.RepeatWrapping; oak.repeat.set(1/.9,1/.9); oak.anisotropy=8;
    // a riser: the panels follow the bend, k of them to its length
    const riser=(o,y0,y1,pw)=>{ const P=edge(o), H=y1-y0, D=[0]; for(let i=1;i<P.length;i++) D.push(D[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])); const k=Math.round(D[D.length-1]/pw)/D[D.length-1], pos=[], uv=[], ix=[];
      P.forEach((p,i)=>{ pos.push(p[0],y0,p[1],p[0],y1,p[1]); uv.push(D[i]*k,0,D[i]*k,1); if(i) ix.push(2*i-2,2*i,2*i-1,2*i-1,2*i,2*i+1); }); const q=new THREE.BufferGeometry(); q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); q.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); q.setIndex(ix); q.computeVertexNormals();
      const px=1200, t=ctex(Math.round(pw*px),Math.round(H*px),(c,w,h)=>{ c.fillStyle='#d8ccb0'; c.fillRect(0,0,w,h); const a=h*.2, b=h*.22; c.fillStyle='#cfc2a3'; c.fillRect(a,b,w-2*a,h-2*b); c.lineWidth=5; c.strokeStyle='#a3967a'; c.beginPath(); c.moveTo(a,h-b); c.lineTo(a,b); c.lineTo(w-a,b); c.stroke(); c.strokeStyle='#f0e7d0'; c.beginPath(); c.moveTo(a,h-b); c.lineTo(w-a,h-b); c.lineTo(w-a,b); c.stroke(); c.strokeStyle='#b28d47'; c.lineWidth=4; c.strokeRect(a+13,b+13,w-2*a-26,h-2*b-26); });
      t.wrapS=THREE.RepeatWrapping; t.anisotropy=8; const e=new THREE.Mesh(q,new THREE.MeshStandardMaterial({map:t,roughness:.6,side:THREE.DoubleSide})); e.receiveShadow=true; scene.add(e); };
    riser(TR-.025,0,PH/2-.028,.62); plate(TR,PH/2,.028,wal); riser(-.025,PH/2,PH-.028,.62); plate(-.018,PH-.028,.008,gilt); plate(0,PH-.002,.028,wal);
    plate(-.14,PH,.004,new THREE.MeshStandardMaterial({map:oak,roughness:.42}));      // the walnut shows as a border round the oak
    // where one is lifted: the platform first, then the tread; the round corner in strips
    for(const [o,h] of [[0,PH],[TR,PH/2]]){ const r=rr+o, cx=ax+rr, cz=bz-rr, n=8; DAIS.push({x0:ax-o,x1:X1,z0:Z0,z1:cz,h}); for(let i=0;i<n;i++){ const a=i*r/n, b=a+r/n, f=(a+b)/2; DAIS.push({x0:cx-Math.sqrt(r*r-f*f),x1:X1,z0:cz+a-1e-4,z1:cz+b,h}); } } }
  { const g=grp(PIX,PIZ,Math.PI,PH), blk=m(0x231d19,.2), blkS=m(0x2a2320,.38), gold=m(0xb08d4a,.35,{metalness:.8}), ivory=m(0xf2ecdc,.3), ebony=m(0x100e0d,.35), felt=m(0x6a2420,.95), W=1.48, LEN=1.86, Y=.64, H=.3;
    // the case seen from above: straight on the bass side (+x), the bent side on the treble (−x). Drawn in (x, z)
    const outline=(o=0,z0=0)=>{ const s=new THREE.Shape(), a=W/2-o, e=LEN-o; s.moveTo(a,z0); s.lineTo(a,e-.16); s.quadraticCurveTo(a,e,a-.18,e); s.bezierCurveTo(a-.62,e+.01,a-.62,e-.42,a-.86,e-.78); s.bezierCurveTo(-a+.2,.86,-a,.8,-a,.52); s.lineTo(-a,z0); s.closePath(); return s; };
    const slab=(shape,h,mt,y,p=g)=>{ const q=new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false,curveSegments:22}); q.rotateX(Math.PI/2); const o=new THREE.Mesh(q,mt); o.position.y=y+h; p.add(o); return sh(o); };   // (x, y of the shape) → (x, z)
    slab(outline(0,.0),.05,blkS,Y);                                                   // the bottom
    { const s=outline(0,.3); s.holes.push(new THREE.Path(outline(.035,.335).getPoints(22).reverse())); slab(s,H,blk,Y); }   // the rim
    slab(outline(.036,.3),.02,m(0xa8763f,.5),Y+.14);                                   // the soundboard
    slab(outline(.09,.44),.018,gold,Y+.185);                                           // the iron frame
    for(let i=0;i<26;i++){ const x=W/2-.12-i*.048, far=i<9?LEN-.2:LEN-.2-(i-8)*.066; const l=Math.max(.3,far-.5); B(.0028,.0028,l,i<8?m(0xa8743c,.4,{metalness:.6}):brass,x,Y+.222,.5+l/2,g).castShadow=false; }
    B(W-.12,.03,.08,felt,0,Y+.225,.52,g);
    for(const e of [-1,1]){ B(.055,.2,.3,blk,e*(W/2-.0275),Y+.1,.15,g); B(.05,.035,.24,blk,e*(W/2-.0275),Y+.215,.17,g); }  // the cheeks
    B(W,.09,.03,blk,0,Y+.05,.012,g); B(W-.11,.13,.03,blk,0,Y+.215,.285,g);              // key slip; fallboard, standing open
    const gt=textCanvas(512,64,(q,w,h)=>{ q.clearRect(0,0,w,h); q.fillStyle='#c9a860'; q.font='600 44px '+SERIF; q.textAlign='center'; q.textBaseline='middle'; q.fillText([...NT('nt.board',1)].join(' '),w/2,h/2+2); }), gl=new THREE.Mesh(new THREE.PlaneGeometry(.36,.045),new THREE.MeshStandardMaterial({map:gt,transparent:true,roughness:.4,metalness:.4})); gl.position.set(0,Y+.225,.268); gl.rotation.y=Math.PI; g.add(gl);
    // 88 keys: 52 white, 36 black, from the player's left (+x) to the right
    { const n=52, w=1.225/n, x0=.6125, wg=[], bk=[]; for(let i=0;i<n;i++) wg.push(x0-(i+.5)*w); for(let i=0;i<n-1;i++){ const k=(i+5)%7; if(k!==2&&k!==6) bk.push(x0-(i+1)*w); }    // i=0 is A
      const inst=(ge,mt,xs,y,z)=>{ const o=new THREE.InstancedMesh(ge,mt,xs.length), M4=new THREE.Matrix4(); xs.forEach((x,i)=>{ M4.makeTranslation(x,y,z); o.setMatrixAt(i,M4); }); o.receiveShadow=true; g.add(o); };
      inst(new THREE.BoxGeometry(w-.0012,.02,.15),ivory,wg,Y+.1,.105+.075); inst(new THREE.BoxGeometry(.0115,.022,.095),ebony,bk,Y+.115,.16+.052); B(1.3,.06,.24,blkS,0,Y+.06,.17,g); }
    // the lid: its front flap folded back, the rest up on the stick, hinged along the bass side
    { const pv=grp(W/2,0,0,Y+H+.012,g); pv.rotation.z=-.62; const lid=grp(-W/2,0,0,0,pv); slab(outline(-.01,.46),.02,blk,0,lid); const st=C(.009,.009,.86,blkS,0,0,0,g,8), a=new THREE.Vector3(-W/2+.09,Y+H,.72), b=new THREE.Vector3(-W/2+.09,0,.72); { const d=(W-.09); b.set(W/2-Math.cos(.62)*(d-.02),Y+H+Math.sin(.62)*(d-.02),.72); } st.position.copy(a).add(b).multiplyScalar(.5); st.scale.y=a.distanceTo(b)/.86; st.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize()); }
    // the music desk with a score open on it
    { const d=grp(0,.47,0,Y+H-.02,g); d.rotation.x=.28; B(.68,.25,.014,blk,0,.13,0,d); B(.68,.02,.05,blk,0,.008,-.022,d); const sc=textCanvas(512,360,(q,w,h)=>{ q.fillStyle='#f2ead6'; q.fillRect(0,0,w,h); const R=rnd(12); for(const X of [26,276]) for(let r=0;r<5;r++){ q.strokeStyle='rgba(40,34,28,.7)'; q.lineWidth=1.2; for(let l=0;l<5;l++){ q.beginPath(); q.moveTo(X,30+r*64+l*7); q.lineTo(X+210,30+r*64+l*7); q.stroke(); } q.fillStyle='#2a241e'; for(let k=0;k<13;k++){ const x=X+14+k*15.4, y=28+r*64+R()*30; q.beginPath(); q.ellipse(x,y,4,3,-.3,0,7); q.fill(); q.fillRect(x+3,y-20,1.3,20); } } q.fillStyle='rgba(90,70,40,.25)'; q.fillRect(254,0,4,h); });
      const o=new THREE.Mesh(new THREE.PlaneGeometry(.4,.28),new THREE.MeshStandardMaterial({map:sc,roughness:.95})); o.rotation.y=Math.PI; o.position.set(0,.16,-.011); d.add(o); }
    // three legs with brass casters, the lyre and its pedals
    for(const [x,z] of [[W/2-.13,.3],[-W/2+.13,.3],[W/2-.3,LEN-.32]]){ L([[0,.05],[.034,.05],[.04,.09],[.034,.12],[.05,Y-.16],[.068,Y-.08],[.068,Y],[0,Y]],blk,x,0,z,g,20); C(.024,.024,.022,brass,x,.026,z,g,14).rotation.z=Math.PI/2; }
    for(const e of [-1,1]) tube([[e*.05,Y,.42],[e*.085,.4,.4],[e*.06,.14,.38]],.013,blk,g,10); B(.26,.06,.12,blk,0,.12,.38,g); for(const e of [-1,0,1]) B(.026,.01,.15,brass,e*.07,.085,.28,g);
    // the bench: black, with a buttoned leather top
    { const q=grp(0,-.42,0,0,g); B(.74,.07,.35,m(0x2b2019,.5),0,.465,0,q); B(.7,.05,.31,blk,0,.41,0,q); for(const a of [-1,1]) for(const b of [-1,1]) B(.045,.39,.045,blk,a*.32,.195,b*.125,q); for(let i=0;i<5;i++) for(let j=0;j<2;j++) C(.009,.009,.004,ebony,-.26+i*.13,.501,-.07+j*.14,q,8); }
    // a small brass lamp on the flat front of the case, over the score
    { const x=.52,z=.40,y=Y+H; const p=grp(x,z,0,y,g); C(.05,.055,.018,brass,0,.009,0,p,20); tube([[0,.01,0],[0,.2,0],[-.05,.27,0],[-.12,.26,0]],.006,brass,p,12); const gm=new THREE.MeshStandardMaterial({color:0xf4e6c8,emissive:0xffd9a0,emissiveIntensity:.4,roughness:.5,side:THREE.DoubleSide}); L([[.02,.03],[.055,0],[.07,-.05]],gm,-.13,.25,0,p,22); PLAMP.push(gm); }
    OB(PIX-.77,PIX+.77,PIZ-1.9,PIZ); OB(PIX-.4,PIX+.4,PIZ+.22,PIZ+.62); }


  /* ---- on the walls */
  const wall=(s,x)=>grp(x,s<0?Z0+.012:Z1-.012,s<0?0:Math.PI);
  const frame=(g,w,h,x,y,tex,mt=0)=>{ B(w+.09,h+.09,.025,dark,x,y,.014,g); if(mt) B(w+.02,h+.02,.027,paperM,x,y,.0145,g); const o=new THREE.Mesh(new THREE.PlaneGeometry(w-mt*2,h-mt*2),new THREE.MeshStandardMaterial({map:tex,roughness:.85})); o.position.set(x,y,.0295); g.add(o); };
  const old=(c,w,h,seed)=>{ const R=rnd(seed); for(let i=0;i<70;i++){ const x=R()*w,y=R()*h,r=20+R()*w*.16,q=c.createRadialGradient(x,y,0,x,y,r); q.addColorStop(0,`rgba(120,86,44,${.03+R()*.05})`); q.addColorStop(1,'rgba(120,86,44,0)'); c.fillStyle=q; c.fillRect(x-r,y-r,2*r,2*r); } speck(c,w,h,1500,['#7a6040','#f7efd9'],.18); };
  const NX=(X0+XC-.75)/2-.05, SX=(X1+XC+.75)/2+.05;                                // the middle of each wall length: toward the 佛堂, toward the garden

  /* ---- the forebears on the two side walls: the men 東 (龍邊), the women 西 (虎邊), the eldest nearest the 佛堂; one size, in the manner of the
     old charcoal portraits (炭精畫), leaning out a little from the top. Stand-ins until the family's own pictures come */
  function forebear(o){ return textCanvas(480,608,(q,w,h)=>{ const bg=q.createRadialGradient(w/2,h*.4,40,w/2,h*.45,h*.72); bg.addColorStop(0,'#d9d0bd'); bg.addColorStop(.6,'#bdb29c'); bg.addColorStop(1,'#887d69'); q.fillStyle=bg; q.fillRect(0,0,w,h);
      bust(q,o); speck(q,w,h,9000,['#3d3428','#f4ecda'],.13); old(q,w,h,o.seed+3); }); }                 // the tooth of the paper, a little foxing
  // the half figure, on a sheet 480 by 608; K: the scale it is drawn at (a blur is counted in the picture's own dots)
  function bust(q,o,K=1){ const w=480, h=608, R=rnd(o.seed);
      const X=w/2, blur=(b,f)=>{ q.save(); q.filter=`blur(${b*K}px)`; f(); q.restore(); }, el=(x,y,a,b,c,r=0)=>{ q.fillStyle=c; q.beginPath(); q.ellipse(x,y,a,b,r,0,7); q.fill(); };
      // shoulders and the side-fastened 大襟衫 (or the plain collar)
      const coat=()=>{ q.beginPath(); q.moveTo(X-44,352); q.quadraticCurveTo(X-74,392,X-150,414); q.quadraticCurveTo(X-206,440,X-218,h); q.lineTo(X+218,h); q.quadraticCurveTo(X+206,440,X+150,414); q.quadraticCurveTo(X+74,392,X+44,352); q.closePath(); };
      const cg=q.createLinearGradient(0,360,0,h); cg.addColorStop(0,o.coat[0]); cg.addColorStop(1,o.coat[1]); blur(1.5,()=>{ q.fillStyle=cg; coat(); q.fill(); }); q.save(); coat(); q.clip(); blur(16,()=>{ q.fillStyle='rgba(0,0,0,.35)'; q.fillRect(X-230,430,60,200); q.fillRect(X+170,430,60,200); q.fillStyle='rgba(255,250,235,.1)'; q.fillRect(X-90,420,60,190); }); q.restore();
      // neck, ears, head
      blur(2,()=>{ q.fillStyle='#ab9f8b'; q.beginPath(); q.moveTo(X-40,300); q.lineTo(X-46,372); q.quadraticCurveTo(X,404,X+46,372); q.lineTo(X+40,300); q.fill(); }); blur(9,()=>el(X,340,44,20,'rgba(60,50,38,.5)'));
      const fw=o.fw||84, fy=232, fh=o.fh||112; blur(1.5,()=>{ el(X-fw+2,fy+8,13,27,'#b1a590'); el(X+fw-2,fy+8,13,27,'#a99d88'); });
      const face=()=>{ q.beginPath(); q.moveTo(X-fw,fy-30); q.bezierCurveTo(X-fw-3,fy+44,X-fw*.72,fy+fh*.84,X-24,fy+fh); q.quadraticCurveTo(X,fy+fh+7,X+24,fy+fh); q.bezierCurveTo(X+fw*.72,fy+fh*.84,X+fw+3,fy+44,X+fw,fy-30); q.bezierCurveTo(X+fw,fy-128,X-fw,fy-128,X-fw,fy-30); q.closePath(); };
      const fg=q.createRadialGradient(X-18,fy-14,14,X,fy,142); fg.addColorStop(0,'#e6dcc8'); fg.addColorStop(.55,'#cfc4ae'); fg.addColorStop(1,'#93866f'); blur(1,()=>{ q.fillStyle=fg; face(); q.fill(); });
      q.save(); face(); q.clip();
      blur(9,()=>{ for(const e of [-1,1]){ el(X+e*36,fy-8,25,14,'rgba(80,68,52,.42)'); el(X+e*58,fy+46,16,32,'rgba(80,68,52,.3)',e*.2); } el(X+12,fy+26,9,28,'rgba(80,68,52,.3)'); el(X,fy+90,32,7,'rgba(80,68,52,.32)'); });
      // brows, eyes, nose, mouth: small and quiet
      for(const e of [-1,1]){ blur(1.6,()=>{ q.strokeStyle=o.brow||'rgba(48,40,32,.75)'; q.lineWidth=o.f?4:7; q.lineCap='round'; q.beginPath(); q.moveTo(X+e*18,fy-25); q.quadraticCurveTo(X+e*38,fy-35,X+e*58,fy-24); q.stroke(); });
        blur(.8,()=>{ q.fillStyle='#d8cfbd'; q.beginPath(); q.moveTo(X+e*20,fy-3); q.quadraticCurveTo(X+e*36,fy-14,X+e*53,fy-2); q.quadraticCurveTo(X+e*36,fy+5,X+e*20,fy-3); q.fill(); el(X+e*36.5,fy-4.5,7.2,6.8,'#2f2822'); el(X+e*34.5,fy-7,1.8,1.8,'#eee6d6'); q.strokeStyle='rgba(38,30,24,.9)'; q.lineWidth=2.8; q.beginPath(); q.moveTo(X+e*18,fy-3); q.quadraticCurveTo(X+e*36,fy-16,X+e*55,fy-2); q.stroke(); });
        blur(1.6,()=>{ q.strokeStyle=`rgba(70,58,44,${.18+o.age*.34})`; q.lineWidth=2.4; q.beginPath(); q.moveTo(X+e*24,fy+13); q.quadraticCurveTo(X+e*38,fy+19,X+e*52,fy+11); q.stroke(); q.beginPath(); q.moveTo(X+e*20,fy+40); q.quadraticCurveTo(X+e*37,fy+53,X+e*39,fy+73); q.stroke(); }); }
      blur(1.8,()=>{ q.strokeStyle='rgba(66,54,42,.62)'; q.lineWidth=3; q.beginPath(); q.moveTo(X-17,fy+38); q.quadraticCurveTo(X-10,fy+47,X-4,fy+43); q.moveTo(X+17,fy+38); q.quadraticCurveTo(X+10,fy+47,X+4,fy+43); q.stroke(); }); blur(5,()=>el(X-3,fy+20,5,22,'rgba(255,250,236,.5)'));
      blur(1.4,()=>{ el(X,fy+71,24,5.5,'rgba(112,88,72,.6)'); q.strokeStyle='rgba(56,42,34,.85)'; q.lineWidth=2.6; q.beginPath(); q.moveTo(X-26,fy+69); q.quadraticCurveTo(X,fy+72,X+26,fy+69); q.stroke(); });
      if(o.age>.5) blur(1.6,()=>{ q.strokeStyle='rgba(80,66,50,.26)'; q.lineWidth=2; for(let k=0;k<3;k++){ q.beginPath(); q.moveTo(X-40+k*3,fy-58-k*10); q.quadraticCurveTo(X,fy-63-k*10,X+40-k*3,fy-58-k*10); q.stroke(); } });
      q.restore();
      // hair: a full head of it, combed; the women's drawn back from a centre parting into a bun
      blur(1.6,()=>{ q.fillStyle=o.hair; q.beginPath(); const top=fy-126; if(o.f){ q.moveTo(X-fw-7,fy+4); q.bezierCurveTo(X-fw-20,top+12,X-52,top-16,X,top-10); q.bezierCurveTo(X+52,top-16,X+fw+20,top+12,X+fw+7,fy+4); q.bezierCurveTo(X+fw-4,fy-46,X+46,fy-74,X,fy-86); q.bezierCurveTo(X-46,fy-74,X-fw+4,fy-46,X-fw-7,fy+4); } else { q.moveTo(X-fw-4,fy-6); q.bezierCurveTo(X-fw-16,top+4,X-50,top-20,X+8,top-16); q.bezierCurveTo(X+62,top-14,X+fw+14,top+20,X+fw+4,fy-6); q.lineTo(X+fw-7,fy-42); q.quadraticCurveTo(X+44,fy-84,X-28,fy-78); q.quadraticCurveTo(X-62,fy-72,X-fw+7,fy-42); } q.closePath(); q.fill(); });
      blur(.8,()=>{ for(let i=0;i<70;i++){ const e=R()<.5?-1:1, u=R(); q.strokeStyle=`rgba(${o.age>.6?'235,230,218':'150,140,124'},${.08+R()*.16})`; q.lineWidth=1.3; q.beginPath(); q.moveTo(X+(o.f?e*3:-30),fy-90-u*36); q.quadraticCurveTo(X+e*(38+u*14),fy-88-u*32,X+e*(fw-8+u*10),fy-44+u*14); q.stroke(); } });
      if(o.f){ blur(1.6,()=>{ el(X-fw+3,fy+37,4,4,'#e8e0cd'); el(X+fw-3,fy+37,4,4,'#e8e0cd'); }); }
      // the standing collar, the fastening down the wearer's right, the knots
      blur(1,()=>{ q.strokeStyle='rgba(24,20,17,.65)'; q.lineWidth=3; if(o.suit){ q.fillStyle='#dcd4c2'; q.beginPath(); q.moveTo(X-42,364); q.lineTo(X,456); q.lineTo(X+42,364); q.quadraticCurveTo(X,404,X-42,364); q.fill(); q.fillStyle='#332d28'; q.beginPath(); q.moveTo(X-11,394); q.lineTo(X+11,394); q.lineTo(X+7,410); q.lineTo(X+14,470); q.lineTo(X-14,470); q.lineTo(X-7,410); q.fill(); q.beginPath(); q.moveTo(X-46,358); q.lineTo(X-86,430); q.lineTo(X-58,440); q.lineTo(X-4,h-60); q.moveTo(X+46,358); q.lineTo(X+86,430); q.lineTo(X+58,440); q.lineTo(X+4,h-60); q.stroke(); }
        else { q.fillStyle=o.coat[0]; q.beginPath(); q.moveTo(X-50,346); q.quadraticCurveTo(X,392,X+50,346); q.lineTo(X+55,376); q.quadraticCurveTo(X,424,X-55,376); q.closePath(); q.fill(); q.stroke(); q.beginPath(); q.moveTo(X,406); q.quadraticCurveTo(X-40,440,X-118,462); q.lineTo(X-134,h); q.stroke(); for(const [x,y] of [[X,404],[X-60,446],[X-120,476],[X-128,546]]) el(x,y,5.5,5.5,'#d2c7b0'); } });
      // the first of them wears the beard of his day: a moustache drooping past the corners of the mouth, a tuft under the lip, and a long beard to the breast, gone grey
      if(o.beard){ const hair=(x0,y0,x1,y1,x2,y2,a,lw)=>{ const c=R(); q.strokeStyle=`rgba(${c<.5?'214,207,193':c<.8?'168,158,142':'74,64,54'},${a})`; q.lineWidth=lw; q.beginPath(); q.moveTo(x0,y0); q.quadraticCurveTo(x1,y1,x2,y2); q.stroke(); }; q.lineCap='round';
        // its shadow and its body first, then the strands
        const body=(k)=>{ q.beginPath(); q.moveTo(X-44*k,fy+84); q.bezierCurveTo(X-52*k,fy+136,X-36*k,fy+206,X-8,fy+262*k); q.bezierCurveTo(X+32*k,fy+206,X+52*k,fy+136,X+44*k,fy+84); q.quadraticCurveTo(X+30*k,fy+94,X,fy+92); q.quadraticCurveTo(X-30*k,fy+94,X-44*k,fy+84); q.closePath(); };
        blur(7,()=>{ q.fillStyle='rgba(44,36,28,.55)'; body(1.05); q.fill(); }); blur(3,()=>{ q.fillStyle='#8f8676'; body(.95); q.fill(); });
        blur(.9,()=>{ for(let i=0;i<620;i++){ const u=(R()-.5)*2, l=1-Math.abs(u)*.5, y0=fy+96-Math.abs(u)*10+R()*34, x2=X-8+u*(12+R()*16); hair(X+u*43,y0,X+u*47,y0+62*l,x2,fy+138+(82+R()*46)*l,.42,1.5); }
          for(let i=0;i<60;i++){ const u=(R()-.5)*2; hair(X+u*12,fy+80,X+u*11,fy+90,X+u*7,fy+102+R()*8,.7,1.5); }
          q.strokeStyle='rgba(58,48,38,.5)'; for(const e of [-1,1]) for(let i=0;i<150;i++){ const t=R(); hair(X+e*(2+t*18),fy+53+t*3+R()*5,X+e*(26+t*12),fy+56+R()*8,X+e*(38+t*14),fy+84+t*30+R()*14,.5,1.5); } }); }
  }
  { const A=[ {seed:11,age:.95,hair:'#776d60',coat:['#4e463c','#2f2924'],beard:1,fw:80}, {seed:12,age:.7,hair:'#40382f',coat:['#5a5145','#383129'],fw:86}, {seed:13,age:.75,hair:'#61584d',coat:['#3e3832','#27221e'],suit:1,fw:88} ],
          Bw=[ {seed:21,f:1,age:.9,hair:'#8f8576',coat:['#5b5348','#3a332b'],fw:76,fh:106}, {seed:22,f:1,age:.7,hair:'#4b433a',coat:['#6d6455','#474034'],fw:78,fh:108}, {seed:23,f:1,age:.75,hair:'#7d7365',coat:['#7a7060','#544b3e'],fw:80,fh:106} ];
    [[-1,A],[1,Bw]].forEach(([s,L3])=>L3.forEach((o,i)=>{ const x=6.31+i*.86, g=grp(x,s<0?Z0+.012:Z1-.012,s<0?0:Math.PI,2.2), t=grp(0,.02,0,0,g); t.rotation.x=.11;                       // hung from the top, the foot against the wall
        const w=.5, h=.62, y=h/2; B(w+.07,h+.07,.022,dark,0,y,.0,t); for(const e of [-1,1]){ B(.036,h+.07,.036,kyV,e*(w/2+.018),y,.012,t); B(w+.07,.036,.036,ky,0,y+e*(h/2+.018),.012,t); B(.006,h,.006,brass,e*(w/2-.003),y,.0145,t); B(w,.006,.006,brass,0,y+e*(h/2-.003),.0145,t); }
        const pc=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:forebear(o),roughness:.5})); pc.position.set(0,y,.0125); t.add(pc);
        for(const e of [-1,1]) tube([[e*.16,h+.02,.075],[0,h+.3,.0]],.0022,brass,g,2,5); C(.008,.008,.03,brass,0,h+.3,.01,g,8).rotation.x=Math.PI/2; })); }

  /* ---- 西牆, toward the garden: the map of the crossing between two old views */
  { const g=wall(1,SX);
    const map=textCanvas(1536,1024,(q,w,h)=>{ q.fillStyle='#e3d3ab'; q.fillRect(0,0,w,h); old(q,w,h,71); const R=rnd(5);
      const riv=o=>{ q.beginPath(); q.moveTo(640+o,60); q.bezierCurveTo(820+o,260,560+o,420,720+o,600); q.bezierCurveTo(820+o,740,700+o,860,790+o*1.7,964); };
      q.save(); q.beginPath(); q.rect(60,60,w-120,h-120); q.clip(); q.lineJoin='round'; q.strokeStyle='#8fa6a2'; q.lineWidth=118; riv(40); q.stroke(); q.strokeStyle='#a9bab2'; q.lineWidth=104; riv(40); q.stroke();
      q.strokeStyle='rgba(70,95,98,.45)'; q.lineWidth=2; for(const o of [10,28,52,72]){ q.setLineDash([60+o,34]); riv(o); q.stroke(); } q.setLineDash([]);
      for(let i=0;i<26;i++){ const e=i%2, x=e?1020+R()*380:110+R()*360, y=110+R()*(h-300), s=26+R()*42; if(e?y>420&&y<760:y>380&&y<800) continue; for(let k=0;k<3;k++){ q.strokeStyle=`rgba(74,70,50,${.55-k*.14})`; q.lineWidth=3-k*.7; q.beginPath(); q.moveTo(x-s-k*7,y+s*.7); q.quadraticCurveTo(x-s*.3,y-s-k*5,x+s*.1,y-s*.9+k*9); q.quadraticCurveTo(x+s*.5,y-s*.2,x+s+k*9,y+s*.7); q.stroke(); } }
      q.strokeStyle='rgba(90,60,36,.8)'; q.lineWidth=5; q.setLineDash([16,10]); q.beginPath(); q.moveTo(60,640); q.quadraticCurveTo(350,560,640,622); q.moveTo(830,632); q.quadraticCurveTo(1120,680,1476,560); q.stroke(); q.setLineDash([]);
      for(const [x,y,a] of [[470,560,4],[520,650,3],[930,585,3],[960,700,4]]) for(let i=0;i<a;i++){ q.fillStyle='#8a4a36'; q.fillRect(x+i*26,y+(i%2)*15,20,13); q.fillStyle='#4a3022'; q.beginPath(); q.moveTo(x+i*26-4,y+(i%2)*15); q.lineTo(x+i*26+10,y+(i%2)*15-11); q.lineTo(x+i*26+24,y+(i%2)*15); q.fill(); }
      q.strokeStyle='#4a3a28'; q.lineWidth=5; for(const o of [-7,7]){ q.beginPath(); q.moveTo(560,300+o); q.lineTo(900,330+o); q.stroke(); } for(let i=0;i<13;i++){ q.lineWidth=3; q.beginPath(); q.moveTo(566+i*27,292+i*2.4); q.lineTo(566+i*27,310+i*2.4); q.stroke(); }
      q.fillStyle='#6a4a2a'; q.beginPath(); q.ellipse(745,634,32,8,.05,0,7); q.fill(); q.restore();
      q.strokeStyle='#5a4128'; q.lineWidth=5; q.strokeRect(50,50,w-100,h-100); q.lineWidth=2; q.strokeRect(62,62,w-124,h-124);
      q.fillStyle='#33261a'; q.textAlign='center'; q.textBaseline='middle'; const V=(t,x,y,s)=>{ q.font=`600 ${s}px `+SERIF; [...t].forEach((ch,i)=>q.fillText(ch,x,y+i*s*1.12)); };
      const MN=words('nt.map');
      V(MN[0]||'',735,770,40); V(MN[1]||'',420,560,46); V(MN[2]||'',606,470,30); V(MN[3]||'',1090,560,34); V(MN[4]||'',1160,690,34); V(MN[5]||'',950,300,32); V(MN[6]||'',1405,110,50); });
    frame(g,1.29,.86,0,1.95,map);
    // either side of it, a coil of palm rope and the poles of the crossing, standing on the floor against two pegs
    { const bp=m(0xa98548,.55), nd=m(0x7f5f30,.6), iron=m(0x4a4642,.5,{metalness:.6}); for(const [x,len,r,lean] of [[1.42,3.0,.021,.02],[1.33,2.72,.018,-.02]]){ const P=grp(x,.09,0,0,g); P.rotation.z=lean; P.rotation.x=-.012; C(r*.82,r,len,bp,0,len/2+.08,0,P,12); C(r*1.05,.008,.1,iron,0,.05,0,P,12); for(let k=1;k<9;k++) C(r*1.1,r*1.1,.008,nd,0,.08+k*len/9.2,0,P,12); } B(.24,.025,.03,kyV,1.38,2.2,.1,g); for(const e of [-1,1]) B(.018,.025,.1,kyV,1.38+e*.11,2.2,.05,g);
      const rp=m(0x5a3a22,1); for(let k=0;k<5;k++){ const o=new THREE.Mesh(new THREE.TorusGeometry(.135+(k%2)*.008,.0095,6,30),rp); o.scale.y=1.25; o.position.set(-1.02+(k-2)*.007,1.98-k*.006,.03+k*.013); g.add(sh(o)); } tube([[-1.0,1.82,.05],[-.98,1.72,.05],[-1.01,1.62,.045]],.0095,rp,g,8,6); C(.01,.01,.12,kyV,-1.02,2.145,.06,g,10).rotation.x=Math.PI/2; } }

  /* ---- 南牆, over the settee, in the middle between the two windows: the palm-fibre raincoat and the bamboo hat of the crossing */
  { const g=grp(X1-.012,12.77,-Math.PI/2,-.2);
    // 棕簑: a cape and a skirt of palm-sheath fibre, each of overlapping coats with a ragged hem, sewn across in rope, hung from a peg by its collar
    { const q=grp(0,.03,0,1.44,g), _s=q.scale.setScalar(1.12), fibre=(sd,hem)=>textCanvas(512,512,(k,w,h)=>{ const R=rnd(sd); k.clearRect(0,0,w,h); for(let i=0;i<2600;i++){ const x=R()*w, l=h*(1-hem*Math.pow(R(),1.6)), y0=R()<.5?0:R()*h*.6, t=R(); k.strokeStyle=t<.35?`rgba(52,32,19,${.75+R()*.25})`:t<.8?`rgba(104,69,41,${.8+R()*.2})`:`rgba(158,116,74,${.7+R()*.3})`; k.lineWidth=1.4+R()*2.4; k.beginPath(); k.moveTo(x,y0); k.quadraticCurveTo(x+(R()-.5)*16,(y0+l)/2,x+(R()-.5)*34,l); k.stroke(); } });
      const tA=fibre(3,.3), tB=fibre(8,.24), mt=t=>new THREE.MeshStandardMaterial({map:t,alphaTest:.45,roughness:1,side:THREE.DoubleSide}), mA=mt(tA), mB=mt(tB);
      const coat=(w0,w1,y0,y1,bulge,mm,z)=>{ const ge=new THREE.PlaneGeometry(1,1,20,8), P=ge.attributes.position; for(let i=0;i<P.count;i++){ const u=P.getX(i)*2, v=.5-P.getY(i), w=w0+(w1-w0)*Math.pow(v,.75); P.setXYZ(i,u*w/2,y0+(y1-y0)*v-(v<.02?.07*u*u:.05*u*u*(1-v)),z+Math.sqrt(Math.max(0,1-u*u*.96))*bulge*(.45+.55*v)+Math.sin(u*9+y0*20)*.006); } ge.computeVertexNormals(); const o=new THREE.Mesh(ge,mm); q.add(sh(o)); };
      coat(.5,.74,.6,.0,.1,mB,0); coat(.46,.7,.64,.14,.115,mA,.006); coat(.4,.64,.68,.28,.125,mB,.012);                 // the skirt
      coat(.4,.78,.92,.42,.13,mA,.02); coat(.32,.7,.97,.56,.14,mB,.026); coat(.2,.54,1.0,.7,.145,mA,.032);               // the cape
      const rope=m(0x3b2415,1), arc=(y,w,b,r)=>tube(Array.from({length:9},(_,i)=>{ const u=i/4-1; return [u*w/2,y-.05*u*u,.03+Math.sqrt(1-u*u*.96)*b]; }),r,rope,q,18,5); arc(.985,.22,.13,.012); arc(.9,.4,.135,.005); arc(.83,.5,.14,.005); for(const e of [-1,1]) tube([[e*.03,.97,.17],[e*.05,.82,.185],[e*.035,.66,.19]],.005,rope,q,8,5); C(.011,.011,.12,kyV,0,1.02,.03,q,10).rotation.x=Math.PI/2; tube([[-.05,.985,.1],[0,1.035,.07],[.05,.985,.1]],.006,rope,q,8,5);
      // 斗笠 over it, its crown to the room
      const hat=textCanvas(512,256,(k,w,h)=>{ k.fillStyle='#b99659'; k.fillRect(0,0,w,h); const R=rnd(12); for(let i=0;i<46;i++){ const x=i*w/46; k.fillStyle=`rgba(${i%2?'214,182,120':'134,100,54'},${.25+R()*.3})`; k.fillRect(x,0,w/46,h); } k.strokeStyle='rgba(74,50,26,.55)'; k.lineWidth=2; for(let i=0;i<32;i++){ k.beginPath(); k.moveTo(i*w/32,0); k.lineTo((i+4)*w/32,h); k.moveTo(i*w/32,0); k.lineTo((i-4)*w/32,h); k.stroke(); } for(const y of [40,96,150,204]){ k.fillStyle='rgba(74,50,26,.6)'; k.fillRect(0,y,w,4); } k.fillStyle='#6d4b28'; k.fillRect(0,h-12,w,12); speck(k,w,h,1500,['#5a3f20','#e2c78c'],.3); });
      const H2=grp(0,.02,0,1.27,q); H2.rotation.x=Math.PI/2-.1; const mh=new THREE.MeshStandardMaterial({map:hat,roughness:.85,side:THREE.DoubleSide}); L([[.235,0],[.2,.022],[.12,.075],[.045,.125],[.012,.14],[0,.141]],mh,0,0,0,H2,40); const rm=new THREE.Mesh(new THREE.TorusGeometry(.235,.006,6,40),m(0x6d4b28,.8)); rm.rotation.x=Math.PI/2; H2.add(rm); } }

  /* ---- 南牆 by the garden door, between the two windows over the piano: the field tools, five in all. 扁擔, 鋤頭, 鐮刀, 米篩, 秤 */
  { const g=grp(X1-.012,6.85,-Math.PI/2,-.24), hw=m(0x8a6238,.6), bam=m(0xb18a4c,.65), iron=m(0x4d4843,.5,{metalness:.55}), peg=(x,y)=>{ C(.011,.011,.1,kyV,x,y,.05,g,10).rotation.x=Math.PI/2; };
    tube([[-.72,2.86,.055],[-.4,2.885,.055],[0,2.895,.055],[.4,2.885,.055],[.72,2.86,.055]],.02,bam,g,20,8); for(const e of [-1,1]){ peg(e*.42,2.85); C(.026,.026,.02,hw,e*.7,2.863,.055,g,12).rotation.z=Math.PI/2; }                       // 扁擔
    { const q=grp(-.58,.05,0,1.78,g); q.rotation.z=.03; C(.013,.015,.98,hw,0,.49,0,q,10); C(.028,.028,.05,iron,0,.95,0,q,12); const b=B(.13,.2,.008,iron,0,.86,.045,q); b.rotation.x=-.35; peg(-.58,2.62); }                                                   // 鋤頭
    { const q=grp(-.12,.03,0,2.36,g); const rim=new THREE.Mesh(new THREE.TorusGeometry(.27,.012,8,44),bam); rim.scale.z=2.2; q.add(sh(rim)); const wv=textCanvas(256,256,(k,w,h)=>{ k.fillStyle='#8d6a37'; k.fillRect(0,0,w,h); for(let i=0;i<32;i++) for(let j=0;j<32;j++){ k.fillStyle=(i+j)%2?'#c9a566':'#a98548'; k.fillRect(i*8+1,j*8+1,6,6); k.fillStyle='rgba(30,18,8,.8)'; k.fillRect(i*8+7,j*8+7,2,2); } }); const f=new THREE.Mesh(new THREE.CircleGeometry(.265,40),new THREE.MeshStandardMaterial({map:wv,roughness:.9})); f.position.z=-.012; q.add(f); peg(-.12,2.6); }   // 米篩
    { const q=grp(.36,.05,0,2.12,g); C(.012,.014,.2,hw,0,0,0,q,10); const u=new THREE.Shape(); u.moveTo(-.008,0); u.bezierCurveTo(-.02,.13,.07,.24,.21,.2); u.bezierCurveTo(.1,.2,.035,.12,.014,0); const o=new THREE.Mesh(new THREE.ExtrudeGeometry(u,{depth:.004,bevelEnabled:false,curveSegments:16}),iron); o.position.set(0,.09,-.002); q.add(sh(o)); peg(.375,2.27); }                                                     // 鐮刀
    { const q=grp(.62,.05,0,1.8,g); q.rotation.z=-.03; C(.007,.011,.82,m(0x5a3520,.45),0,.41,0,q,10); for(const y of [.03,.12,.8]) C(.0135,.0135,.014,brass,0,y,0,q,10); tube([[0,.12,0],[.05,.02,.01],[.045,-.06,.01]],.0022,iron,q,6,4); tube([[.045,-.06,.01],[.06,-.09,.01],[.04,-.11,.01],[.025,-.09,.01]],.004,iron,q,10,5); C(.028,.032,.055,iron,-.055,.3,.012,q,16); tube([[0,.4,0],[-.055,.33,.012]],.002,rope2,q,1,4); peg(.62,2.6); } }

  /* ---- 東牆, toward the 佛堂: the medicine chest, as the herb shops have it, 橫七豎八: seven rows of eight drawers, each
     parted in three, four deep drawers of four parts at the foot; 斗上裝瓶: on it the jar cupboard. Before it, as in the shops, the long counter, the one who
     fills the prescription standing between the two. The jars hold the old teas, sealed and behind glass, away from the smell of the herbs. Plants only: the house keeps 蛋奶素 */
  { const HX=7.17, g0=wall(-1,HX), g=g0, W=2.7, D=.5, c=.02+D/2, zf=c+D/2, cw=.3225, rh=.15, FW=cw*8, y0=.1, FB=.21, FH=rh*7+FB, HB=y0+FH+.03, D2=.3, c2=.02+D2/2, z2=c2+D2/2, HT=HB+.5;
    B(W,.09,D+.01,dark,0,.045,c,g); B(W-.02,FH+.02,D-.05,dark,0,y0+FH/2,c-.02,g); for(const e of [-1,1]) B(.052,FH+.03,D,kyV,e*(W/2-.026),y0+FH/2,c,g); B(W,.035,D+.03,ky,0,HB,c+.01,g);
    const names=(k,n)=>{ const a=words(k); return Array.from({length:n},(_,i)=>{ const c=[...(a[i]||'')]; return [c[0]||'',c.slice(1,3).join('')]; }); }, herbs=Array.from({length:7},(_,r)=>names('nt.herbs.'+r,24)).flat(), big=names('nt.herbs.big',16);
    // every front is one picture on one board, the lines between them let in; the rings are one instanced mesh
    const tx=textCanvas(2880,Math.round(2880*FH/FW),(q,w,h)=>{ const R=rnd(29), k0=w/FW; q.textAlign='center'; q.textBaseline='middle';
      const front=(X,Y,u,v,names,big)=>{ q.fillStyle=shade('#6d4027',(R()-.5)*.05); q.fillRect(X,Y,u,v); q.save(); q.beginPath(); q.rect(X,Y,u,v); q.clip(); for(let i=0;i<34;i++){ q.strokeStyle=`rgba(${R()<.55?'36,16,8':'168,112,70'},${.08+R()*.15})`; q.lineWidth=.8+R()*1.8; const yy=Y+R()*v; q.beginPath(); q.moveTo(X,yy); q.bezierCurveTo(X+u*.3,yy+(R()-.5)*7,X+u*.7,yy+(R()-.5)*7,X+u,yy); q.stroke(); }
          q.strokeStyle='rgba(18,8,4,.95)'; q.lineWidth=8; q.strokeRect(X,Y,u,v); q.strokeStyle='rgba(190,130,84,.4)'; q.lineWidth=2; q.strokeRect(X+8,Y+8,u-16,v-16); q.restore(); q.fillStyle='#dcc084';
          if(big){ q.font='600 54px '+SERIF; names.forEach((t,i)=>t.forEach((ch,n)=>q.fillText(ch,X+u*[.1,.3,.7,.9][i],Y+v*(.34+n*.32)))); }
          else { q.font='600 45px '+SERIF; q.fillText(names[0][0],X+u/2-26,Y+v*.24); q.fillText(names[0][1],X+u/2+26,Y+v*.24); for(const e of [0,1]) [...names[1+e]].forEach((ch,n)=>q.fillText(ch,X+u*(e?.17:.83),Y+v*(.45+n*.28))); } };
      for(let r=0;r<7;r++) for(let k=0;k<8;k++){ const n=(r*8+k)*3; front(k*cw*k0,r*rh*k0,cw*k0,rh*k0,herbs.slice(n,n+3)); }
      for(let k=0;k<4;k++) front(k*w/4,7*rh*k0,w/4,h-7*rh*k0,big.slice(k*4,k*4+4),1); });
    const fr=new THREE.Mesh(new THREE.BoxGeometry(FW,FH,.02),[ky,ky,ky,ky,new THREE.MeshStandardMaterial({map:tx,roughness:.5}),ky]); fr.position.set(0,y0+FH/2,zf-.004); g.add(sh(fr));
    { const P=[]; for(let i=0;i<56;i++) P.push([-FW/2+(i%8+.5)*cw,y0+FH-(Math.floor(i/8)+.62)*rh]); for(let k=0;k<4;k++) P.push([-FW/2+(k+.5)*FW/4,y0+FB/2+.01]);
      const M4=new THREE.Matrix4(), pl=new THREE.InstancedMesh(new THREE.CylinderGeometry(.013,.015,.006,14).rotateX(Math.PI/2),brass,P.length), rg=new THREE.InstancedMesh(new THREE.TorusGeometry(.017,.003,6,18),brass,P.length); P.forEach(([x,y],i)=>{ pl.setMatrixAt(i,M4.makeTranslation(x,y+.012,zf+.009)); rg.setMatrixAt(i,M4.makeTranslation(x,y-.006,zf+.013)); }); g.add(sh(pl),sh(rg)); }
    // the jar cupboard: one shelf, four sliding panes in thin frames
    const yS=HB+.0175, gl=new THREE.MeshStandardMaterial({color:0xdfe8e4,roughness:.06,transparent:true,opacity:.1,depthWrite:false}), W2=W-.02, pw=(W2-.08)/4, ym=(HT+yS)/2-.012; B(W2,HT-yS,.02,m(0x5b3823,.6),0,(HT+yS)/2,.03,g); for(const e of [-1,1]) B(.04,HT-yS,D2,kyV,e*(W2/2-.02),(HT+yS)/2,c2,g);
    B(W,.045,D2+.08,ky,0,HT+.02,c2+.02,g); B(W,.03,D2+.04,dark,0,HT-.016,c2+.01,g); B(W2-.08,.012,D2-.04,m(0x7a4c30,.6),0,yS+.006,c2,g);
    for(let k=0;k<4;k++){ const x=-W2/2+.04+(k+.5)*pw, z=z2-(k%2?.018:.004); for(const e of [-1,1]) B(.024,HT-yS-.03,.014,kyV,x+e*(pw/2-.012),ym,z,g); for(const y of [yS+.018,HT-.045]) B(pw,.03,.014,ky,x,y,z,g); const o=new THREE.Mesh(new THREE.PlaneGeometry(pw-.045,HT-yS-.08),gl); o.position.set(x,ym,z); g.add(o); }
    const cloth=m(0xa58d63,.95), cord=m(0x6b4a2c,.9), glaze=[m(0x3f2a1e,.28),m(0x5a4030,.45),m(0x6f6a58,.4),m(0x2f2a26,.3)];
    const label=(t,y2)=>textCanvas(128,224,(q,w,h)=>{ q.fillStyle='#b4553c'; q.fillRect(0,0,w,h); speck(q,w,h,700,['#8c3a28','#d08a6a'],.35); q.strokeStyle='rgba(40,16,10,.7)'; q.lineWidth=4; q.strokeRect(8,8,w-16,h-16); q.fillStyle='#1f1410'; q.textAlign='center'; q.textBaseline='middle'; q.font='700 42px '+SERIF; [...t].forEach((ch,i)=>q.fillText(ch,w/2,38+i*42)); q.font='600 27px '+SERIF; q.fillText(y2,w/2,h-30); });
    const T3=words('nt.teas',/[；;]/).slice(0,12).map((t,i)=>{ const [a,b]=t.split(/[｜|]/); return [a||'',b||'',[0,1,2,0,3,1,2,3,0,2][i%10],[1,.86,1,.9,1.04,.92,.88,.84,.98,.9][i%10]]; });
    T3.forEach(([t,yr,k,f0],i)=>{ const f=f0*.98, x=-W2/2+.04+(i+.5)*(W2-.08)/T3.length, q=grp(x,c2+.005,(i%3-1)*.07,yS+.012,g); L([[0,0],[.066,0],[.085,.03],[.108,.12],[.112,.19],[.098,.25],[.066,.285],[.06,.3],[.068,.312],[0,.312]].map(([a,b])=>[a*f,b*f]),glaze[k],0,0,0,q,30);
      L([[.078,.262],[.074,.3],[.07,.322],[.045,.336],[0,.34]].map(([a,b])=>[a*f,b*f]),cloth,0,0,0,q,24); const o=new THREE.Mesh(new THREE.TorusGeometry(.0755*f,.0045,6,24),cord); o.rotation.x=Math.PI/2; o.position.y=.283*f; q.add(o);
      const lb=new THREE.Mesh(new THREE.CylinderGeometry(.1135*f,.1105*f,.13*f,14,1,true,-.33,.66),new THREE.MeshStandardMaterial({map:label(t,yr),roughness:.9})); lb.position.y=.165*f; q.add(lb); });
    OB(HX-W/2,HX+W/2,Z0,Z0+.06+D);
    /* the counter: built like the bar of the 過廳 (18a), as high, flush with the chest at both ends. It runs from the 佛堂 wall to the line of the chest's side, and there
       a pair of swing leaves closes the gap between chest and counter, opening inward to whoever comes up. Whoever fills the prescription stands at HERB.stand */
    { const TOP=1.0, gap=1.4, cd=.54, zb=c+D/2+.012+gap, z=zb+cd/2, n=5, q=grp(0,z,0,0,g), S=(...a)=>B(...a,q), bw=W/n;   // zb: the counter's inner face
      S(W,.1,cd-.02,dark,0,.05,-.01); S(W,TOP-.15,.03,dark,0,.1+(TOP-.15)/2,cd/2-.045); for(const e of [-1,1]) S(.045,TOP-.1,cd-.02,kyV,e*(W/2-.0225),.05+(TOP-.1)/2,-.01); S(W-.09,.024,cd-.08,ky,0,.52,-.02); S(W-.09,.024,cd-.08,ky,0,.112,-.02);
      for(let k=0;k<n;k++){ const x=-W/2+bw*(k+.5), ph=TOP-.4, py=.2+ph/2; for(const e of [-1,1]) S(.06,TOP-.27,.03,kyV,x+e*(bw/2-.03),.12+(TOP-.27)/2,cd/2-.015); for(const y of [.15,TOP-.14]) S(bw,.05,.03,ky,x,y,cd/2-.015); S(bw-.12,ph,.02,dark,x,py,cd/2-.022); S(bw-.2,ph-.1,.024,ky,x,py,cd/2-.013); }
      S(W,.05,cd+.02,ky,0,TOP-.025,0); S(W,.012,.02,dark,0,TOP-.056,cd/2+.002);
      S(.09,.004,.03,brass,.95,TOP+.001,.13); S(.06,.005,.009,m(0x0c0806,.9),.95,TOP+.0015,.13);
      const y=TOP, wd=m(0x3a2115,.4), pk=m(0xc9ab78,.95), st=m(0x8a3428,.8), jg=new THREE.MeshStandardMaterial({color:0xdfe8e4,roughness:.06,transparent:true,opacity:.24,depthWrite:false});
      // along the hall side of the wall end, the glass jars: what the kitchen asks for most
      const J=words('nt.jars').slice(0,9).map((t,i)=>[t,...[[0x7a2a1c,.017],[0xb8402a,.009],[0xe0cf9a,.013],[0x6a4322,.014],[0xece2c8,.013],[0xa8622c,.014],[0xc9a56a,.014],[0x5f2f1c,.018],[0xe6dabb,.012]][i]]), R=rnd(41);
      J.forEach(([t,col,r],i)=>{ const x=-W/2+.13+i*.158, h=i%2?.19:.225, a=grp(x,.165,0,y,q); L([[0,0],[.062,0],[.066,.012],[.066,h-.03],[.05,h-.008],[.05,h]],jg,0,0,0,a,26); L([[0,h+.03],[.012,h+.028],[.014,h+.02],[.054,h+.014],[.054,h-.004],[0,h-.004]],ky,0,0,0,a,22);
        const N=70, M4=new THREE.Matrix4(), Q=new THREE.Quaternion(), E=new THREE.Euler(), one=new THREE.Vector3(1,.8,.7), I=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(r,0),m(col,.85),N); C(.056,.056,h*.6,m(new THREE.Color(col).multiplyScalar(.7),.95),0,h*.3+.004,0,a,18);
        for(let k=0;k<N;k++){ const an=R()*6.28, top=k>50, rr=top?Math.sqrt(R())*.05:.055; E.set(R()*6,R()*6,R()*6); M4.compose(new THREE.Vector3(Math.cos(an)*rr,top?h*.6+.004+R()*.012:.012+R()*h*.58,Math.sin(an)*rr),Q.setFromEuler(E),one); I.setMatrixAt(k,M4); } a.add(I);
        const lb=new THREE.Mesh(new THREE.CylinderGeometry(.0672,.0672,.085,12,1,true,-.42,.84),new THREE.MeshStandardMaterial({roughness:.9,map:textCanvas(96,150,(k,w,H)=>{ k.fillStyle='#e9dcbc'; k.fillRect(0,0,w,H); k.strokeStyle='#8a3428'; k.lineWidth=5; k.strokeRect(6,6,w-12,H-12); k.fillStyle='#2a1a10'; k.font='600 54px '+SERIF; k.textAlign='center'; k.textBaseline='middle'; [...t].forEach((ch,n)=>k.fillText(ch,w/2,46+n*58)); })})); lb.position.y=.088; a.add(lb); });
      // 切藥刀: the long knife on its block, and a heap of 黃耆 cut in slips
      { const a=grp(-.98,-.1,.04,y,q); B(.4,.035,.13,wd,0,.0175,0,a); const u=new THREE.Shape(); u.moveTo(0,0); u.quadraticCurveTo(.2,-.035,.36,.012); u.lineTo(.35,.05); u.quadraticCurveTo(.18,.045,0,.03); const o=new THREE.Mesh(new THREE.ExtrudeGeometry(u,{depth:.004,bevelEnabled:false}),m(0x77736c,.3,{metalness:.7})); o.position.set(-.17,.07,.03); o.rotation.z=.12; a.add(sh(o)); const hd=C(.011,.013,.13,wd,.255,.135,.032,a,10); hd.rotation.z=-Math.PI/2+.12; C(.01,.01,.06,brass,-.165,.065,.03,a,10).rotation.x=Math.PI/2; }
      // 算盤: two beads over the bar, five under, on thirteen rods
      { const a=grp(-.5,-.1,.1,y,q), n=13, w=.36, d=.17, M4=new THREE.Matrix4(), bd=new THREE.InstancedMesh(new THREE.SphereGeometry(.0105,10,8).scale(1.12,.75,.62),wd,n*7); for(const e of [-1,1]){ B(w,.022,.012,wd,0,.013,e*d/2,a); B(.012,.022,d,wd,e*w/2,.013,0,a); } B(w,.016,.008,wd,0,.013,-d*.2,a);
        let i=0; for(let k=0;k<n;k++){ const x=(k-(n-1)/2)*.0262; B(.0022,.0022,d,brass,x,.013,0,a); for(const zz of [-.073,-.058,-.012,.006,.028,.045,.062]) bd.setMatrixAt(i++,M4.makeTranslation(x,.014,zz)); } a.add(sh(bd)); }
      // 戥子, the little scale, in its open case
      { const a=grp(-.05,-.12,-.05,y,q); B(.4,.014,.1,dark,0,.007,0,a); tube([[-.17,.026,.022],[.17,.026,.022]],.0036,bone2,a,1,6); L([[0,0],[.03,.003],[.047,.016],[.046,.017],[0,.006]],brass,-.11,.015,-.014,a,24); C(.015,.016,.03,brass,.1,.03,-.018,a,14); }
      // the sheet laid out with a prescription half filled, a pile of wrapping paper under its weight, packets tied
      { const a=grp(.36,-.05,.05,y,q); B(.32,.002,.32,m(0xd9c49a,.95),0,.001,0,a); const R=rnd(17), tint=[0x8a6238,0xb99a62,0x5a4632,0x7c7444,0xa8764a,0xcdb98a]; tint.forEach((t,i)=>{ const M4=new THREE.Matrix4(), E=new THREE.Euler(), Q=new THREE.Quaternion(), one=new THREE.Vector3(1,1,1), I=new THREE.InstancedMesh(new THREE.BoxGeometry(.021,.0035,.009),m(t,.95),16), cx=(i%3-1)*.09, cz=(i<3?-1:1)*.065; for(let k=0;k<16;k++){ const an=R()*6.28, r=Math.sqrt(R())*.03; E.set(R()*.5-.25,R()*6.28,R()*.5-.25); M4.compose(new THREE.Vector3(cx+Math.cos(an)*r,.005+(.03-r)*.35*R()+.002,cz+Math.sin(an)*r),Q.setFromEuler(E),one); I.setMatrixAt(k,M4); } a.add(sh(I)); }); }
      { const a=grp(.72,-.12,-.06,y,q); B(.2,.035,.2,m(0xd3bd92,.95),0,.0175,0,a); B(.15,.018,.03,ky,0,.044,0,a); }
      for(let i=0;i<6;i++){ const b=grp(.3+(i%3)*.135+(i>2?.065:0),i>2?.2:.17,(i%3-1)*.1,y+(i>2?.05:0),q), o=new THREE.Mesh(new THREE.CylinderGeometry(.036,.062,.05,4,1),pk); if(i>4) break; o.rotation.y=Math.PI/4; o.position.y=.025; b.add(sh(o)); for(const t of [0,1]) B(t?.004:.093,.003,t?.093:.004,st,0,.0515,0,b); }
      { const a=grp(1.08,-.08,0,y,q); L([[0,0],[.055,0],[.06,.012],[.045,.03],[.075,.07],[.088,.15],[.082,.15],[.068,.075],[0,.05]],brass,0,0,0,a,26); const ps=grp(.02,0,0,.06,a); ps.rotation.z=-.32; L([[0,0],[.022,.004],[.025,.03],[.011,.05],[.0095,.17],[.018,.19],[0,.2]],brass,0,0,0,ps,16); }
      // on the shelves behind: sacks with their mouths rolled down, bamboo trays, bundles of paper
      { const jute=m(0xa88c5c,1), bm=m(0xb28a50,.75); [[-1.1,0x8a6238],[-.78,0x5a4632],[-.46,0xb99a62],[-.14,0x7c7444]].forEach(([x,col])=>{ const a=grp(x,-.02,0,.124,q); L([[0,0],[.12,.005],[.145,.08],[.14,.2],[.125,.26],[.14,.27],[.142,.245]],jute,0,0,0,a,18); C(.122,.13,.03,m(col,1),0,.225,0,a,18); });
        for(let k=0;k<4;k++) L([[0,0],[.17,.004],[.185,.03],[.178,.03],[.165,.01],[0,.008]],bm,.35,.124+k*.032,-.02,q,28); for(let k=0;k<4;k++) B(.24,.09,.3,m(k%2?0xd3bd92:0xc4a979,.95),-1.05+k*.3,.58,-.02,q); for(let k=0;k<3;k++) L([[0,0],[.06,0],[.075,.04],[.075,.13],[.05,.17],[.05,.185],[0,.185]],m([0x3f2a1e,0x6f6a58,0x5a4030][k],.35),.35+k*.2,.533,-.02,q,22); }
      OB(X0,HX+W/2,Z0+.012+zb,Z0+.012+zb+cd+.02);
      // the swing leaves, as at the bar: two, on brass hinges, between the chest and the counter
      { const gx=HX+W/2-.03, z0=Z0+.012+c+D/2+.012, z1=Z0+.012+zb, wl=(z1-z0)/2-.006, leaves=[];
        for(const [zz,dir] of [[z0,1],[z1,-1]]){ const pv=grp(gx,zz), BB=(w,h,d,mt,x,yy,z)=>B(w,h,d,mt,x,yy,z,pv); for(const u of [.02,wl-.02]) BB(.04,TOP-.1,.04,kyV,0,(TOP-.1)/2+.08,dir*u); for(const yy of [.12,TOP-.05]) BB(.045,.07,wl,ky,0,yy,dir*wl/2); BB(.045,.05,wl,ky,0,.55,dir*wl/2);
          for(const [a,b] of [[.16,.52],[.58,TOP-.09]]){ BB(.025,b-a,wl-.06,dark,0,(a+b)/2,dir*wl/2); BB(.032,b-a-.06,wl-.13,ky,0,(a+b)/2,dir*wl/2); } for(const yy of [.2,TOP-.15]) BB(.05,.05,.02,brass,0,yy,dir*.005); ZL_DYN.push(pv); leaves.push({pv,dir}); }
        const zm=(z0+z1)/2; HERB.gate={x:gx,z:zm,leaves,k:0}; HERB.stand={x:HX+.2,z:z1-.42,ry:0}; HERB.chest={x:HX,z:z0+.44,ry:Math.PI}; HERB.out={x:gx+.55,z:zm}; const at=(x,z2)=>({x:HX+x,y:TOP,z:Z0+.012+z+z2}); HERB.scale=at(-.05,-.12); HERB.paper=at(.36,-.05); HERB.stack=at(.72,-.12); HERB.mortar=at(1.08,-.08);
        let last=performance.now(); const near=p=>p&&Math.abs(p.x-gx)<.85&&Math.abs(p.z-zm)<.75;
        ZL_ANIM.push(()=>{ const t=performance.now(), dt=Math.min(.1,(t-last)/1000); last=t; let want=near(ME); if(!want) for(const k in NPC) if(near(NPC[k])){ want=true; break; } if(!want&&typeof others!=='undefined') for(const [,o] of others) if(o&&o.p&&near({x:+o.p.x,z:+o.p.z})){ want=true; break; }
          const G=HERB.gate; G.k+=((want?1:0)-G.k)*Math.min(1,dt*5); for(const {pv,dir} of leaves) pv.rotation.y=-dir*Math.PI/2*.92*G.k; }); } } }

  /* ---- the tea roaster (箱型電焙茶機), in the 西 過水 beyond the side door, which is to be 許龍江's tea-making room, the ten-tray size: 76 by 70 by 152 cm, brushed steel on castors, a glazed door on the trays, the thermostat and timer over it,
   the damper on top */
  { const w=.76, d=.66, h=1.4, yb=.12, RX=7.86, RZ=17.6, q=grp(RX+d/2,RZ,Math.PI/2), zf=d/2, st=m(0xb8b1a4,.5,{metalness:.2}), st2=m(0x8f8a81,.4,{metalness:.6}), blk=m(0x24211e,.55), S=(...a)=>B(...a,q);
    for(const a of [-1,1]) for(const b of [-1,1]){ const o=C(.045,.045,.03,blk,a*.3,.045,b*.25,q,16); o.rotation.z=Math.PI/2; S(.05,.04,.05,st2,a*.3,.1,b*.25); }
    // the carcass is a shell, open to the front behind the door
    const dh=1.06, dy=yb+.04+dh/2; S(w,h,.03,st,0,yb+h/2,-zf+.015); for(const e of [-1,1]) S(.05,h,d,st,e*(w/2-.025),yb+h/2,0); S(w-.1,.04,d,st,0,yb+.02,0); S(w-.1,h-dh-.04,d,st,0,yb+.04+dh+(h-dh-.04)/2,0);
    const tea=m(0x2c241b,1), tr=m(0xa59f93,.5,{metalness:.5}), N=10, n4=new THREE.Matrix4(), T=new THREE.InstancedMesh(new THREE.BoxGeometry(w-.12,.022,d-.12),tr,N), F=new THREE.InstancedMesh(new THREE.BoxGeometry(w-.15,.016,d-.15),tea,N); for(let i=0;i<N;i++){ const y=yb+.09+i*.1; T.setMatrixAt(i,n4.makeTranslation(0,y,0)); F.setMatrixAt(i,n4.makeTranslation(0,y+.013,0)); } q.add(T,F);
    const gw=.46, gh=.82, z=zf+.016; for(const e of [-1,1]){ S((w-.03-gw)/2,dh,.03,st,e*(gw/2+(w-.03-gw)/4),dy,z); S(gw,(dh-gh)/2,.03,st,0,dy+e*(gh/2+(dh-gh)/4),z); S(.014,gh+.014,.006,blk,e*gw/2,dy,z+.016); S(gw,.014,.006,blk,0,dy+e*gh/2,z+.016); }
    const wn=new THREE.Mesh(new THREE.PlaneGeometry(gw,gh),new THREE.MeshStandardMaterial({color:0x6d5a44,roughness:.08,transparent:true,opacity:.22,depthWrite:false})); wn.position.set(0,dy,z+.012); q.add(wn);
    tube([[.31,dy-.13,z+.015],[.31,dy-.12,z+.055],[.31,dy+.12,z+.055],[.31,dy+.13,z+.015]],.009,blk,q,12); for(const y of [-.4,.4]) S(.03,.09,.02,st2,-w/2+.022,dy+y,z+.018);
    const py=yb+.04+dh+.15, ON=words('nt.oven',/[，,]/), pn=(em)=>textCanvas(1024,384,(k,W,H)=>{ k.fillStyle=em?'#000':'#4a4640'; k.fillRect(0,0,W,H); const sc=(x,t,lab)=>{ if(!em){ k.fillStyle='#16130f'; k.fillRect(x,96,250,130); k.fillStyle='#ddd5c4'; k.font='500 40px '+SERIF; k.textAlign='center'; k.fillText(lab,x+125,66); } k.fillStyle=em?'#d9843c':'#e0954a'; k.font='600 96px monospace'; k.textAlign='center'; k.textBaseline='middle'; k.fillText(t,x+125,166); k.textBaseline='alphabetic'; }; sc(60,'95',ON[0]); sc(360,'8:00',ON[1]); if(!em){ k.fillStyle='#ddd5c4'; k.font='500 40px '+SERIF; k.fillText(ON[2],735,66); k.fillText(ON[3],900,66); k.font='500 36px '+SERIF; k.fillText([...(ON[4]||'')].join('　'),335,320); } });
    const pm=new THREE.Mesh(new THREE.PlaneGeometry(.6,.225),new THREE.MeshStandardMaterial({map:pn(0),emissiveMap:pn(1),emissive:0xffffff,emissiveIntensity:.8,roughness:.5})); pm.position.set(0,py,zf+.002); q.add(pm); for(const [x,mt] of [[.131,m(0x7a2e25,.4)],[.227,st2]]){ const o=C(.02,.023,.026,mt,x,py+.012,zf+.014,q,20); o.rotation.x=Math.PI/2; } S(.005,.018,.004,blk,.227,py+.02,zf+.029);
    C(.05,.05,.07,st2,0,yb+h+.035,-.18,q,20); C(.066,.066,.012,st2,0,yb+h+.085,-.18,q,20);
    // a bamboo sieve of leaf waiting on the top
    { const bm=m(0xb28a50,.75), k=grp(.02,.1,0,yb+h,q); L([[0,.004],[.2,.004],[.215,.04],[.222,.04],[.208,0],[0,0]],bm,0,0,0,k,36); C(.18,.19,.012,tea,0,.011,0,k,28); }
    OB(RX-.05,RX+d+.07,RZ-w/2,RZ+w/2); }

  /* ---- 許合發, an old shop board over the door to the 第三進, leaning out a little */
  { const tx=textCanvas(1024,320,()=>{}), q=tx.image.getContext('2d'), draw=()=>{ q.fillStyle='#2b211a'; q.fillRect(0,0,1024,320); const R=rnd(77); for(let i=0;i<150;i++){ q.strokeStyle=`rgba(${R()<.5?'14,9,6':'104,74,48'},${.12+R()*.22})`; q.lineWidth=1+R()*2.4; const Y=R()*320; q.beginPath(); q.moveTo(0,Y); q.bezierCurveTo(340,Y+R()*8,680,Y-R()*8,1024,Y); q.stroke(); }
      q.strokeStyle='#8a6a38'; q.lineWidth=5; q.strokeRect(24,24,976,272); q.textAlign='center'; q.textBaseline='middle'; q.font='214px '+LI; [...NT('nt.board',0)].slice(0,3).reverse().forEach((ch,i)=>{ q.fillStyle='rgba(0,0,0,.6)'; q.fillText(ch,232+i*280+4,166+5); const s=q.createLinearGradient(0,60,0,270); s.addColorStop(0,'#d9b768'); s.addColorStop(1,'#a67f3c'); q.fillStyle=s; q.fillText(ch,232+i*280,166); }); speck(q,1024,320,1600,['#1a120c','#6a5030'],.35); tx.needsUpdate=true; };
    draw(); if(document.fonts&&document.fonts.load) document.fonts.load('200px Reisho',NT('nt.board',0)).then(()=>document.fonts.load('200px ReishoFull',NT('nt.board',0))).then(draw).catch(()=>{});
    const g=grp(X0+.14,ZC,Math.PI/2,3.3); g.rotation.order='YXZ'; g.rotation.x=.12; B(1.66,.54,.05,dark,0,0,0,g); const o=new THREE.Mesh(new THREE.PlaneGeometry(1.58,.47),new THREE.MeshStandardMaterial({map:tx,roughness:.55})); o.position.z=.027; g.add(o); }

  /* ---- the boards given to the two of the family who held office, high on the two end walls and evenly either side of the doors; read from the right, the dedication at the right, the giver and the year at the left.
     北牆, red lacquer gone dull: 許海潮, elected 鄉長 in 1964. 南牆, black lacquer and newer gold: 許俊雄, elected 鄉長 in 1990 (from the 縣長) and 立法委員 at the end of 1998 (from the 行政院長) */
  const CLERK={'德':'徳','鄉':'郷'};   // the clerical face has neither character: 德 as the Han steles write it, without the short bar; 鄉 with its dot put back below
  for(const [k,n,z,sd] of [['nt.plaque.w',1,ZC+2.97,61],['nt.plaque.e',1,ZC-2.97,67],['nt.plaque.sw',0,ZC+2.97,71],['nt.plaque.se',0,ZC-2.97,73]]){ const T=[...NT(k,0)].slice(0,4).map(ch=>CLERK[ch]||ch), [to='',by='',yr='']=String(NT(k,1)||'').split(/[｜|]/), tx=textCanvas(1600,512,()=>{}), q=tx.image.getContext('2d');
    const draw=()=>{ const R=rnd(sd), w=1600, h=512, gold=(y0,y1)=>{ const s=q.createLinearGradient(0,y0,0,y1); s.addColorStop(0,'#e2c078'); s.addColorStop(1,'#b0863f'); return s; };
      q.fillStyle=n?'#5e1d15':'#1d1814'; q.fillRect(0,0,w,h); for(let i=0;i<170;i++){ q.strokeStyle=`rgba(${R()<.55?(n?'28,8,6':'6,4,3'):(n?'150,64,44':'92,70,52')},${.08+R()*.14})`; q.lineWidth=1+R()*2.6; const Y=R()*h; q.beginPath(); q.moveTo(0,Y); q.bezierCurveTo(w*.33,Y+R()*8,w*.66,Y-R()*8,w,Y); q.stroke(); }
      q.strokeStyle='#a67f3c'; q.lineWidth=7; q.strokeRect(26,26,w-52,h-52); q.lineWidth=2.5; q.strokeRect(42,42,w-84,h-84); q.textAlign='center'; q.textBaseline='middle';
      q.font='268px '+LI; const put=(ch,x,y)=>{ q.fillText(ch,x,y); if(ch==='郷'){ q.beginPath(); q.moveTo(x-4,y-101); q.lineTo(x+13,y-94); q.lineTo(x+9,y-74); q.lineTo(x-6,y-74); q.closePath(); q.fill(); } };
      T.slice().reverse().forEach((ch,i)=>{ const x=w/2+(i-1.5)*290; q.fillStyle='rgba(12,3,2,.65)'; put(ch,x+5,h/2+13); q.fillStyle=gold(110,410); put(ch,x,h/2+6); });
      const col=(t,x,fs,top,bot)=>{ const c=[...t], st=Math.min(fs*1.12,(bot-top)/Math.max(1,c.length)); q.font=`600 ${Math.min(fs,st*.96)}px `+SERIF; q.fillStyle='#d2ab62'; c.forEach((ch,i)=>q.fillText(ch,x,top+st*(i+.5))); };
      col(to,w-112,46,58,h-58); col(by,164,48,58,h-58); col(yr,92,38,70,h-58); speck(q,w,h,n?1500:500,n?['#2a0c08','#8a4a34']:['#0c0907','#5a4632'],.3); tx.needsUpdate=true; };
    draw(); if(document.fonts&&document.fonts.load){ const t=T.join(''); document.fonts.load('200px Reisho',t).then(()=>document.fonts.load('200px ReishoFull',t)).then(draw).catch(()=>{}); }
    const g=grp(n?X0+.13:X1-.13,z,n?Math.PI/2:-Math.PI/2,3.3); g.rotation.order='YXZ'; g.rotation.x=.12; B(1.94,.64,.045,dark,0,0,0,g); const o=new THREE.Mesh(new THREE.PlaneGeometry(1.84,.589),new THREE.MeshStandardMaterial({map:tx,roughness:.5})); o.position.z=.0235; g.add(o);
    for(const e of [-1,1]){ B(.05,.68,.06,ky,e*.965,0,.004,g); B(1.98,.045,.06,ky,0,e*.32,.004,g); } }

  /* ---- under 世濟其美, between the two windows beside the medicine chest: the family before the new house in 1955 (民國四十四年). Drawn in the manner of the portraits, with the same faces twelve to thirty years younger.
     Seated: 林氏, 許海順, 許海潮, 劉春妹, 許罔市; standing: 許春生 the herb doctor, 許清輝 and his wife, 許俊雄 at fourteen, 許水木, 許玉蓮; the children 許秀鳳, 許文欽, 許俊彥, 許淑卿 */
  const FP=textCanvas(2400,1360,(q,w,h)=>{ const R=rnd(1955), G=(a,b,y0,y1)=>{ const g=q.createLinearGradient(0,y0,0,y1); g.addColorStop(0,a); g.addColorStop(1,b); return g; };
      // the front of the house: eaves, brick, the stone-framed door standing open, two barred windows; the swept court
      q.save(); q.fillStyle='#cfc6b2'; q.fillRect(0,0,w,h); q.fillStyle='#9d927d'; q.fillRect(0,150,w,860); for(let y=158,k=0;y<1010;y+=26,k++){ q.fillStyle='rgba(222,212,192,.42)'; q.fillRect(0,y,w,3); for(let x=(k%2)*36;x<w;x+=72) q.fillRect(x,y,3,26); if(R()<.8) for(let n=0;n<12;n++){ q.fillStyle=`rgba(60,50,38,${.05+R()*.12})`; q.fillRect(Math.floor(R()*34)*72+(k%2)*36,y+3,69,23); } }
      q.fillStyle='#8c8371'; q.fillRect(0,800,w,210); for(let x=0;x<w;x+=150) { q.fillStyle='rgba(60,52,40,.4)'; q.fillRect(x,800,3,210); } q.fillRect(0,902,w,3);
      q.fillStyle='#4b4335'; q.fillRect(0,0,w,120); for(let x=10;x<w;x+=46){ q.fillStyle='#6e6453'; q.fillRect(x,0,26,112); q.fillStyle='#a79c87'; q.beginPath(); q.arc(x+13,114,14,0,7); q.fill(); } q.fillStyle='rgba(30,24,16,.5)'; q.fillRect(0,124,w,46);
      q.fillStyle='#c4bba7'; q.fillRect(w/2-330,176,660,840); q.fillStyle='#221d16'; q.fillRect(w/2-270,236,540,780); for(const e of [-1,1]){ q.fillStyle='#40372b'; q.fillRect(w/2+e*225-45,236,90,780); q.fillStyle='#8d8068'; q.fillRect(w/2+e*300-22,280,44,520); }
      for(const e of [-1,1]){ const x=w/2+e*790; q.fillStyle='#bfb6a2'; q.fillRect(x-170,250,340,420); q.fillStyle='#2a241b'; q.fillRect(x-138,282,276,356); q.fillStyle='#8a7f6b'; for(let k=0;k<7;k++) q.fillRect(x-128+k*40,282,17,356); }
      q.fillStyle=G('#b9af9a','#a2977f',1000,h); q.fillRect(0,1006,w,h-1006); for(let y=1040;y<h;y+=62){ q.fillStyle='rgba(80,70,54,.22)'; q.fillRect(0,y,w,3); } q.filter='blur(2.5px)'; q.drawImage(q.canvas,0,0); q.restore();
      // one of the family: feet at y, k the scale, L the height in the measure of the half figure; sit: on a chair
      const one=(o,x,y,k,L,sit)=>{ q.save(); q.translate(x,y); q.scale(k,k); const top=-L, X=0, c=o.coat, skin='#b9ad97', el=(a,b,r1,r2,f,t=0)=>{ q.fillStyle=f; q.beginPath(); q.ellipse(a,b,r1,r2,t,0,7); q.fill(); };   // the half figure's head is at top+104
        q.filter=`blur(${7*k}px)`; el(sit?0:14,-6,sit?230:190,26,'rgba(40,32,22,.45)'); q.filter='none'; const y6=top+560, shoe=(a)=>{ el(a,-16,48,24,'#1d1813'); }, join=()=>{ q.fillStyle=G('rgba(255,246,226,.17)','rgba(255,246,226,0)',y6,y6+240); q.fillRect(-196,y6,392,240); };   // the light on the breast runs on down the coat
        if(sit){ const lap=-560; q.fillStyle='#352c21'; for(const e of [-1,1]){ q.fillRect(e*222-15,lap-60,30,-lap+50); } q.fillRect(-222,lap+90,444,26);
          for(const e of [-1,1]){ q.fillStyle=o.f?skin:o.leg||c[1]; q.beginPath(); q.moveTo(e*30,lap+120); q.lineTo(e*170,lap+120); q.lineTo(e*138,-34); q.lineTo(e*62,-34); q.closePath(); q.fill(); q.fillStyle='rgba(0,0,0,.22)'; q.fillRect(e*72-14,lap+150,28,-lap-190); shoe(e*100); }
          q.fillStyle=c[1]; q.fillRect(-212,y6,424,lap+40-y6); join(); q.fillStyle=o.f?c[1]:o.leg||c[1]; q.beginPath(); q.moveTo(-216,lap+10); q.quadraticCurveTo(0,lap-40,216,lap+10); q.lineTo(o.f?190:200,lap+(o.f?320:180)); q.quadraticCurveTo(0,lap+(o.f?350:120),o.f?-190:-200,lap+(o.f?320:180)); q.closePath(); q.fill(); q.save(); q.clip(); q.fillStyle=G('rgba(255,244,220,.16)','rgba(0,0,0,.26)',lap-10,lap+(o.f?330:170)); q.fillRect(-220,lap-40,440,400); q.restore();
          for(const e of [-1,1]){ q.strokeStyle='rgba(0,0,0,.35)'; q.lineWidth=7; q.beginPath(); q.moveTo(e*150,y6-40); q.quadraticCurveTo(e*168,lap-60,e*120,lap+10); q.stroke(); el(e*(o.f?46:104),lap+36,42,25,skin,e*.35); } }
        else { const hem=o.f?-L*.24:o.gown?-L*.1:-L*.46; for(const e of [-1,1]){ q.fillStyle=o.f||o.short?skin:o.leg||c[1]; q.beginPath(); q.moveTo(e*8,hem-20); q.lineTo(e*(o.f?90:150),hem-20); q.lineTo(e*(o.f?74:112),-30); q.lineTo(e*24,-30); q.closePath(); q.fill(); shoe(e*66); } if(o.short){ q.fillStyle=o.leg||c[1]; q.fillRect(-158,hem-30,316,L*.17); }
          q.fillStyle=c[1]; q.beginPath(); q.moveTo(-216,y6); q.lineTo(-(o.f||o.gown?190:178),hem); q.quadraticCurveTo(0,hem+16,o.f||o.gown?190:178,hem); q.lineTo(216,y6); q.closePath(); q.fill();
          q.save(); q.clip(); q.lineWidth=12; for(const a of [-110,-40,45,112]){ q.strokeStyle='rgba(0,0,0,.13)'; q.beginPath(); q.moveTo(a*.8,y6+30); q.quadraticCurveTo(a*1.1,(y6+hem)/2,a,hem); q.stroke(); } q.fillStyle=G('rgba(0,0,0,0)','rgba(0,0,0,.2)',y6,hem); q.fillRect(-220,y6,440,hem-y6+20); q.restore(); join();
          const hy=top+560+(L-560)*.3; for(const e of [-1,1]){ q.strokeStyle='rgba(0,0,0,.38)'; q.lineWidth=8; q.beginPath(); q.moveTo(e*146,y6-50); q.lineTo(e*138,hy); q.stroke(); el(e*176,hy+22,30,44,skin); } }
        q.filter='none'; q.save(); q.beginPath(); q.rect(-240,top,480,600); q.clip(); q.translate(-240,top); bust(q,o,k); q.restore(); q.restore(); };
      const dk=['#4a4238','#2c2620'], md=['#7b7061','#564c3f'], lt=['#c9bea8','#a2967f'], wh=['#ded5c2','#bcb19b'], blk='#2c251d', D=278;
      const back=[ [{seed:41,age:.45,hair:'#3a3229',coat:dk,gown:1,fw:82},1660,.485], [{seed:42,age:.1,hair:'#2a231b',coat:wh,leg:'#5b5143',fw:80,fh:108},1700,.485], [{seed:43,f:1,age:.05,hair:'#29221a',coat:md,fw:76,fh:104},1570,.475], [{seed:44,age:0,hair:'#241d16',coat:wh,leg:blk,fw:82,fh:102},1560,.47], [{seed:45,age:0,hair:'#2a231b',coat:lt,leg:'#4a4034',fw:88,fh:108},1690,.485], [{seed:46,f:1,age:.3,hair:'#3a3128',coat:dk,fw:80,fh:104},1580,.475] ];
      back.forEach(([o,L,k],i)=>one(o,w/2+(i-2.5)*D,1138,k,L,0));
      [ {seed:51,f:1,age:.6,hair:'#4b4238',coat:dk,fw:78,fh:106}, {seed:52,age:.7,hair:'#5a5044',coat:md,leg:blk,fw:86}, {seed:13,age:.3,hair:'#2e271f',coat:['#3e3832','#27221e'],suit:1,fw:88}, {seed:23,f:1,age:.15,hair:'#2f281f',coat:lt,fw:80,fh:106}, {seed:53,f:1,age:.6,hair:'#4a4137',coat:md,fw:80,fh:106} ].forEach((o,i)=>one(o,w/2+(i-2)*D,1196,.5,1440,1));
      [ [{seed:61,f:1,age:0,hair:'#2a231b',coat:wh,fw:86,fh:92},-1.5,.4,940], [{seed:62,age:0,hair:'#241d16',coat:wh,leg:'#5b5143',short:1,fw:88,fh:94},-.5,.4,1080], [{seed:63,age:0,hair:'#241d16',coat:wh,leg:'#4a4034',short:1,fw:88,fh:94},.5,.4,1040], [{seed:64,f:1,age:0,hair:'#29221a',coat:md,fw:84,fh:96},1.5,.42,1210] ].forEach(([o,u,k,L])=>one(o,w/2+u*D,1250,k,L,0));
      // sixty-odd years in a frame: paled at the edges, a little foxed, the writing in white along the foot
      { const v=q.createRadialGradient(w/2,h*.5,h*.45,w/2,h*.5,w*.62); v.addColorStop(0,'rgba(236,222,190,.05)'); v.addColorStop(1,'rgba(232,214,176,.42)'); q.fillStyle=v; q.fillRect(0,0,w,h); } speck(q,w,h,9000,['#3d3428','#f4ecda'],.1); old(q,w,h,57);
      q.fillStyle='rgba(248,242,226,.95)'; q.shadowColor='rgba(40,30,18,.6)'; q.shadowBlur=8; q.textBaseline='middle'; q.font='600 52px '+SERIF; q.textAlign='left'; q.fillText(NT('nt.family',0),90,h-52); q.textAlign='right'; q.fillText(NT('nt.family',1),w-90,h-52); });
  frame(grp(X0+.012,ZC-2.97,Math.PI/2),1.2,.68,0,1.72,FP);

  /* ---- 東牆, by the garden, beside the piano: the long group picture of the 第四屆立法委員 on the day they took office, 許俊雄 among them.
     Drawn, no likeness of anyone: rows on the steps before a brick front with white columns, colours a little faded */
  { const PH=textCanvas(2880,1050,(q,w,h)=>{ const R=rnd(1999), top=0, ph=h-84; q.fillStyle='#ece6d8'; q.fillRect(0,0,w,h); q.save(); q.beginPath(); q.rect(0,0,w,ph); q.clip();
      { const s=q.createLinearGradient(0,0,0,ph); s.addColorStop(0,'#a9b7bd'); s.addColorStop(.2,'#c3c8c4'); q.fillStyle=s; q.fillRect(0,0,w,ph); }
      q.save(); q.translate(0,-4); q.fillStyle='#9a6a54'; q.fillRect(120,70,w-240,ph); for(let y=78;y<ph;y+=9){ q.fillStyle='rgba(70,36,26,.16)'; q.fillRect(120,y,w-240,1.5); } q.fillStyle='#d9d2c2'; q.fillRect(96,52,w-192,26); q.fillRect(120,250,w-240,12);
      for(let i=0;i<17;i++){ const x=w/2-40+(i-8)*156; if(Math.abs(i-8)<3) continue; q.fillStyle='#d5cebe'; q.fillRect(x-6,104,92,130); q.fillStyle='#4d5a60'; q.fillRect(x+2,112,76,116); q.fillStyle='#d5cebe'; q.fillRect(x+37,112,5,116); q.fillRect(x+2,165,76,5); }
      q.fillStyle='#cfc8b8'; q.fillRect(w/2-330,24,660,330); q.fillStyle='#6d6a62'; q.fillRect(w/2-290,120,580,240); for(let i=0;i<6;i++){ const x=w/2-300+i*112, s=q.createLinearGradient(x,0,x+40,0); s.addColorStop(0,'#c9c2b1'); s.addColorStop(.4,'#efe9db'); s.addColorStop(1,'#a89f8c'); q.fillStyle=s; q.fillRect(x,104,40,280); } q.fillStyle='#e0d9c9'; q.fillRect(w/2-345,78,690,30); q.restore();
      q.fillStyle='#8d897f'; q.fillRect(0,ph-60,w,60);
      // the people, back row first: a suit or a jacket, a collar, a head. Nobody in particular
      const skin=['#c99a78','#d2a684','#bd8c6a','#d8b090'], suit=['#23262e','#2b2f3a','#33302e','#1d1f24','#3d4149','#4a4640'], tie=['#7a2a2a','#2f4a72','#8a6a2a','#3a5a48','#5a3350'], dress=['#8a2f38','#b8a27c','#3f5f7a','#7a5a72','#a84a3a','#ded6c6'];
      const one=(x,y,k,sit)=>{ const f=R()<.19, sk=skin[Math.floor(R()*4)], c=f&&R()<.75?dress[Math.floor(R()*6)]:suit[Math.floor(R()*6)], a=(R()-.5)*3; q.save(); q.translate(x+(R()-.5)*7,y+(R()-.5)*9); q.scale(k,k); q.rotate(a*.012);
        q.fillStyle='rgba(0,0,0,.28)'; q.beginPath(); q.ellipse(3,44,42,20,0,0,7); q.fill();
        q.fillStyle=c; q.beginPath(); q.moveTo(-14,25); q.quadraticCurveTo(-38,30,-40,54); q.lineTo(-38,170); q.lineTo(38,170); q.lineTo(40,54); q.quadraticCurveTo(38,30,14,25); q.closePath(); q.fill(); q.strokeStyle='rgba(0,0,0,.3)'; q.lineWidth=1.5; for(const e of [-1,1]){ q.beginPath(); q.moveTo(e*27,62); q.lineTo(e*26,150); q.stroke(); }
        q.fillStyle=f?'#e6dccb':'#e9e6de'; q.beginPath(); q.moveTo(-10,25); q.lineTo(10,25); q.lineTo(0,74); q.fill(); if(!f||R()<.1){ q.fillStyle=tie[Math.floor(R()*5)]; q.beginPath(); q.moveTo(-3.5,31); q.lineTo(3.5,31); q.lineTo(4.5,66); q.lineTo(0,73); q.lineTo(-4.5,66); q.fill(); }
        q.fillStyle='#8f1f2a'; if(sit) q.fillRect(14,52,9,6);
        q.fillStyle=sk; q.fillRect(-7,14,14,14); q.fillStyle='rgba(60,30,20,.3)'; q.fillRect(-7,19,14,5); q.fillStyle=sk; q.beginPath(); q.ellipse(0,2,16,20,0,0,7); q.fill(); for(const e of [-1,1]){ q.beginPath(); q.ellipse(e*16,3,3,5,0,0,7); q.fill(); }
        const hr=R()<.16?'#8c8880':R()<.3?'#4a4642':'#1c1917'; q.fillStyle=hr; q.beginPath(); if(f){ q.moveTo(-19,16); q.bezierCurveTo(-25,-26,25,-26,19,16); q.quadraticCurveTo(15,8,14,-4); q.quadraticCurveTo(0,-12,-14,-4); q.quadraticCurveTo(-15,8,-19,16); } else { q.moveTo(-16.5,1); q.bezierCurveTo(-21,-25,21,-25,16.5,1); q.quadraticCurveTo(13,-9,5,-10); q.quadraticCurveTo(-8,-13,-13,-7); q.quadraticCurveTo(-15,-4,-16.5,1); } q.fill();
        q.fillStyle='rgba(40,22,16,.75)'; for(const e of [-1,1]){ q.fillRect(e*6-2.4,1,4.8,1.8); q.fillRect(e*6-3.4,-3.5,6.8,1.3); } q.fillStyle='rgba(120,60,46,.65)'; q.fillRect(-4,12.5,8,1.6); q.fillStyle='rgba(90,50,34,.28)'; q.fillRect(-1,3,2,6); q.fillStyle='rgba(60,30,18,.16)'; q.beginPath(); q.ellipse(7,4,8,17,0,0,7); q.fill();
        if(R()<.34){ q.strokeStyle='rgba(30,26,24,.85)'; q.lineWidth=1.2; for(const e of [-1,1]) q.strokeRect(e*6.4-4.6,-1.2,9.2,6.4); }
        if(sit){ q.fillStyle=f?c:'#24262c'; q.fillRect(-36,140,72,54); q.fillStyle=f?sk:'#1c1d22'; q.fillRect(-28,190,20,56); q.fillRect(8,190,20,56); q.fillStyle='#0e0d0c'; q.fillRect(-30,240,24,10); q.fillRect(6,240,24,10); q.fillStyle=sk; for(const e of [-1,1]){ q.beginPath(); q.ellipse(e*18,140,9,6,0,0,7); q.fill(); } }
        q.restore(); };
      for(let r=0;r<4;r++){ const n=47+(r%2), k=.86+r*.035, y=296+r*82; if(r) { q.fillStyle='rgba(20,18,16,.10)'; q.fillRect(0,y-10,w,80); } for(let i=0;i<n;i++) one(110+(i+.5)*(w-220)/n,y,k,0); }
      for(let i=0;i<35;i++) one(120+(i+.5)*(w-240)/35,632,1.04,1);
      q.fillStyle='rgba(196,150,96,.10)'; q.fillRect(0,0,w,ph); { const v=q.createRadialGradient(w/2,ph/2,ph*.7,w/2,ph/2,w*.62); v.addColorStop(0,'rgba(0,0,0,0)'); v.addColorStop(1,'rgba(30,18,10,.3)'); q.fillStyle=v; q.fillRect(0,0,w,ph); } q.restore();
      q.fillStyle='#3a2f26'; q.textAlign='center'; q.textBaseline='middle'; q.font='600 42px '+SERIF; q.fillText(NT('nt.photo',0)+'　　'+NT('nt.photo',1),w/2,h-41); });
    const g=wall(-1,SX); frame(g,1.7,.62,0,2.2,PH); }

  /* ---- two frosted-glass pendants, off the axis so nothing crosses the view of the Buddha */
  const LP=[]; for(const s of [-1,1]){ const z=ZC+s*2.3, g=grp(XC,z), y=2.75, top=roof(XC)-.05, gm=new THREE.MeshStandardMaterial({color:0xf6ead2,emissive:0xffd9a0,emissiveIntensity:.5,roughness:.6,side:THREE.DoubleSide});
    C(.006,.006,top-y,brass,0,(top+y)/2,0,g,8); C(.035,.06,.08,brass,0,y+.03,0,g,20); L([[.06,0],[.14,-.03],[.22,-.09],[.255,-.17],[.23,-.245],[.14,-.29],[0,-.305]],gm,0,y,0,g,36);
    const light=new THREE.PointLight(0xffe2bc,0,8,1.65); light.position.set(XC,y-.42,z); light.userData.lbl='吊燈'; scene.add(light); const f={light,power:7,on:true}; fixtures.push(f); LP.push({f,gm}); }
  ZL_ANIM.push(()=>{ for(const gm of PLAMP) gm.emissiveIntensity=.1+.9*Number(lightLevel.value)/100; for(const {f,gm} of LP) gm.emissiveIntensity=.12+.75*Number(lightLevel.value)/100; });

  /* ---- 觀音棕竹: the two garden corners, and either side of the way to the 佛堂 */
  function palm(x,z,H,seed){ const g=grp(x,z,0,floorY(x,z)), R=rnd(seed*97+3); L([[0,0],[.13,0],[.17,.06],[.2,.26],[.215,.3],[.195,.3],[.185,.25]],m(0x5c6a62,.3),0,0,0,g,28); C(.183,.183,.02,m(0x3b2f24,1),0,.25,0,g,24);
    const pos=[], idx=[], UP=new THREE.Vector3(0,1,0), stem=m(0x6a5a38,.9);
    const blade=(p,d,len,w)=>{ const sd=new THREE.Vector3().crossVectors(d,UP).normalize().multiplyScalar(w), n=pos.length/3, a=p.clone().addScaledVector(d,len*.12), b=p.clone().addScaledVector(d,len*.6).add(new THREE.Vector3(0,-len*.05,0)), t=p.clone().addScaledVector(d,len).add(new THREE.Vector3(0,-len*.24,0));
      for(const v of [a.clone().addScaledVector(sd,-.55),a.clone().addScaledVector(sd,.55),b.clone().sub(sd),b.clone().add(sd),t.clone().addScaledVector(sd,-.45),t.clone().addScaledVector(sd,.45)]) pos.push(v.x,v.y,v.z); idx.push(n,n+2,n+1,n+1,n+2,n+3,n+2,n+4,n+3,n+3,n+4,n+5); };
    for(let k=0;k<8;k++){ const a=k*2.4, r=.03+R()*.09, h=H*(.45+.55*R()), lx=Math.cos(a)*(r+.09), lz=Math.sin(a)*(r+.09); tube([[Math.cos(a)*r,.25,Math.sin(a)*r],[lx*.8,.25+(h-.25)*.5,lz*.8],[lx,h,lz]],.009,stem,g,8,5);
      for(let f=0;f<6;f++){ const fa=a+f*1.7+R()*.6, yy=h-f*.14, el=.35+R()*.4, dir=new THREE.Vector3(Math.cos(fa)*Math.cos(el),Math.sin(el),Math.sin(fa)*Math.cos(el)), hub=new THREE.Vector3(lx*(yy/h),yy,lz*(yy/h)).addScaledVector(dir,.13+R()*.05);
        for(let b=0;b<7;b++){ const t=(b-3)*.36, d=dir.clone().applyAxisAngle(UP,t); d.y=dir.y*.55*(1-Math.abs(b-3)*.12); d.normalize(); blade(hub,d,.24+R()*.06,.021); } } }
    const q=new THREE.BufferGeometry(); q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); q.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2)); q.setIndex(idx); q.computeVertexNormals(); g.add(sh(new THREE.Mesh(q,m(0x4a6340,.7,{side:THREE.DoubleSide})))); OB(x-.22,x+.22,z-.22,z+.22); }
  for(const [x,z,H] of [[X1-.42,7.75,1.6],[X1-.42,Z1-.5,1.75],[X0+.4,ZC-1.85,1.45]]) palm(x,z,H,Math.round(x*3+z));

  /* ---- leaves of the garden that reach through the wall into this hall: the same cut 18i makes for the east rooms, with this hall's bounds */
  scene.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.position.lengthSq()||!o.geometry.attributes.position||o.geometry.attributes.position.count<200) return; const ge=o.geometry; if(!ge.boundingBox) ge.computeBoundingBox(); const b=ge.boundingBox;
    if(!(b.min.x>11&&b.min.x<13.95&&b.max.x>14.3&&b.max.x<27.5&&b.max.z>4.4&&b.min.z<15.2)) return; const p=ge.attributes.position, I=ge.index, n=I?I.count:p.count, out=[]; for(let i=0;i<n;i+=3){ const a=I?I.getX(i):i, c=I?I.getX(i+1):i+1, d=I?I.getX(i+2):i+2, y=(p.getY(a)+p.getY(c)+p.getY(d))/3; if(Math.min(p.getX(a),p.getX(c),p.getX(d))>13.86||y>roof(p.getX(a))+.2) out.push(a,c,d); } if(out.length<n) ge.setIndex(out); });
  // the same for the garden's plants that stand in groups of their own: whatever belongs outside (its middle is past the wall) loses the leaves that come in
  { const v=new THREE.Vector3(), b=new THREE.Box3(); scene.updateMatrixWorld(true); scene.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.geometry.attributes.position||o.geometry.attributes.position.count<200) return; let ge=o.geometry; if(!ge.boundingBox) ge.computeBoundingBox(); b.copy(ge.boundingBox).applyMatrix4(o.matrixWorld);
    if(!(b.min.x<13.8&&b.max.x>14.3&&b.min.x+b.max.x>28&&b.max.x<27.5&&b.max.z>4.4&&b.min.z<15.2&&b.max.y<9)) return; const p=ge.attributes.position, I=ge.index, n=I?I.count:p.count, out=[], X=i=>v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
    for(let i=0;i<n;i+=3){ let mx=9e9, y=0; const t=[0,1,2].map(k=>I?I.getX(i+k):i+k); for(const k of t){ X(k); mx=Math.min(mx,v.x); y+=v.y/3; } if(mx>13.86||y>roof(mx)+.2) out.push(...t); } if(out.length<n){ ge=o.geometry=ge.clone(); ge.setIndex(out); } }); }
  // the old pine of the 第三進, whose lowest pads reach through the other wall
  if(PINE&&PINE.userData.foliage){ const f=PINE.userData.foliage, M4=new THREE.Matrix4(), v=new THREE.Vector3(), q=new THREE.Quaternion(), c=new THREE.Vector3(); PINE.updateMatrixWorld(true);
    for(let i=0;i<f.count;i++){ f.getMatrixAt(i,M4); M4.decompose(v,q,c); const w=v.clone().applyMatrix4(f.matrixWorld); if(w.x+c.x*.8>5.45&&w.y<3.75){ c.setScalar(0); M4.compose(v,q,c); f.setMatrixAt(i,M4); } } f.instanceMatrix.needsUpdate=true; }

  /* ---- what one can sit on and what one can ask about (undrawn boxes, as in 18j) */
  { const HITM=new THREE.MeshBasicMaterial({visible:false}), hit=(w,h,d,x,y,z,u)=>{ const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),HITM); o.position.set(x,y,z); o.userData=u; scene.add(o); pickables.push(o); };
    const kind=(nm,st,o)=>Object.assign({front:true,status:()=>NT('nt.status',st),get label(){ return NT(nm,0); },get hello(){ return NT(nm,1); }},o);
    SEAT_KIND.ntsofa=kind('nt.seat',0,{eye:1.12,pitch:-.04,sink:-.42}); SEAT_KIND.ntbench=kind('nt.bench',1,{eye:1.16+PH,pitch:-.2,sink:-.42+PH});
    // facing as a seat's yaw: 0 = −z, π/2 = −x; ap: where one stands before sitting down
    const sit=(k,nm,x,z,yaw,ap,w,h,d)=>{ const si=addSeat(x,z,yaw,k); Object.defineProperty(SEATS[si],'name',{get:()=>NT(nm,0)}); SEATS[si].ap={x:ap[0],z:ap[1]}; hit(w,h,d,x,h/2,z,{type:'seat',si,aim:()=>NT(nm,0)}); };
    for(const k of [-1,0,1]) sit('ntsofa','nt.seat',13.36,12.77+k*.6,Math.PI/2,[12.75,12.77+k*.6],.7,.84,.58);
    for(const x of [12.07,11.22]) for(const e of [-1,1]) sit('ntsofa','nt.seat',x,12.77+e*1.22,e>0?0:Math.PI,[x,12.77+e*.64],.72,.84,.7);
    sit('ntbench','nt.bench',PIX,PIZ+.42,0,[PIX,PIZ+.85],.8,.52+2*PH,.4);
    const N=(t,w,h,d,x,y,z)=>hit(w,h,d,x,y,z,{type:t}); N('ntplaquew',.14,.66,1.96,X0+.14,3.3,ZC+2.97); N('ntplaquee',.14,.66,1.96,X0+.14,3.3,ZC-2.97);
    N('ntchest',2.7,1.4,.52,7.17,.72,Z0+.28); N('nttea',2.7,.5,.32,7.17,1.67,Z0+.2); N('ntcounter',2.66,.3,.5,7.17,1.02,Z0+.012+1.932+.27);
    N('ntnanguan',1.9,1.05,2.3,CX,.55+DH,CZ); N('ntbanner',.06,.95,1.5,X0+.06,2.36,CZ); N('ntsoc',.2,1.6,.74,6.12,1.85+DH,CZ+1.12); N('ntsoc',.56,1.5,.56,6.13,1.85+DH,CZ-1.14);
    N('ntmen',2.4,.9,.16,7.17,2.55,Z0+.09); N('ntwomen',2.4,.9,.16,7.17,2.55,Z1-.09); N('ntmap',1.4,.95,.06,SX,1.95,Z1-.05); N('ntpole',.4,2.9,.16,SX-1.39,1.5,Z1-.1); N('ntpole',.36,.6,.12,SX+1.02,1.9,Z1-.08);
    N('ntcoat',.2,1.75,.9,X1-.12,2.0,12.77); N('nttools',.12,1.3,1.6,X1-.08,2.11,6.85); N('ntplaquesw',.14,.66,1.96,X1-.14,3.3,ZC+2.97); N('ntplaquese',.14,.66,1.96,X1-.14,3.3,ZC-2.97); N('ntphoto',1.8,.72,.06,SX,2.2,Z0+.05); N('ntfamily',.06,.78,1.3,X0+.05,1.72,ZC-2.97); N('ntpiano',1.5,1.0,1.9,PIX,.52+PH,PIZ-.93); N('ntalbum',.6,.12,.84,11.84,.48,12.77); N('ntoven',.76,1.52,.76,8.2,.8,17.6); }
}
// {% endraw %}

// {% raw %}
/* ================= 前埕：抽水器、曬柑仔、下午的豆漿、麻糬 =================
   大門進來的石磚地：右手邊靠矮牆一座手壓抽水器（點了會出水），外面圍一圈紅磚矮邊，可以蹲著洗東西；兩廂的山牆下，鴻師早上把八個柑仔端出來放在地上曬，近午翻一次，傍晚收。
   When: all from the back office, plan.huo (曬柑仔、翻柑仔、收柑仔、洗菜、磨豆漿、搗麻糬) and plan.cai (翻麻糬); what is dried: dry.items
   (every name in the list is known here or shown as dried greens), eight a day in turn; 麻糬 every mochi.every days. Nothing is put out in the rain; what is out when it starts is fetched in: 18r-rain.js.
   What lies there follows from the clock, so everybody sees the same; 鴻師 only carries what the clock says. */
{ for(const [key,title,body] of [
    ['ypump','手壓抽水器','綠漆的鑄鐵泵，長長的壓桿一上一下，地下水就上來了。紅磚砌的矮邊把水圍在裡面，蹲下來洗菜、洗手都方便。'],
    ['ydry1','高麗菜乾','高麗菜盛產時切開曬軟，抹鹽再曬。煮湯很甜。'],['ydry2','蘿蔔乾','白蘿蔔切條，曬了又醃、醃了又曬，就是菜脯。'],
    ['ydry3','花生','帶殼洗淨曬乾，搖起來會響才收。'],['ydry4','筍乾','桂竹筍煮過、壓平，曬成淺褐色的片。'],
    ['ydry5','香菇','太陽曬過的香菇，香氣比烘的足。'],['ydry6','梅乾菜','芥菜醃過再曬，顏色越曬越深。'],
    ['ydry7','龍眼乾','帶殼曬乾，剝開是一粒深褐色的果肉。'],['ydry8','柿餅','柿子削皮，一天捏一次，曬到表面起白霜。'],
    ['ydry9','黑豆','曬乾收進甕裡，拿來做蔭油，也燉湯。'],['ydry10','冬瓜片','冬瓜切薄片曬乾，煮茶煮湯都好。'],
    ['ydry11','愛玉籽','愛玉果翻過來曬，籽刮下來洗成愛玉。'],['ydry12','陳皮','橘子皮曬乾放著，越陳越香。'],
    ['ydry13','辣椒','一條一條攤開，曬到透亮，磨成辣椒粉。'],['ydry14','菜豆乾','菜豆燙過，掛著、攤著都能曬，滷起來很吸汁。']]) if(!VRT[key]||!String(VRT[key].body||'').trim()) VRT[key]={key,title,body};
  for(const [k,v] of [['act.pump',['壓幾下，地下水就上來了。','抽水']],['dry.items',['高麗菜乾、蘿蔔乾、花生、筍乾、香菇、梅乾菜、龍眼乾、柿餅、黑豆、冬瓜片、愛玉籽、陳皮、辣椒、菜豆乾','']],['mochi.every',['3','']]]) if(!NPC_TXT[k]) NPC_TXT[k]=v; }
const FRONTYARD=(()=>{
  const V=THREE.Vector3, up=new V(0,1,0), sm=THREE.MathUtils.smoothstep, huo=NPC.huo, cai=NPC.cai, MT=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,side:THREE.DoubleSide});
  const dyn=o=>{ NPC_DYN.push(o); return o; }, near=(x,z,r)=>Math.hypot(ME.x-x,ME.z-z)<r;
  const CY=new THREE.CylinderGeometry(1,1,1,14), CN=new THREE.CylinderGeometry(.82,1,1,14), BX=new THREE.BoxGeometry(1,1,1), LS=new THREE.SphereGeometry(1,6,4);

  // ------------------------------------------------------------ the pump, by the low wall to the right of the gate
  const PU={x:52.3,z:5.2,y:1.13,L:.8,at:{x:51.66,z:5.98},f:{x:53,z:5.98},until:0,ph:0,wet:0}, SP={z:PU.z-.4,y:.76}, WA={x0:50.6,x1:53,z0:3.3,z1:6.65}, KW=.12, KH=.16, WT={x:51.45,z:4.45,at:{x:51.45,z:5.12}}, G=0x3f8f3c, GD=0x2c6a2c, RU=0x7a4a28;
  { const k=DISH.maker(311), {x,z}=PU; const cyl=(c,X,Y,Z,r,h,o={})=>k.put(o.cn?CN:CY,c,X,Y,Z,r,h,o.rz??r,o.rx||0,0,o.rot||0,o.c2,o.t,.03);
    // a washing place in red brick: a floor, a kerb on three sides (the low wall is the fourth) that keeps the water in, a drain in the corner
    const RB=[0x8e5140,0x82493a,0x9a5c48,0x764234,0x8a5644], brick=(X,Y,Z,a,b,d,wet=0)=>k.put(BX,new THREE.Color(RB[Math.floor(k.rnd()*5)]).multiplyScalar(1-.42*wet),X,Y,Z,a,b,d), {x0,x1,z0,z1}=WA;
    k.put(BX,0x6d625a,(x0+x1)/2,.01,(z0+z1)/2,x1-x0,.03,z1-z0); const bl=.25, bw=.125, nx=Math.ceil((x1-x0)/bl)+1, nz=Math.round((z1-z0)/bw);
    for(let j=0;j<nz;j++) for(let i=0;i<nx;i++){ let a=x0+(i-(j%2)*.5)*bl, b=a+bl; a=Math.max(a,x0); b=Math.min(b,x1); if(b-a<.03) continue; const X=(a+b)/2, Z=z0+(j+.5)*bw; brick(X,.0155,Z,b-a-.01,.03,bw-.01,Math.max(0,1-Math.hypot(X-x,(Z-SP.z)*.8)/1.15)); }
    const kerb=(a,b,f)=>{ const n=Math.round((b-a)/.074); for(let i=0;i<n;i++) f(a+(i+.5)*(b-a)/n,(b-a)/n-.008); };
    k.put(BX,0x6d625a,x0+KW/2,KH/2-.004,(z0+z1)/2,KW-.012,KH-.008,z1-z0-.01); for(const Z of [z0+KW/2,z1-KW/2]) k.put(BX,0x6d625a,(x0+x1)/2,KH/2-.004,Z,x1-x0-.01,KH-.008,KW-.012);
    kerb(z0,z1,(c,w)=>brick(x0+KW/2,KH/2,c,KW,KH,w)); for(const Z of [z0+KW/2,z1-KW/2]) kerb(x0+KW,x1,(c,w)=>brick(c,KH/2,Z,w,KH,KW));
    const dx=x1-.2, dz=z0+KW+.17; k.put(BX,0x141312,dx,.031,dz,.2,.003,.2); for(let i=0;i<5;i++) k.put(BX,0x4e4a46,dx-.08+i*.04,.035,dz,.014,.008,.2); for(const q of [-.1,.1]) k.put(BX,0x4e4a46,dx,.035,dz+q,.21,.008,.014);
    // the base, laid in courses
    k.put(BX,0x7a6e64,x,.222,z,.476,.4,.476); for(let c=0;c<6;c++){ const Y=.063+c*.0665, o=c%2; for(const sd of [-1,1]) for(const h of [-1,1]){ const L=.24, off=h*.125; if(o){ brick(x+off,Y,z+sd*.19,L,.058,.12); brick(x+sd*.19,Y,z+h*.0625,.12,.058,.118); } else { brick(x+sd*.19,Y,z+off,.12,.058,L); brick(x+h*.0625,Y,z+sd*.19,.118,.058,.12); } } }
    // a wooden tub to wash things in, with greens in the water, and a sieve for what is done
    { const X=WT.x, Z=WT.z; k.sheet(41,2,(u,v)=>{ const a=u*Math.PI*2, q=.27+.03*v; return [X+Math.cos(a)*q,.03+.17*v,Z+Math.sin(a)*q]; },u=>new THREE.Color(Math.floor(u*40)%2?0xa87a48:0x94683a),true); k.sheet(41,2,(u,v)=>{ const a=u*Math.PI*2, q=.255+.03*v; return [X+Math.cos(a)*q,.03+.17*v,Z+Math.sin(a)*q]; },()=>new THREE.Color(0x7a5530));
      for(const y of [.065,.165]){ const q=.273+.03*(y-.03)/.17; k.tube([...Array(33)].map((_,i)=>[X+Math.cos(i*Math.PI/16)*q,y,Z+Math.sin(i*Math.PI/16)*q]),.006,0x4a4038,0x4a4038,4); } k.tube([...Array(33)].map((_,i)=>[X+Math.cos(i*Math.PI/16)*.293,.2,Z+Math.sin(i*Math.PI/16)*.293]),.009,0xa87a48,0xa87a48,5);
      cyl(0x5f8794,X,.12,Z,.272,.004); for(let i=0;i<13;i++){ const a=k.rnd()*6.28, q=.19*Math.sqrt(k.rnd()); k.leaf([0x4f8f3a,0x6aa848,0x3f7a30][i%3],0xe6eed0,X+Math.cos(a)*q,.128,Z+Math.sin(a)*q,.15,.05,k.rnd()*6,.9,.5,.02); }
      const X2=X-.02, Z2=Z-.52; k.sheet(33,3,(u,v)=>{ const a=u*Math.PI*2, q=.2*v; return [X2+Math.cos(a)*q,.036+(v>.9?.045:0),Z2+Math.sin(a)*q]; },(u,v)=>new THREE.Color(Math.floor(u*32+v*2)%2?0xc49a58:0xad8244)); k.tube([...Array(25)].map((_,i)=>[X2+Math.cos(i*Math.PI/12)*.2,.082,Z2+Math.sin(i*Math.PI/12)*.2]),.008,0x9a7038,0x9a7038,5); for(let i=0;i<9;i++){ const a=k.rnd()*6.28, q=.1*Math.sqrt(k.rnd()); k.leaf([0x5a9a42,0x74b050][i%2],0xeef2dc,X2+Math.cos(a)*q,.06+i*.004,Z2+Math.sin(a)*q,.14,.05,k.rnd()*6,.8,.4,.03); } }
    // cast iron: foot, barrel with its bands, the wide head, the bent spout, the fork that carries the lever
    k.put(BX,RU,x,.435,z,.27,.02,.27); cyl(RU,x,.455,z,.105,.03); for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) cyl(0x4a3020,x+a*.105,.452,z+b*.105,.013,.025);
    cyl(G,x,.63,z,.074,.33,{c2:RU,t:(X,Y)=>Math.max(0,-Y*2-.55)*1.6}); for(const y of [.49,.57,.65,.73]) cyl(GD,x,y,z,.08,.012); cyl(G,x,.8,z,.098,.03); cyl(G,x,.89,z,.092,.16); cyl(GD,x,.975,z,.1,.022); cyl(G,x,1.0,z,.06,.04,{cn:1});
    k.tube([[x,.86,z-.07],[x,.865,z-.13],[x,.86,z-.17]],.04,G,G,10); k.tube([[x,1.03,z-.225],[x,.99,z-.19],[x,.92,z-.175],[x,.84,z-.175],[x,.79,z-.19],[x,.765,z-.25],[x,.76,z-.33],[x,.757,z-.4]],.043,G,GD,12); cyl(GD,x,.93,z-.175,.052,.018); cyl(GD,x,.83,z-.175,.052,.018);
    for(const s of [-1,1]) k.tube([[x+s*.055,.985,z],[x+s*.075,1.08,z],[x+s*.05,1.2,z],[x+s*.052,1.32,z],[x+s*.03,1.36,z]],.013,G,G,7); cyl(GD,x,1.35,z,.02,.09,{rot:Math.PI/2}); cyl(RU,x,PU.y,z+.09,.014,.15,{rot:Math.PI/2}); for(const s of [-1,1]) k.tube([[x+s*.05,.99,z+.03],[x+s*.05,1.06,z+.07],[x+s*.045,PU.y,z+.09]],.013,G,G,7);
    // the pail, its hoops, a gourd ladle hung on its rim
    k.sheet(23,2,(u,v)=>{ const a=u*Math.PI*2, r=.125+.03*v; return [x+Math.cos(a)*r,.03+.27*v,SP.z+Math.sin(a)*r]; },(u)=>new THREE.Color(Math.floor(u*22)%2?0xa87a48:0x966a3c),true); cyl(0x6a4a2c,x,.05,SP.z,.125,.01); for(const y of [.09,.24]){ const r=.128+.03*(y-.03)/.27; k.tube([...Array(25)].map((_,i)=>[x+Math.cos(i*Math.PI/12)*r,y,SP.z+Math.sin(i*Math.PI/12)*r]),.006,0x4a4038,0x4a4038,4); }
    k.put(new THREE.SphereGeometry(1,12,6,0,Math.PI*2,Math.PI/2,Math.PI/2),0xc99a50,x-.32,.1,SP.z+.12,.075,.07,.075); k.tube([[x-.38,.1,SP.z+.16],[x-.46,.12,SP.z+.21],[x-.54,.115,SP.z+.26]],.012,0xc99a50,0xa87a38,6);
    const m=dyn(new THREE.Mesh(k.done(),MT)); m.castShadow=m.receiveShadow=true; m.userData={type:'pump',aim:()=>NT('act.pump',1)}; scene.add(m); pickables.push(m); OB(x-.24,x+.24,z-.3,z+.26); OB(x-.17,x+.17,SP.z-.17,SP.z+.17); OB(WT.x-.28,WT.x+.28,WT.z-.28,WT.z+.28); DAIS.push({x0:WA.x0,x1:WA.x0+KW,z0:WA.z0,z1:WA.z1,h:KH},{x0:WA.x0,x1:WA.x1,z0:WA.z0,z1:WA.z0+KW,h:KH},{x0:WA.x0,x1:WA.x1,z0:WA.z1-KW,z1:WA.z1,h:KH},{x0:WA.x0+KW,x1:WA.x1,z0:WA.z0+KW,z1:WA.z1-KW,h:.03});
    { const wet=dyn(new THREE.Mesh(new THREE.CircleGeometry(1,32),new THREE.MeshStandardMaterial({color:0x2a1a14,roughness:.04,transparent:true,opacity:.3,depthWrite:false}))); wet.rotation.x=-Math.PI/2; wet.position.set(x-.02,.0325,SP.z-.35); wet.scale.set(.6,.85,1); wet.receiveShadow=true; wet.raycast=()=>{}; scene.add(wet); }
    // the lever: a green socket on the pin, a long grey pipe; the rod goes up and down with it
    const h=DISH.maker(5); h.tube([[0,0,-.12],[0,.012,0],[0,0,.16]],.02,G,G,8); h.tube([[0,0,.12],[0,0,PU.L]],.0145,0xa4a7aa,0x8d9094,8); h.put(CY,0x4a4c50,0,0,PU.L+.0,.017,.03,.017,Math.PI/2,0,0); const lv=PU.lv=dyn(new THREE.Mesh(h.done(),MT)); lv.position.set(x,PU.y,z+.09); lv.castShadow=true; lv.userData=m.userData; scene.add(lv); pickables.push(lv);
    const rod=PU.rod=dyn(new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,.3,8),new THREE.MeshStandardMaterial({color:0x8a8c8e,roughness:.4,metalness:.6}))); rod.position.set(x,1.12,z); scene.add(rod);
    const wm=new THREE.MeshStandardMaterial({color:0xd6ecf4,roughness:.06,transparent:true,opacity:.62,emissive:0x7a98a8,emissiveIntensity:.2}); const st=PU.st=dyn(new THREE.Mesh(new THREE.CylinderGeometry(.021,.013,1,10,1,true),wm)); st.position.set(x,.5,SP.z-.02); st.visible=false; scene.add(st);
    const pw=PU.pw=dyn(new THREE.Mesh(new THREE.CircleGeometry(.14,20),new THREE.MeshStandardMaterial({color:0x6f98a6,roughness:.05,transparent:true,opacity:.85}))); pw.rotation.x=-Math.PI/2; pw.position.set(x,.14,SP.z); scene.add(pw);
    const dr=PU.dr=dyn(new THREE.InstancedMesh(new THREE.SphereGeometry(.006,5,4),wm,14)); dr.frustumCulled=false; dr.visible=false; dr.raycast=()=>{}; scene.add(dr); ACTION_TYPES.add('pump'); }
  window.__pumpAct=()=>{ PU.until=Date.now()+7000; toast(NT('act.pump')); };
  const pumping=()=>huo.act==='pump'&&huo.g.visible, stroke=()=>.5-.5*Math.cos(PU.ph*Math.PI*2);

  // ------------------------------------------------------------ the 柑仔, flat on the paving
  const KR=.36, RY=0, SPOT=[14.75,15.65,16.55,17.45,18.35,.35,-.55,-1.45].map(z=>({x:47.5,z,at:{x:48.12,z},f:{x:47,z}}));
  const col=h=>new THREE.Color(h);
  function basket(k){ // a flat tray of woven strips with a bound rim
    const n=22, s=KR*2/n, A=[0xb98e4c,0x9c7236].map(col); for(let i=0;i<n;i++) for(let j=0;j<n;j++){ const X=(i+.5)*s-KR, Z=(j+.5)*s-KR; if(Math.hypot(X,Z)>KR+.004) continue; const o=(i+j)%2, b=k.P.length/3, y=.006+o*.002, w=s*.5; for(const [a,c] of [[-1,-1],[1,-1],[1,1],[-1,1]]){ const px=X+a*w, pz=Z+c*w, q0=Math.min(1,(KR-.018)/Math.hypot(px,pz)); k.P.push(px*q0,y,pz*q0); k.N.push(0,1,0); const q=A[o]; k.C.push(q.r,q.g,q.b); } k.I.push(b,b+2,b+1,b,b+3,b+2); }
    k.sheet(37,3,(u,v)=>{ const a=u*Math.PI*2, r=KR-.02+.03*v; return [Math.cos(a)*r,.004+.045*v*v,Math.sin(a)*r]; },(u,v)=>col(Math.floor(u*36)%2?0xc49a58:0xad8244)); const ring=(r,y,t,c)=>k.tube([...Array(33)].map((_,i)=>[Math.cos(i*Math.PI/16)*r,y,Math.sin(i*Math.PI/16)*r]),t,c,c,5); ring(KR+.01,.05,.009,0x9a7038); ring(KR,.03,.006,0xb98c4a); }
  const pile=(k,n,f,h=.012,r=KR-.05)=>k.pile(n,r,.012,h,f), bit=(k,c,x,y,z,a,b,d,c2,t)=>k.put(LS,c,x,y,z,a,b,d,k.rr(-.3,.3),k.rnd()*6,0,c2,t);
  const DRY=[ [/高麗菜/,1,k=>pile(k,78,(x,y,z,i)=>k.leaf([0xd9c987,0xc7b267,0xb9b061,0xe3d8a0][i%4],0xefe6bd,x,y+.018,z,.1,.036,k.rnd()*6,1.6,.7,.12))],
    [/蘿蔔|菜脯/,2,k=>pile(k,130,(x,y,z,i)=>k.shred([0xe6c078,0xd9a95a,0xf0d79c][i%3],x,y+.006,z,.085,.0075,0xc98f42))],
    [/花生/,3,k=>pile(k,120,(x,y,z,i)=>{ const a=k.rnd()*6, c=[0xd2a468,0xc6935a,0xdcb47c][i%3], X=Math.cos(a)*.0125, Z=-Math.sin(a)*.0125; for(const s of [-1,1]) k.put(LS,c,x+X*s,y+.01,z+Z*s,.017,.012,.012,0,a,0,0xa87848,(q,Y)=>-Y); },.02)],
    [/筍/,4,k=>pile(k,70,(x,y,z,i)=>k.ribbon([0xd8b878,0xc79f5a,0xe6cc92][i%3],x,y+.002,z,.12,.03,0xb98a48,.005))],
    [/香菇|菇/,5,k=>pile(k,48,(x,y,z,i)=>k.cap([0x5a3a22,0x6e4a2c,0x4a2e1c][i%3],x,y+.012,z,k.rr(.024,.034),i%3===0),.006)],
    [/梅乾|梅菜|福菜|芥菜/,6,k=>pile(k,95,(x,y,z,i)=>k.leaf([0x4a3a1c,0x5c4a22,0x3a2c16,0x6a5a2c][i%4],0x84703a,x,y+.006,z,.1,.022,k.rnd()*6,1.2,.8,.1))],
    [/龍眼|桂圓/,7,k=>pile(k,130,(x,y,z,i)=>bit(k,[0x9a6a38,0x8a5a2e,0xac7c46][i%3],x,y+.014,z,.0185,.018,.0185,0x6a4422,(X,Y)=>-Y),.014)],
    [/柿/,8,k=>pile(k,32,(x,y,z,i)=>{ k.put(new THREE.SphereGeometry(1,11,6),[0xc85a10,0xb64a0c,0xd26c1c][i%3],x,y+.014,z,.037,.015,.037,0,k.rnd()*6,0,0xf0b888,(X,Y,Z)=>Math.max(0,Math.sin(X*7+i)*Math.cos((Z||0)*6+i*2))*.55); k.put(LS,0x8a5a2c,x,y+.027,z,.006,.003,.006); },.004)],
    [/黑豆|豆豉|蔭/,9,k=>{ k.mound(0x1c1a20,KR-.06,.01,.012,0x2a2630); pile(k,230,(x,y,z,i)=>bit(k,[0x1a181e,0x26222c,0x302a34][i%3],x,y+.008,z,.0115,.0095,.0095,0x5a5464,(X,Y)=>Math.max(0,Y-.6)),.016); }],
    [/冬瓜|瓜片|苦瓜/,10,k=>pile(k,64,(x,y,z,i)=>k.slice(0x9ab07a,[0xf0ead0,0xe6dcb8,0xf6f1de][i%3],x,y+.008,z,.034,.004,.3))],
    [/愛玉/,11,k=>{ k.mound(0xc9a05a,KR-.06,.01,.01,0xb98c48); pile(k,46,(x,y,z,i)=>{ const a=k.rnd()*6; k.put(LS,[0xd2a860,0xc39650][i%2],x,y+.012,z,.036,.01,.022,0,a,0,0x8a6430,(X,Y)=>Math.max(0,.7-Math.hypot(X,Y))); }); k.specks(0xe6c88a,160,KR-.06,.024,.008,.003); }],
    [/陳皮|橘皮|柑皮/,12,k=>pile(k,88,(x,y,z,i)=>k.leaf([0xc8641c,0xa84e18,0xd87e2c,0x8f4216][i%4],0xe8c48c,x,y+.008,z,.062,.026,k.rnd()*6,4.5,.35,.1))],
    [/辣椒/,13,k=>pile(k,120,(x,y,z,i)=>{ k.shred([0xc4201a,0xa81812,0xd8362a][i%3],x,y+.008,z,.075,.0072,0x8f120e); if(i%3===0) k.put(LS,0x7a8a3a,x,y+.011,z,.005,.005,.005); })],
    [/菜豆|豇豆|四季豆/,14,k=>pile(k,130,(x,y,z,i)=>k.shred([0x7a7a34,0x66682a,0x8f8a44][i%3],x*.85,y+.006,z*.85,.15,.0048,0x5a5424))] ];
  const dayN=()=>Math.floor(Date.parse(taipeiNow().day)/864e5);
  const MESH=SPOT.map((s,i)=>{ const m=dyn(new THREE.Mesh(new THREE.BufferGeometry(),MT)); m.position.set(s.x,RY+.012,s.z); m.rotation.y=i*1.7; m.castShadow=true; m.receiveShadow=true; m.visible=false; scene.add(m); pickables.push(m); return m; });
  SPOT.forEach((s,i)=>OBST.push({get x0(){ return MESH[i].visible?s.x-KR:1e4; },get x1(){ return MESH[i].visible?s.x+KR:1e4; },z0:s.z-KR,z1:s.z+KR}));   // only in the way while it lies there
  let made='', TODAY=[]; const geos=new Map(), names=()=>String(NT('dry.items')).split(/[、,，;；\s]+/).filter(Boolean);
  function today(){ const L=names(), d=dayN(), key=d+'|'+L.join(); if(key===made||!L.length) return TODAY; made=key; const N=L.length, st=(d*5)%N, used=new Set(); TODAY=SPOT.map((_,i)=>L[(st+i)%N]);
    TODAY.forEach((nm,i)=>{ const R=DRY.find(r=>r[0].test(nm))||DRY[0], id=R[1]; used.add(id); if(!geos.has(id)){ const k=DISH.maker(1000+id*7); basket(k); R[2](k); geos.set(id,k.done()); } MESH[i].geometry=geos.get(id); MESH[i].userData={type:'ydry'+id,aim:()=>nm}; }); for(const [id,g] of geos) if(!used.has(id)){ g.dispose(); geos.delete(id); } return TODAY; }
  today();
  const win=(id,k)=>(OPLAN[id]||[]).find(e=>e.k===k), prog=(id,k)=>{ const e=win(id,k), m=taipeiNow().min+(Date.now()/1000%60)/60*0; return e&&m>=e.a&&m<e.b?(m-e.a)/(e.b-e.a):-1; };
  const S={put:-1,got:-1,day:0};
  // base: what the timetable says; IN: carried in out of the rain (18r-rain.js), until it is dry again
  const IN=new Set(), isOut=i=>!IN.has(i)&&base(i);
  function base(i){ const m=taipeiNow().min, a=win('huo','曬柑仔'), b=win('huo','收柑仔'); if(!a||!b||m<a.a||m>=b.b) return false;
    if(m<a.b){ const p=(m-a.a)/(a.b-a.a)*8, j=Math.floor(p); return i<j&&!(huo.carry==='kam'&&S.car===i)||i===j&&(S.put===i||p-j>.7&&huo.carry!=='kam'); }
    if(m>=b.a){ const p=(m-b.a)/(b.b-b.a)*8, j=7-Math.floor(p); return i<j||i===j&&S.got!==i&&p%1<.6; } return true; }
  const car=dyn(new THREE.Mesh(new THREE.BufferGeometry(),MT)); car.position.set(0,.02,-.1); car.visible=false; car.raycast=()=>{}; huo.tray.add(car);
  const stay=(n,at,f,act,ms)=>{ if(n.act===act&&Math.hypot(n.x-at.x,n.z-at.z)<.2){ n.busyUntil=Date.now()+ms; return true; } npcGo(n,at,k=>{ npcPlace(k,at); npcFace(k,f); k.act=act; k.busyUntil=Date.now()+ms; }); return true; };
  const DOOR=()=>NP.kitchenIn;
  Object.assign(TASKS,{
    曬柑仔:{when:()=>!raining(),run:n=>{ const p=Math.max(0,prog('huo','曬柑仔'))*8, j=Math.min(7,Math.floor(p)), s=SPOT[j]; if(S.put===j) return stay(n,s.at,s.f,'spread',6000);
      n.carry=null; npcGo(n,DOOR(),k=>{ k.act='load'; k.busyUntil=Date.now()+1800; k.next=()=>{ S.car=j; k.carry='kam'; npcGo(k,s.at,q=>{ npcPlace(q,s.at); npcFace(q,s.f); q.carry=null; S.put=j; S.cur=j; q.act='setdown'; q.busyUntil=Date.now()+1500; q.next=()=>{ q.act='spread'; q.busyUntil=Date.now()+6000; }; }); }; }); return true; }},
    翻柑仔:{when:()=>!raining(),run:n=>{ const j=Math.min(7,Math.floor(Math.max(0,prog('huo','翻柑仔'))*8)), s=SPOT[j]; S.cur=j; return stay(n,s.at,s.f,'spread',6000); }},
    收柑仔:{when:()=>!raining(),run:n=>{ const j=7-Math.min(7,Math.floor(Math.max(0,prog('huo','收柑仔'))*8)), s=SPOT[j]; if(S.got===j) return stay(n,DOOR(),{x:44.3,z:0},'idle',2500);
      n.carry=null; npcGo(n,s.at,k=>{ npcPlace(k,s.at); npcFace(k,s.f); S.cur=j; k.act='setdown'; k.busyUntil=Date.now()+1800; k.next=()=>{ S.got=j; S.car=j; k.carry='kam'; npcGo(k,DOOR(),q=>{ q.carry=null; q.act='unload'; q.busyUntil=Date.now()+1500; }); }; }); return true; }},
    洗菜:{when:()=>!raining(),run:n=>stay(n,WT.at,WT,'rinse',6000)},
    磨豆漿:{run:n=>millRun(n)},
    搗麻糬:{when:()=>mochiDay(),run:n=>stay(n,PO.huo,PO,'pound',6000)}, 翻麻糬:{when:()=>mochiDay(),run:n=>stay(n,PO.cai,PO,'fold',6000)} });
  for(const a of ['spread','setdown','rinse','pump','pound','fold']) D_WORK.add(a);
  // water first, then the mill: also for the morning's milk (npcPlan)
  function millRun(n){ const f=millTime(); if(f>=0&&f<.09) return stay(n,PU.at,PU.f,'pump',2000); if(n.act==='pump'){ npcGo(n,MILL.at,m=>{ m.carry=null; npcFace(m,MILL.c); m.act='mill'; m.busyUntil=Date.now()+8000; }); n.carry='pail'; return true; } return stay(n,MILL.at,MILL.c,'mill',8000); }
  window.__millRun=millRun;

  // ------------------------------------------------------------ 麻糬, in the stone mortar by the kitchen
  const PO={x:KGEAR.mortar.x,z:KGEAR.mortar.z}; PO.huo={x:PO.x,z:PO.z+.9}; PO.cai={x:PO.x-.74,z:PO.z+.12}; const mochiDay=()=>dayN()%Math.max(1,parseInt(NT('mochi.every'))||3)===0, PT=2.1, beat=()=>(Date.now()/1000/PT)%1;
  const lift=f=>f<.45?.34+.66*sm(f,0,.45):f<.52?1:f<.62?1-(f-.52)/.1:.34*sm(f,.7,.86);   // up, held, down hard, then clear of the bowl for the hands that fold
  const mo=dyn(new THREE.Mesh(new THREE.SphereGeometry(1,18,10),new THREE.MeshStandardMaterial({color:0xfbf8f0,roughness:.35}))); mo.position.set(PO.x,.43,PO.z); mo.visible=false; mo.castShadow=true; mo.raycast=()=>{}; scene.add(mo);
  const mal=new THREE.Group(); { const w=new THREE.MeshStandardMaterial({color:0xa87c4c,roughness:.7}), h=new THREE.Mesh(new THREE.CylinderGeometry(.018,.021,.8,8),w); h.rotation.x=Math.PI/2; h.position.z=-.28; mal.add(h); const b=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.27,16),w); b.position.set(0,0,-.66); mal.add(b); mal.traverse(o=>{ o.raycast=()=>{}; o.castShadow=true; }); mal.visible=false; huo.g.userData.parts.hands[0].add(mal); }
  // the pail he fetches water in
  const pail=new THREE.Group(); { const k=DISH.maker(9); k.sheet(19,2,(u,v)=>{ const a=u*Math.PI*2, q=.1+.025*v; return [Math.cos(a)*q,.22*v,Math.sin(a)*q]; },u=>new THREE.Color(Math.floor(u*18)%2?0xa87a48:0x966a3c),true); k.put(CY,0x6a4a2c,0,.01,0,.1,.01,.1); k.put(CY,0x7fa4b0,0,.16,0,.116,.004,.116); for(const y of [.05,.17]) k.tube([...Array(19)].map((_,i)=>[Math.cos(i*Math.PI/9)*(.103+.025*y/.22),y,Math.sin(i*Math.PI/9)*(.103+.025*y/.22)]),.005,0x4a4038,0x4a4038,4); k.tube([...Array(11)].map((_,i)=>[Math.cos(i*Math.PI/10)*.125,.2+Math.sin(i*Math.PI/10)*.17,0]),.007,0x8a6238,0x8a6238,6);
    const m=new THREE.Mesh(k.done(),MT); m.castShadow=true; m.raycast=()=>{}; pail.add(m); pail.visible=false; huo.g.userData.parts.hands[0].add(pail); }
  window.__kamHand=n=>{ for(const i of [0,1]) handTo(n,i,{p:[.33,1.02,-.45],n:[-.75,.65,0],g:[-.15,-.05,-1],sh:'under',pole:[.8,-1,.4]}); };
  window.__pailHand=n=>{ handTo(n,0,{p:[.27,.72,-.03],n:[-1,0,0],g:[0,-1,-.1],sh:'grip',grip:true}); handHold(n,0,pail,hv(0,.37,0),hq(0,Math.PI/2,0)); };
  const fw=n=>{ const y=n.vy??n.yaw; return new V(-Math.sin(y),0,-Math.cos(y)); }, rt=n=>{ const y=n.vy??n.yaw; return new V(Math.cos(y),0,-Math.sin(y)); };
  Object.assign(NHAND_ACT,{
    pump:n=>{ const e=new V(PU.x,PU.y,PU.z+.09), a=PU.lv.rotation.x, p=new V(0,0,PU.L-.05).applyAxisAngle(new V(1,0,0),a).add(e), r=rt(n); for(const i of [0,1]) handTo(n,i,{at:p.clone().addScaledVector(up,.035).add(new V(0,0,i?.035:-.06)),n:[-.1,-1,0],g:[-.35,-.1,-1],sh:'grip',grip:true,quick:true}); },
    spread:n=>{ const s=SPOT[S.cur??0], w=performance.now()/1000, r=rt(n), f=fw(n); for(const i of [0,1]){ const a=w*1.7+i*2.6, q=Math.max(0,Math.sin(w*2.3+i*1.8)); handTo(n,i,{at:new V(s.x,RY+.1+.05*q,s.z).addScaledVector(r,(i?1:-1)*.12+.07*Math.cos(a)).addScaledVector(f,.1*Math.sin(a)-.1),n:[-.15,-1,0],g:[-.25,-.6,-.8],sh:q>.5?'pinch':'open'}); } },
    setdown:n=>{ const s=SPOT[S.cur??0], r=rt(n), f=fw(n); for(const i of [0,1]){ const e=i?1:-1; handTo(n,i,{at:new V(s.x,.06,s.z).addScaledVector(r,e*.35).addScaledVector(f,-.06),n:[-.9,.35,0],g:[-.1,-.35,-.9],sh:'cup'}); } },
    rinse:n=>{ const w=performance.now()/1000, r=rt(n), f=fw(n), up2=sm(Math.sin(w*.8),.55,.9); for(const i of [0,1]){ const e=i?1:-1, q=Math.sin(w*4.4+i*Math.PI); handTo(n,i,{at:new V(WT.x,.15+.13*up2,WT.z).addScaledVector(r,e*(.075-.025*up2)).addScaledVector(f,.05*q*(1-up2)-.05),n:[-.8,-.5,0],g:[-.2,-.6,-.75],sh:'soft'}); } },
    pound:n=>{ const f=beat(), k=lift(f), q=f>.5&&f<.7, y=.98+.64*k, z=-.3+.06*k-.09*Math.sin(k*Math.PI), R=hq(-.34+2.0*k,0,0), d=hv(0,0,-.12-.06*k).applyQuaternion(R); handTo(n,0,{p:[.03,y,z],n:[-.95,-.15,0],g:[-.25,.55*k,-.8],sh:'grip',grip:true,quick:q,pole:[1,-.5,.1]}); handTo(n,1,{p:[-.03,y+d.y,z+d.z],n:[-.95,-.15,0],g:[-.25,.55*k,-.8],sh:'grip',grip:true,quick:q,pole:[1,-.5,.1]}); handHold(n,0,mal,hv(0,0,0),R); },
    fold:n=>{ const f=beat(), g=huo.act==='pound'?(f>.68?sm(f,.68,.8):1-sm(f,.12,.26)):.6+.4*Math.sin(performance.now()/500), r=rt(n), c=new V(PO.x,.5,PO.z), w=n.g.position; for(const i of [0,1]) handTo(n,i,{at:c.clone().addScaledVector(fw(n),-.1-.3*(1-g)).addScaledVector(r,(i?1:-1)*(.07+.05*(1-g))).addScaledVector(up,.02+.22*(1-g)+.05*Math.sin(g*Math.PI)),n:[-.5,-.8,0],g:[-.2,-.5,-.85],sh:'soft',quick:true}); } });
  const FACE={pump:()=>PU.f,spread:()=>SPOT[S.cur??0].f,setdown:()=>SPOT[S.cur??0].f,rinse:()=>WT,pound:()=>PO,fold:()=>PO};
  window.__yardPose=(n,o)=>{ const a=n.act; if(FACE[a]) npcFace(n,FACE[a]()); if(a==='pump'){ const s=stroke(); o.lean=.12+.26*s; o.headX=.2; o.y=-.05*s; n._quick=true; return true; } if(a==='spread'){ o.lean=.62; o.headX=.2; o.y=-.5; o.turn=.05*Math.sin(performance.now()/700); return true; }
    if(a==='setdown'||a==='rinse'){ o.lean=a==='rinse'?.5:.6; o.headX=.25; o.y=-.5; return true; }
    if(a==='pound'){ const f=beat(), k=lift(f); o.lean=.36-.42*k; o.headX=.3-.1*k; o.y=-.1+.07*k; n._quick=f>.5&&f<.7; return true; } if(a==='fold'){ o.lean=.62; o.headX=.2; o.y=-.3; return true; } return false; };

  // ------------------------------------------------------------ every frame
  const _m=new THREE.Matrix4(); let chk=0, sq=-1, hit=-1;
  ZL_ANIM.push(dt=>{ const w=performance.now()/1000, d=dayN(); if(S.day!==d){ S.day=d; S.put=S.got=-1; }
    if(huo.carry==='kam'&&!/柑仔$/.test(huo.task||'')) huo.carry=null; if(huo.carry==='pail'&&(huo.act==='mill'||huo.task!=='磨豆漿'&&!(millTime()>=0))) huo.carry=null; pail.visible=huo.carry==='pail'&&!huo.lie; const c=huo.carry==='kam'&&S.car!=null; if(car.visible!==c) for(const o of huo.tray.children) o.visible=c===(o===car);   // the 柑仔 in place of the tray
    car.visible=c; if(c&&car.geometry!==MESH[S.car].geometry) car.geometry=MESH[S.car].geometry;
    if((chk-=dt)<0){ chk=.3; today(); MESH.forEach((m,i)=>{ m.visible=isOut(i); }); }
    if(near(PU.x,PU.z,22)){ const on=pumping()||Date.now()<PU.until; if(on) PU.ph=(PU.ph+dt*.95)%1; else if(PU.ph>0){ PU.ph+=dt*.95; if(PU.ph>=1) PU.ph=0; } const s=stroke(); PU.wet+=((on?1:0)-PU.wet)*Math.min(1,dt*(on?.9:2.2)); PU.lv.rotation.x=-.24+.52*s; PU.rod.position.y=1.12+.05*s;
      const fl=PU.wet*(.45+.55*s), vis=PU.wet>.25; PU.st.visible=PU.dr.visible=vis; if(vis){ const top=SP.y-.03, bot=PU.pw.position.y; PU.st.scale.set(.5+fl*.7,top-bot,.5+fl*.7); PU.st.position.y=(top+bot)/2; for(let i=0;i<14;i++){ const u=(w*1.9+i*.37)%1, a=i*2.4, r=.03+.1*u; _m.makeTranslation(PU.x+Math.cos(a)*r,bot+.1*4*u*(1-u)*(.5+(i%3)*.3),SP.z+Math.sin(a)*r); PU.dr.setMatrixAt(i,_m); } PU.dr.instanceMatrix.needsUpdate=true; }
      PU.pw.position.y+=((on?.26:.15)-PU.pw.position.y)*Math.min(1,dt*(on?.12:.02)); const v=Math.max(0,1-Math.hypot(ME.x-PU.x,ME.z-PU.z)/9); const q=Math.floor(PU.ph*2); if(on&&q!==sq){ sq=q; if(v>0){ if(q) noiseBurst(.6,900,1.1,.05*v); else noiseBurst(.12,1700,14,.012*v); } } }
    { const on=huo.act==='pound'&&huo.g.visible&&!(performance.now()<huo.talk); mal.visible=on; if(KGEAR.mortar.mallet) KGEAR.mortar.mallet.visible=!on; mo.visible=on||cai.act==='fold'; if(mo.visible){ const f=beat(), p=on&&f>.6?1-sm(f,.62,.95):0; mo.scale.set(.15+.035*p,.075-.035*p,.15+.035*p); mo.rotation.y=Math.floor(Date.now()/1000/PT)*.7; const b=Math.floor(Date.now()/1000/PT); if(on&&f>.61&&hit!==b){ hit=b; const v=Math.max(0,1-Math.hypot(ME.x-PO.x,ME.z-PO.z)/10); if(v>0){ noiseBurst(.12,170,2,.22*v); noiseBurst(.07,620,2,.05*v); } } } } });
  return {PU,SPOT,S,MESH,PO,IN,base,isOut,today,stay,mochiDay}; })();
// {% endraw %}

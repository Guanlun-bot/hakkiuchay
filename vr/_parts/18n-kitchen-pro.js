// {% raw %}
/* ================= 灶腳的專業設備 =================
   Nothing here stands on the open floor: the machines are built in under the worktop of 12-kitchen-dining.js or stand on it.
   White fridge at the end of the run (french doors, a freezer drawer; the bottles inside open the list of drinks); a combi
   oven under the stove; a pull-out and a wall cupboard of dry goods; an electric steamer of six drawers and a drawer
   steamer for rice rolls; on the worktop a blender, a stand mixer and a scale; a dough sheeter at the end of the work
   table; a steel hood over the stove, a rail of order slips, bowls and sacks under the table.
   Click a door or a drawer to open it, a panel to run the machine. When a snack is ordered (18-snacks-gramophone.js) the
   machine it is made in runs by itself. What is behind a shut door is not drawn, and no lights are added: the insides glow.
   Everything is local to each visitor except the orders. KPRO.<name> holds each piece's state. */
const KPRO={};
for(const [key,title,body] of [
  ['khood','排油煙罩','不鏽鋼的排油煙罩，炒菜的油煙從這裡抽走。'],
  ['kscale','電子秤','做點心一克都不能差，麵粉、糖、水都在這裡量。'],
  ['kticket','出餐單','小穎把點的茶點寫在單子上，夾在這條軌上，鴻師照順序做。'],
  ['kbowls','調理盆與分格盤','不鏽鋼調理盆由大到小疊好，旁邊是備料的分格盤，還有麵粉和糖。'],
]) if(!VRT[key]||!String(VRT[key].body||'').trim()) VRT[key]={key,title,body};
{ const D={
  'kp.juices':['芒果汁,芭樂汁,柳橙汁,木瓜牛奶',''],'kp.cf':['腸粉',''],'kp.blend.title':['果汁機',''],'kp.blend.note':['挑一種，現打一杯。',''],
  'kp.blend.go':['水果下去了，打一下就好。','打好了，拿著喝吧。'],'kp.blend.busy':['果汁機正在打。',''],
  'kp.oven':['蒸烤箱預熱中。','蒸烤箱關掉了。'],'kp.steam':['電子蒸籠加熱中。','電子蒸籠關掉了。'],'kp.mix':['攪拌機轉起來了。','攪拌機停了。'],'kp.sheet':['壓麵機開始壓麵。','壓麵機停了。'],
  'kp.cf.go':['倒米漿、鋪料，推進去蒸。','腸粉好了，趁熱吃。'],'kp.cf.busy':['還在蒸，等一下。',''],
}; for(const e of (Array.isArray(VRD.npc)?VRD.npc:[])) if(e&&e.key&&D[e.key]) D[e.key]=[String(e.a||'').trim()||D[e.key][0],String(e.b||'').trim()||D[e.key][1]];
  Object.assign(NPC_TXT,D);
  // the names of what you can carry away
  const J=SNACKS.findIndex(s=>s[2]==='juice'), cf=SNACKS.findIndex(s=>s[2]==='cfroll'); D['kp.juices'][0].split(/[,，、]/).slice(0,4).forEach((n,i)=>{ if(n.trim()) SNACKS[J+i][0]=n.trim(); }); SNACKS[cf][0]=D['kp.cf'][0]; KPRO.J=J; KPRO.cfI=cf; }
{ const M=(c,r=.6,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r},o)), X=KIT.run.x0, XW=46.56;
  const add=(geo,m,x,y,z,p=scene,tag)=>{ const o=new THREE.Mesh(geo,m); o.position.set(x,y,z); o.castShadow=o.receiveShadow=true; p.add(o); if(tag){ o.userData=tag; pickables.push(o); } return o; };
  const B=(w,h,d,m,x,y,z,p,tag)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,p,tag), C=(a,b,h,m,x,y,z,p,seg=16,tag)=>add(new THREE.CylinderGeometry(a,b,h,seg),m,x,y,z,p,tag);
  const S=(r,m,x,y,z,p,sy=1)=>{ const o=add(new THREE.SphereGeometry(r,10,8),m,x,y,z,p); o.scale.y=sy; return o; };
  const grp=(x,y,z,p=scene)=>{ const g=new THREE.Group(); g.position.set(x,y,z); p.add(g); return g; };
  const moves=(...o)=>NPC_DYN.push(...o), T=(k,i=0)=>({type:'kpro',k,i});
  const steel=M(0xd3d7d8,.36,{metalness:.3}), steelD=M(0xa9aeb0,.42,{metalness:.3}), dark=M(0x1d1e1f,.45), black=M(0x141515,.3), rubber=M(0x34373a,.8), white=M(0xf7f6f2,.28), whiteIn=M(0xf4f6f6,.5,{emissive:0xe8f2ff,emissiveIntensity:0}),
    glass=M(0xdfe8ea,.05,{transparent:true,opacity:.28}), chrome=M(0xe0e3e4,.22,{metalness:.45}), wood=M(0xc9a676,.7), porcelain=M(0xf7f4ee,.25), dough=M(0xf1e4c4,.8);
  // an open-fronted box: back, sides, top and bottom
  const shell=(a,b,y0,y1,m,x0=X+.004,x1=XW-.03)=>{ const cx=(x0+x1)/2, w=x1-x0, t=.012; B(t,y1-y0,b-a,m,x1-t/2,(y0+y1)/2,(a+b)/2); for(const z of [a+t/2,b-t/2]) B(w,y1-y0,t,m,cx,(y0+y1)/2,z); for(const y of [y0+t/2,y1-t/2]) B(w,t,b-a,m,cx,y,(a+b)/2); };
  const bar=(len,x,y,z,p,axis='z',m=chrome)=>{ const o=C(.008,.008,len,m,x,y,z,p,8); if(axis==='z') o.rotation.x=Math.PI/2; for(const s of [-1,1]) B(.026,.01,.01,m,x+.013,y+(axis==='y'?s*(len/2-.03):0),z+(axis==='z'?s*(len/2-.03):0),p); return o; };
  // a little digital display: green figures on black, redrawn only when its text changes
  const display=(w,h,x,y,z,p=scene,tag)=>{ const cv=document.createElement('canvas'); cv.width=128; cv.height=48; const t=new THREE.CanvasTexture(cv); t.colorSpace=THREE.SRGBColorSpace; const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t})); o.rotation.y=-Math.PI/2; o.position.set(x,y,z); p.add(o); if(tag){ o.userData=tag; pickables.push(o); } moves(o);
    let was=null; const set=s=>{ if(s===was) return; was=s; const g=cv.getContext('2d'); g.fillStyle='#0b0f0d'; g.fillRect(0,0,128,48); g.fillStyle=s?'#7dffb0':'#24382d'; g.font='700 32px monospace'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(s||'--:--',64,26); t.needsUpdate=true; }; set(''); return set; };
  const lamp=(x,y,z,p=scene)=>{ const m=new THREE.MeshBasicMaterial({color:0x3a1a10}), o=new THREE.Mesh(new THREE.CircleGeometry(.007,10),m); o.rotation.y=-Math.PI/2; o.position.set(x,y,z); p.add(o); return m; };
  const sleeve=[];   // {k: 0–1 now, open, set(k)}: doors and drawers easing to where they should be
  const eased=(set,spd=5)=>{ const e={k:0,open:false,hold:0,set,spd}; sleeve.push(e); return e; };
  const seen=(e,g)=>{ const s0=e.set; e.set=k=>{ g.visible=k>.004; s0(k); }; g.visible=false; };   // drawn only while the door is not shut

  // ------------------------------------------------------------ the fridge
  { const a=2.71, b=3.97, w=b-a, H=2.02, zc=(a+b)/2, FX=X-.005, F=KPRO.fridge={}, lit=whiteIn.clone();
    shell(a,b,.06,H,lit,X,XW-.01); B(.6,.06,w-.04,rubber,X+.31,.03,zc); B(XW-X-.01,.03,w+.006,white,(X+XW-.01)/2,H+.015,zc); for(const z of [a-.003,b+.003]) B(XW-X-.01,H-.06,.008,white,(X+XW-.01)/2,(H+.06)/2,z);
    B(.56,.05,w-.02,lit,X+.29,.74,zc); B(.003,.05,w-.02,rubber,X+.003,.74,zc);
    const ins=grp(0,0,0); moves(ins); const dp=.5, sx=X+.3;
    for(const y of [1.03,1.33,1.63]){ B(dp,.008,w-.05,glass,sx,y,zc,ins); B(.012,.02,w-.05,chrome,sx-dp/2,y,zc,ins); }
    // two crispers: greens in one, roots and fruit in the other
    for(const s of [-1,1]){ const z=zc+s*w/4; B(.008,.2,w/2-.06,glass,X+.05,.88,z,ins); B(.012,.02,.16,chrome,X+.042,.95,z,ins); }
    const leaf=M(0x4f8f3a,.8), leafL=M(0xa9cf7a,.8), stem=M(0xeef0dc,.7), carrot=M(0xe07a2a,.6), radish=M(0xf4f2ea,.6), tomato=M(0xd23a2a,.4), egg=M(0xe9c9a4,.6), tofu=M(0xf6f1e2,.7), mango=M(0xf2b33a,.5), guava=M(0xa9c46a,.6);
    for(let i=0;i<3;i++){ const z=zc-w/4-.15+i*.15; S(.062,i%2?leafL:leaf,X+.2,.86,z,ins,.85); C(.03,.022,.09,stem,X+.12,.82,z,ins,8).rotation.z=1.2; }
    for(let i=0;i<4;i++){ const c=C(.02,.008,.18,i%2?carrot:radish,X+.18,.81,zc+w/4-.16+i*.06,ins,8); c.rotation.z=Math.PI/2; } for(let i=0;i<3;i++) S(.038,[tomato,guava,mango][i],X+.16,.83,zc+w/4+.1+i*.075,ins,.95);
    // shelves: eggs, tofu in water, covered dishes, jars of pickles, milk
    B(.24,.035,.3,M(0xb9b2a4,.9),X+.22,1.055,a+.24,ins); for(let i=0;i<3;i++) for(let j=0;j<4;j++) S(.022,egg,X+.14+i*.075,1.085,a+.13+j*.073,ins,1.25);
    for(let i=0;i<2;i++){ B(.17,.07,.13,M(0xe8f0f0,.1,{transparent:true,opacity:.45}),X+.2,1.075,zc+.02+i*.16,ins); B(.13,.05,.1,tofu,X+.2,1.07,zc+.02+i*.16,ins); }
    for(let i=0;i<2;i++){ C(.075,.055,.06,porcelain,X+.2,1.365,a+.18+i*.2,ins,18); C(.077,.077,.006,glass,X+.2,1.4,a+.18+i*.2,ins,18); }
    for(let i=0;i<4;i++){ const z=zc+.02+i*.13; C(.045,.045,.13,M([0x9a6a2a,0xc9452a,0xd9c45a,0x5a7a3a][i],.35),X+.18,1.4,z,ins,14); C(.047,.047,.02,M(0x3a3a3a,.5),X+.18,1.475,z,ins,14); }
    for(let i=0;i<3;i++){ const z=a+.15+i*.12; B(.08,.18,.08,M(0xf5f6f4,.4),X+.18,1.725,z,ins); B(.082,.06,.082,M(i===2?0xd98a3a:0x3f78b8,.4),X+.18,1.7,z,ins); }
    // the drinks: click one for the list
    const drinks=T('drinks'); CIN.DRINK.slice(0,8).forEach((d,i)=>{ const z=zc+.0+(i%4)*.14, x=X+.12+Math.floor(i/4)*.12, tall=d.k==='bottle', m=M(d.c,.25); C(tall?.026:.03,tall?.026:.03,tall?.16:.12,m,x,1.638+(tall?.08:.06),z,ins,12,drinks); if(tall) C(.011,.022,.05,m,x,1.82,z,ins,10,drinks); });
    // the french doors: bins with bottles inside; the outer face plain white, one long handle each
    F.doors=[-1,1].map((s,i)=>{ const pv=grp(FX,0,s<0?a:b), dw=w/2-.004, sg=-s; moves(pv); B(.055,H-.79,dw,white,-.028,(H+.77)/2,sg*dw/2,pv,T('fridge',i)); B(.006,H-.83,dw-.04,whiteIn,.002,(H+.77)/2,sg*dw/2,pv); bar(.62,-.075,1.38,sg*(dw-.05),pv,'y');
      const bins=grp(0,0,0,pv); for(const y of [.95,1.28,1.6]){ B(.09,.008,dw-.1,glass,.05,y,sg*dw/2,bins); B(.006,.07,dw-.1,glass,.095,y+.035,sg*dw/2,bins);
        for(let k=0;k<4;k++){ const z=sg*(.1+k*.13), c=[0x5a2416,0xd9a441,0x8a2a22,0xf0ede2,0x3a5a3a,0xb5803e][(k+Math.round(y*10)+i)%6]; C(.026,.026,.13,M(c,.35),.05,y+.07,z,bins,12); C(.012,.024,.03,M(c,.35),.05,y+.15,z,bins,10); } }
      const e=eased(k=>{ pv.rotation.y=s*1.52*k; bins.visible=k>.004; }); return e; });
    // the freezer: one deep drawer of tubs, buns and ice
    const dr=grp(0,0,0), full=grp(0,0,0,dr); moves(dr); B(.055,.64,w-.006,white,FX-.028,.395,zc,dr,T('freezer')); bar(.8,FX-.075,.62,zc,dr);
    B(.46,.01,w-.1,whiteIn,X+.25,.2,zc,full); for(const s of [-1,1]) B(.46,.34,.01,whiteIn,X+.25,.37,zc+s*(w/2-.05),full); B(.01,.34,w-.1,whiteIn,X+.48,.37,zc,full);
    [0xf0dcc0,0xb8d6a8,0x6a3a2a,0xf2b0b8].forEach((c,i)=>{ C(.065,.055,.12,M(c,.5),X+.14,.27,a+.16+i*.16,full,16); C(.067,.067,.012,porcelain,X+.14,.336,a+.16+i*.16,full,16); });
    for(let i=0;i<3;i++){ B(.2,.05,.22,M([0xdfeaf2,0xf2e6d2,0xe2efd8][i],.5),X+.34,.23+i*.055,a+.28,full); } for(let i=0;i<8;i++) S(.04,porcelain,X+.3+(i%2)*.09,.245,zc+.06+Math.floor(i/2)*.09,full,.75); for(let i=0;i<9;i++) B(.045,.045,.045,M(0xe4f2f8,.1,{transparent:true,opacity:.6}),X+.12+(i%3)*.05,.23+(i%2)*.04,b-.24+Math.floor(i/3)*.05,full);
    const fz=eased(k=>{ dr.position.x=-.44*k; full.visible=k>.004; }); full.visible=false;
    F.freezer=fz; F.glow=[lit,whiteIn]; F.ins=ins; ins.visible=false; }

  // ------------------------------------------------------------ the combi oven under the stove
  { const a=-3.116, b=-2.324, y0=.12, y1=.76, O=KPRO.oven={on:false}, inM=M(0x55585a,.5,{metalness:.4,emissive:0xffb060,emissiveIntensity:0}); shell(a,b,y0,y1+.1,inM); B(.03,.1,b-a,steel,X+.01,.81,(a+b)/2);
    const pz=b-.075; B(.03,y1-y0,.15,steel,X+.005,(y0+y1)/2,pz,scene,T('ovenrun')); O.disp=display(.11,.045,X-.012,.68,pz,scene,T('ovenrun'));
    O.knobs=[.58,.47].map(y=>{ const k=C(.024,.024,.02,black,X-.02,y,pz,scene,16,T('ovenrun')); k.rotation.z=Math.PI/2; return k; }); O.lamp=lamp(X-.012,.36,pz);
    const racks=grp(0,0,0); moves(racks); for(let r=0;r<4;r++){ const y=.19+r*.125; B(.46,.008,.56,steelD,X+.27,y,a+.33,racks); for(let i=0;i<8;i++){ const o=S(.036,M([0xe0a850,0xd8904a,0xe8c070,0xc98a3a][r],.7),X+.12+Math.floor(i/4)*.17,y+.022,a+.13+(i%4)*.135,racks,.6); o.castShadow=false; } } O.racks=racks;
    const pv=grp(X-.012,0,a+.004), dw=b-a-.158; moves(pv); for(const [h,y] of [[.07,y0+.035],[.07,y1-.035]]) B(.035,h,dw,steel,0,y,dw/2,pv,T('oven')); for(const z of [.035,dw-.035]) B(.035,y1-y0,.07,steel,0,(y0+y1)/2,z,pv,T('oven'));
    B(.008,y1-y0-.14,dw-.14,M(0x2a2420,.08,{transparent:true,opacity:.5}),0,(y0+y1)/2,dw/2,pv,T('oven')); bar(.42,-.055,.45,dw-.035,pv,'y');
    O.door=eased(k=>{ pv.rotation.y=-1.55*k; }); O.inM=inM; KGEAR.oven={x:X-.05,y:.8,z:a+.33}; }

  // ------------------------------------------------------------ dry goods: a pull-out beside the fryer, a wall cupboard above
  const jar=(p,x,y,z,c,r=.045,h=.13,lid=0x8a2a24)=>{ C(r,r,h,M(c,.45),x,y+h/2,z,p,12); C(r*1.04,r*1.04,.022,M(lid,.5),x,y+h+.011,z,p,12); };
  { const a=-2.316, b=-2.004, zc=(a+b)/2, g=grp(0,0,0), full=grp(0,0,0,g); moves(g); shell(a,b,.12,.86,M(0xe3dccd,.6)); B(.02,.72,b-a,M(0xede6d8,.55),X-.005,.5,zc,g,T('pull')); bar(.16,X-.03,.8,zc,g);
    for(const y of [.16,.5]){ B(.48,.008,b-a-.05,steel,X+.26,y,zc,full); for(const s of [-1,1]) bar(.48,X+.26,y+.07,zc+s*(b-a-.05)/2,full,'x',chrome).rotation.z=Math.PI/2; }
    for(let i=0;i<4;i++){ C(.032,.032,.19,M([0x2a160c,0x8a5a1a,0x3a1a10,0xc9a24a][i],.2),X+.08+i*.11,.6,zc-.06,full,12); C(.012,.028,.06,M([0x2a160c,0x8a5a1a,0x3a1a10,0xc9a24a][i],.2),X+.08+i*.11,.725,zc-.06,full,10); C(.04,.04,.1,M([0xd9d3c4,0xb83224,0x2f5f8a,0xd9a43a][i],.4),X+.08+i*.11,.555,zc+.06,full,12); }
    for(let i=0;i<3;i++) for(let k=0;k<4;k++) B(.026,.24,.026,M(i%2?0xe9e4d6:0xf2ead6,.8),X+.1+i*.14+(k%2)*.03,.285,zc-.02+(k>1?.03:0),full);
    KPRO.pull=eased(k=>{ g.position.x=-.42*k; full.visible=k>.004; }); full.visible=false; }
  { const a=-2.2, b=-1.02, zc=(a+b)/2, y0=1.58, y1=2.3, x0=XW-.35, cream=M(0xe9e2d4,.6), full=grp(0,0,0); moves(full); shell(a,b,y0,y1,cream,x0,XW-.004); B(.33,.014,b-a-.02,cream,XW-.175,1.93,zc);
    [[0x7a2a24,0],[0x4f7a3a,0],[0xd9b45a,0],[0xc89a68,0],[0x2c2a28,0x3a5a3a],[0x6a4630,0],[0x1d1b1a,0],[0xb83224,0x3a5a3a]].forEach(([c,l],i)=>jar(full,x0+.09,1.594,a+.09+i*.142,c,.05,.16,l||undefined));
    [0xefe6cf,0xc8a878,0xd9cba8].forEach((c,i)=>jar(full,x0+.09,1.938,a+.1+i*.15,c,.055,.19)); for(let i=0;i<3;i++) B(.16,.05+i*.0,.13,M([0x2a3a2a,0xe0b862,0x15201a][i],.8),x0+.14,1.965+i*.055,zc+.08,full); for(let i=0;i<4;i++) jar(full,x0+.09,1.938,zc+.25+i*.095,[0xc89a68,0xf0ece0,0x8a5a2a,0xb0402e][i],.038,.11,0xd9a43a);
    KPRO.dry=[-1,1].map((s,i)=>{ const dw=(b-a)/2-.003, pv=grp(x0-.01,0,s<0?a:b); moves(pv); B(.02,.715,dw,M(0xede6d8,.55),0,1.94,-s*dw/2,pv,T('dry',i)); bar(.14,-.024,1.68,-s*(dw-.04),pv,'y'); return eased(k=>{ pv.rotation.y=s*1.65*k; }); }); KPRO.dryIn=full; full.visible=false; }

  // ------------------------------------------------------------ the steel hood over the stove, high enough for the flames
  { const a=-3.56, b=-2.22, zc=(a+b)/2, sh=new THREE.Shape(); sh.moveTo(0,0); sh.lineTo(-.6,0); sh.lineTo(-.6,.1); sh.lineTo(-.24,.46); sh.lineTo(0,.46); sh.lineTo(0,0); const g=new THREE.ExtrudeGeometry(sh,{depth:b-a,bevelEnabled:false});
    add(g,steel,XW-.004,1.8,a,scene,{type:'khood'}); B(.56,.012,b-a-.04,dark,XW-.3,1.797,zc); for(let i=0;i<9;i++) B(.5,.01,.02,steelD,XW-.3,1.787,a+.1+i*(b-a-.2)/8); B(.004,.92,b-a,steel,XW-.004,1.34,zc); }

  // ------------------------------------------------------------ the electric steamer: six drawers, two by three
  const filling=[[0xf3e6b8,0xe0b040],[0xeef0e6,0x8ab070],[0xf6f1e4,0xb0503a],[0xf6f1e4,0xf0c040],[0xf6f1e4,0xe8a030],[0xc99a5a,0xb88a4a]];
  { const a=-1.456, b=-.604, st=KPRO.steam={on:false}; shell(a,b,.12,.86,steelD); B(.02,.1,b-a,steel,X-.002,.805,(a+b)/2,scene,T('steamrun')); st.disp=display(.13,.05,X-.0135,.805,(a+b)/2,scene,T('steamrun')); st.lamp=lamp(X-.0135,.805,(a+b)/2+.12); for(const s of [-1,1]){ const k=C(.02,.02,.02,black,X-.02,.805,(a+b)/2+s*.26,scene,14,T('steamrun')); k.rotation.z=Math.PI/2; }
    const w=(b-a)/2-.006, h=.2; st.dr=[]; for(let c=0;c<2;c++) for(let r=0;r<3;r++){ const z=a+(c+.5)*(b-a)/2, y=.135+r*.207, i=c*3+r, g=grp(0,0,0), full=grp(0,0,0,g); moves(g); B(.02,h,w,steel,X-.002,y+h/2,z,g,T('steam',i)); bar(w-.12,X-.035,y+h/2,z,g);
      B(.44,.008,w-.03,steelD,X+.23,y+.03,z,full); for(const s of [-1,1]) B(.44,.07,.006,steel,X+.23,y+.06,z+s*(w-.03)/2,full);
      const [m,t]=filling[i].map(c=>M(c,.6)); for(let q=0;q<12;q++){ const x=X+.09+Math.floor(q/3)*.1, zz=z+(q%3-1)*.115; S(.036,m,x,y+.056,zz,full,.75); S(.01,t,x,y+.082,zz,full); }
      const e=eased(k=>{ g.position.x=-.36*k; }); seen(e,full); e.full=full; st.dr.push(e); }
    st.at={x:X-.12,y:.75,z:(a+b)/2}; KGEAR.steam=st.at; }

  // ------------------------------------------------------------ the rice-roll steamer: three flat drawers. Click one: it slides out, the batter spreads, in it goes, and out comes the roll
  { const a=.434, b=1.036, zc=(a+b)/2, w=b-a-.012, R=KPRO.cf={t:-1,on:false}, sheetM=M(0xf6f3ea,.35,{transparent:true,opacity:.92}); shell(a,b,.12,.86,steelD); B(.02,.1,b-a,steel,X-.002,.805,zc,scene,T('cf',2)); R.disp=display(.13,.05,X-.0135,.805,zc,scene,T('cf',2)); R.lamp=lamp(X-.0135,.805,zc+.12);
    B(.1,.004,.12,steelD,X-.016,.72,zc-.2).rotation.z=Math.PI/2;
    R.dr=[0,1,2].map(r=>{ const y=.135+r*.207, g=grp(0,0,0), full=grp(0,0,0,g); moves(g); B(.02,.2,w,steel,X-.002,y+.1,zc,g,T('cf',r)); bar(w-.2,X-.035,y+.1,zc,g); B(.46,.012,w-.04,steel,X+.24,y+.09,zc,full,T('cf',r)); for(const s of [-1,1]) B(.46,.03,.008,steel,X+.24,y+.105,zc+s*(w-.04)/2,full);
      const e=eased(k=>{ g.position.x=-.42*k; },4); seen(e,full); e.full=full; return e; });
    const top=R.dr[2], f=top.full, y=.135+2*.207+.0985; R.sheet=B(.42,.003,w-.08,sheetM,0,0,0,f); R.sheet.position.set(X+.24,y,zc); R.bits=grp(0,0,0,f); const mush=M(0x7a5232,.7), corn=M(0xf0c040,.5), green=M(0x5c8a3a,.7); for(let i=0;i<16;i++) B(.018,.006,.014,[mush,corn,green][i%3],X+.09+(i%4)*.1,y+.005,zc-.17+Math.floor(i/4)*.11,R.bits);
    R.roll=C(.02,.02,w-.09,sheetM,X+.05,y+.02,zc,f,14); R.roll.rotation.x=Math.PI/2; R.sheet.visible=R.bits.visible=R.roll.visible=false; KGEAR.cf={x:X-.12,y:.78,z:zc}; }

  // ------------------------------------------------------------ on the worktop: blender, mixer, scale
  { const g=grp(X+.27,.9,-1.2), J=KPRO.blend={on:false,t:0}, tag=T('blend'); C(.075,.09,.13,black,0,.065,0,g,20,tag); C(.022,.022,.02,chrome,-.085,.06,0,g,14,tag).rotation.z=Math.PI/2; C(.07,.052,.24,glass,0,.255,0,g,18,tag); C(.072,.072,.025,black,0,.385,0,g,18,tag); const hd=add(new THREE.TorusGeometry(.055,.009,6,14,Math.PI),glass,0,.26,.066,g,tag); hd.rotation.order='YXZ'; hd.rotation.set(0,-Math.PI/2,-Math.PI/2);
    J.m=M(0xf2a62e,.4); J.liq=C(.055,.049,.13,J.m,0,.205,0,g,16); J.bits=grp(0,.15,0,g); J.bm=M(0xf2a62e,.5); for(let i=0;i<7;i++){ const o=B(.026,.026,.026,J.bm,Math.cos(i*2.4)*.028,.015+i*.018,Math.sin(i*2.4)*.028,J.bits); o.rotation.set(i,i*2,0); } J.liq.visible=J.bits.visible=false; moves(J.liq,J.bits); }
  { const g=grp(X+.31,.9,.7), Q=KPRO.mix={on:false}, body=M(0xb23a30,.35), tag=T('mix'); B(.34,.035,.21,body,-.02,.018,0,g,tag); B(.1,.25,.12,body,.1,.15,0,g,tag); const hd=add(new THREE.CapsuleGeometry(.065,.2,6,14),body,-.01,.31,0,g,tag); hd.rotation.z=Math.PI/2; C(.035,.035,.012,chrome,-.176,.31,0,g,16,tag).rotation.z=Math.PI/2;
    const bw=add(new THREE.LatheGeometry([[0,0],[.05,0],[.085,.045],[.1,.13],[.104,.135]].map(p=>new THREE.Vector2(...p)),22),M(0xd3d7d8,.3,{metalness:.4,side:THREE.DoubleSide}),-.07,.036,0,g,tag); bw.castShadow=true; const dg=add(new THREE.CircleGeometry(.088,20),dough,-.07,.105,0,g); dg.rotation.x=-Math.PI/2;
    Q.wh=grp(-.07,.245,0,g); C(.006,.006,.06,chrome,0,-.02,0,Q.wh,6); for(let i=0;i<4;i++){ const t=add(new THREE.TorusGeometry(.036,.0025,4,16),chrome,0,-.09,0,Q.wh); t.scale.y=1.4; t.rotation.y=i*Math.PI/4; } moves(Q.wh); }
  { const x=X+.2, z=.965, t={type:'kscale'}; B(.17,.03,.12,white,x,.915,z,scene,t); B(.15,.006,.11,steel,x,.934,z,scene,t); }

  // ------------------------------------------------------------ the sheeter at the end of the work table: two rollers, a band of dough that goes through
  { const tx=(KIT.x0+KIT.x1)/2, z=1.19, y=.845, g=grp(tx,y,z), H=KPRO.sheet={on:false}, tag=T('sheet'); B(.5,.03,.28,steel,0,.015,0,g,tag); for(const s of [-1,1]) B(.16,.24,.022,steel,0,.14,s*.13,g,tag); B(.17,.02,.29,steel,0,.265,0,g,tag); H.r=[.09,.155].map(yy=>{ const r=C(.03,.03,.235,chrome,0,yy,0,g,18,tag); r.rotation.x=Math.PI/2; return r; }); moves(...H.r);
    B(.22,.008,.22,M(0xe8e4da,.8),-.15,.115,0,g); B(.22,.008,.22,M(0xe8e4da,.8),.15,.115,0,g); H.a=B(.16,.018,.17,dough,-.13,.13,0,g); H.b=B(.16,.006,.19,dough,.13,.124,0,g); moves(H.a,H.b); const kn=C(.02,.02,.025,black,-.06,.2,-.15,g,14,tag); kn.rotation.x=Math.PI/2;
    const pin=C(.02,.02,.26,wood,.31,.02,0,g,12); pin.rotation.x=Math.PI/2; for(const s of [-1,1]){ const h=C(.009,.009,.06,wood,.31,.02,s*.16,g,8); h.rotation.x=Math.PI/2; } }
  // under the table: bowls, divided trays, sacks of flour and sugar
  { const tx=(KIT.x0+KIT.x1)/2, y=.195, t={type:'kbowls'}; const bm=M(0xd3d7d8,.3,{metalness:.4,side:THREE.DoubleSide}); [.17,.14,.11].forEach((r,i)=>add(new THREE.LatheGeometry([[0,0],[r*.5,0],[r*.9,r*.45],[r,r*.6]].map(p=>new THREE.Vector2(...p)),24),bm,tx,y+i*.022,-.95,scene,t));
    for(let i=0;i<3;i++) B(.34,.05,.26,i%2?steel:steelD,tx,y+.026+i*.052,-.45,scene,t); for(let i=0;i<6;i++) B(.09,.012,.1,M([0x5c8a3a,0xe07a2a,0x6a4630,0xf0c040,0xd23a2a,0xf4f2ea][i],.7),tx-.11+(i%3)*.11,y+.154,-.51+Math.floor(i/3)*.12,scene,t);
    for(const [z,c,b] of [[.35,0xe9e1cf,0x3f6fa0],[.66,0xdccdae,0xa8343a]]){ B(.3,.34,.22,M(c,.95),tx,y+.17,z,scene,t); B(.302,.08,.222,M(b,.8),tx,y+.19,z,scene,t); } }
  // the rail of order slips under the wall cupboards by the noodle cooker: a slip for every order still being made
  { const x=XW-.36, t={type:'kticket'}; B(.012,.03,.9,steel,x,1.6,1.6,scene,t); KPRO.slips=[0,1,2,3,4,5].map(i=>{ const cv=document.createElement('canvas'); cv.width=64; cv.height=96; const tx=new THREE.CanvasTexture(cv); tx.colorSpace=THREE.SRGBColorSpace; const o=new THREE.Mesh(new THREE.PlaneGeometry(.075,.11),new THREE.MeshStandardMaterial({map:tx,roughness:.9})); o.rotation.y=-Math.PI/2; o.position.set(x-.009,1.54,1.25+i*.14); o.userData=t; pickables.push(o); o.visible=false; scene.add(o); moves(o);
      let was=''; return {o,set:s=>{ o.visible=!!s; if(!s||s===was) return; was=s; const g=cv.getContext('2d'); g.fillStyle='#f6f1e2'; g.fillRect(0,0,64,96); g.fillStyle='#2a2420'; g.font=F('700',16); g.textAlign='center'; [...s].slice(0,5).forEach((c,k)=>g.fillText(c,32,20+k*17)); tx.needsUpdate=true; }}; }); }

  // ------------------------------------------------------------ steam from whichever drawer is open or cooking
  const puffs=[]; for(let i=0;i<8;i++){ const p=new THREE.Sprite(new THREE.SpriteMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,map:SOFT_TEX})); p.visible=false; scene.add(p); puffs.push(p); }

  // ------------------------------------------------------------ clicks
  const say=(k,i)=>toast(NT(k,i),2600), clunk=()=>{ try{ noiseBurst(.07,420,3,.06); }catch{} };
  window.__kproAct=u=>{ const K=KPRO, flip=e=>{ e.open=!e.open; clunk(); };
    switch(u.k){
      case 'fridge': flip(K.fridge.doors[u.i]); break;
      case 'freezer': flip(K.fridge.freezer); break;
      case 'drinks': window.__coolerAct({type:'cooler'}); break;
      case 'oven': flip(K.oven.door); break;
      case 'ovenrun': K.oven.on=!K.oven.on; K.oven.t0=Date.now(); say('kp.oven',K.oven.on?0:1); break;
      case 'pull': flip(K.pull); break;
      case 'dry': flip(K.dry[u.i]); break;
      case 'steam': flip(K.steam.dr[u.i]); break;
      case 'steamrun': K.steam.on=!K.steam.on; K.steam.t0=Date.now(); say('kp.steam',K.steam.on?0:1); break;
      case 'cf': if(u.i!==2){ flip(K.cf.dr[u.i]); break; } if(K.cf.t>=0){ say('kp.cf.busy',0); break; } K.cf.t=0; clunk(); say('kp.cf.go',0); break;
      case 'mix': K.mix.on=!K.mix.on; say('kp.mix',K.mix.on?0:1); break;
      case 'sheet': K.sheet.on=!K.sheet.on; say('kp.sheet',K.sheet.on?0:1); break;
      case 'blend': { if(K.blend.t>0){ say('kp.blend.busy',0); break; } const body=openPanel(NT('kp.blend.title'),`<p class="meta">${esc(NT('kp.blend.note'))}</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px">${[0,1,2,3].map(i=>`<button class="btn" data-j="${i}">${esc(SNACKS[K.J+i][0])}</button>`).join('')}</div>`);
        body.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{ closePanel(); const i=K.J+ +b.dataset.j; K.blend.i=i; K.blend.t=5; K.blend.m.color.setHex(SNACKS[i][3]); K.blend.bm.color.setHex(SNACKS[i][3]); say('kp.blend.go',0); try{ noiseBurst(4,260,1.2,.05,.6); }catch{} }); break; } } };

  // ------------------------------------------------------------ every frame
  let last=performance.now(), tick=0, busy={};
  const near=()=>ME.x>36&&ME.x<52&&ME.z>-9&&ME.z<9;
  ZL_ANIM.push(()=>{ const now=performance.now(), dt=Math.min(.1,(now-last)/1000), w=now/1000; last=now; const K=KPRO; if(!near()) return;
    if((tick-=dt)<=0){ tick=.5; busy={}; const L=(HOUSE.orders||[]), n=Date.now(), open=L.filter(o=>SNKI[o.sk]&&n<oTimes(o).ready);
      for(const o of open){ const t=oTimes(o); if(n>=t.cook) busy[SNKI[o.sk].eq]={in:(n-t.cook)/1000,left:(t.ready-n)/1000}; } K.slips.forEach((s,i)=>s.set(open[i]?snName(open[i].sk):''));
      const mm=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0'), txt=(m,b)=>b?mm(b.left):m.on?mm((n-m.t0)/1000):'';
      K.oven.run=K.oven.on||!!busy.oven; K.oven.disp(txt(K.oven,busy.oven)); K.oven.lamp.color.setHex(K.oven.run?0xff8a3a:0x3a1a10); K.steam.run=K.steam.on||!!busy.steam; K.steam.disp(txt(K.steam,busy.steam)); K.steam.lamp.color.setHex(K.steam.run?0x4aff7a:0x3a1a10);
      K.cf.run=K.cf.t>=0||!!busy.cf; K.cf.disp(busy.cf?mm(busy.cf.left):K.cf.t>=0?mm(Math.max(0,12-K.cf.t)):''); K.cf.lamp.color.setHex(K.cf.run?0x4aff7a:0x3a1a10);
      // the cook's hands: the drawer or the door is open while things go in and come out
      const at=b=>!!b&&(b.in<7||b.left<7); K.oven.door.hold=at(busy.oven); K.steam.dr[2].hold=at(busy.steam); K.cf.dr[1].hold=at(busy.cf); }
    // the rice roll you started: out 0–1, batter 1–3, in to steam 3.6–9, out, rolled up 10–12
    if(K.cf.t>=0){ const R=K.cf, t=R.t+=dt, sp=Math.min(1,Math.max(0,(t-1)/2)), ro=Math.min(1,Math.max(0,(t-10)/1.8)); R.dr[2].hold=t<3.6||t>9; R.sheet.visible=t>1&&ro<1; R.sheet.scale.x=Math.max(.02,t<10?sp:1-ro); R.sheet.position.x=X+.03+.21*(t<10?sp:1+ro); R.bits.visible=t>3&&ro<.15; R.roll.visible=ro>0; R.roll.position.x=X+.05+.38*ro; R.roll.scale.set(.5+ro*.6,1,.5+ro*.6);
      if(t>13){ R.t=-1; R.dr[2].hold=false; R.roll.visible=false; R.sheet.visible=false; setSnack(K.cfI); FOOD.biteK=''; say('kp.cf.go',1); } }
    for(const e of sleeve){ const want=e.open||e.hold?1:0; if(Math.abs(want-e.k)<.001){ if(e.k!==want){ e.k=want; e.set(want); } continue; } e.k+=(want-e.k)*Math.min(1,dt*e.spd); if(Math.abs(want-e.k)<.002) e.k=want; e.set(e.k); }
    { const F0=K.fridge, k=Math.max(F0.doors[0].k,F0.doors[1].k); F0.ins.visible=k>.004; const g=Math.min(1,Math.max(k,F0.freezer.k)*4)*.45; for(const m of F0.glow) m.emissiveIntensity=g; }
    K.dryIn.visible=Math.max(K.dry[0].k,K.dry[1].k)>.004; { const o=K.oven, want=o.run||o.door.k>.01?.55:0; o.inM.emissiveIntensity+=(want-o.inM.emissiveIntensity)*Math.min(1,dt*4); }
    if(K.mix.on||busy.mix){ K.mix.wh.rotation.y+=dt*9; K.mix.wh.position.x=-.07+Math.cos(w*3)*.028; K.mix.wh.position.z=Math.sin(w*3)*.028; }
    { const H=K.sheet; if(H.on||busy.sheet){ const ph=(w*.35)%1; H.r[0].rotation.y-=dt*3; H.r[1].rotation.y+=dt*3; H.a.scale.x=Math.max(.05,1-ph); H.a.position.x=-.05-.08*(1-ph); H.b.scale.x=Math.max(.05,ph); H.b.position.x=.05+.08*ph; } }
    { const J=K.blend, on=J.t>0||!!busy.blend; if(J.t>0){ J.t-=dt; if(J.t<=0){ setSnack(J.i); FOOD.biteK=''; say('kp.blend.go',1); } } const k=J.t>0?1-J.t/5:busy.blend?.8:0; J.bits.visible=on&&k<.6; J.liq.visible=on&&k>.15; if(on){ J.bits.rotation.y+=dt*(6+k*30); J.liq.scale.y=.5+Math.min(1,k*1.4)*.5; J.liq.position.y=.14+.065*J.liq.scale.y+Math.sin(w*40)*.002; } }
    // steam: over an open hot drawer, a wisp from a shut one
    const st=K.steam.run, ho=st&&K.steam.dr.findIndex(e=>e.k>.2), cf=K.cf.run&&K.cf.dr.findIndex(e=>e.k>.2);
    puffs.forEach((p,i)=>{ const a=i%2?(K.cf.run?1:0):(st?1:0); p.visible=!!a; if(!a) return; const ph=(w*.4+i/8)%1, idx=i%2?cf:ho, open=idx>=0; const z=i%2?.735:open?-1.456+(Math.floor(idx/3)+.5)*.426:-1.03, y=open?.25+(idx%3)*.207:.8; p.position.set(X-(open?.2:.06)+Math.sin(i*2.3+w)*.05,y+ph*.7,z+Math.cos(i*1.7)*.09); p.material.opacity=(1-ph)*(open?.6:.3); p.scale.setScalar(.14+ph*.34); }); });
}
// {% endraw %}

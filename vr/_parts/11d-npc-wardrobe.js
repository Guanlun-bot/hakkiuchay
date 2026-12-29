// {% raw %}
/* ================= 宅中人物的衣櫃：一週七天的衣服，和洗完澡穿的睡衣、浴衣 =================
   WARD[id] is seven sets, Monday first; WARD_NIGHT[id] what they wear from the bath until they get up, taken in turn.
   A set is only the clothes: the face, the hair, the hat and the figure stay in NPCS (11-npc.js), and NPC_PLAIN takes off
   whatever the look there has on. The keys are those of npcWear() (11b-npc-body.js):
     top low shoe sole  colours           pat lowpat  printed cloth (clothPrint)     leg  how wide the trousers are
     short 1, 2 (shorter)  sleeveless  rolled  wsleeve (wide sleeves)    crew loose long hood track tang chef blazer puffer
     collar  a shirt: 1 of the same cloth, or a colour     roll  a high neck        cardi  open, over a top of this colour (rib: knitted)
     vest  a sleeveless layer (vshut: drawn over the head, vlong: long, vpock: pockets)     overall  dungarees, of the colour low
     wrap  crossed over, the band's colour (left over right always)       obi  the sash      lap  opening to the right, the piping's colour
     skirt  {c, to: the hem's height, flare, pleat, pat}, or {robe:1, y0, to, slit, edge}: one piece with the top   bareleg  shorts
     bib apron waistcloth strap sunsleeve belt boot cuff side watch
   Nobody eats, works or cooks in another way for what they have on; the small habits follow it (HAB_IF). */
const NPC_PLAIN=Object.fromEntries('pat lowpat short sleeveless rolled wsleeve crew loose long hood track tang chef blazer puffer collar roll cardi inpat rib vest vshut vlong vpock vhem overall wrap obi lap skirt bareleg shorts bib apron waistcloth strap sunsleeve belt boot cuff side watch hijab pump up hem leg sole btn'.split(' ').map(k=>[k,undefined]));
const WARD=(()=>{
  const chk=(a,b,c,n)=>({k:'check',a,b,c,n}), str=(a,b,n,w)=>({k:'stripe',a,b,n,w}), flo=(a,b,c,n,r)=>({k:'flower',a,b,c,n,r}), skirt=(c,to=.42,flare=.2,o)=>({c,to,flare,...o});
  const jeans=0x5b7391, white=0xf0ece2;
  const chun=o=>({shoe:0xe9e6df,sole:0xffffff,...o}), qp=(top,ed)=>({top,lap:ed,short:2,bareleg:1,shoe:0x2a211d,sole:0x1a1412,skirt:{robe:1,y0:.93,to:.36,flare:-.035,slit:.56,edge:ed}});
  const ad=(top,lap,low,shoe)=>({top,lap,low,up:.985,leg:1.3,shoe,sole:shoe===0x2a2624?0x1a1614:0xd8cbb2,skirt:{robe:1,y0:.985,to:.2,flare:.05,slit:.97}});
  const yu=o=>({leg:1.18,shoe:0x6d6872,sole:0xf0eeea,...o}), xu=o=>({watch:0x1a1c20,shoe:0xeeeeec,sole:0xffffff,...o}), shui=o=>({sunsleeve:o.short?0x3a4048:undefined,boot:1,shoe:0x2c3a33,...o});
  const huo=o=>({low:0x33363b,shoe:0x1d1e21,...o}), cai=o=>({shoe:0xe4e2dc,sole:0xc9553f,...o}), li=o=>({leg:1.2,shoe:0xd9d5cf,sole:0xffffff,...o}), he=o=>({strap:0xe9e0cf,shoe:0xf0efeb,sole:0xffffff,...o});
  const fu=o=>({watch:0x3f7fb5,shoe:0x3f5f86,sole:0xffffff,...o}), lai=o=>({shoe:0xe8e8e6,sole:0x2b2d31,...o});
  return {
    yu:[ yu({top:0xe6e0d6,low:0x3b3a42,puffer:0x5b4657}), yu({top:0x7f93a3,low:0x3b3a42,cardi:0xf0ebe0,rib:1}), yu({top:0xe9e2d0,low:0x5c4a3c,tang:1}),
      yu({top:0xe8dfd6,pat:flo(0xe9e2d6,0x9a5a62,0x6f8463,5,.17),low:0x3a3840,collar:1,vest:0x3f5a4c,vlong:1,vhem:.56}), yu({top:0xc39aa0,low:0x2a282d,crew:1,skirt:skirt(0x2a282d,.24,.13)}),
      yu({top:0x3d5748,low:0x6a686c,cardi:0xe4ddcf}), yu({top:0xb0a0bd,low:0x2a282d,tang:1}) ],
    xu:[ xu({top:0x3d434d,low:0x2b2f38,blazer:0xf3f3f1}), xu({top:0xf2f0ea,low:0x3a3f48,collar:1,rolled:1,vest:0x5a606b,shoe:0x3a2a22,sole:0x1c1613}), xu({top:0xdccfb4,low:0x24252a,tang:1,shoe:0x24201e,sole:0xe9e4d8}),
      xu({top:0x27344e,low:0x27344e,blazer:0xa9c0d8,collar:0xa9c0d8,shoe:0x3a2a22,sole:0x1c1613}), xu({top:0x33493f,low:0x60646a,roll:1}),
      xu({top:0x26344f,low:0x23252b,lap:0x1a2438,watch:undefined,shoe:0x201d1c,sole:0xe9e4d8,skirt:{robe:1,y0:.95,to:.17,flare:.05,slit:.5}}), xu({top:0xb08d5f,low:0x2f3440,cardi:0xf1eee6,rib:1}) ],
    chun:[ chun({top:0x26282c,low:jeans,crew:1,rolled:1,leg:1.25,bib:0x2f4a3e}), chun({top:0xf3f0e8,low:0x8a7658,collar:1,rolled:1,bareleg:1,skirt:skirt(0xa08a64,.32,.16),shoe:0x5a3a2a,sole:0x2a1f1a}), qp(0x27503f,0xc9a86a),
      chun({top:0xc4983c,low:jeans,crew:1,rolled:1,leg:1.25,bib:0x2c3f5c}), {top:0xa8513e,collar:1,short:1,belt:undefined,bareleg:1,shoe:0x5a3a2a,sole:0x2a1f1a,skirt:{robe:1,y0:.96,to:.38,flare:.15}}, qp(0x7d2430,0xd8b878),
      chun({top:0xe9e2d2,crew:1,rolled:1,bareleg:1,skirt:skirt(0x2b3a57,.3,.18),bib:0x2f4a3e,shoe:0x3a2a22,sole:0x1c1613}) ],
    shui:[ shui({top:0x6f7f5c,low:0x5a5140,crew:1,short:1,belt:0x3b2c1e}), shui({top:0x4a6485,pat:chk(0xdfe3e2,0x3f5f86,0x24364f,2),low:0x9a8560,collar:1,rolled:1,belt:0x3b2c1e}), shui({top:0xf0ede4,low:0x4d6584,crew:1,short:1,overall:1}),
      shui({top:0x26334d,low:0x5a5140,crew:1,short:1,vest:0x8a8263,vpock:1}), shui({top:0xb58a45,low:0x59603f,crew:1,short:1,belt:0x3b2c1e}), shui({top:0x9a3b34,pat:chk(0xd9cdbb,0xa23a33,0x2c2320,2),low:0x4d6584,collar:1,rolled:1,belt:0x3b2c1e}),
      shui({top:0x93abc2,low:0x4d6584,collar:1,rolled:1,overall:1}) ],
    huo:[ huo({top:0xf4f2ec,chef:1,short:1,apron:0x2b3d5c}), huo({top:0x25272b,tang:1,short:1,apron:0x74777a}), huo({top:0x33496b,low:0x33496b,wrap:0x273a58,wsleeve:1.05,cuff:1}),
      huo({top:0xf2efe8,crew:1,short:1,apron:0x6e2b33}), huo({top:0xb9bcbc,chef:1,short:1,apron:0x33503f}), huo({top:0x54575c,low:0x54575c,wrap:0x3c3f44,wsleeve:1.05,cuff:1}), huo({top:0x2b3a57,chef:1,short:1,apron:0xf1eee6}) ],
    cai:[ cai({top:0x23262c,low:0x5a5f58,sleeveless:1,loose:1,waistcloth:0xe6e0d2,cuff:1}), cai({top:0xf0eee7,low:0x26282c,crew:1,loose:1,short:1,shorts:1}), cai({top:0x8f9296,low:0x3a3d44,hood:1,cuff:1}),
      cai({top:0x3a6d94,pat:flo(0x2f6690,0xf1e6cf,0x5fa08a,2,.27),low:0xa08a64,collar:1,short:1,shorts:1,btn:0xe9dfc8}), cai({top:0x7a2c30,low:0x51688a,crew:1,short:1,waistcloth:0xe6e0d2}),
      cai({top:0x2f63a0,pat:str(0x2c5f9e,0xf2f0ea,3,.34),low:0x24364f,crew:1,short:1,shorts:1,side:0xf2f0ea}), cai({top:0xb0432f,pat:flo(0xb84a35,0xf3e3c4,0x37604e,2,.27),low:0x4a4d52,cardi:0x8f9296,short:1,cuff:1}) ],
    li:[ li({top:0x4a6270,low:0x35333a,long:1,hijab:0xb58f86}), li({top:0x6d7350,low:0x35333a,hijab:0xe0d3b8,skirt:{robe:1,y0:.94,to:.14,flare:.12}}), li({top:0xf0ece2,low:0x35333a,collar:1,hijab:0xb9b9ba,skirt:skirt(0x6b4560,.14,.14)}),
      li({top:0x2c3a56,low:0x4a4850,cardi:0xe9e3d6,rib:1,long:1,hijab:0xc0963f}), li({top:0x7a4f33,pat:{k:'batik',a:0x6a4028,b:0xe0c08a,c:0xb9793f},low:0x2f2a28,long:1,hijab:0xece5d6}), li({top:0xa0523c,low:0x3a3840,long:1,hijab:0x8d8b8d}),
      li({top:0x2f5246,low:0x35333a,hijab:0xb58f86,skirt:{robe:1,y0:.94,to:.14,flare:.12}}) ],
    he:[ he({top:0xa9c2a0,low:0x6d87a6,crew:1,loose:1,short:1,leg:1.28}), he({top:0xd9a3a8,low:0x85868a,hood:1,leg:1.28}), ad(0xdba3a0,0xc58884,0xf4f0e6,0xe9dfcb),
      he({top:0xf3f1ea,low:0x27344e,collar:1,short:1,bareleg:1,skirt:skirt(0x27344e,.44,.2,{pleat:.006})}), he({top:0xecd98c,low:0x51688a,crew:1,short:1,overall:1,leg:1.2,strap:undefined}), ad(0xa9c4d6,0x86a5ba,0xf4f0e6,0xe9dfcb), ad(0xe9ecec,0xb9c2c6,0x26272c,0x2a2624) ],
    fu:[ fu({top:0xd08a3e,low:0x39434f,hood:1,cuff:1}), fu({top:0x8fb0cc,pat:str(0xf0eee6,0x4a78a6,5,.42),low:0x51688a,crew:1}), fu({top:0xf2f0ea,low:0x4a4c50,collar:1,vest:0x2a3a58,vshut:1}),
      fu({top:0x2f7d7a,low:0x9a8560,hood:1}), fu({top:0x47705a,low:0x39434f,cardi:0x9fa2a4}), fu({top:0xe0b83f,low:0x39434f,crew:1,short:1,shorts:1}), fu({top:0x9a3b34,pat:chk(0xe2d6c4,0xa8403a,0x33291f,3),low:0x51688a,collar:1}) ],
    lai:[ lai({top:0x2f5d8a,low:0x24364f,track:0xf0efe9,side:0xf0efe9}), lai({top:0xf0efe9,low:0x24364f,crew:1,short:1}), lai({top:0x2f4a3a,low:0x26282c,hood:1,cuff:1}),
      lai({top:0x2f5d8a,low:0x51688a,track:0xf0efe9}), lai({top:0xb03a38,pat:str(0xb03a38,0xf2f0ea,3,.4),low:0xf0efe9,crew:1,short:1,shorts:1}), lai({top:0x8f9296,low:0x2b2d31,crew:1,short:1,shorts:1}),
      lai({top:0xa8322f,low:0x2b2d31,track:0xf0efe9,cuff:1}) ] }; })();
// from the bath to the morning: pyjamas (a shirt and wide trousers of one cloth) and 浴衣
const WARD_NIGHT=(()=>{ const pj=(c,ed,o)=>({top:c,low:c,collar:ed,btn:ed,loose:1,leg:1.12,shoe:0x8a7f70,sole:0xe9e4d8,pump:0xefe9dc,...o}), pp=(p,o)=>pj(p.a,p.b,{pat:p,lowpat:p,...o});
  const yk=(p,obi,F)=>({top:p.a,pat:p,wrap:p.a,obi,bareleg:1,wsleeve:F?1.5:1.25,shoe:0xb98d5c,sole:0x6e4e30,skirt:{robe:1,y0:F?.96:.93,to:.15,flare:-.015}});
  const st=(a,b,n=6,up=1)=>({k:'stripe',a,b,n,w:.3,up}), fl=(a,b,c,n=3)=>({k:'flower',a,b,c,n,r:.2}), ks=(a,b)=>({k:'kasuri',a,b});
  return { yu:[pj(0xb9a9b4,0xf0ebe0),yk(ks(0x38425c,0xd9dde0),0x8c5a5f,1)], xu:[yk(st(0x2b3a57,0xaab6c4),0x23252b),pj(0x4a5a72,0xe9e6dc)], chun:[yk(fl(0x27344e,0xe6d9c0,0x7d9a8a),0xb0452f,1),pj(0xe6ddcb,0x9a5a52)],
    shui:[pp(st(0x7f8d74,0xdfe0d2,5)),yk(ks(0x2c4038,0xcfd6c4),0x5a4a30)], huo:[yk(st(0x5a5f66,0xc9ccca,5),0x2b2d33),pj(0x8a97a3,0xf0ede4)], cai:[pj(0x3f4a5a,0xd9d5ca,{short:1}),yk(st(0x6a2f33,0xd9b9a0,4),0x26282c)],
    li:[pj(0xa8b8b4,0xf0ede4,{hijab:0xe0d3b8}),pp(fl(0xd9c4c0,0x9a6a70,0x7f927a,4),{hijab:0xc9b0aa})], he:[pp(fl(0xf0dcd8,0xc9727a,0x8fa884,4)),yk(fl(0xe3e8ea,0x5f86ad,0x9db88f),0xc9727a,1)],
    fu:[pp(st(0xe9eef0,0x6f9bc0,5)),yk(ks(0x33496b,0xe0e4e6),0x8a6a3a)], lai:[pj(0x5a7a92,0xe9e6dc),yk(st(0x3a4a42,0xb9c4b0,5),0x2b2d31)] }; })();
// the day a set belongs to: it begins at getting-up time (wake, in minutes), not at midnight. wd: 0 Monday … 6 Sunday
function wardDay(t,wake){ const d=Math.floor((t+288e5-wake*6e4)/864e5); return {d,wd:(d+3)%7}; }
// which small habits need something on: without it, another is taken
const HAB_IF={hat:(o,night)=>!night, bud:(o,night)=>!night, lapel:o=>o.blazer||o.cardi!=null||o.puffer||o.vest!=null, zip:o=>o.track, string:o=>o.hood, strap:o=>o.strap, watch:o=>o.watch, scarf:o=>o.hijab, sleeve:o=>!o.short&&!o.sleeveless&&!o.rolled};
// {% endraw %}

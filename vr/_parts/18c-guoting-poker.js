// {% raw %}
/* ================= 過廳：撲克（德州撲克） =================
   The round table in the 過廳's north-east corner (furniture: 18a-guoting-hall.js, KISSA.pokerT / pokerSeats / pokerPos).
   Sit down to join; the game is shared through the house state (HOUSE.poker, 17-steward.js) so all at the table see the
   same hand. Texas hold'em, no limit: 1,000 chips each on sitting down (not kept: gone when you stand up), blinds 5/10,
   pre-flop, flop, turn and river; fold, check, call, raise, all-in; side pots; the best five of seven at the showdown.
   While one or two people are seated, 許總管 takes an empty chair (and deals); when a third sits down he gives up his
   chair after the hand. He plays fair: he weighs his own two cards and the board against random hands (never anyone's
   cards) and bets by the pot odds, now and then bluffing. Each player sees only their own cards until the showdown.
   The oldest browser in the house (hRank 0) deals, plays 許總管's turns and times out a player who has left their turn
   for 45 s (check if free, else fold). Texts: back office kissa.pk.* */
{ const T=KISSA.pokerT, SEATS4=KISSA.pokerSeats, POS=KISSA.pokerPos; if(T&&SEATS4){
  const START=1000, SB=5, BB=10, N4=4;
  const L=k=>String(NT(k)||'').split(/[,，、]/).map(x=>x.trim()).filter(Boolean);
  const fill=(s,o)=>String(s||'').replace(/\{(.+?)\}/g,(m,k)=>o[k]!=null?o[k]:m);
  const RK='23456789TJQKA', SU='♠♥♦♣', rank=c=>c%13, suit=c=>(c/13)|0, cardTxt=c=>(RK[rank(c)]==='T'?'10':RK[rank(c)])+SU[suit(c)];
  /* ---------- hand values: five cards to one number; seven to the best of their 21 fives ---------- */
  function val5(cs){ const r=cs.map(rank).sort((a,b)=>b-a), fl=cs.every(c=>suit(c)===suit(cs[0]));
    const cnt={}; for(const x of r) cnt[x]=(cnt[x]||0)+1; const grp=Object.entries(cnt).map(([k,v])=>[v,+k]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]);
    const uniq=[...new Set(r)]; let st=-1; if(uniq.length===5){ if(r[0]-r[4]===4) st=r[0]; else if(r[0]===12&&r[1]===3) st=3; }
    const enc=(cat,ks)=>{ let v=cat; for(let i=0;i<5;i++) v=v*15+(ks[i]!=null?ks[i]+1:0); return v; };
    if(st>=0&&fl) return enc(8,[st]); if(grp[0][0]===4) return enc(7,[grp[0][1],grp[1][1]]); if(grp[0][0]===3&&grp[1][0]===2) return enc(6,[grp[0][1],grp[1][1]]);
    if(fl) return enc(5,r); if(st>=0) return enc(4,[st]); if(grp[0][0]===3) return enc(3,[grp[0][1],grp[1][1],grp[2][1]]);
    if(grp[0][0]===2&&grp[1][0]===2) return enc(2,[grp[0][1],grp[1][1],grp[2][1]]); if(grp[0][0]===2) return enc(1,[grp[0][1],grp[1][1],grp[2][1],grp[3][1]]); return enc(0,r); }
  const CMB=[]; for(let a=0;a<7;a++) for(let b=a+1;b<7;b++) CMB.push([a,b]);
  function best7(cs){ let b=-1; for(const [x,y] of CMB){ const f=cs.filter((_,i)=>i!==x&&i!==y), v=val5(f); if(v>b) b=v; } return b; }
  const catOf=v=>Math.floor(v/Math.pow(15,5));
  /* ---------- the game ---------- */
  const hole=(h,k)=>[h.deck[k*2],h.deck[k*2+1]], board=h=>h.deck.slice(8,8+h.n);
  const live=h=>[0,1,2,3].filter(k=>h.in[k]&&!h.fold[k]);
  const canAct=h=>[0,1,2,3].filter(k=>h.in[k]&&!h.fold[k]&&!h.allin[k]);
  const pot=h=>h.put.reduce((a,b)=>a+b,0);
  const after=(h,k,ok)=>{ for(let i=1;i<=N4;i++){ const j=(k+i)%N4; if(ok(j)) return j; } return -1; };
  const copy=o=>JSON.parse(JSON.stringify(o));
  function deal(P){ const seated=[0,1,2,3].filter(k=>P.seats[k]&&P.st[k]>0); if(seated.length<2) return null;
    const deck=[...Array(52).keys()]; for(let i=51;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [deck[i],deck[j]]=[deck[j],deck[i]]; }
    const prevD=P.h?P.h.d:-1, inn=[0,1,2,3].map(k=>!!(P.seats[k]&&P.st[k]>0)), d=after({},prevD<0?3:prevD,k=>inn[k]);
    const h={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),deck,d,in:inn,pid:P.seats.slice(),fold:[0,0,0,0],allin:[0,0,0,0],acted:[0,0,0,0],bet:[0,0,0,0],put:[0,0,0,0],n:0,cur:0,minR:BB,turn:-1,t:Date.now(),res:null};
    const heads=seated.length===2, sbk=heads?d:after(h,d,k=>inn[k]), bbk=after(h,sbk,k=>inn[k]);
    const pay=(k,a)=>{ a=Math.min(a,P.st[k]); P.st[k]-=a; h.bet[k]+=a; h.put[k]+=a; if(P.st[k]===0) h.allin[k]=1; };
    pay(sbk,SB); pay(bbk,BB); h.cur=BB; h.sb=sbk; h.bbk=bbk; h.turn=after(h,bbk,k=>h.in[k]&&!h.allin[k]); P.h=h; settle(P); return P; }
  // after an action: the hand ends, the street ends, or the turn passes on
  function settle(P){ const h=P.h; if(!h||h.res) return;
    if(live(h).length===1){ finish(P); return; }
    const need=k=>h.in[k]&&!h.fold[k]&&!h.allin[k]&&(!h.acted[k]||h.bet[k]<h.cur);
    const more=[0,1,2,3].filter(need);
    if(more.length&&!(canAct(h).length===1&&h.bet[canAct(h)[0]]>=h.cur)){ if(!need(h.turn)) h.turn=after(h,h.turn,need); h.t=Date.now(); return; }
    // the street is done
    for(let k=0;k<N4;k++){ h.bet[k]=0; h.acted[k]=0; } h.cur=0; h.minR=BB;
    if(h.n===5||canAct(h).length<=1){ h.n=5; finish(P); return; }
    h.n=h.n===0?3:h.n+1; h.turn=after(h,h.d,k=>h.in[k]&&!h.fold[k]&&!h.allin[k]); h.t=Date.now(); }
  function finish(P){ const h=P.h, L2=live(h), won=[0,0,0,0];
    if(L2.length===1){ won[L2[0]]=pot(h); h.res={won,show:[],why:1}; }
    else { const v=[0,1,2,3].map(k=>L2.includes(k)?best7(hole(h,k).concat(board(h))):-1), left=h.put.slice();
      while(L2.some(k=>left[k]>0)){ const m=Math.min(...L2.filter(k=>left[k]>0).map(k=>left[k])), el=L2.filter(k=>left[k]>0); let pt=0; for(let k=0;k<N4;k++){ const a=Math.min(left[k],m); pt+=a; left[k]-=a; }
        const top=Math.max(...el.map(k=>v[k])), ws=el.filter(k=>v[k]===top), each=Math.floor(pt/ws.length); let rem=pt-each*ws.length; ws.forEach(k=>won[k]+=each); for(let i=1;i<=N4&&rem>0;i++){ const j=(h.d+i)%N4; if(ws.includes(j)){ won[j]++; rem--; } } }
      const rest=left.reduce((a,b)=>a+b,0); if(rest){ const k=L2.reduce((a,b)=>v[b]>v[a]?b:a); won[k]+=rest; }
      h.res={won,show:L2,val:v,why:0}; }
    for(let k=0;k<N4;k++) if(P.seats[k]) P.st[k]+=won[k]; h.turn=-1; h.resT=Date.now(); }
  function act(P,k,type,to){ const h=P.h; if(!h||h.res||h.turn!==k) return null; const st=P.st;
    const pay=a=>{ a=Math.max(0,Math.min(a,st[k])); st[k]-=a; h.bet[k]+=a; h.put[k]+=a; if(st[k]===0) h.allin[k]=1; };
    const owe=h.cur-h.bet[k];
    if(type==='fold') h.fold[k]=1;
    else if(type==='check'){ if(owe>0) return null; }
    else if(type==='call') pay(owe);
    else { const max=h.bet[k]+st[k]; let target=type==='allin'?max:Math.min(max,Math.max(to|0,h.cur+h.minR)); if(target<=h.cur){ pay(owe); }
      else { const inc=target-h.cur; pay(target-h.bet[k]); if(inc>=h.minR){ h.minR=inc; for(let j=0;j<N4;j++) if(j!==k) h.acted[j]=0; } h.cur=Math.max(h.cur,h.bet[k]); } }
    h.acted[k]=1; h.last={k,type,a:h.bet[k]}; settle(P); return P; }
  /* ---------- 許總管's play: his equity against random hands, then the pot odds ---------- */
  function equity(h,k,sims=260){ const mine=hole(h,k), bd=board(h), opp=live(h).length-1, used=new Set(mine.concat(bd)); const rest=[...Array(52).keys()].filter(c=>!used.has(c)); let win=0;
    for(let s=0;s<sims;s++){ const r=rest.slice(); for(let i=0;i<opp*2+5-bd.length;i++){ const j=i+Math.floor(Math.random()*(r.length-i)); [r[i],r[j]]=[r[j],r[i]]; }
      const full=bd.concat(r.slice(opp*2,opp*2+5-bd.length)), me=best7(mine.concat(full)); let best=true, tie=0; for(let o=0;o<opp;o++){ const v=best7([r[o*2],r[o*2+1]].concat(full)); if(v>me){ best=false; break; } if(v===me) tie++; } if(best) win+=tie?1/(tie+1):1; }
    return win/sims; }
  function xuMove(P,k){ const h=P.h, owe=h.cur-h.bet[k], pt=pot(h), eq=equity(h,k), odds=owe/(pt+owe||1), r=Math.random(), st=P.st[k];
    if(owe<=0){ if(eq>.62||(eq>.45&&r<.25)) return ['raise',h.cur+Math.max(h.minR,Math.round(pt*(eq>.8?.9:.6)/5)*5)]; if(r<.1) return ['raise',h.cur+Math.max(h.minR,Math.round(pt*.5/5)*5)]; return ['check']; }
    if(eq<odds-.04&&r>.06) return ['fold'];
    if(eq>.78&&st>owe) return r<.2&&eq>.9?['allin']:['raise',h.cur+Math.max(h.minR,Math.round((pt+owe)*.8/5)*5)];
    return ['call']; }
  /* ---------- 許總管 at the table ---------- */
  function xuSit(si){ const n=NPC.xu; if(!n||n.look) return; if(n.sSi===si&&n.kPoker) return; leaveSpot(n); n.errand=true; n.task=null; n.next=null; n.carry=null; n.kPoker=true; seatAt(n,si,'dsit',Infinity); }
  function xuLeave(){ const n=NPC.xu; if(!n||!n.kPoker) return; n.kPoker=false; leaveSpot(n); n.errand=false; n.busyUntil=0; n.act='idle'; }
  { const base=xuCome; xuCome=function(){ if(NPC.xu&&NPC.xu.kPoker){ toast(NT('kissa.pk.xubusy'),3000); return; } return base.apply(this,arguments); }; }
  const xuSay=(key,i=0)=>{ if(NPC.xu&&near(NPC.xu,8)) npcSay('xu',fill(NT(key,i)||NT(key,0),titleFill())); };
  /* ---------- the oldest browser deals, seats 許總管, plays his turns and keeps time ---------- */
  const setP=P=>hAct({poker:P});
  setInterval(()=>{ if(!window.__entered||hRank()!==0) return; let P=HOUSE.poker; if(!P) return; P=copy(P); const now=Date.now(); let ch=false;
    const here=new Set([...((NET.peers&&NET.peers.keys&&NET.peers.keys())||[]),MY_PID]);
    for(let k=0;k<N4;k++){ const p=P.seats[k]; if(p&&p!=='xu'&&!here.has(p)){ P.seats[k]=null; P.st[k]=0; ch=true; } }
    const h=P.h, between=!h||!!h.res;
    // a player gone from their chair folds; if it was their turn the hand moves on
    if(h&&!h.res) for(let k=0;k<N4;k++) if(h.in[k]&&!h.fold[k]&&P.seats[k]!==h.pid[k]){ h.fold[k]=1; h.acted[k]=1; if(h.turn===k||live(h).length<=1) settle(P); else settle(P); ch=true; }
    const humans=P.seats.filter(p=>p&&p!=='xu').length, xuK=P.seats.indexOf('xu');
    if(!humans){ setP(null); return; }
    if(between){ if(xuK<0&&humans<=2&&NPC.xu&&!NPC.xu.look){ const e=P.seats.indexOf(null); if(e>=0){ P.seats[e]='xu'; P.st[e]=START; P.nm[e]=npcName('xu'); ch=true; } }
      if(xuK>=0&&humans>=3){ P.seats[xuK]=null; P.st[xuK]=0; ch=true; } }
    if(between&&(!h||now>h.resT+7000)&&P.seats.filter((p,k)=>p&&P.st[k]>0).length>=2){ deal(P); ch=true; }
    const h2=P.h; if(h2&&!h2.res&&h2.turn>=0){ const k=h2.turn, who=P.seats[k];
      if(who==='xu'&&now>h2.t+1600+((h2.id.charCodeAt(0)+h2.n*7+k)%5)*500){ const [ty,to]=xuMove(P,k); act(P,k,ty,to); ch=true; }
      else if(who&&who!=='xu'&&now>h2.t+45000){ act(P,k,h2.cur>h2.bet[k]?'fold':'check'); ch=true; } }
    if(ch) setP(P); },700);
  /* ---------- sitting down and standing up ---------- */
  const myK=()=>SEATS4.indexOf(ME.seat);
  let wasK=-1;
  function onSeat(){ const k=myK(); if(k===wasK) return; const P0=HOUSE.poker;
    if(wasK>=0&&P0&&P0.seats[wasK]===MY_PID){ const P=copy(P0); P.seats[wasK]=null; P.st[wasK]=0; setP(P); }
    if(k>=0){ const P=copy(HOUSE.poker||{seats:[null,null,null,null],nm:['','','',''],st:[0,0,0,0],h:null});
      if(P.seats[k]&&P.seats[k]!==MY_PID){ toast(NT('kissa.pk.taken'),2500); } else { P.seats[k]=MY_PID; P.st[k]=START; P.nm[k]=myName||''; setP(P); toast(NT('kissa.pk.wait',0),3000); } }
    wasK=k; }
  /* ---------- the table: cards, chips, the dealer's button ---------- */
  const CW=.063, CH=.088, cardTex={}, cardMat=c=>{ if(cardTex[c]) return cardTex[c];
    const red=suit(c)===1||suit(c)===2, ink=red?'#b01e24':'#16161a', r=RK[rank(c)]==='T'?'10':RK[rank(c)], su=SU[suit(c)];
    const t=textCanvas(128,180,(g,w,h)=>{ g.fillStyle='#fbfaf6'; g.fillRect(0,0,w,h); g.strokeStyle='#c8c4b8'; g.lineWidth=3; g.strokeRect(2,2,w-4,h-4); g.fillStyle=ink; g.textAlign='center'; g.textBaseline='middle';
      g.font='bold 34px serif'; g.fillText(r,24,26); g.font='30px serif'; g.fillText(su,24,58); g.save(); g.translate(w-24,h-26); g.rotate(Math.PI); g.font='bold 34px serif'; g.fillText(r,0,0); g.font='30px serif'; g.fillText(su,0,-32); g.restore(); g.font='72px serif'; g.fillText(su,w/2,h/2+4); });
    return cardTex[c]=new THREE.MeshStandardMaterial({map:t,roughness:.6}); };
  const backMat=new THREE.MeshStandardMaterial({roughness:.6,map:textCanvas(128,180,(g,w,h)=>{ g.fillStyle='#fbfaf6'; g.fillRect(0,0,w,h); g.fillStyle='#1e4a32'; g.fillRect(8,8,w-16,h-16); g.strokeStyle='#c8a050'; g.lineWidth=2; for(let i=-h;i<w+h;i+=12){ g.beginPath(); g.moveTo(i,8); g.lineTo(i+h,h); g.stroke(); g.beginPath(); g.moveTo(i,h-8); g.lineTo(i+h,0); g.stroke(); } g.lineWidth=4; g.strokeRect(14,14,w-28,h-28); })});
  const chipM=[[0xf2efe6,0x2a4a8a],[0xb8282e,0xf2efe6],[0x1e5a32,0xf2efe6],[0x16161a,0xc8a050]].map(([a,b])=>new THREE.MeshStandardMaterial({roughness:.4,map:textCanvas(64,8,(g,w,h)=>{ g.fillStyle='#'+a.toString(16).padStart(6,'0'); g.fillRect(0,0,w,h); g.fillStyle='#'+b.toString(16).padStart(6,'0'); for(let x=0;x<w;x+=16) g.fillRect(x,0,6,h); })}));
  const chipTop=chipM.map(m=>m), chipGeo=new THREE.CylinderGeometry(.019,.019,.0035,18), cardGeo=new THREE.PlaneGeometry(CW,CH);
  const TBL=new THREE.Group(); scene.add(TBL); ZL_DYN.push(TBL);
  const yaw0=()=>{ const k=myK(); const p=POS[k>=0?k:0]; return Math.atan2(p.dx,p.dz); };   // turn the shared cards toward me
  function card(c,x,z,rot,up){ const m=new THREE.Mesh(cardGeo,up?cardMat(c):backMat); m.rotation.set(-Math.PI/2,0,rot); m.position.set(x,T.top+.002,z); TBL.add(m); return m; }
  function chips(n,x,z){ let left=n, y=T.top+.002, col=0; const D=[[100,3],[25,2],[5,1],[1,0]]; let k=0; for(const [d,ci] of D){ let c=Math.floor(left/d); left-=c*d; c=Math.min(c,12); for(let i=0;i<c;i++){ const m=new THREE.Mesh(chipGeo,chipM[ci]); m.position.set(x+col*.042,y+.0018+i*.0036,z); TBL.add(m); } if(c){ col++; } if(col>=3) break; } }
  let drawnKey='';
  function drawTable(){ const P=HOUSE.poker, h=P&&P.h, k0=myK(), key=JSON.stringify([P&&P.st,h&&[h.id,h.n,h.fold,h.bet,h.put,h.d,!!h.res]])+k0; if(key===drawnKey) return; drawnKey=key; TBL.clear(); if(!P) return;
    const toward=yaw0();
    for(let k=0;k<N4;k++){ if(!P.seats[k]) continue; const p=POS[k], ux=-p.dx, uz=-p.dz, sx=uz, sz=-ux, rot=Math.atan2(p.dx,p.dz), at=(r,s)=>[T.cx+p.dx*r+sx*s,T.cz+p.dz*r+sz*s];
      { const [x,z]=at(.42,.12); chips(P.st[k],x,z); }
      if(h){ if(h.in[k]&&!h.fold[k]){ const show=k===k0||(h.res&&h.res.show.includes(k)); hole(h,k).forEach((c,i)=>{ const [x,z]=at(.33,-.05+i*.07); card(c,x,z,rot,show); }); }
        if(h.bet[k]){ const [x,z]=at(.22,0); chips(h.bet[k],x,z); }
        if(h.d===k){ const [x,z]=at(.36,-.18); const b=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.008,20),[new THREE.MeshStandardMaterial({color:0xf2efe6,roughness:.4}),new THREE.MeshStandardMaterial({roughness:.4,map:textCanvas(64,64,(g,w,hh)=>{ g.fillStyle='#f2efe6'; g.fillRect(0,0,w,hh); g.fillStyle='#16161a'; g.font='bold 40px serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('D',w/2,hh/2+2); })}),new THREE.MeshStandardMaterial({color:0xf2efe6})]); b.position.set(x,T.top+.006,z); TBL.add(b); } } }
    if(h){ const bd=board(h), c=Math.cos(toward), s=Math.sin(toward); bd.forEach((cd,i)=>{ const o=(i-2)*.072; card(cd,T.cx+c*o,T.cz-s*o,toward,true); });
      const tot=pot(h)-h.bet.reduce((a,b)=>a+b,0); if(tot>0) chips(tot,T.cx-s*.13-c*.04,T.cz-c*.13+s*.04); } }
  /* ---------- what I see: my cards, the board, the pot, the stacks, and the buttons when it is my turn ---------- */
  const hud=document.createElement('div'); hud.style.cssText='position:fixed;left:50%;bottom:16px;transform:translateX(-50%);background:rgba(22,30,24,.9);color:#f3ead4;padding:9px 14px;border-radius:9px;font:14px "Noto Serif TC",serif;display:none;z-index:30;max-width:96vw;text-align:center;line-height:1.7';
  document.body.appendChild(hud);
  const red=c=>suit(c)===1||suit(c)===2, cspan=c=>`<b style="display:inline-block;background:#fbfaf6;color:${red(c)?'#b01e24':'#16161a'};border-radius:3px;padding:0 4px;margin:0 2px">${cardTxt(c)}</b>`;
  let hudKey='', amt=0;
  function drawHud(){ const P=HOUSE.poker, k=myK(); if(k<0||!P||P.seats[k]!==MY_PID){ hud.style.display='none'; hudKey=''; return; } hud.style.display='block'; const h=P.h;
    const key=JSON.stringify([P,k]); if(key===hudKey) return; hudKey=key; const HN=L('kissa.pk.hands'), nm=j=>P.seats[j]==='xu'?npcName('xu'):(P.seats[j]===MY_PID?NT('kissa.pk.me'):(P.nm[j]||'訪客'));
    let top='', mid='', btns='';
    if(h&&h.in[k]) top=`${esc(NT('kissa.pk.t',1))}　${hole(h,k).map(cspan).join('')}`;
    if(h){ top+=`　${esc(NT('kissa.pk.board',0))}　${board(h).map(cspan).join('')||'—'}　${esc(NT('kissa.pk.board',1))} ${pot(h)}`; }
    mid=[0,1,2,3].filter(j=>P.seats[j]).map(j=>{ let t=`${esc(nm(j))} ${P.st[j]}`; if(h){ if(h.fold[j]) t+=`（${esc(NT('kissa.pk.fold',0))}）`; else if(h.allin[j]) t+=`（${esc(NT('kissa.pk.fold',1))}）`; if(h.res&&h.res.show.includes(j)&&j!==k) t+=' '+hole(h,j).map(cspan).join(''); if(!h.res&&h.turn===j) t=`<u>${t}</u>`; } return t; }).join('　');
    if(h&&h.res){ const W=[0,1,2,3].filter(j=>h.res.won[j]>0); mid+='<br>'+W.map(j=>esc(fill(NT('kissa.pk.win',h.res.why?1:0),{名:nm(j),n:h.res.won[j],牌:h.res.val?HN[catOf(h.res.val[j])]||'':''}))).join('；'); }
    else if(!h) mid+='<br>'+esc(NT('kissa.pk.wait',P.seats.filter(Boolean).length>=2?1:0));
    if(h&&!h.res&&h.turn===k){ const owe=h.cur-h.bet[k], max=h.bet[k]+P.st[k], minTo=Math.min(max,h.cur+h.minR), half=Math.min(max,h.cur+Math.max(h.minR,Math.round((pot(h)+owe)/2/5)*5)), full=Math.min(max,h.cur+Math.max(h.minR,Math.round((pot(h)+owe)/5)*5));
      const b=(id,t)=>`<button type="button" data-pk="${id}" style="margin:2px 3px">${esc(t)}</button>`;
      btns=b('fold',NT('kissa.pk.btn',0))+(owe>0?b('call',fill(NT('kissa.pk.btn2',0),{n:Math.min(owe,P.st[k])})):b('check',NT('kissa.pk.btn',1)));
      if(max>h.cur&&P.st[k]>owe){ btns+=b('r:'+minTo,fill(NT('kissa.pk.raise',0),{n:minTo})); if(half>minTo&&half<max) btns+=b('r:'+half,NT('kissa.pk.size',0)+' '+half); if(full>half&&full<max) btns+=b('r:'+full,NT('kissa.pk.size',1)+' '+full); }
      btns+=b('allin',NT('kissa.pk.btn2',1)); }
    else if(h&&!h.res) btns=`<span style="opacity:.8">${esc(fill(NT('kissa.pk.turn',1),{名:nm(h.turn)}))}</span>`;
    if(P.st[k]===0&&(!h||h.res||!h.in[k])) btns+=`<button type="button" data-pk="rebuy" style="margin:2px 3px">${esc(NT('kissa.pk.rebuy',0))}</button>`;
    hud.innerHTML=`<div>${top}</div><div style="font-size:13px;opacity:.92">${mid}</div><div>${btns}</div>`;
    hud.querySelectorAll('[data-pk]').forEach(bt=>bt.onclick=()=>{ const P2=copy(HOUSE.poker), id=bt.dataset.pk; if(!P2) return;
      if(id==='rebuy'){ P2.st[k]=START; setP(P2); toast(fill(NT('kissa.pk.rebuy',1),{n:START}),2500); return; }
      const r=id.startsWith('r:')?act(P2,k,'raise',+id.slice(2)):act(P2,k,id); if(r){ try{ noiseBurst(.03,2600,6,.05); }catch{} setP(r); } }); }
  /* ---------- every frame: seats, 許總管's chair, the table, the panel; his remarks on a new hand and at the end ---------- */
  let lastHand='', lastRes='';
  ZL_ANIM.push(()=>{ onSeat(); const P=HOUSE.poker, xk=P?P.seats.indexOf('xu'):-1; if(xk>=0) xuSit(SEATS4[xk]); else xuLeave();
    drawTable(); drawHud(); const h=P&&P.h;
    if(h&&h.id!==lastHand){ lastHand=h.id; if(xk>=0) xuSay('kissa.pk.xu',0); try{ for(let i=0;i<6;i++) noiseBurst(.02,3000,5,.03,i*.07); }catch{} }
    if(h&&h.res&&h.id!==lastRes){ lastRes=h.id; if(xk>=0) xuSay('kissa.pk.xu3',h.res.won[xk]>0?0:1); } });
  window.__pokerAct=()=>{};
} }
// {% endraw %}

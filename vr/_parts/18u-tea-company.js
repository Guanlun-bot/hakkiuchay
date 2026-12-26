// {% raw %}
/* ================= 陪喝茶：我泡茶而沒有別的訪客在線上時，三位家人過來坐下，陪著喝 =================
   Whoever is free and nearest (the household, the pages last) leaves what they are doing for the guests' seats of the table I brew at; the
   host's seat is never taken. When the tea is served each lifts the cup in front of them, three sips, at their own pace, and
   again with every new pot. They get up when I have left the table, another visitor has come, a meal begins or the tea is over.
   Only on this machine, as with everything the household does for one visitor (18m-music.js). n.tc {S, si, i, sat, key, left, t0}:
   the claim on somebody; the hands are worked out before the figure is posed (hands), the cup from where the palm has come (cups). */
{ const V=THREE.Vector3, sm=THREE.MathUtils.smoothstep, clamp=THREE.MathUtils.clamp, T={near:1.3,take:1.45,up:2.6,tip:2.75,end:3.75,down:5,let:5.15,off:5.9};
  const kin=NPCS.filter(x=>!x.ext).map(x=>NPC[x.id]).filter(Boolean), guests=()=>kin.filter(n=>n.tc), kid=n=>n.id==='fu'||n.id==='lai';
  const meal=()=>{ const p=mealState().phase; return p==='serve'||p==='eat'; };
  const free=n=>canAct(n)&&!n.mus&&!n.seated&&(!n.pose||n.pose==='dsit'||n.pose==='tea')&&!(n.tcNo>Date.now())&&!(n.id==='huo'&&mealState().phase);
  let set=null, seenAt=0, next=0, said=0;
  // the table I am the host of, while I sit there (or have only just got up)
  function table(){ if(others.size||meal()) return null; const now=Date.now(); for(const S of TEA_SETS){ const {s,el,on}=teaNow(S); if(!on||!s.mine) continue; if(S.seats.includes(ME.seat)||el<8){ seenAt=now; return S; } if(S===set&&now-seenAt<20000) return S; } return null; }
  // taken for something else: up, and no more claim on them
  const leave0=leaveSpot; leaveSpot=function(n){ if(n.tc){ n.tc=null; n.tcNo=Date.now()+60000; } return leave0(n); };
  const release=n=>{ if(!n.tc) return; leaveSpot(n); n.tcNo=0; n.errand=false; n.path=[]; n.then=null; n.act='idle'; n.busyUntil=Date.now()+300+Math.random()*2500; };
  const midSip=n=>n.tc.t0>0&&performance.now()/1000-n.tc.t0<T.off;
  // they are to be there before the water has boiled. Whoever is too far off for that, and out of my sight, sets out from a place on their way that I cannot see either
  const WAY=11, unseen=p=>{ const dx=p.x-ME.x, dz=p.z-ME.z, L=Math.hypot(dx,dz); return L>3&&(!npcClear(ME.x,ME.z,p.x,p.z)||(-Math.sin(ME.yaw)*dx-Math.cos(ME.yaw)*dz)/L<-.35); };
  function nearer(n,to){ if(!unseen(n)) return; const r=route({x:n.x,z:n.z},to); if(!r||!r.length) return; const L=[{x:n.x,z:n.z},...r]; let left=WAY, best=null;
    for(let i=L.length-1;i>0&&left>0;i--){ const a=L[i], b=L[i-1], d=Math.hypot(a.x-b.x,a.z-b.z); for(let q=0;q<d&&q<left;q+=.5){ const p={x:a.x+(b.x-a.x)*q/d,z:a.z+(b.z-a.z)*q/d}; if(WAY-left+q>3&&unseen(p)&&walkable(p.x,p.z)&&!kin.some(o=>o!==n&&Math.hypot(o.x-p.x,o.z-p.z)<.6)) best=p; } left-=d; if(i===1&&left>0) return; }   // near enough as it is
    if(best) npcPlace(n,best); }
  function go(n){ const s=SEATS[n.tc.si]; s.ap=s.ap||seatApproach(s); n.tc.sent=Date.now(); npcGo(n,s.ap,m=>{ if(!m.tc) return; const P=seatPlace(s), f=P.low?.06:.03; npcPlace(m,{x:s.x-Math.sin(s.yaw)*f,z:s.z-Math.cos(s.yaw)*f},s.yaw); m.hb=null; m.sSi=m.tc.si; m.pose=P.low?'zazen':'dsit'; m.zen=P.low?{hip:s.fit?s.fit.top+.075:IY+.155,floor:IY+.012}:null; m.act='staff'; m.busyUntil=Infinity; m.tc.sat=true;
      if(said<2&&Math.hypot(ME.x-m.x,ME.z-m.z)<4) npcSay(m.id,TT('tea.guest',said++)); }); }
  const taken=si=>si===ME.seat||occupied(si);
  function people(){ const S=table(), now=Date.now();
    for(const n of guests()){ if(!n.errand){ n.tc=null; n.tcNo=now+10*60000; continue; } if(n.tc.S!==S){ if(!midSip(n)||others.size) release(n); } else if(!n.tc.sat&&n.act!=='walk'&&now-n.tc.sent>4000) go(n); }
    if(S!==set){ set=S; said=0; } if(!S||now<next) return;
    const L=guests(), seats=S.seats.filter((si,i)=>i!==S.hosts[0]&&!taken(si)&&!L.some(n=>n.tc.si===si)); if(L.length>=3||!seats.length) return;
    const si=seats[0], q=SEATS[si], n=kin.filter(free).sort((a,b)=>(kid(a)-kid(b))*1000+Math.hypot(a.x-q.x,a.z-q.z)-Math.hypot(b.x-q.x,b.z-q.z))[0]; if(!n) return;
    leaveSpot(n); n.tcNo=0; if(n.g.position.y<.5) nearer(n,seatApproach(q)); n.errand=true; n.task=null; n.next=null; n.then=null; n.carry=null; n.prop=null; n.path=[]; n.act='idle'; n.busyUntil=Infinity; n.tc={S,si,i:L.length,sat:false,key:0,left:3,t0:0,at:0}; next=now+350; go(n); }
  const seatNpc0=window.__seatNpc; window.__seatNpc=si=>!!(seatNpc0&&seatNpc0(si))||guests().some(n=>n.tc.si===si);
  // I want that very seat: they give it up
  const yield0=window.__npcYield; window.__npcYield=si=>{ const n=guests().find(n=>n.tc.si===si); if(n){ release(n); return !occupied(si); } return !!(yield0&&yield0(si)); };

  /* ---- drinking ---- */
  const _a=new V(), _b=new V(), _c=new V(), _d=new V(), _q=new THREE.Quaternion(), _x=new V(), mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
  const upAt=t=>sm(t,T.take,T.up)*(1-sm(t,T.end,T.down)), tipAt=t=>sm(t,T.tip,T.tip+.4)*(1-sm(t,T.end-.35,T.end)), H={gf:.036,md:.043,ir:.04};
  // where the foot of the cup should be, t seconds into a sip
  function path(n,g,t,v){ const k=upAt(t), b=tipAt(t), h=H[n.tc.S.field]; _b.set(0,-.052-h+.034*b,-.131-.014*b).applyMatrix4(n.tc.hd); v.lerpVectors(g.userData.rest,_b,k); v.y+=.05*Math.sin(Math.PI*k)*(1-k); return v; }
  function sipHands(n){ const c=n.tc, now=performance.now()/1000; if(!c||!c.sat||!c.hd) return false; const {s,el,on}=teaNow(c.S); if(!on||c.S!==set&&!midSip(n)) return false;
    if(c.key!==s.at){ c.key=s.at; c.left=3; c.t0=0; c.at=0; } const wait=teaServe(c.S,s)-el; if(wait>-.5) return false;
    if(!c.at) c.at=now+1.2+c.i*1.7+Math.random()*1.5;   // one after the other, the first when all have been served
    if(!c.t0&&c.left>0&&now>c.at){ c.t0=now; c.left--; } if(!c.t0) return false; const t=now-c.t0; if(t>T.off){ c.t0=0; c.at=now+9+Math.random()*14; return false; }
    const g=c.S.cup(c.S.seats.indexOf(c.si)); if(!g.userData.rest) g.userData.rest=g.position.clone(); const h=H[c.S.field], k=sm(upAt(t),0,.45); path(n,g,t,_c); _c.y+=h*(1-.45*k)+.008*(1-k);
    // bent forward as far as the arm is short of it, upright again with the cup
    const d=_c.distanceTo(c.sh); n._ul=.03+clamp((d-.48)*2.4,0,.95)*(sm(t,0,T.near*.7)*(1-sm(t,T.take,T.up))+sm(t,T.end,T.down-.2)*(1-sm(t,T.let,T.off)));
    if(t<T.let+.15) handTo(n,1,{at:_c.clone(),n:mix([-.5,-.85,.05],[-1,0,.2],k),g:mix([-.45,-.35,-.85],[-.45,.3,-.85],k),sh:t<T.near-.25?'open':'cup',grip:true,pole:[.45,-1,.15]});
    handTo(n,0,{p:[.095,.978,-.25],n:[0,-1,-.05],g:[-.22,-.05,-1],sh:'lap',pole:[.8,-1,.3]}); n._cupTo=_c.clone(); return true; }
  // after the household is posed: the cup goes where the palm has really come to
  window.__teaCups=()=>{ for(const n of guests()){ const c=n.tc; if(!c.sat) continue; { const P=n.g.userData.parts; P.arms[1].updateWorldMatrix(true,false); P.head.updateWorldMatrix(true,false); c.hd=(c.hd||new THREE.Matrix4()).copy(P.head.matrixWorld); if(!c.t0) (c.sh=c.sh||new V()).setFromMatrixPosition(P.arms[1].matrixWorld); }   // where head and shoulder are: while the next pose is thought out, the figure is not in it yet
      const {s,el,on}=teaNow(c.S); if(!on||c.key!==s.at||el<teaServe(c.S,s)) continue; const g=c.S.cup(c.S.seats.indexOf(c.si)); if(!g||!g.userData.rest) continue;
      const t=c.t0?performance.now()/1000-c.t0:-1; fillCup({g,liq:g.userData.tea,type:c.S.field==='gf'?'tea':c.S.field},c.left+(t>=0&&t<T.tip+.5?1:0)); if(t<T.take||t>T.down+.1){ g.position.copy(g.userData.rest); g.quaternion.identity(); continue; }
      path(n,g,t,_a); if(n._cupTo) _a.addScaledVector(palmPos(n,_d,1).sub(n._cupTo),sm(t,T.take,T.take+.35)*(1-sm(t,T.down-.35,T.down))); g.position.copy(_a); g.quaternion.setFromAxisAngle(_x.set(Math.cos(n.yaw),0,-Math.sin(n.yaw)),.8*tipAt(t)); } };
  const hands0=handsOf; handsOf=function(n,o,w,go,talking,posed){ if(n.tc&&n.tc.sat&&n.pose&&sipHands(n)){ n._cup=n._sticks=false; for(const q of [n.cup,n.sticks]) if(q) q.visible=false; return; } return hands0(n,o,w,go,talking,posed); };
  // sitting there: turned to the table; the eyes on the brewing, then on whoever is at it, down to the cup when it is lifted
  const pose0=window.__staffPose; window.__staffPose=(n,P,dt,w)=>{ pose0(n,P,dt,w); if(!n.zen||n.pose!=='zazen') n.zen=n.pose==='zazen'?n.zen:null; const c=n.tc; if(!c||!c.sat||!n.pose) return; n.yaw=SEATS[c.si].yaw;
    // down on the seat that is there, the knees under the table
    { const F=SEATS[c.si].fit; if(n.pose==='dsit'&&F){ const H=n.hh||1; P.F.position.y=F.top-.808*H; const hip=F.top+.072*H, knee=Math.min(.47*H,(F.under||9)-.085); P.legs[0].rotation.x=P.legs[1].rotation.x=Math.acos(clamp((hip-knee)/(.44*H),-.35,.6)); } }
    if(midSip(n)){ const t=performance.now()/1000-c.t0, u=upAt(t); n._hy=0; P.head.rotation.x=.34*(1-u)-.16*tipAt(t); return; }
    const f=(w*.09+(n.ioff||0))%1, at=f<.45?c.S.focus:f<.8?ME:(guests().find(o=>o!==n)||ME); let q=Math.atan2(-(at.x-n.x),-(at.z-n.z))-n.yaw; q=Math.atan2(Math.sin(q),Math.cos(q)); n._hy=clamp(q,-.9,.9); P.head.rotation.x=f<.45?.24:.05; };
  ZL_ANIM.push(()=>people()); window.__teaGuests=guests; }
// {% endraw %}

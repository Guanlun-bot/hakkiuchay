// {% raw %}
/* ---------------- the others move as they really moved ----------------
   Every state sent carries the time of the picture it was taken in, on the walker's own clock (mt). Here the states of each person are
   kept in a row and drawn a moment late, in between two that have both arrived, so an uneven line is not seen as an uneven walk. How late
   follows the line: a good one some 120 ms, a bad one up to 450. Used for the people of the house too (21a-household-sync.js). */
const TRK_MAX=450, trkAng=a=>Math.atan2(Math.sin(a),Math.cos(a));
function trkNew(){ return {q:[],d:120,need:[],off:[],o:null,pt:0,last:0,at:0}; }
// one state: t its own time (null: none sent, an older page, so the time it came), s {x,z,r,y,vx,vz}
function trkPut(K,t,s,now=performance.now()){ const Q=K.q, l=Q[Q.length-1]; if(!(t>0)) t=now; if(l&&t<=l.t){ if(l.t-t>3000){ Q.length=0; K.off.length=0; K.need.length=0; } else return; }
  // the difference between the two clocks, with the quickest trip of the last seconds
  const b=Math.floor(now/2500), O=K.off, e=O[O.length-1]; if(!e||e.b!==b){ O.push({b,v:now-t}); if(O.length>6) O.shift(); } else if(now-t<e.v) e.v=now-t; K.o=Math.min(...O.map(e=>e.v));
  const p=Q[Q.length-1], going=p&&(p.vx||p.vz);
  if(p){ if(Math.hypot(s.x-p.x,s.z-p.z)>6) Q.length=0;                                     // through a gate to somewhere else: no gliding there
    else if(!going&&t-p.t>160) Q.push({...p,t:t-110});                                     // stood still till just now
    else if(t-p.t<700){ K.need.push({at:now,v:now-K.o-p.t}); while(K.need.length>1&&now-K.need[0].at>6000) K.need.shift(); } }
  Q.push({t,...s}); K.at=now; }
// where they are to be drawn now; null when nothing is known. dt: since the last picture
const _trk={x:0,z:0,r:0,y:0};
function trkAt(K,dt,now=performance.now()){ const Q=K.q; if(!Q.length) return null;
  let want=100; for(const e of K.need) if(now-e.at<6000&&e.v>want) want=e.v; want=Math.min(TRK_MAX,want+12);
  const l=Q[Q.length-1], still=now-K.o-K.d>l.t+150; if(still) K.d=want; else K.d+=Math.max(-.05*dt*1000,Math.min(.16*dt*1000,want-K.d));   // later or sooner by degrees, unless nobody is walking
  const oo=K.so==null||Math.abs(K.o-K.so)>400?K.o:K.so+Math.max(-.08*dt*1000,Math.min(.08*dt*1000,K.o-K.so)); K.so=still?K.o:oo; let t=now-K.so-K.d; if(t<K.pt&&K.pt-t<300) t=K.pt; K.pt=t;
  while(Q.length>2&&Q[1].t<=t) Q.shift(); const a=Q[0], b=Q[1];
  if(!b||t<=a.t){ const e=b?0:Math.max(0,Math.min(.12,(t-a.t)/1000)); _trk.x=a.x+(a.vx||0)*e; _trk.z=a.z+(a.vz||0)*e; _trk.r=a.r; _trk.y=a.y; return _trk; }
  if(t>=b.t){ const e=Math.min(.12,(t-b.t)/1000); _trk.x=b.x+(b.vx||0)*e; _trk.z=b.z+(b.vz||0)*e; _trk.r=b.r; _trk.y=b.y; return _trk; }
  const k=(t-a.t)/(b.t-a.t); _trk.x=a.x+(b.x-a.x)*k; _trk.z=a.z+(b.z-a.z)*k; _trk.r=a.r+trkAng(b.r-a.r)*k; _trk.y=a.y+(b.y-a.y)*k; return _trk; }
// {% endraw %}

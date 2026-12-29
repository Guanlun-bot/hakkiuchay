// {% raw %}
/* ---------------- the animals and the weather, alike for everybody in the room ----------------
   One computer thinks for the animals and has the say about the weather: the same that runs the household (21a-household-sync.js calls
   tick). CRE.led is true on the others: they make no choices of their own and draw what comes over.
     folk()         everybody about, myself first: {me, id, x, z, y, ey, yaw, vx, vz, v, fly, jy, low}; animals take notice of them all alike
     by(x,z,r)      is there anybody near? The one who runs the animals runs them wherever somebody is, the others only where they are themselves
     add(name,o)    something shared as it is: o.get(full) what to send (undefined: nothing), o.put(value,full) what has come
     flock(name,L)  animals that walk about: where they are is drawn a moment late and evenly (07b-motion.js), their state at its moment
     say(name,d)    something done just now (stroked a cat, thrown feed): o.on(d,from) runs here at once (from null) and on all the others
     o.take()       this computer has just come to run them: they go on from where they are
     h(n,k)         chance that comes out the same everywhere: 0–1 from two whole numbers, for looking round, blinking and the like */
const CRE=(()=>{ const S={}, now=()=>performance.now(), r3=v=>Math.round(v*1000)/1000, got=new Set(), L=[]; let at=-1, sent=0, fullAt=0, heard=-1e9, from=null;
  const C={led:false,live:false,S,
    h(n,k=0){ let x=Math.imul((n|0)^0x9e3779b9,0x85ebca6b)^Math.imul(k+1,0xc2b2ae35); x^=x>>>15; x=Math.imul(x,0x2c1b3c6d); x^=x>>>12; x=Math.imul(x,0x297a2d39); x^=x>>>15; return (x>>>0)/4294967296; },
    T:()=>Date.now()/1000,
    folk(){ if(at===ME.at&&L.length) return L; at=ME.at; L.length=0; const y=floorY(ME.x,ME.z), v=Math.hypot(ME.vx||0,ME.vz||0); L.push({me:true,id:MY_PID,x:ME.x,z:ME.z,y,ey:ME.eye||1.6,yaw:ME.yaw,vx:ME.vx||0,vz:ME.vz||0,v,fly:!!ME.fly,jy:ME.jy||0,low:!!ME.crouch,sit:ME.seat>=0});
      for(const [id,o] of others){ const g=o.av.g, p=o.p, vx=num(p.vx), vz=num(p.vz); L.push({me:false,id,x:g.position.x,z:g.position.z,y:g.position.y,ey:g.position.y+(p.cr?1.05:1.6),yaw:g.rotation.y,vx,vz,v:Math.hypot(vx,vz),fly:num(p.fy)>0,jy:o.jyNow||0,low:!!p.cr,sit:num(p.s,-1)>=0}); } return L; },
    by(x,z,r){ if(C.led) return Math.hypot(ME.x-x,ME.z-z)<r; return C.folk().some(p=>Math.hypot(p.x-x,p.z-z)<r); },
    nearest(x,z){ let b=null, d=1e9; for(const p of C.folk()){ const e=Math.hypot(p.x-x,p.z-z); if(e<d){ d=e; b=p; } } return b; },
    add(name,o){ S[name]=o; return o; },
    // L: the animals. o.read(b) [x,z,yaw,y]; o.state(b) what else they are at; o.hear(b,state); o.idle() nobody is near: nothing to tell
    flock(name,L,o){ const K=L.map(()=>({trk:trkNew(),ev:[],x:null,go:false,j:''})), read=o.read||(b=>[b.x,b.z,b.yaw,b.y||0]);
      return C.add(name,Object.assign(o,{ list:L, read,
        get(full){ if(o.idle&&o.idle()) return undefined; const out=[], t=ME.at; L.forEach((b,i)=>{ const k=K[i], v=read(b).map(r3), s=o.state(b), j=JSON.stringify(s), X=k.x, mv=!X||v.some((e,n)=>Math.abs(e-X.v[n])>.003), c=full||!X||j!==k.j; if(!c&&!mv&&!k.go){ X.t=t; return; }
            const g=X?Math.max(.05,(t-X.t)/1000):1, go=!!X&&mv&&Math.hypot(v[0]-X.v[0],v[1]-X.v[1])<3; out.push([i,...v,go?r3((v[0]-X.v[0])/g):0,go?r3((v[1]-X.v[1])/g):0,...(c?[s]:[])]); k.x={v,t}; k.go=go; k.j=j; }); return out.length?out:undefined; },
        put(d,full,t){ if(!Array.isArray(d)) return; for(const e of d){ const k=Array.isArray(e)&&K[e[0]]; if(!k) continue; trkPut(k.trk,t,{x:num(e[1]),z:num(e[2]),r:num(e[3]),y:num(e[4]),vx:num(e[5]),vz:num(e[6])}); if(k.trk.q.length>60) k.trk.q.shift(); if(e[7]&&typeof e[7]==='object'){ k.ev.push({t,s:e[7]}); if(k.ev.length>40) k.ev.shift(); } } },
        // where number i is now; its news is told to it when its moment comes. t: that moment on the clock of whoever runs them
        pos(i,dt){ const k=K[i], q=trkAt(k.trk,dt); if(!q) return null; while(k.ev.length&&(!k.has||k.ev[0].t<=k.trk.pt+1)){ k.has=true; o.hear(L[i],k.ev.shift().s); } return {x:q.x,z:q.z,r:q.r,y:q.y,t:k.trk.pt}; },
        reset(){ for(const k of K){ k.trk=trkNew(); k.ev.length=0; k.has=false; k.x=null; k.j=''; k.go=false; } }})); },
    say(name,d){ S[name]?.on?.(d,null); if(C.live&&NET.peers.size) NET.bcast?.({k:'crev',n:name,d}); },
    soon(){ sent=0; },
    tick(host,live){ const t=now(), led=!!live&&host!==null&&t-heard<9000; C.live=!!live; if(led!==C.led){ C.led=led; for(const k in S){ if(!led){ S[k].take?.(); S[k].reset?.(); } } if(!led) from=null; }
      if(!live||host!==null||!NET.peers.size||!window.__entered) return; for(const k of NET.peers.keys()) if(!got.has(k)){ got.add(k); fullAt=0; sent=0; } for(const k of got) if(!NET.peers.has(k)) got.delete(k);
      if(t-sent<195) return; sent=t; const full=t-fullAt>3000; if(full) fullAt=t; const s={}; let any=full; for(const k in S){ const v=S[k].get?.(full); if(v!==undefined){ s[k]=v; any=true; } }
      if(any) NET.bcast?.({k:'cre',t:Math.round(ME.at*10)/10,f:full?1:0,s}); }};
  window.__creRecv=(d,k)=>{ if(!d||typeof d!=='object') return; if(d.k==='crev'){ if(d.d&&typeof d.d==='object') S[d.n]?.on?.(d.d,k); return; } if(d.k!=='cre'||k!==window.__hh?.host||!d.s||typeof d.s!=='object') return;
    if(k!==from){ if(!d.f) return; from=k; for(const n in S) S[n].reset?.(); } heard=now(); for(const n in d.s) S[n]?.put?.(d.s[n],!!d.f,num(d.t)); };
  return C; })();
window.__cre=CRE; CRE.add('wx',WX.share); if(typeof VIV!=='undefined'&&VIV.share) CRE.add('frogs',VIV.share); CRE_READY=()=>true;
// {% endraw %}

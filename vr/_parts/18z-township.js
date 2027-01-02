// {% raw %}
/* ================= 宅外的地：書齋周邊的斗安鄉 =================
   照《斗安東半部土地利用推定圖》做的第一塊：學鳩齋方圓約 1.5 公里（磺水嶺西南的山坳、南稜、大陂溪、斗安大橋、卡拉洛安、溫泉街、渡頭）。
   資料：vr/douan/near.bin（高度 5 公尺一格、地面種類 10 公尺一格）、near.json（溪、路、房子、樹、光電板）、far.bin（更遠的山，100 公尺一格），
   都由 tools/make-near.py 算出來，要改地形先改那裡再重跑。讀不到時宅外是一片平地，宅子照常能用。
   +x 朝北（大門）、+z 朝東，公尺；宅子在 (19, 9.8)；y＝海拔 − 19.5，宅子的地面是 0。
   宅子四周 FIELD 這一塊是平的田，田埂、稻子、水塘都在 19-land.js 和 19d-near.js。 */
var TWP=await (async()=>{
  const get=async(u,k)=>{ const r=await fetch(u); if(!r.ok) throw Error(u+' '+r.status); return r[k](); };
  let J=null, H=null, KIND=null, FARH=null;
  try{ const [j,b,f]=await Promise.all([get('douan/near.json?v=10','json'),get('douan/near.bin?v=10','arrayBuffer'),get('douan/far.bin?v=1','arrayBuffer')]); const n=j.nx*j.nz; H=new Int16Array(b,0,n); KIND=new Uint8Array(b,n*2); FARH=new Int16Array(f); J=j; }catch(e){ console.warn('宅外的地形讀不到，先用平地',e); }
  const FIELD=J?J.field:{x0:-140,x1:250,z0:-84,z1:205}, FY=-.18, WY=-.1;
  const fieldOut=(x,z)=>Math.hypot(Math.max(FIELD.x0-x,0,x-FIELD.x1),Math.max(FIELD.z0-z,0,z-FIELD.z1));
  const X0=J?J.x0:0, Z0=J?J.z0:0, S=J?J.s:5, NX=J?J.nx:0, NZ=J?J.nz:0, X1=X0+S*(NX-1), Z1=Z0+S*(NZ-1);
  // 近處 5 公尺一格、外圈 10 公尺一格；手機全部 10 公尺。heightAt 算的就是畫出來的那些三角形，腳才不會陷進去或浮起來
  const FINE=POCKET?null:{x0:-560,x1:640,z0:-560,z1:640};
  const node=(i,j)=>H[i*NZ+j]*.01;
  const inNear=(x,z)=>!!J&&x>=X0&&x<X1&&z>=Z0&&z<Z1;
  // 全鄉（19e-town.js 進門後才載進來）：10 公尺一格，三角形的切法和書齋周邊一樣
  const W={on:false}, inWorld=(x,z)=>W.on&&x>=W.x0&&x<W.x1&&z>=W.z0&&z<W.z1, inLand=(x,z)=>inNear(x,z)||inWorld(x,z), wnode=(i,j)=>W.H[i*W.nz+j]*W.unit;
  const worldH=(x,z)=>{ const u=(x-W.x0)/W.s, v=(z-W.z0)/W.s, i=Math.min(Math.floor(u),W.nx-2), j=Math.min(Math.floor(v),W.nz-2), a=u-i, b=v-j, h00=wnode(i,j), h11=wnode(i+1,j+1); return a>b?h00+(wnode(i+1,j)-h00)*(a-b)+(h11-h00)*b:h00+(wnode(i,j+1)-h00)*(b-a)+(h11-h00)*a; };
  function heightAt(x,z){ if(!inNear(x,z)) return inWorld(x,z)?worldH(x,z):FY; const fine=FINE&&x>=FINE.x0&&x<FINE.x1&&z>=FINE.z0&&z<FINE.z1, k=fine?1:2, s=S*k, u=(x-X0)/s, v=(z-Z0)/s, i=Math.min(Math.floor(u),Math.floor((NX-1)/k)-1), j=Math.min(Math.floor(v),Math.floor((NZ-1)/k)-1), a=u-i, b=v-j;
    const h00=node(i*k,j*k), h11=node((i+1)*k,(j+1)*k); return a>b?h00+(node((i+1)*k,j*k)-h00)*(a-b)+(h11-h00)*b:h00+(node(i*k,(j+1)*k)-h00)*(b-a)+(h11-h00)*a; }
  const kindAt=(x,z)=>{ if(!J) return -1; if(!inNear(x,z)) return inWorld(x,z)?W.K[Math.round((x-W.x0)/W.s)*W.nz+Math.round((z-W.z0)/W.s)]:-1; const w=(NZ+1)>>1, i=Math.round((x-X0)/10), j=Math.round((z-Z0)/10); return i<0||j<0||j>=w||i>(NX-1)>>1?-1:KIND[i*w+j]; };
  // 天然水塘：由西到東，每一點 [z, 南岸 x, 北岸 x]；東南角收成窄灣接山腳滲水，西北角收口
  const K=[[-52,139.5,141.5],[-47,129,149],[-36,120,153],[-24,109,155],[-12,101,149],[0,99,140],[10,102,136.5],[22,98,143],[34,93,150],[46,95,146],[56,100,137],[66,99,127],[76,95.5,113],[86,91,100],[94,88,90]];
  const cr=(z,c)=>{ let i=0; while(i<K.length-2&&z>K[i+1][0]) i++; const g=n=>K[Math.max(0,Math.min(K.length-1,n))][c], t=Math.max(0,Math.min(1,(z-K[i][0])/(K[i+1][0]-K[i][0]))), a=g(i-1),b=g(i),d=g(i+1),e=g(i+2); return .5*(2*b+(d-a)*t+(2*a-5*b+4*d-e)*t*t+(3*b-a-3*d+e)*t*t*t); };
  const wob=(z,k)=>(Math.sin(z*.41+k)*.55+Math.sin(z*.93+k*2.3)*.35)*Math.min(1,(z+52)/8,(94-z)/8);
  const PZ0=-52, PZ1=94, NT=73, SO=z=>cr(z,1)+wob(z,1), NO=z=>cr(z,2)+wob(z,4), T=[]; for(let i=0;i<=NT;i++){ const z=PZ0+(PZ1-PZ0)*i/NT; T.push([(SO(z)+NO(z))/2,z,WY]); }
  const tw=u=>{ const z=PZ0+(PZ1-PZ0)*u; return Math.max(.3,(NO(z)-SO(z))/2); };
  const sm=(v,a,b)=>{ v=Math.max(0,Math.min(1,(v-a)/(b-a))); return v*v*(3-2*v); };
  // 岸邊草地的外緣：宅前一片接到前埕，東邊山腳是寬的濕草地
  const so2=z=>{ const w=sm(z,-24,-8)*(1-sm(z,28,46)), o=SO(z)-(9+1.5*Math.sin(z*.1)); return o+(67-o)*w; }, no2=z=>NO(z)+10+1.5*Math.sin(z*.09+1)+7*sm(z,45,80);
  const cap=(L,a,b,z,e)=>{ for(let k=1;k<8;k++){ const t=Math.PI*k/8; L.push([(a+b)/2+(a-b)/2*Math.cos(t),z+e*Math.sin(t)]); } };
  const rim=ex=>{ const L=[], far=ex>3, A=far?so2:z=>SO(z)-ex, N=far?no2:z=>NO(z)+ex, e=far?9:ex; for(let i=0;i<=NT;i++){ const z=PZ0+(PZ1-PZ0)*i/NT; L.push([N(z),z]); } if(far) cap(L,N(PZ1),A(PZ1),PZ1,e); else if(e>0) L.push([(SO(PZ1)+NO(PZ1))/2,PZ1+e]); for(let i=NT;i>=0;i--){ const z=PZ0+(PZ1-PZ0)*i/NT; L.push([A(z),z]); } if(far) cap(L,A(PZ0),N(PZ0),PZ0,-e); else if(e>0) L.push([(SO(PZ0)+NO(PZ0))/2,PZ0-e]); return L; };
  const G=[]; for(let i=0;i<=20;i++){ const x=-136+225*i/20; G.push([x,105.8-12*sm(x,55,89),WY]); }   // 山腳的滲水，沿中華路六巷西側的田溝流進塘
  const RIVERS=[...(J?J.rivers.map((r,i)=>({id:'river',hw:r.hw,P:r.P})):[]),{id:'tang',hw:20,P:T,tw,rim},{id:'gou',hw:.8,P:G}];
  // 田裡的路：不種稻、可以走（矩形；先放宅前這一塊空地，再從 near.json 的路找出穿過田的直線）
  const LANES=[{x0:53,x1:70,z0:-4,z1:24}];
  for(const [k,w,,P] of J?J.lines:[]) if(k!=='trail') for(let i=1;i<P.length;i++){ const a=P[i-1], b=P[i], r={x0:Math.min(a[0],b[0]),x1:Math.max(a[0],b[0]),z0:Math.min(a[1],b[1]),z1:Math.max(a[1],b[1])}, ew=r.x1-r.x0<3, ns=r.z1-r.z0<3; if(!ew&&!ns||r.x1<FIELD.x0||r.x0>FIELD.x1||r.z1<FIELD.z0||r.z0>FIELD.z1) continue; const m=w/2+.2; if(ew){ r.x0-=m; r.x1+=m; } if(ns){ r.z0-=m; r.z1+=m; } r.x0=Math.max(r.x0,FIELD.x0-1); r.x1=Math.min(r.x1,FIELD.x1+1); r.z0=Math.max(r.z0,FIELD.z0-1); r.z1=Math.min(r.z1,FIELD.z1+1); LANES.push(r); }
  const onLane=(x,z)=>LANES.some(r=>x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1);
  // 斗安大橋：橋面從渡頭崖頂直直降到南岸
  const B=J&&J.bridge, BR=B?{ax:B[0],az:B[1],bx:B[2],bz:B[3],L:Math.hypot(B[2]-B[0],B[3]-B[1]),hw:5}:null; if(BR){ BR.ux=(BR.bx-BR.ax)/BR.L; BR.uz=(BR.bz-BR.az)/BR.L; BR.ya=heightAt(BR.ax,BR.az)+.12; BR.yb=heightAt(BR.bx,BR.bz)+.12; BR.y=s=>BR.ya+(BR.yb-BR.ya)*Math.max(0,Math.min(1,s/BR.L)); }
  const deck=(B,x,z,m)=>{ const dx=x-B.ax, dz=z-B.az, s=dx*B.ux+dz*B.uz, o=-dx*B.uz+dz*B.ux; return s>-2&&s<B.L+2&&Math.abs(o)<B.hw-m?B.ya+(B.yb-B.ya)*Math.max(0,Math.min(1,s/B.L)):null; }, SPANS=BR?[BR]:[];
  const onBridge=(x,z,m=.5)=>{ let y=null; for(const B of SPANS){ if(Math.abs(x-B.ax)+Math.abs(z-B.az)>B.L*1.5+40) continue; const q=deck(B,x,z,m); if(q!=null&&(y==null||q>y)) y=q; } return y; };
  // 溪水：落在哪一段、水面多高
  const WET=new Map(), CELL=40, addWet=r=>r.P.forEach((p,i)=>{ const n=r.P[i+1], m=n?Math.max(1,Math.ceil(Math.hypot(n[0]-p[0],n[1]-p[1])/8)):1; for(let t=0;t<m;t++){ const f=t/m, x=n?p[0]+(n[0]-p[0])*f:p[0], z=n?p[1]+(n[1]-p[1])*f:p[1], k=Math.floor(x/CELL)+','+Math.floor(z/CELL); (WET.get(k)||WET.set(k,[]).get(k)).push([x,z,p[2],r.hw]); } }); if(J) J.rivers.forEach(addWet);
  const waterAt=(x,z)=>{ const a=Math.floor(x/CELL), b=Math.floor(z/CELL); let best=null, bd=1e9; for(let i=-1;i<2;i++) for(let j=-1;j<2;j++) for(const q of WET.get((a+i)+','+(b+j))||[]){ const d=Math.hypot(x-q[0],z-q[1])-q[3]; if(d<bd){ bd=d; best=q; } } return bd<4?best[2]:null; };
  // 房子占的地（19d 放進來）
  const FOOT=new Map(), foot=(x,z,hw,hd,yaw)=>{ const f={x,z,hw,hd,c:Math.cos(yaw),s:Math.sin(yaw)}, R=Math.hypot(hw,hd)+.5; for(let a=Math.floor((x-R)/CELL);a<=Math.floor((x+R)/CELL);a++) for(let b=Math.floor((z-R)/CELL);b<=Math.floor((z+R)/CELL);b++){ const k=a+','+b; (FOOT.get(k)||FOOT.set(k,[]).get(k)).push(f); } };
  const blocked=(x,z,m=.35)=>{ for(const f of FOOT.get(Math.floor(x/CELL)+','+Math.floor(z/CELL))||[]){ const dx=x-f.x, dz=z-f.z, u=dx*f.c-dz*f.s, v=dx*f.s+dz*f.c; if(Math.abs(u)<f.hw+m&&Math.abs(v)<f.hd+m) return true; } return false; };
  // 田以外能走的地方：不太陡、不在水裡、不在房子裡；橋上可以走
  function walk(x,z){ if(fieldOut(x,z)<=0) return onLane(x,z); if(!J||!inLand(x-20,z-20)||!inLand(x+20,z+20)) return false; if(onBridge(x,z)!=null) return true; if(blocked(x,z)) return false;
    const h=heightAt(x,z); if(h<-J.E0+.3||W.on&&h<W.lake-.05&&J.kinds[kindAt(x,z)]==='pond') return false; const w=waterAt(x,z); if(w!=null&&h<w+.02) return false; const gx=heightAt(x+1.5,z)-heightAt(x-1.5,z), gz=heightAt(x,z+1.5)-heightAt(x,z-1.5); return gx*gx+gz*gz<9*1.1; }   // 四十六度以下
  // 平交道：路面在鐵軌那裡抬到軌面下緣，鐵軌壓在路上；往兩邊用緩坡接回去。[x,z,垂直鐵軌的方向,軌面高,路寬]
  const XING=new Map(), addXing=L=>{ for(const c of L) for(let a=-1;a<2;a++) for(let b=-1;b<2;b++){ const k=(Math.floor(c[0]/CELL)+a)+','+(Math.floor(c[1]/CELL)+b); (XING.get(k)||XING.set(k,[]).get(k)).push(c); } };
  const cross=(x,z,h,m=6)=>{ for(const c of XING.get(Math.floor(x/CELL)+','+Math.floor(z/CELL))||[]){ const dx=x-c[0], dz=z-c[1], d=Math.abs(dx*c[2]+dz*c[3]); if(d>18||Math.abs(dz*c[2]-dx*c[3])>c[5]/2+m+d*.8) continue; const t=c[4]-.1, e=Math.max(0,d-2.4); h=Math.max(t-e*.1,Math.min(h,t+e*.3)); } return h; };
  // 腳下多高（在田裡、宅子裡回 null，由 04 的 floorY 照原來的算）
  function floorY(x,z){ const o=fieldOut(x,z); if(o<=0||!inLand(x,z)) return null; const b=onBridge(x,z); if(b!=null&&(ME.fly?ME.fy>b:true)) return b; const g=heightAt(x,z)+.02, h=W.on&&window.__WAYS&&window.__WAYS.roadGap(x,z)<0?cross(x,z,g):g; return o<6?h*o/6:h; }
  return {E0:0,J,H,FARH,FIELD,FINE,FY,WY,S,X0,Z0,X1,Z1,NX,NZ,KIND,fieldOut,inNear,heightAt,kindAt,node,walk,floorY,waterAt,foot,blocked,W,inWorld,inLand,wnode,addWet,addXing,cross,onBridge,SPANS,BR,LANES,RIVERS,POND:{SO,NO,so2,no2,rim,Z0:PZ0,Z1:PZ1}}; })();
// {% endraw %}

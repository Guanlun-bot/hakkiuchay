// 貓的身體：用一組圓滑相接的形體（signed distance）算出一張網格，連同骨頭權重、毛的長度與走向，寫成 vr/cat.bin（六隻貓共用，花色在 18n-cats.js 的著色器裡）
// 用法：npm i --no-save meshoptimizer；node vr/_parts/tools/make-cat.mjs [輸出檔]
// 座標：公尺，站姿，臉朝 +z，上方 +y，左右對稱。骨頭的起迄（BONES）要和 18n-cats.js 的 REST 一致，所以一起寫進檔案。
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const here=path.dirname(new URL(import.meta.url).pathname), req=createRequire(process.cwd()+'/x.js');
const { MeshoptSimplifier:MS }=await import(req.resolve('meshoptimizer')); await MS.ready;
const OUT=process.argv[2]||path.join(here,'../../cat.bin');
const {hypot,min,max,abs,sqrt,exp}=Math, clamp=(v,a,b)=>max(a,min(b,v)), mix=(a,b,t)=>a+(b-a)*t, ss=(a,b,v)=>{ const t=clamp((v-a)/(b-a),0,1); return t*t*(3-2*t); };
const smin=(a,b,k)=>{ const h=max(k-abs(a-b),0)/k; return min(a,b)-h*h*k*.25; }, smax=(a,b,k)=>-smin(-a,-b,k);
const ell=(p,c,r)=>{ const x=(p[0]-c[0])/r[0], y=(p[1]-c[1])/r[1], z=(p[2]-c[2])/r[2], k0=hypot(x,y,z), k1=hypot(x/r[0],y/r[1],z/r[2]); return k1<1e-6?-min(...r):k0*(k0-1)/k1; };
const cone=(p,a,b,ra,rb)=>{ const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2], px=p[0]-a[0],py=p[1]-a[1],pz=p[2]-a[2], t=clamp((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz),0,1); return hypot(px-bx*t,py-by*t,pz-bz*t)-mix(ra,rb,t); };

const H=[0,.200,-.155], N=[0,.200,.090], SP=5, TL=7, TB=[0,.218,-.166], TE=-.450;
const spz=i=>mix(H[2],N[2],i/SP), tz=i=>mix(TB[2],TE,i/TL);
// 四肢的關節（右半邊，x>0）
const F={s:[.034,.186,.078],e:[.037,.128,.054],w:[.033,.042,.067],b:[.033,.013,.080],t:[.033,.011,.098]};
// 後腿照真貓側面照量的：腳跟在屁股正下方、離地約肩高的三成，膝蓋在肚子的高度，大腿骨和小腿骨差不多長
const B={h:[.030,.192,-.150],k:[.040,.126,-.098],a:[.036,.073,-.170],b:[.036,.013,-.146],t:[.036,.011,-.117]};
const m=(q,s)=>[q[0]*s,q[1],q[2]];
const BONES=[]; for(let i=0;i<SP;i++) BONES.push([[0,.2,spz(i)],[0,.2,spz(i+1)]]);
BONES.push([[0,.200,.090],[0,.268,.158]]);                                  // 5 頸
BONES.push([[0,.283,.160],[0,.283,.225]]);                                  // 6 頭
for(const s of [1,-1]) BONES.push([[s*.027,.314,.176],[s*.041,.357,.171]]); // 7 8 耳
for(const s of [1,-1]) BONES.push([m(F.s,s),m(F.e,s)],[m(F.e,s),m(F.w,s)],[m(F.w,s),m(F.b,s)],[m(F.b,s),m(F.t,s)]);   // 9–16 前腳
for(const s of [1,-1]) BONES.push([m(B.h,s),m(B.k,s)],[m(B.k,s),m(B.a,s)],[m(B.a,s),m(B.b,s)],[m(B.b,s),m(B.t,s)]);   // 17–24 後腳
for(let i=0;i<TL;i++) BONES.push([[0,TB[1],tz(i)],[0,TB[1],tz(i+1)]]);      // 25–31 尾

const trunk=p=>{ let d=ell(p,[0,.186,.064],[.039,.058,.080]); d=smin(d,ell(p,[0,.190,-.030],[.041,.049,.100]),.05); d=smin(d,ell(p,[0,.193,-.112],[.040,.050,.070]),.05); d=smin(d,ell([abs(p[0]),p[1],p[2]],[.020,.226,.070],[.012,.018,.034]),.03); return d; };
const neck=p=>cone(p,[0,.205,.088],[0,.268,.160],.041,.034);
// 眼睛：位置、開口（杏仁形，外眼角高、內眼角低）。18n-cats.js 的 EYE 要一樣
const EYE=[.0192,.2952,.2100], TILT=.27;
const almond=q=>{ const x=q[0]-EYE[0], y=q[1]-EYE[1], u=x*Math.cos(TILT)+y*Math.sin(TILT), v=-x*Math.sin(TILT)+y*Math.cos(TILT); return ((abs(u)/.0083)**1.65+(abs(v)/(v>0?.0060:.0066))**1.65)**(1/1.65)-1; };
function skull(p){ const q=[abs(p[0]),p[1],p[2]]; let d=ell(p,[0,.292,.181],[.0400,.0350,.0425]);
  d=smin(d,ell(q,[.0208,.2775,.188],[.0220,.0210,.0265]),.018);                       // 臉頰
  d=smin(d,cone(p,[0,.304,.204],[0,.2825,.2300],.0170,.0072),.012);                  // 鼻樑
  d=smin(d,ell(q,[.0200,.3085,.2050],[.0130,.0060,.0105]),.012);                     // 眉骨
  d=smin(d,ell(q,[.0220,.2822,.2080],[.0120,.0060,.0100]),.010);                     // 眼下
  d=smin(d,ell(q,[.0074,.2700,.2248],[.0104,.0086,.0122]),.0055);                    // 嘴邊兩團
  d=smin(d,ell(p,[0,.2605,.2185],[.0092,.0076,.0105]),.005);                         // 下巴
  let n=ell(q,[.0032,.2805,.2342],[.0034,.0024,.0034]); n=smin(n,ell(p,[0,.2775,.2352],[.0030,.0036,.0030]),.004); d=smin(d,n,.0022);   // 鼻頭：倒三角
  d=smax(d,-(hypot((q[0]-.0040)/1.3,q[1]-.2778,q[2]-.2376)-.0012),.0008);            // 鼻孔
  if(p[2]>.2) d=smax(d,-almond(q)*.0072,.0018);                                      // 眼睛的開口
  return d; }
function ear(p){ const q=[abs(p[0]),p[1],p[2]], f=.62, z=.174, w=[q[0],q[1],z+(q[2]-z)/f]; let d=cone(w,[.0262,.307,.174],[.0425,.3500,.170],.0232,.0022)*f;
  const c=[q[0],q[1],.184+(q[2]-.184)/.8]; d=smax(d,-cone(c,[.0292,.317,.1885],[.0418,.3445,.1765],.0176,.0010)*.8,.003); return d; }
const fUp=p=>cone(p,[.027,.198,.074],F.e,.027,.0175), fLo=p=>cone(p,F.e,F.w,.0165,.0110), fPa=p=>cone(p,F.w,F.b,.0112,.0115);
function toes(p,x,z){ let d=ell(p,[x,.0125,z-.010],[.0150,.0120,.0170]); for(const [o,q] of [[-.0100,-.004],[-.0036,.0015],[.0036,.0015],[.0100,-.004]]) d=smin(d,hypot(p[0]-x-o,p[1]-.0085,p[2]-z-q)-.0066,.0022); return d; }
const fTo=p=>toes(p,.033,.0975);
const bUp=p=>{ let d=cone(p,[.022,.186,-.138],B.k,.041,.0215); d=smin(d,cone(p,[.021,.186,-.172],[.034,.114,-.146],.025,.0175),.022); return smin(d,cone(p,[.020,.162,-.058],[.034,.134,-.092],.018,.013),.022); };   // 大腿、後側的肌肉、膝蓋前連到肚子的皮
const bLo=p=>smin(cone(p,B.k,B.a,.0200,.0102),cone(p,[.034,.112,-.146],[.036,.077,-.176],.0145,.0084),.012), bMe=p=>cone(p,B.a,B.b,.0106,.0108), bTo=p=>toes(p,.036,-.118);
const tail=p=>cone(p,TB,[0,TB[1],TE],.0135,.0085);
function sdf(P){ const p=[abs(P[0]),P[1],P[2]]; let d=trunk(p); d=smin(d,neck(p),.045); d=smin(d,fUp(p),.022); d=smin(d,bUp(p),.026);
  let h=skull(p); h=smin(h,ear(p),.007); d=smin(d,h,.016);
  let f=smin(smin(fLo(p),fPa(p),.012),fTo(p),.007); d=smin(d,f,.012); let b=smin(smin(smin(bLo(p),bMe(p),.010),bTo(p),.007),1e3,.01); d=smin(d,b,.014);
  return smin(d,tail(p),.022); }
const grad=(p,e=.0004)=>{ const g=[0,1,2].map(i=>{ const a=[...p], b=[...p]; a[i]+=e; b[i]-=e; return sdf(a)-sdf(b); }), l=hypot(...g)||1; return g.map(v=>v/l); };

// --- surface nets：先用粗格找出表面附近的方塊，再細算
const h=.0018, lo=[-.078,-.004,-.468], hi=[.078,.366,.246], n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+1), id=(i,j,k)=>(k*n[1]+j)*n[0]+i;
const V=new Float32Array(n[0]*n[1]*n[2]).fill(1); { const C=8; for(let k=0;k<n[2];k+=C) for(let j=0;j<n[1];j+=C) for(let i=0;i<n[0];i+=C){ const c=sdf([lo[0]+(i+C/2)*h,lo[1]+(j+C/2)*h,lo[2]+(k+C/2)*h]), far=abs(c)>C*h*1.5; for(let kk=k;kk<min(n[2],k+C);kk++) for(let jj=j;jj<min(n[1],j+C);jj++) for(let ii=i;ii<min(n[0],i+C);ii++) V[id(ii,jj,kk)]=far?c:sdf([lo[0]+ii*h,lo[1]+jj*h,lo[2]+kk*h]); } }
const at=new Int32Array(V.length).fill(-1), P=[], I=[];
for(let k=0;k<n[2]-1;k++) for(let j=0;j<n[1]-1;j++) for(let i=0;i<n[0]-1;i++){ let c=0, s=[0,0,0]; const v=(a,b,d)=>V[id(i+a,j+b,k+d)]; for(let e=0;e<12;e++){ const ax=e>>2, u=e&1, w=(e>>1)&1, A=[0,0,0]; A[(ax+1)%3]=u; A[(ax+2)%3]=w; const E=[...A]; E[ax]=1; const p=v(...A), q=v(...E); if((p<0)!==(q<0)){ const t=p/(p-q); for(let x=0;x<3;x++) s[x]+=mix(A[x],E[x],t); c++; } }
  if(c){ at[id(i,j,k)]=P.length/3; let q=[lo[0]+(i+s[0]/c)*h,lo[1]+(j+s[1]/c)*h,lo[2]+(k+s[2]/c)*h]; for(let r=0;r<2;r++){ const g=grad(q), d=clamp(sdf(q),-h,h)*.8; q=q.map((x,y)=>x-g[y]*d); } P.push(...q); } }
for(let k=1;k<n[2]-1;k++) for(let j=1;j<n[1]-1;j++) for(let i=1;i<n[0]-1;i++) for(let ax=0;ax<3;ax++){ const o=[0,0,0]; o[ax]=1; const a=V[id(i,j,k)], b=V[id(i+o[0],j+o[1],k+o[2])]; if((a<0)===(b<0)) continue; const u=[0,0,0], w=[0,0,0]; u[(ax+1)%3]=1; w[(ax+2)%3]=1; const q=[at[id(i,j,k)],at[id(i-u[0],j-u[1],k-u[2])],at[id(i-u[0]-w[0],j-u[1]-w[1],k-u[2]-w[2])],at[id(i-w[0],j-w[1],k-w[2])]]; if(a>0) q.reverse(); I.push(q[0],q[1],q[2],q[0],q[2],q[3]); }
console.log('raw',P.length/3,I.length/3);
const pos=new Float32Array(P), idx=new Uint32Array(I);
// 臉的格子留得密：座標加權當作屬性，讓簡化多顧那裡
const at1=new Float32Array(P.length/3*3); for(let i=0;i<P.length/3;i++){ const g=grad([P[i*3],P[i*3+1],P[i*3+2]],.0008), f=P[i*3+2]>.205&&P[i*3+1]>.25?2.2:P[i*3+2]>.14&&P[i*3+1]>.25?1:.35; for(let c=0;c<3;c++) at1[i*3+c]=g[c]*f; }
const simp=(ix,t)=>MS.simplifyWithAttributes(ix,pos,3,at1,3,[.012,.012,.012],null,t*3,1,['LockBorder'])[0];
const L0=simp(idx,33000), L1=simp(L0,6600); console.log('lod',L0.length/3,L1.length/3);
const map=new Map(), order=[]; const re=a=>Array.from(a,v=>{ if(!map.has(v)){ map.set(v,order.length); order.push(v); } return map.get(v); }); const J1=re(L1), J0=re(L0), nv=order.length; if(nv>65535) throw 1;

// --- 每一點：法線、遮蔽、毛的走向與長度、骨頭權重
const PO=new Int16Array(nv*4), NO=new Int8Array(nv*4), CO=new Int8Array(nv*4), SI=new Uint8Array(nv*4), SW=new Uint8Array(nv*4);
const q8=v=>Math.round(clamp(v,-1,1)*127);
order.forEach((v,i)=>{ const p=[pos[v*3],pos[v*3+1],pos[v*3+2]], g=grad(p), a=[abs(p[0]),p[1],p[2]], s=p[0]>=0?0:1;
  for(let c=0;c<3;c++){ PO[i*4+c]=Math.round(p[c]/.5*32767); NO[i*4+c]=q8(g[c]); }
  let ao=0; for(const [r,w] of [[.006,.4],[.016,.35],[.035,.25]]) ao+=w*clamp(sdf(p.map((x,c)=>x+g[c]*r))/r,0,1); NO[i*4+3]=q8(ao);
  // 各骨的距離 → 權重
  const D=[]; const dT=trunk(a); for(let b=0;b<SP;b++){ const z=(p[2]-spz(b+.5))/((spz(1)-spz(0))), out=max(0,abs(z)-.0); D.push([b,dT+(b===0&&z<0||b===SP-1&&z>0?0:out*out*.020),.010]); }
  D.push([5,neck(a),.010]); const dh=skull(a), de=ear(a); D.push([6,min(dh,neck(a)+max(0,.255-p[1])*2+.004),.006]); if(p[1]>.300) D.push([7+s,de+ss(.335,.315,p[1])*.012,.004]);
  const fl=9+s*4, bl=17+s*4, side=abs(p[0])<.004?.01:0; D.push([fl,fUp(a)+side,.008],[fl+1,fLo(a)+side,.005],[fl+2,fPa(a),.004],[fl+3,fTo(a)+max(0,.086-p[2])*.8,.004],[bl,bUp(a)+side,.009],[bl+1,bLo(a)+side,.006],[bl+2,bMe(a),.004],[bl+3,bTo(a)+max(0,-.135-p[2])*.8,.004]);
  if(p[2]<-.150) for(let b=0;b<TL;b++){ const z=(p[2]-(tz(b)+tz(b+1))/2)/(tz(1)-tz(0)), o=b===0&&z<0||b===TL-1&&z>0?0:abs(z); D.push([25+b,tail(a)+o*o*.010,.005]); }
  const mn=min(...D.map(d=>d[1])); let W=D.map(([b,d,t])=>[b,exp(-(d-mn)/t)]).sort((x,y)=>y[1]-x[1]).slice(0,4); const sum=W.reduce((x,y)=>x+y[1],0); let left=255; W.forEach(([b,w],c)=>{ const u=c===3?left:min(left,Math.round(w/sum*255)); SI[i*4+c]=b; SW[i*4+c]=u; left-=u; }); if(left) SW[i*4]+=left;
  // 毛：往後、往下順；臉、耳、腳掌短，肚子和尾巴長
  const head=ss(.235,.255,p[1])*ss(.125,.150,p[2]), leg=ss(.135,.095,p[1]), tl=ss(-.165,-.190,p[2]);
  let c=[p[0]*3,-.28,-1]; if(leg>0) c=c.map((x,k)=>mix(x,[0,-1,-.12][k],leg)); if(tl>0&&leg<=0) c=c.map((x,k)=>mix(x,[0,0,-1][k],tl)); if(head>0&&de<.0025&&p[1]>.316&&g[2]>.3) c=[-p[0]*6,.9,.9]; else if(head>0){ const o=[p[0]*1.2,p[1]-.277,(p[2]-.236)], l=hypot(...o)||1; c=c.map((x,k)=>mix(x,o[k]/l,head)); }
  const dt=c[0]*g[0]+c[1]*g[1]+c[2]*g[2]; c=c.map((x,k)=>x-dt*g[k]); const l=hypot(...c)||1; for(let k=0;k<3;k++) CO[i*4+k]=q8(c[k]/l);
  let len=.0086+.0038*ss(.17,.13,p[1])*(1-leg)+.0030*ss(.05,.10,p[2])*ss(.0,.6,g[2]); len=mix(len,.0048,ss(.120,.060,p[1])); len=mix(len,.0165,tl); if(p[1]<.03) len=.0022; if(p[1]<.006) len=0;
  if(head>0){ let k=mix(.0095,.0036,ss(.180,.222,p[2])); k=mix(k,.0125,ss(.030,.040,a[0])*ss(.300,.285,p[1])*ss(.205,.190,p[2]));   // 臉頰的毛蓬
    if(de<.0025&&p[1]>.318){ k=.0022; if(g[2]>.3) k=mix(.0090,.0012,ss(.322,.338,p[1])); }                                           // 耳朵裡、靠根部有一撮長毛
    if(p[2]>.2) k=min(k,mix(0,.007,max(ss(.10,.62,almond(a)),ss(.0126,.0155,hypot(a[0]-.0184,a[1]-.2950,a[2]-.2110))*.45))); if(p[2]>.231&&hypot(a[0]*.8,p[1]-.2785)<.0056) k=0; if(abs(p[1]-.2664)<.0012&&p[2]>.218) k=min(k,.0016); len=mix(len,k,head); }
  CO[i*4+3]=Math.round(clamp(len/.024,0,1)*127); });
const bones=new Float32Array(BONES.flat(2)), head=new Uint32Array([nv,J0.length,J1.length,BONES.length]);
const A=[head,bones,PO,NO,CO,SI,SW,new Uint16Array(J0),new Uint16Array(J1)]; fs.writeFileSync(OUT,Buffer.concat(A.map(a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)))); console.log(OUT,fs.statSync(OUT).size);

// {% raw %}
/* ================= 斗安鄉：宅外的底（舊地景清空後的平地）=================
   2026-12-23 舊地景清空：地形、村子、道路、鐵道都拿掉了，只留一片平地和大陂溪；之後照推定圖重蓋（斗安鄉路線圖.md 的 N2 起）。
   座標換算暫時照舊（+x 東北、+z 東南；輿圖 110 單位＝1 公里，宅子在 (HX, HY)）；N2 改成新的換算。
   The game's y is height − E0 (the house's ground). The fields are LAND.FIELD, made by 19-land. */
var TWP=(()=>{
  const S=1000/110, HX=769.7, HY=340.3, R2=Math.SQRT1_2, E0=8;
  const toL=(E,N)=>[(E+N)*R2,(E-N)*R2], toG=(x,z)=>[(x+z)*R2,(x-z)*R2];
  const m2g=(mx,my)=>[(mx-HX)*S,(HY-my)*S], g2m=(E,N)=>[HX+E/S,HY-N/S];
  const m2l=(mx,my)=>toL(...m2g(mx,my)), l2m=(x,z)=>g2m(...toG(x,z));
  const FIELD={x0:-195,x1:250,z0:-185,z1:205};   // the house's fields (as LAND.FIELD)
  const fieldOut=(x,z)=>Math.hypot(Math.max(FIELD.x0-x,0,x-FIELD.x1),Math.max(FIELD.z0-z,0,z-FIELD.z1));
  const segD=(px,pz,ax,az,bx,bz)=>{ const dx=bx-ax, dz=bz-az, l=dx*dx+dz*dz||1; let t=((px-ax)*dx+(pz-az)*dz)/l; t=t<0?0:t>1?1:t; return Math.hypot(ax+dx*t-px,az+dz*t-pz); };
  // 大陂溪: [x, z] downstream, the same course as before past the house; level all the way, and carried on both ways into the haze
  const W=7.9, RIVERS=[{id:'down',hw:16,P:[[-9000,-1500],[-7600,-1900],[-6200,-1300],[-4900,-1500],[-3700,-900],[-2700,-1050],[-1900,-560],[-1250,-520],[-950,-300],[-790,-270],[-770,-110],[-630,-130],[-570,20],[-440,-10],[-400,120],[-300,150],[-190,183],[-60,180],[40,150],[95,85],[113,25],[150,-8],[230,-5],[330,40],
    [460,-100],[610,-30],[680,150],[840,70],[950,-90],[1090,60],[1180,230],[1340,140],[1440,250],[1560,274],[1700,330],[2300,250],[3000,620],[3900,480],[5000,1000],[6400,850],[9000,1600]].map(([x,z])=>[x,z,W])}];
  // a point every 30 m or so, so the water's smooth course, the painted bed and the banks agree
  for(const R of RIVERS){ const Q=[]; for(let i=0;i<R.P.length-1;i++){ const a=R.P[i], b=R.P[i+1], n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/30)); for(let k=0;k<n;k++) Q.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,W]); } Q.push(R.P[R.P.length-1]); R.P=Q; }
  // how far a point is from the water's edge (negative in the river)
  const riverD=(x,z)=>{ let d=1e9; for(const R of RIVERS) for(let i=0;i<R.P.length-1;i++){ const a=R.P[i], b=R.P[i+1]; if(x<Math.min(a[0],b[0])-60||x>Math.max(a[0],b[0])+60||z<Math.min(a[1],b[1])-60||z>Math.max(a[1],b[1])+60) continue; d=Math.min(d,segD(x,z,a[0],a[1],b[0],b[1])-R.hw); } return d; };
  const heightAt=()=>E0-.18, elevM=()=>E0-.18;
  return {S,HX,HY,E0,toL,toG,m2l,l2m,m2g,g2m,FIELD,fieldOut,RIVERS,riverD,heightAt,elevM};
})();
// {% endraw %}

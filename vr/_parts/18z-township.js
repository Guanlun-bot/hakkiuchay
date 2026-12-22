// {% raw %}
/* ================= 宅外的平原（等著重建的斗安鄉）=================
   舊的全鄉地形資料已拿掉（完整版本在分支 archive/douan-land-2026-12-23）。這裡只剩一片平地和流過宅前的大陂溪。
   重建時照「斗安鄉路線圖.md」的 N2：讀 vr/douan/ 的資料，把 heightAt、water、RIVERS 換掉。
   +x is north-east, +z south-east; the house is the origin; the game's y is height − E0. */
var TWP=(()=>{
  const E0=8, WY=7.9, FIELD={x0:-195,x1:250,z0:-185,z1:205};   // the paddies you can walk among (LAND.FIELD)
  const fieldOut=(x,z)=>Math.hypot(Math.max(FIELD.x0-x,0,x-FIELD.x1),Math.max(FIELD.z0-z,0,z-FIELD.z1));
  // 大陂溪: [x, z, the water's height]; hw its half width. Through the fields it runs as it always has; beyond them it winds
  // away over the plain both ways
  const C=[[-3600,-900],[-2700,-420],[-1900,-560],[-1250,-160],[-790,-270],[-630,-130],[-570,20],[-440,-10],[-400,120],[-300,150],[-190,183],[-60,180],[40,150],[95,85],[113,25],[150,-8],[230,-5],[330,40],
    [460,-100],[610,-30],[680,150],[840,70],[950,-90],[1090,60],[1340,140],[1800,420],[2500,300],[3400,900]];
  const P=[]; for(let i=0;i<C.length-1;i++){ const a=C[i], b=C[i+1], n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/30)); for(let k=0;k<n;k++) P.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,WY]); }
  P.push([...C[C.length-1],WY]);
  return {E0,FIELD,fieldOut,RIVERS:[{id:'down',hw:16,P}],heightAt:()=>E0}; })();
// {% endraw %}

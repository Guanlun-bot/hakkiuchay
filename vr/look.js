/* 學鳩齋線上書齋：扮相目錄（門口的衣櫃與 3D 人物共用；人物的形狀在 figure.js）
   Every item has a short code that travels with the visitor (presence `av`) and a name; the names here are the
   defaults, the back office (_data/vr.yml › look) can rename any of them. */
(function(){
  const G=(label,items)=>({label,items});
  const CAT={
    o:{label:'衣著',groups:[
      G('日常',[['tee','T恤'],['overshirt','襯衫外套'],['hoodie','連帽上衣'],['knit','針織衫'],['shirt','寬襯衫'],['cardigan','開襟針織'],['dress','素色洋裝'],['linen','棉麻新中式']]),
      G('傳統',[['robe','長袍'],['zhongshan','中山裝'],['qipao','旗袍'],['aoqun','襖裙']])]},
    hs:{label:'髮型',groups:[G('',[['crew','俐落短髮'],['part','旁分'],['curl','微捲短髮'],['back','後梳'],['bob','齊肩鮑伯'],['long','長直髮'],['wavy','微捲長髮'],['pony','低馬尾'],['bun','丸子頭']])]},
    h:{label:'帽子',groups:[G('',[['none','不戴'],['cap','棒球帽'],['bucket','漁夫帽'],['beanie','毛帽'],['straw','草帽'],['douli','斗笠']])]},
    f:{label:'臉上',groups:[G('',[['none','無'],['round','圓框眼鏡'],['gold','金絲眼鏡'],['shades','墨鏡'],['mous','短髭'],['beard','短鬚']])]},
    a:{label:'隨身',groups:[G('',[['none','無'],['bag','帆布袋'],['backpack','後背包'],['scarf','圍巾'],['phones','耳機'],['watch','手錶'],['book','書'],['fan','摺扇']])]},
    p:{label:'站姿',groups:[G('',[['scholar','自然'],['behind','負手'],['upright','交握'],['casual','插口袋']])]},
    g:{label:'身形',groups:[G('',[['m','男'],['f','女']])]},
  };
  const COLORS=[['#3e5873','紺鼠'],['#3d6b4f','千歳緑'],['#86683c','朽葉'],['#a8343a','臙脂'],['#5b4b6b','二藍'],['#2f5f6b','藍鼠'],['#7a5a2e','煤竹'],['#6c7163','利休鼠'],['#a8927a','砥粉'],['#7f8285','鈍色'],['#3c3f45','墨']];
  const LOW=[['#3f4247','墨灰'],['#4f6480','牛仔藍'],['#8a7658','卡其'],['#5b5648','橄欖褐'],['#cfc6b4','生成']];
  const HAIR=[['#1e1b18','墨黑'],['#3e2723','深栗'],['#6b4a35','茶褐'],['#7a7672','花白'],['#d6d3ce','銀白']];
  const NO_LOW=['dress','robe','zhongshan','qipao','aoqun'];   // clothes of one colour: the second colour has nothing to colour
  const ids=k=>CAT[k].groups.flatMap(g=>g.items.map(i=>i[0]));
  const labels={}; for(const k in CAT){ labels['cat.'+k]=CAT[k].label; CAT[k].groups.forEach((g,i)=>{ if(g.label) labels['grp.'+k+'.'+i]=g.label; for(const [id,l] of g.items) labels[k+'.'+id]=l; }); }
  for(const [c,l] of COLORS) labels['color.'+c]=l; for(const [c,l] of LOW) labels['low.'+c]=l; for(const [c,l] of HAIR) labels['hair.'+c]=l;
  // looks saved before the wardrobe of 2026: each old item goes over to its nearest one today
  const OLD={o:{magua:'robe',rushan:'robe',lanshan:'robe',daopao:'robe',cloak:'robe',student:'zhongshan',tang:'linen',duanda:'linen',modern:'tee',suit:'knit',tails:'knit',frock:'knit',vest:'knit',tweed:'knit',gown:'overshirt',trench:'overshirt',beizi:'aoqun',victorian:'dress',edwardian:'dress',blouse:'shirt'},
    hs:{center:'part',short:'crew',braids:'pony',updo:'bun'}, h:{felt:'bucket',flatcap:'cap',panama:'straw',fedora:'bucket',turban:'beanie'}, f:{glasses:'round',half:'round',goatee:'beard',rendan:'mous',handlebar:'mous'}, a:{bundle:'bag',briefcase:'bag',neckerchief:'scarf',featherfan:'fan'}};
  // a look from anywhere (old saves, other visitors, the network) made safe
  function clean(l){ l=l&&typeof l==='object'?l:{}; const pick=(k,v,d)=>{ v=String(v); if(OLD[k]&&Object.hasOwn(OLD[k],v)) v=OLD[k][v]; return ids(k).includes(v)?v:d; }, one=(L,v)=>L.some(x=>x[0]===v)?v:L[0][0];
    const g=pick('g',l.g,'m');
    return {g, o:pick('o',l.o,g==='f'?'shirt':'overshirt'), h:pick('h',l.h,'none'), f:pick('f',l.f,'none'), a:pick('a',l.a,'none'),
      hs:pick('hs',l.hs,g==='f'?'bob':'part'), hc:one(HAIR,l.hc), lc:one(LOW,l.lc), p:pick('p',l.p,'scholar')}; }
  // a set at random that goes together: mostly everyday clothes, one or two things added at most
  function random(g){ const R=a=>a[Math.floor(Math.random()*a.length)], P=Math.random; g=g||R(['m','f']); const fem=g==='f', trad=P()<.2;
    const o=R(trad?(fem?['qipao','aoqun','linen']:['robe','zhongshan','linen']):fem?['tee','overshirt','hoodie','shirt','shirt','cardigan','dress']:['tee','overshirt','overshirt','hoodie','knit','shirt']);
    return clean({g,o,lc:R(LOW)[0],hc:P()<.8?R(HAIR.slice(0,3))[0]:R(HAIR)[0],hs:R(fem?['bob','long','wavy','pony','bun','crew']:['crew','part','curl','back']),
      h:P()<.75?'none':R(trad?['straw','douli']:['cap','bucket','beanie','straw']), f:P()<.65?'none':R(fem?['round','gold','shades']:['round','gold','shades','mous','beard']),
      a:P()<.4?'none':R(trad?['fan','book','scarf']:['bag','backpack','scarf','phones','watch','book']), p:R(ids('p'))}); }
  window.HK_LOOK={CAT,COLORS,LOW,HAIR,NO_LOW,ids,labels,clean,random,
    name(k){ return labels[k]||''; } };
})();

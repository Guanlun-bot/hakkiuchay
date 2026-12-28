/* 學鳩齋線上書齋：扮相目錄（門口的衣櫃與 3D 人物共用；人物的形狀在 figure.js）
   Every item has a short code that travels with the visitor (presence `av`) and a name; the names here are the
   defaults, the back office (_data/vr.yml › look) can rename any of them.
   An item is [code, name, for whom]: 'm' men's, 'f' women's, 'mf' cut differently for each (shown with the wearer's own), none: for everybody.
   That only decides under which heading it is shown; anybody can wear anything. */
(function(){
  const G=(label,items)=>({label,items});
  const CAT={
    o:{label:'衣服',groups:[
      G('',[['polo','Polo衫','m'],['jacket','夾克','m'],['zhongshan','中山裝','m'],['robe','長袍','m'],['suit','西裝','mf'],
        ['crop','短版針織','f'],['cardigan','開襟針織','f'],['shirtdress','襯衫洋裝','f'],['dress','素色洋裝','f'],['skirtsuit','套裝','f'],['kimono','和服','mf'],['qipao','旗袍','f'],['aodai','奧黛','f'],['aoqun','襖裙','f'],
        ['tee','T恤'],['shirt','寬襯衫'],['overshirt','襯衫外套'],['hoodie','連帽上衣'],['knit','針織衫'],['trench','風衣'],['linen','棉麻新中式']])]},
    pt:{label:'下身',groups:[G('',[['straight','直筒褲'],['slim','合身褲'],['wide','寬褲'],['jeans','牛仔褲'],['jogger','束口褲'],['cropped','九分褲'],['shorts','短褲'],['skirt','長裙','f'],['pencil','窄裙','f'],['pleat','百褶裙','f']])]},
    sh:{label:'鞋子',groups:[G('',[['auto','配衣服'],['sneaker','球鞋'],['canvas','高筒帆布鞋'],['loafer','樂福鞋'],['oxford','皮鞋','m'],['boot','短靴'],['sandal','涼鞋'],['heel','低跟鞋','f'],['slipper','室內拖'],['geta','木屐']])]},
    hs:{label:'髮型',groups:[G('',[['crew','俐落短髮','m'],['part','旁分','m'],['mid','中分'],['curl','微捲短髮'],['back','後梳','m'],['slick','油頭','m'],['buzz','平頭','m'],['wolf','狼尾'],
      ['bob','齊肩鮑伯','f'],['pixie','短鮑伯'],['long','長直髮','f'],['fringe','齊瀏海長髮','f'],['wavy','微捲長髮','f'],['half','公主頭','f'],['pony','低馬尾','f'],['twin','雙馬尾','f'],['braid','編髮','f'],['bun','丸子頭','f']])]},
    x:{label:'表情',groups:[G('',[['calm','平靜'],['smile','微笑'],['happy','開心'],['stern','嚴肅'],['sleepy','想睡'],['wow','驚訝'],['worry','擔心'],['wink','眨眼']])]},
    f:{label:'眼鏡',groups:[G('',[['none','無'],['round','圓框眼鏡'],['square','方框眼鏡'],['gold','金絲眼鏡'],['cat','貓眼眼鏡'],['shades','墨鏡']])]},
    m:{label:'鬍子',groups:[G('',[['none','無'],['mous','短髭'],['goatee','山羊鬍'],['beard','短鬚']])]},
    b:{label:'身材',groups:[G('',[['slim','偏瘦'],['mid','標準'],['firm','壯一點'],['full','厚實']])]},
    ht:{label:'身高',groups:[G('',[['short','矮'],['mid','中等'],['tall','高']])]},
    h:{label:'帽子',groups:[G('',[['none','不戴'],['cap','棒球帽'],['bucket','漁夫帽'],['beanie','毛帽'],['straw','草帽'],['douli','斗笠']])]},
    hp:{label:'髮飾',groups:[G('',[['none','無'],['clip','髮夾'],['ribbon','蝴蝶結'],['flower','簪花']])]},
    er:{label:'耳環',groups:[G('',[['none','無'],['stud','耳釘'],['drop','珍珠垂墜'],['hoop','圈形耳環']])]},
    nk:{label:'頸間',groups:[G('',[['none','無'],['tie','領帶'],['bow','領結'],['chain','項鍊'],['scarf','圍巾']])]},
    a:{label:'隨身',groups:[G('',[['none','無'],['bag','帆布袋'],['cross','側背包'],['backpack','後背包'],['phones','耳機'],['watch','手錶'],['book','書'],['fan','摺扇']])]},
    p:{label:'站姿',groups:[G('',[['scholar','自然'],['behind','負手'],['upright','交握'],['casual','插口袋']])]},
    g:{label:'身形',groups:[G('',[['m','男'],['f','女']])]},
  };
  // the pages of the wardrobe: which kinds of thing are on each, and which colours go with them
  const TABS=[['wear','衣服',['o'],['color']],['low','下身',['pt'],['low']],['shoe','鞋子',['sh'],['shoe']],['hair','髮型',['hs'],['hair']],['face','臉',['x','f','m'],['skin']],['body','身材',['b','ht','p'],['skin']],['acc','配件',['h','hp','er','nk','a'],['color']]];
  const COLORS=[['#3e5873','紺鼠'],['#3d6b4f','千歳緑'],['#86683c','朽葉'],['#a8343a','臙脂'],['#5b4b6b','二藍'],['#2f5f6b','藍鼠'],['#7a5a2e','煤竹'],['#6c7163','利休鼠'],['#a8927a','砥粉'],['#a8747a','梅鼠'],['#7f8285','鈍色'],['#3c3f45','墨']];
  const LOW=[['#3f4247','墨灰'],['#4f6480','牛仔藍'],['#2e3a4d','濃紺'],['#8a7658','卡其'],['#5b5648','橄欖褐'],['#3d6b4f','千歳緑'],['#7a3b3f','蘇芳'],['#cfc6b4','生成']];
  const HAIR=[['#1e1b18','墨黑'],['#3e2723','深栗'],['#6b4a35','茶褐'],['#a07a4c','亞麻'],['#7a7672','花白'],['#d6d3ce','銀白']];
  const SKIN=[['#ddb593','肌色'],['#ecccb0','白皙'],['#cb9c76','小麥'],['#a97852','褐色'],['#7b5338','深褐']];
  const SHOE=[['own','原色'],['#f1ede4','白'],['#26221f','黑'],['#5a3a2a','褐'],['#8c3b38','紅'],['#3e5873','藍'],['#6c7163','綠灰']];
  const PAL={color:COLORS,low:LOW,hair:HAIR,skin:SKIN,shoe:SHOE};
  const SETS=['suit','skirtsuit','shirtdress','dress','kimono','robe','zhongshan','aodai','qipao','aoqun'];   // a whole set: nothing to choose below it
  const has=(l,k)=>k==='pt'||k==='low'?!SETS.includes(l.o):k==='sh'||k==='shoe'?l.o!=='kimono':true;   // whether this page has anything to change with what is worn
  const ids=k=>CAT[k].groups.flatMap(g=>g.items.map(i=>i[0]));
  // the headings as this person is shown them: 男裝 or 女裝, whichever is their own, then 中性, then the other's. What is not divided so has no heading
  const NAMES={m:['men','男裝','男生'],f:['women','女裝','女生'],n:['both','中性','中性']}, own=k=>k==='hs'?'hs.':'';
  const groups=(k,g)=>{ const L=CAT[k].groups.flatMap(q=>q.items), of=t=>!t[2]?'n':t[2]==='mf'?g:t[2]; if(k==='g'||!L.some(t=>t[2])) return [{key:'',label:'',items:L}];
    return [g,'n',g==='f'?'m':'f'].map(w=>({key:'grp.'+own(k)+NAMES[w][0],label:NAMES[w][own(k)?2:1],items:L.filter(t=>of(t)===w)})).filter(q=>q.items.length); };
  const labels={}; for(const h of ['','hs.']) for(const w in NAMES) labels['grp.'+h+NAMES[w][0]]=NAMES[w][h?2:1]; for(const k in CAT){ labels['cat.'+k]=CAT[k].label; for(const g of CAT[k].groups) for(const [id,l] of g.items) labels[k+'.'+id]=l; }
  for(const [k,l] of TABS) labels['tab.'+k]=l; for(const p in PAL) for(const [c,l] of PAL[p]) labels[p+'.'+c]=l;
  // looks saved before the wardrobe was last changed: each old item goes over to its nearest one today
  const OLD={o:{magua:'robe',rushan:'robe',lanshan:'robe',daopao:'robe',cloak:'robe',student:'zhongshan',tang:'linen',duanda:'linen',modern:'tee',tails:'suit',frock:'suit',vest:'suit',tweed:'suit',gown:'overshirt',beizi:'aoqun',victorian:'dress',edwardian:'dress',blouse:'shirt'},
    hs:{center:'mid',short:'crew',braids:'twin',updo:'bun'}, h:{felt:'bucket',flatcap:'cap',panama:'straw',fedora:'bucket',turban:'beanie'}, f:{glasses:'round',half:'round'}, a:{bundle:'bag',briefcase:'bag',featherfan:'fan'}};
  const FACE_OLD={mous:'mous',rendan:'mous',handlebar:'mous',beard:'beard',goatee:'goatee'};
  // a look from anywhere (old saves, other visitors, the network) made safe
  function clean(l){ l=l&&typeof l==='object'?l:{}; const pick=(k,v,d)=>{ v=String(v); if(OLD[k]&&Object.hasOwn(OLD[k],v)) v=OLD[k][v]; return ids(k).includes(v)?v:d; }, one=(L,v)=>L.some(x=>x[0]===v)?v:L[0][0];
    const g=pick('g',l.g,'m'), f=g==='f', o=pick('o',l.o,f?'shirt':'overshirt'), old=l.pt===undefined;   // `old`: from before trousers and shoes were chosen
    return {g, o, pt:pick('pt',l.pt,old&&o==='cardigan'&&f?'skirt':old&&(o==='shirt'||o==='linen')?'wide':'straight'), sh:pick('sh',l.sh,'auto'), hs:pick('hs',l.hs,f?'bob':'part'), x:pick('x',l.x,'calm'),
      f:pick('f',l.f,'none'), m:pick('m',l.m,l.m===undefined&&Object.hasOwn(FACE_OLD,String(l.f))?FACE_OLD[l.f]:'none'), b:pick('b',l.b,'mid'), ht:pick('ht',l.ht,'mid'),
      h:pick('h',l.h,'none'), hp:pick('hp',l.hp,'none'), er:pick('er',l.er,'none'), nk:pick('nk',l.nk,l.nk===undefined?(l.a==='scarf'||l.a==='neckerchief'?'scarf':o==='suit'&&!f?'tie':'none'):'none'), a:pick('a',l.a,'none'),
      hc:one(HAIR,l.hc), lc:one(LOW,l.lc), sc:one(SHOE,l.sc), sk:one(SKIN,l.sk), p:pick('p',l.p,'scholar')}; }
  // put one thing on; what belongs with it comes along
  function put(l,k,v){ const was=l.o; l[k]=v; if(k==='o'){ if(v==='suit'&&l.g==='m'&&l.nk==='none') l.nk='tie'; if(was==='suit'&&v!=='suit'&&(l.nk==='tie'||l.nk==='bow')) l.nk='none'; } if(k==='pt'&&v==='jeans') l.lc='#4f6480'; return l; }
  // the other figure: what only suited the first is changed for its like
  const TO={f:{hs:{part:'bob',mid:'long',crew:'pixie',back:'pony',slick:'bun',buzz:'pixie',wolf:'wavy',curl:'wavy'},o:{robe:'qipao',zhongshan:'aoqun',polo:'tee',jacket:'cardigan'},m:{mous:'none',beard:'none',goatee:'none'},nk:{tie:'none',bow:'none'}},
    m:{hs:{bob:'part',pixie:'crew',long:'mid',fringe:'mid',wavy:'curl',half:'wolf',pony:'back',twin:'wolf',braid:'back',bun:'slick'},o:{dress:'overshirt',shirtdress:'shirt',skirtsuit:'suit',aodai:'robe',qipao:'robe',aoqun:'robe',crop:'knit',cardigan:'jacket'},pt:{skirt:'wide',pencil:'slim',pleat:'straight'},sh:{heel:'loafer'},hp:{clip:'none',ribbon:'none',flower:'none'},er:{drop:'none',hoop:'none'}}};
  function turn(l,g){ if(l.g===g) return l; l.g=g; for(const k in TO[g]) l[k]=TO[g][k][l[k]]||l[k]; if(g==='m'&&l.o==='suit'&&l.nk==='none') l.nk='tie'; return l; }
  // a set at random that goes together: mostly everyday clothes, a few things added at most
  function random(g){ const R=a=>a[Math.floor(Math.random()*a.length)], P=Math.random; g=g||R(['m','f']); const f=g==='f', trad=P()<.2, k=trad?'none':0;
    const o=R(trad?(f?['kimono','aodai','qipao','aoqun','linen']:['kimono','robe','zhongshan','linen']):f?['tee','overshirt','hoodie','knit','shirt','crop','crop','cardigan','trench','dress','shirtdress','skirtsuit']:['tee','polo','overshirt','overshirt','hoodie','knit','shirt','jacket','trench','suit']);
    const low=o==='suit'||SETS.includes(o)?'straight':R(f?['straight','slim','wide','jeans','cropped','skirt','skirt','pencil','pleat']:['straight','straight','slim','wide','jeans','jogger','cropped','shorts']);
    return clean({g,o,pt:low,sh:P()<.4||trad?'auto':R(f?['sneaker','canvas','loafer','boot','sandal','heel']:['sneaker','canvas','loafer','oxford','boot','sandal']),sc:'own',lc:low==='jeans'?'#4f6480':R(LOW)[0],hc:P()<.8?R(HAIR.slice(0,3))[0]:R(HAIR)[0],sk:P()<.6?SKIN[0][0]:R(SKIN)[0],
      hs:R(CAT.hs.groups[0].items.filter(i=>!i[2]||i[2]===g))[0],x:P()<.7?R(['calm','smile']):R(ids('x')),f:P()<.65?'none':R(ids('f')),m:f||P()<.8?'none':R(ids('m')),b:P()<.55?'mid':R(ids('b')),ht:P()<.5?'mid':R(ids('ht')),
      h:P()<.8?'none':R(trad?['straw','douli']:['cap','bucket','beanie','straw']),hp:f&&P()<.3?(trad?'flower':R(['clip','ribbon'])):'none',er:f&&P()<.4?R(['stud','drop','hoop']):'none',nk:o==='suit'&&!f?R(['tie','tie','bow']):k||(P()<.8?'none':R(['chain','scarf'])),
      a:P()<.45?'none':R(trad?['fan','book']:['bag','cross','backpack','phones','watch','book']),p:R(ids('p'))}); }
  window.HK_LOOK={CAT,TABS,PAL,COLORS,LOW,HAIR,SKIN,SHOE,ids,groups,has,labels,clean,put,turn,random,
    name(k){ return labels[k]||''; } };
})();

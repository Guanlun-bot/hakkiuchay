// {% raw %}
/* ================= 知了間 ================= */
const TEAS=[
  ['凍頂烏龍','南投鹿谷・中焙火・熟果蜜香',0xc8862c],
  ['安溪鐵觀音','福建安溪・觀音韻・蘭花香',0xd4a43e],
  ['木柵鐵觀音','臺北木柵・重焙・果酸回甘',0xa45e1e],
  ['鳳凰單叢・鴨屎香','廣東潮州・銀花香',0xd8a838],
  ['鳳凰單叢・蜜蘭香','廣東潮州・蜜香蘭韻',0xdcaa3a],
  ['鳳凰單叢・宋種','烏崠老欉・韻深',0xc48c2c],
  ['大紅袍','武夷岩茶・岩骨花香',0xa4521c],
  ['武夷肉桂','武夷岩茶・桂皮辛香',0x9e4c1a],
  ['老欉水仙','武夷岩茶・木質苔香',0x984a1c],
  ['東方美人','新竹北埔・蜜果香',0xbe6824],
  ['文山包種','新北坪林・清香',0xd6c258],
  ['梨山高山茶','臺中梨山・冷礦清甜',0xd8ce68],
  ['阿里山烏龍','嘉義阿里山・高山氣',0xdac85e],
  ['白毫銀針','福建福鼎・毫香',0xe6da98],
  ['普洱熟茶','雲南・陳香',0x58200e],
  ['正山小種','武夷桐木關・松煙',0x882c14],
];
// tea list from the back office: [name, note, colour of the liquor, everything else on its card]; the first 16 keep their places, for what is chosen is kept and shared by number
if(Array.isArray(VRD.teas)&&VRD.teas.filter(t=>t&&t.name).length){ const cs=TEAS.map(t=>t[2]); const nt=VRD.teas.filter(t=>t&&t.name).map((t,i)=>[String(t.name),String(t.note||''),/^#?[0-9a-f]{6}$/i.test(t.color||'')?parseInt(String(t.color).replace('#',''),16):cs[i%cs.length],t]); TEAS.splice(0,TEAS.length,...nt); }
// the four groups of the list, in order: 台灣, 中國, 斗安, 自製 (npc tea.list.groups; read here directly, for the cabinet is built before the people's texts are)
const TEA_GROUPS=String((Array.isArray(VRD.npc)&&VRD.npc.find(e=>e&&e.key==='tea.list.groups')||{}).a||'台灣,中國,斗安,自製').split(/[，,]/).map(g=>g.trim()).filter(Boolean);
let myTea=Math.min(TEAS.length-1,Math.max(0,+(LS.get('hk-tea')||0)));
let myGF=null, myIR=null, irMode=LS.get('hk-irori')||'auto';
const SNACKS=[
  ['鳳梨酥','土鳳梨餡，酸甜','box',0xd9a441],
  ['牛軋糖','花生奶香','box',0xefe8da],
  ['芒果乾','一整包','bag',0xeea12e],
  ['洋芋片','薄鹽','bag',0x3a6fb0],
  ['綠豆糕','配茶剛好','box',0x9fb36a],
  ['黑巧克力','七成','bar',0x3a2214],
  ['彈珠汽水','玻璃瓶','bottle',0x7fc6d8],
  ['沙士','冰的','can',0x6a2a1a],
  ['麥仔茶','罐裝','can',0xb88a3a],
  ['冬瓜茶','鋁箔包','pack',0xd2a84a],
  ['香菸','一包，附打火機','cig',0xf3efe6],
  ['小雪茄','一盒','cig2',0x6a3e22],
  ['爆米花','電影院外的爆米花機，奶油香','popcorn',0xf3e3b0,1],
  // from the kitchen (18n): fresh juice from the blender, a rice roll from the drawer steamer; names from the back office
  ['芒果汁','','juice',0xf2a62e,1],
  ['芭樂汁','','juice',0xb9cf86,1],
  ['柳橙汁','','juice',0xf08a24,1],
  ['木瓜牛奶','','juice',0xf0a878,1],
  ['腸粉','','cfroll',0xf3f0e8,1],
  ['貓泥','給貓吃的','churu',0x7fa08a],   // 18n-cats.js: the cats come to whoever holds it; name and note from the back office
];
let mySnack=-1;
/* ---- eating and drinking, and what it does (everything in the house is 蛋奶素: no alcohol, meat, fish or the five pungent
   plants). Whatever is in your hand — a bottle from the cooler, popcorn, a snack from the cabinet, the meal at the
   table, a dish in the tea room — can be eaten or drunk a bite or a sip at a time; the effects: tea and coffee put a spring
   in your step for a few minutes, a full meal slows you a little, something hot warms you when it is cold out and
   something iced cools you when it is hot, sweet things cheer you; a word over your head shows it to everyone. */
var myFx=null;
const FOOD={energy:0,full:0,bites:0,biteK:'',
  // the last bite or sip, shared as presence `bi` so that everyone sees it: [how much is left, how much there was, when, what]
  // — s the snack in the hand, b the bottle from the cooler, m the meal on the table, p something from a dish; with these two also
  //   what it is (a code of HAND, 12c-in-hand.js) and where it stands, so that all see the hand go there and come up with just that
  bi:null, gv:null,
  mark(left,of,what,code,at){ this.bi=[+(Math.max(0,left)/of).toFixed(2),+(Math.min(of,left+1)/of).toFixed(2),Date.now(),what]; if(code) this.bi.push(code,at?[+at.x.toFixed(2),+at.y.toFixed(2),+at.z.toFixed(2)]:null); pushPresence(true); },
  ready(sec=2.4){ return !this.bi||Date.now()-this.bi[2]>sec*1000; },   // one mouthful at a time
  speed(){ const n=Date.now(); return (n<this.energy?1.15:1)*(n<this.full?.93:1); },
  kindOf(name){ const t=String(name||''); const k=[];
    if(/茶|咖啡|拿鐵|卡布/.test(t)) k.push('energy'); if(/汽水|沙士|可樂|西打|彈珠|運動/.test(t)) k.push('cool','sweet'); if(/汁|冰|剉|露|水$/.test(t)) k.push('cool');
    if(/奶|乳|豆漿|米漿|養樂多|糖|酥|糕|派|塔|餅|蛋糕|布丁|巧克力|麻糬|湯圓|豆花|爆米花|芒果|甜/.test(t)) k.push('sweet'); if(/湯|粥|熱|杏仁茶|紅豆|薑/.test(t)) k.push('warm');
    return k.length?k:['sweet']; },
  fx(kinds,name){ const n=Date.now(), temp=(typeof WX!=='undefined'&&WX.temp!=null)?WX.temp:22, mo=new Date(n+8*3600e3).getUTCMonth()+1, hot=temp>=27||(WX.temp==null&&mo>=6&&mo<=9), cold=temp<=18||(WX.temp==null&&(mo>=12||mo<=2));
    let word='';
    if(kinds.includes('full')){ this.full=n+10*60000; word=NT('fx.full'); }
    if(kinds.includes('energy')){ this.energy=n+5*60000; word=NT('fx.energy'); }
    if(kinds.includes('warm')&&cold) word=NT('fx.warm'); if(kinds.includes('cool')&&hot) word=NT('fx.cool');
    if(!word&&kinds.includes('sweet')) word=NT('fx.sweet');
    if(kinds.includes('crunch')){ try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); actx.resume(); noiseBurst(.12,2400,6,.05); noiseBurst(.08,3200,7,.04,.12); }catch{} }
    if(word){ myFx=[word,n]; pushPresence(); toast(word,2200); } } };
// the food in your hand right now, for the little panel: what it is, how many bites, eat / put down
function heldFood(){ const n=Date.now();
  if(mySnack>=0&&SNACKS[mySnack]?.[2]==='churu'&&window.__churu) return window.__churu();
  if(window.__cineBt>=0&&window.__cineDrink){ const nm=window.__cineDrink.names()[window.__cineBt]||''; return {name:nm,verb:NT('food.sip'),eat:()=>window.__cineDrink.sip(),put:()=>window.__cineDrink.put()}; }
  if(mySnack>=0&&SNACKS[mySnack]&&!/^cig/.test(SNACKS[mySnack][2])){ const [nm,,shape]=SNACKS[mySnack], drink=/bottle|can|pack|juice/.test(shape), N=shape==='popcorn'?12:drink?5:4;
    if(FOOD.biteK!=='s'+mySnack){ FOOD.biteK='s'+mySnack; FOOD.bites=N; }
    return {name:nm,verb:NT(drink?'food.sip':'food.bite'),give:true,eat:()=>{ if(FOOD.bites<=0||!FOOD.ready()) return; FOOD.bites--; FOOD.mark(FOOD.bites,N,'s'); const k=FOOD.kindOf(nm), first=FOOD.bites===N-1; if(shape==='popcorn') k.push('crunch');
      // the taste comes when it reaches the mouth
      setTimeout(()=>{ if(first||shape==='popcorn') FOOD.fx(k,nm); else toast(NT(drink?'food.sipd':'food.bited').replace('{名}',nm),1600); try{ noiseBurst(.06,drink?700:1800,4,.04); }catch{} },drink?1100:1300);
      if(FOOD.bites<=0){ const was=mySnack; setTimeout(()=>{ if(mySnack!==was||FOOD.bites>0) return; setSnack(-1); FOOD.biteK=''; toast(NT('food.done').replace('{名}',nm),2200); },2400); } },put:()=>setSnack(-1)}; }
  if(ME.seat>=0&&SEATS[ME.seat]&&SEATS[ME.seat].kind==='dine'){ const S=typeof mealState==='function'?mealState():null; if(S&&S.phase==='eat'){ const key='m'+S.id; if(FOOD.biteK!==key){ FOOD.biteK=key; FOOD.bites=8; }
      return {name:NT('meal.'+S.k),verb:NT('food.bite'),full:FOOD.bites<=0,eat:()=>{ if(FOOD.bites<=0){ toast(NT('food.fullup'),2000); return; } if(!FOOD.ready()) return; FOOD.bites--; { const [code,at]=HAND.mealPick(ME.seat,7-FOOD.bites); FOOD.mark(FOOD.bites,8,'m',code,at); } try{ noiseBurst(.05,1500,4,.04); }catch{} if(FOOD.bites===0) FOOD.fx(['full'],''); else if(FOOD.bites===7) FOOD.fx(['warm'],''); else toast(NT('food.bited').replace('{名}',NT('meal.'+S.k)),1500); }}; } }
  return null; }
// handing what you hold to someone standing by, whose hands are free: sent as presence `gv` [to whom, what, when]
function giveTo(){ if(mySnack<0) return null; let best=null, bd=1.9; for(const [,o] of others){ const p=o.p||{}, d=Math.hypot(o.av.g.position.x-ME.x,o.av.g.position.z-ME.z); if(d<bd&&p.pid&&num(p.sn,-1)<0){ bd=d; best=o; } } return best; }
function giveSnack(){ const o=giveTo(); if(!o||!FOOD.ready()) return; const i=mySnack; myEmote=['give',Date.now()]; pushPresence(true);
  setTimeout(()=>{ if(mySnack!==i) return; FOOD.gv=[o.p.pid,i,Date.now()]; setSnack(-1); FOOD.biteK=''; pushPresence(true); toast(NT('food.gave').replace('{人}',str(o.p.n,12)||'訪客').replace('{名}',SNACKS[i][0]),2600); },650); }
setInterval(()=>{ if(!window.__entered) return; for(const [,o] of others){ const g=o.p&&Array.isArray(o.p.gv)?o.p.gv:null; if(!g||o.gvAt===g[2]) continue; o.gvAt=g[2]; const i=num(g[1],-1); if(g[0]!==MY_PID||!SNACKS[i]||Math.abs(Date.now()-num(g[2]))>10000||mySnack>=0) continue;
  FOOD.biteK=''; setSnack(i); toast(NT('food.got').replace('{人}',str(o.p.n,12)||'訪客').replace('{名}',SNACKS[i][0]),4000); } },250);
// the panel: bottom centre, only while there is something to eat
{ const css=document.createElement('style'); css.textContent='#foodbar{display:none;gap:8px;align-items:center}#foodbar.on{display:flex}'; document.head.appendChild(css);
  const bar=document.createElement('div'); bar.id='foodbar'; bar.innerHTML='<span class="n"></span><button class="e"><kbd>Q</kbd><span></span></button><button class="g"><kbd>T</kbd><span></span></button><button class="p"><kbd>U</kbd><span></span></button>'; $('#handbar').appendChild(bar);
  let cur=null, to=null; const put=()=>{ cur=heldFood(); if(cur&&cur.put){ cur.put(); FOOD.biteK=''; } else if(myDrink>=0) setDrink(-1); }, B=c=>bar.querySelector(c), say=(c,t)=>{ const e=B(c+' span'); if(e.textContent!==t) e.textContent=t; };
  B('.e').onclick=()=>{ cur=heldFood(); cur&&cur.eat(); }; B('.p').onclick=put; B('.g').onclick=giveSnack;
  setInterval(()=>{ if(!window.__entered){ bar.classList.remove('on'); return; } cur=heldFood(); bar.classList.toggle('on',!!cur); if(cur){ to=cur.give?giveTo():null; B('.n').textContent=cur.name; say('.e',cur.verb); say('.p',NT('food.put')); B('.p').style.display=cur.put?'':'none'; B('.g').style.display=to?'':'none'; if(to) say('.g',NT('food.give').replace('{人}',str(to.p.n,12)||'訪客')); } },250);
  // Q eats what is in the hand, or else drinks from the cup
  addEventListener('keydown',e=>{ if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey||e.repeat||!window.__entered) return; const k=e.key.toLowerCase();
    if(k==='q'){ cur=heldFood(); const c=myCupNow(); if(cur&&!(cur.full&&c&&sipsLeft(c)>0)){ e.preventDefault(); cur.eat(); } else if(c) takeSip(); }
    else if(k==='u') put(); else if(k==='t'&&to) giveSnack(); }); }

/* ---------- shared tea sessions ---------- */
function sharedLatest(field,mine){ let best=mine&&num(mine.at)>0?{t:mine.t,at:mine.at,n:Math.max(1,Math.min(TEA_BREWS,num(mine.n,1))),by:'你',mine:true}:null;
  for(const [,o] of others){ const r=o.p&&o.p[field]; if(!r||typeof r!=='object') continue; const t=num(r.t,-1), at=num(r.at); if(t<0||t>=TEAS.length||!(at>0)||at>Date.now()+60000) continue; if(!best||at>best.at) best={t,at,n:Math.max(1,Math.min(TEA_BREWS,Math.round(num(r.n,1)))),by:str(o.p.n,12)||'訪客',mine:false}; }
  return best; }
const TEA_LAST=30*60;  // a pot stays on the table for half an hour
function taipeiMonth(){ return new Date(Date.now()+288e5).getUTCMonth()+1; }   // Taipei is always eight hours ahead; asked many times every frame, and the browser's own time zone tables are slow
function irSeason(){ return [11,12,1,2,3].includes(taipeiMonth()); }
// starting a brew, its panel and its steps are in 04b-tea-brew.js
const teaRow=([n,d],i)=>`<li data-tea="${i}" style="display:flex;align-items:center;gap:10px"><div style="flex:1"><div class="bt">${esc(n)}</div><div class="ba">${esc(d)}</div></div>${i===myTea?`<span class="ba">${esc(TT('tea.list.pick',1))}</span>`:`<button class="btn" data-pick="${i}">${esc(TT('tea.list.pick'))}</button>`}</li>`;
// the list in its groups (台灣, 中國, 斗安, 自製); a tea without one of these groups goes last, without a heading
function teaList(){ const gs=TEA_GROUPS, all=TEAS.map((t,i)=>[t,i]), of=t=>String((t[3]||{}).group||'').trim();
  const ul=r=>`<ul class="list menu">${r.map(([t,i])=>teaRow(t,i)).join('')}</ul>`, rest=all.filter(([t])=>!gs.includes(of(t)));
  return `<div id="tl">${gs.map(g=>{ const r=all.filter(([t])=>of(t)===g); return r.length?`<div class="sec">${esc(g)}</div>${ul(r)}`:''; }).join('')}${rest.length?ul(rest):''}</div>`; }
function bindTeaList(body,after){ const ul=body.querySelector('#tl'); if(ul) ul.onclick=e=>{ const b=e.target.closest('[data-pick]'); if(b){ pickTea(+b.dataset.pick); after(); return; } const li=e.target.closest('li[data-tea]'); if(li) showTeaCard(+li.dataset.tea,after); }; }
function pickTea(i){ if(i<0) return; myTea=i; LS.set('hk-tea',myTea); toast(`從茶架取下一罐${TEAS[i][0]}。`); }
// one tea's card: where it is from, how it is made, who made it; a line that is empty in the back office is left out
function showTeaCard(i,back){ const [n,note,,o={}]=TEAS[i], L=TT('tea.card.fields').split(/[，,]/), v=[o.cultivar,o.origin,o.alt,o.ferment,o.method,o.roast,o.taste,[o.maker,o.master].filter(Boolean).join('・')];
  const real=TEA_GROUPS.slice(0,2).includes(o.group), rows=v.map((x,k)=>x?`<div style="display:flex;gap:12px;padding:6px 0;border-bottom:1px solid #e3dfd5;line-height:1.7"><span class="ba" style="flex:0 0 3em;color:var(--ink-soft)">${esc(L[k]||'')}</span><span style="flex:1">${esc(x)}</span></div>`:'').join('');
  const body=openPanel(n,`<p class="meta">${esc(note)}</p>${rows}${o.say?`<p style="line-height:2">${esc(o.say)}</p>`:''}<div style="margin-top:12px">${i===myTea?`<span class="meta">${esc(TT('tea.list.pick',1))}</span> `:`<button class="btn pri" id="tcpick">${esc(TT('tea.list.pick'))}</button> `}<button class="btn" id="tcback">${esc(TT('tea.list.back'))}</button></div>${real&&o.master?`<p class="meta" style="margin-top:12px">${esc(TT('tea.card.fiction'))}</p>`:''}`);
  body.scrollTop=0; const p=body.querySelector('#tcpick'); if(p) p.onclick=()=>{ pickTea(i); showTeaCard(i,back); }; body.querySelector('#tcback').onclick=back; }
function showTeaShelf(){ const body=openPanel(TT('tea.list.shelf'),`<p class="meta">${esc(TT('tea.list.shelf',1))}</p>${teaList()}`); bindTeaList(body,showTeaShelf); }
function showIrori(){ const cur=sharedLatest('ir',myIR); const lit=irori.fire>.5;
  const opt=(k,l)=>`<button class="btn${irMode===k?' pri':''}" data-ir="${k}">${l}</button>`;
  const body=openPanel('囲炉裏',`<p class="meta">${lit?'炭火正旺，鐵壺的水是熱的。':'炭火熄著。'}${irSeason()?'現在是冷天，炭火會自己生起來。':'天還不冷，想烤火可以自己生火。'}</p><div>${opt('auto','跟著季節')}${opt('on','生火')}${opt('off','熄火')}</div><div class="vol" style="margin-top:12px">茶葉：<b>${esc(TEAS[myTea][0])}</b></div><button class="btn pri" id="irgo">用蓋碗泡一碗</button><div class="sec">換一罐茶</div>${teaList()}`);
  body.querySelectorAll('[data-ir]').forEach(b=>b.onclick=()=>{ irMode=b.dataset.ir; LS.set('hk-irori',irMode); toast(irMode==='on'?'添了炭，火生起來了。':irMode==='off'?'把炭埋進灰裡。':'炭火跟著天氣。'); showIrori(); });
  body.querySelector('#irgo').onclick=()=>{ wakeSound(); startIR(); }; bindTeaList(body,showIrori); }
function noiseBurst(sec,freq,q,gain,delay=0){ try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); actx.resume(); const n=Math.floor(actx.sampleRate*sec), buf=actx.createBuffer(1,n,actx.sampleRate), d=buf.getChannelData(0); for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.min(1,i/3000)*Math.min(1,(n-i)/6000);
  const src=actx.createBufferSource(); src.buffer=buf; const f=actx.createBiquadFilter(); f.type='bandpass'; f.frequency.value=freq; f.Q.value=q; const g=actx.createGain(); g.gain.value=gain; src.connect(f).connect(g).connect(actx.destination); src.start(actx.currentTime+delay); }catch{} }
function boil(sec,delay=0,lvl=1){ try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); actx.resume(); const sr=actx.sampleRate, n=Math.floor(sr*sec), buf=actx.createBuffer(1,n,sr), d=buf.getChannelData(0);
  let lp=0; for(let i=0;i<n;i++){ const e=Math.min(1,i/(sr*.6))*Math.min(1,(n-i)/(sr*.8)), grow=.35+.65*Math.min(1,i/(n*.7)); lp+=((Math.random()*2-1)-lp)*.06; d[i]=lp*.5*e*grow*lvl; }   /* the low roar under the lid */
  const nb=Math.floor(sec*90*lvl); for(let b=0;b<nb;b++){ const t0=Math.floor(Math.pow(Math.random(),.7)*(n-sr*.06)), f0=280+Math.random()*700, len=Math.floor(sr*(.012+Math.random()*.03)), a0=.12+Math.random()*.25;   /* bubbles: short rising blips, thicker as it comes to the boil */
    for(let i=0;i<len;i++){ const t=i/sr; d[t0+i]+=Math.sin(2*Math.PI*f0*(1+t*12)*t)*a0*Math.exp(-i/(len*.35))*Math.min(1,(n-t0)/(sr*.8)); } }
  const src=actx.createBufferSource(); src.buffer=buf; const f=actx.createBiquadFilter(); f.type='lowpass'; f.frequency.value=2200; const g=actx.createGain(); g.gain.value=.22; src.connect(f).connect(g).connect(actx.destination); src.start(actx.currentTime+delay); }catch{} }
function crackle(sec){ try{ if(!actx) return; for(let i=0;i<sec*6;i++) noiseBurst(.02,2500+Math.random()*2000,2,.06,Math.random()*sec); }catch{} }
function pour(sec,delay=0){ noiseBurst(sec,1400,1.2,.07,delay); }
function wash(){ pour(2.2); setTimeout(()=>noiseBurst(1.2,900,.8,.04),2300); toast('扳開古銅龍頭，在石盆裡洗了手，用手巾擦乾。'); }

/* ---------- tuning the yueqin and 殼仔弦 ---------- */
const INST={yq:{name:'月琴',strings:['內弦','外弦'],def:[62,69],pluck:true},kz:{name:'殼仔弦',strings:['內弦','外弦'],def:[62,69],pluck:false}};
let TUNE=(()=>{ try{ const t=JSON.parse(LS.get('hk-tune')||'null'); if(t&&Array.isArray(t.yq)&&Array.isArray(t.kz)) return t; }catch{} const R=()=>(Math.random()-.5)*.6; return {yq:[62+R(),69+R()],kz:[62+R(),69+R()]}; })();
const NOTE=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
function noteOf(m){ const n=Math.round(m); return {name:NOTE[(n%12+12)%12]+(Math.floor(n/12)-1),cents:Math.round((m-n)*100),n}; }
const hz=m=>440*Math.pow(2,(m-69)/12);
function pluck(m){ try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); actx.resume(); const sr=actx.sampleRate, f=hz(m), N=Math.round(sr/f), len=Math.floor(sr*2.2), buf=actx.createBuffer(1,len,sr), d=buf.getChannelData(0), ring=new Float32Array(N);
  for(let i=0;i<N;i++) ring[i]=Math.random()*2-1; let p=0; for(let i=0;i<len;i++){ const nx=(p+1)%N; const v=ring[p]; d[i]=v*.5; ring[p]=.4985*(v+ring[nx]); p=nx; }
  const src=actx.createBufferSource(); src.buffer=buf; const body=actx.createBiquadFilter(); body.type='peaking'; body.frequency.value=420; body.gain.value=6; const g=actx.createGain(); g.gain.value=.5; src.connect(body).connect(g).connect(actx.destination); src.start(); }catch{} }
function bow(m){ try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); actx.resume(); const t=actx.currentTime, o=actx.createOscillator(), lfo=actx.createOscillator(), lg=actx.createGain(), bp=actx.createBiquadFilter(), pk=actx.createBiquadFilter(), g=actx.createGain();
  o.type='sawtooth'; o.frequency.value=hz(m); lfo.frequency.value=5.4; lg.gain.value=hz(m)*.004; lfo.connect(lg).connect(o.frequency);
  bp.type='bandpass'; bp.frequency.value=1100; bp.Q.value=.9; pk.type='peaking'; pk.frequency.value=2600; pk.gain.value=7;
  g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.12,t+.18); g.gain.setValueAtTime(.12,t+1.4); g.gain.exponentialRampToValueAtTime(.0001,t+1.8);
  o.connect(bp).connect(pk).connect(g).connect(actx.destination); o.start(t); lfo.start(t); o.stop(t+1.85); lfo.stop(t+1.85); }catch{} }
function refTone(m){ try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); actx.resume(); const t=actx.currentTime, o=actx.createOscillator(), g=actx.createGain(); o.type='sine'; o.frequency.value=hz(m); g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.12,t+.05); g.gain.setValueAtTime(.12,t+1.3); g.gain.exponentialRampToValueAtTime(.0001,t+1.6); o.connect(g).connect(actx.destination); o.start(t); o.stop(t+1.65); }catch{} }
function showInstrument(k){ const I=INST[k], T=TUNE[k];
  const row=(i)=>{ const m=T[i], n=noteOf(m), off=Math.max(-50,Math.min(50,n.cents)); const ok=Math.abs(n.cents)<=3;
    return `<div class="card" style="margin:10px 0"><div class="bt">${I.strings[i]}　<b>${n.name}</b>　<span class="ba">${n.cents>0?'+':''}${n.cents} 音分${ok?'・準了':''}</span></div>
      <div style="position:relative;height:10px;background:var(--rule);margin:8px 0;border-radius:5px"><div style="position:absolute;left:50%;top:-3px;width:2px;height:16px;background:var(--ink)"></div><div style="position:absolute;left:calc(${50+off}% - 5px);top:0;width:10px;height:10px;border-radius:5px;background:${ok?'var(--c-talks)':'var(--seal)'}"></div></div>
      <button class="btn pri" data-play="${i}">${I.pluck?'撥一下':'拉一弓'}</button><button class="btn" data-ref="${i}">標準音 ${n.name}</button><br>
      <button class="btn" data-d="${i}|-1">鬆半音</button><button class="btn" data-d="${i}|-.05">鬆一點</button><button class="btn" data-d="${i}|.05">緊一點</button><button class="btn" data-d="${i}|1">緊半音</button></div>`; };
  const body=openPanel(I.name,`<p class="meta">轉軸調弦：先撥弦，再聽標準音，把弦轉到「準了」。弦上的音高會記在這台電腦裡。${I.pluck?'':'殼仔弦是拉弦樂器，按一下拉一弓。'}</p>${row(0)}${row(1)}<p class="meta">兩弦相差：${Math.round((T[1]-T[0])*100)} 音分（五度是 700）。</p><button class="btn" id="tdef">回到預設 ${noteOf(I.def[0]).name}・${noteOf(I.def[1]).name}</button>`);
  body.onclick=e=>{ const b=e.target.closest('button'); if(!b) return;
    if(b.dataset.play!=null){ const m=T[+b.dataset.play]; I.pluck?pluck(m):bow(m); return; }
    if(b.dataset.ref!=null){ refTone(noteOf(T[+b.dataset.ref]).n); return; }
    if(b.dataset.d){ const [i,d]=b.dataset.d.split('|').map(Number); T[i]=Math.max(48,Math.min(84,T[i]+d)); LS.set('hk-tune',JSON.stringify(TUNE)); I.pluck?pluck(T[i]):bow(T[i]); showInstrument(k); return; }
    if(b.id==='tdef'){ T[0]=I.def[0]; T[1]=I.def[1]; LS.set('hk-tune',JSON.stringify(TUNE)); showInstrument(k); } }; }


/* ---------- snacks hidden in the study's low cabinets ---------- */
function snackMesh(i){ const g=new THREE.Group(); if(i<0||!SNACKS[i]) return g; const [, ,shape,col]=SNACKS[i]; const m=new THREE.MeshStandardMaterial({color:col,roughness:.5});
  const label=new THREE.MeshStandardMaterial({color:0xf5efe2,roughness:.6}), red=new THREE.MeshStandardMaterial({color:0xa8343a,roughness:.5});
  if(shape==='box'){ // the lid off: what is in it lies in rows in its paper cups
    box(.15,.004,.1,m,0,.002,0,g); for(const s of [-1,1]){ box(.15,.02,.004,m,0,.012,s*.05,g); box(.004,.02,.1,m,s*.075,.012,0,g); } box(.142,.002,.092,label,0,.005,0,g); if(HAND.hasNib(i)) for(let k=0;k<6;k++){ const p=HAND.mesh(HAND.nibGeo(i)); p.position.set((k%3-1)*.047,.006,(k<3?-1:1)*.023); p.scale.setScalar(.95); g.add(p); } }
  else if(shape==='bag'){ const t=FIG.food('bag',col); t.rotation.x=Math.PI/2; t.rotation.z=Math.PI/2; const w=new THREE.Group(); w.add(t); t.position.set(-.028,.026,0); g.add(w); }
  else if(shape==='bar'){ const t=FIG.food('bar',col,new THREE.Color(col).multiplyScalar(.72).getHex(),0xc9a24a); t.rotation.x=Math.PI/2; t.position.y=.007; g.add(t); }
  else if(shape==='bottle'||shape==='can'||shape==='pack'){ const t=HAND.drink(shape,col,SNACKS[i][0],{glass:shape==='bottle'}); Object.assign(g.userData,t.userData); g.add(t); }
  else if(shape==='cig'){ box(.055,.085,.022,m,0,.012,0,g).rotation.x=-Math.PI/2; box(.056,.03,.023,red,0,.013,-.02,g).rotation.x=-Math.PI/2; box(.022,.012,.06,new THREE.MeshStandardMaterial({color:0x2a4e7a,roughness:.3}),.06,.006,0,g); }
  else if(shape==='popcorn'){ const cup=new THREE.Mesh(new THREE.CylinderGeometry(.06,.045,.14,14,1,true),new THREE.MeshStandardMaterial({map:textCanvas(64,32,(gg,w,h)=>{ for(let i=0;i<8;i++){ gg.fillStyle=i%2?'#f4efe4':'#c0352c'; gg.fillRect(i*w/8,0,w/8,h); } }),side:THREE.DoubleSide,roughness:.7})); cup.position.y=.07; g.add(cup);
    for(let k=0;k<14;k++){ const c=new THREE.Mesh(new THREE.IcosahedronGeometry(.016,0),m); c.position.set((Math.random()-.5)*.08,.14+Math.random()*.03,(Math.random()-.5)*.08); g.add(c); } }
  else if(shape==='juice'){ const gl=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.3,roughness:.08}); cylinder(.036,.03,.13,gl,0,.065,0,g); const j=cylinder(.0335,.028,.105,m,0,.0525,0,g); j.position.y=0; j.geometry.translate(0,.0525,0); j.position.y=.004; cylinder(.003,.003,.16,red,.012,.1,0,g).rotation.z=-.18; Object.assign(g.userData,{way:'straw',h:.13,r:.036,tip:[.026,.178,0],level:f=>{ j.visible=f>0; j.scale.set(.86+.14*f,Math.max(.02,f),.86+.14*f); }}); }
  else if(shape==='cfroll'){ box(.16,.012,.1,label,0,.006,0,g); for(let k=0;k<3;k++){ const c=cylinder(.014,.014,.13,m,0,.024,-.03+k*.03,g); c.rotation.z=Math.PI/2; } box(.1,.002,.05,new THREE.MeshStandardMaterial({color:0x6a4a2a,roughness:.3}),0,.039,0,g); }
  else if(shape==='churu'){ const t=FIG.food('churu',col); t.position.y=.006; t.rotation.x=Math.PI/2; g.add(t); }
  else if(shape==='cig2'){ box(.1,.02,.08,m,0,.01,0,g); for(let k=0;k<2;k++){ const c=cylinder(.006,.006,.1,new THREE.MeshStandardMaterial({color:0x5a3218,roughness:.8}),-.02+k*.025,.026,0,g); c.rotation.x=Math.PI/2; } }
  return g; }
let mySnackMesh=new THREE.Group(); scene.add(mySnackMesh);
function setSnack(i){ mySnack=i; FOOD.bi=null; FOOD.biteK=''; scene.remove(mySnackMesh); mySnackMesh=snackMesh(i); scene.add(mySnackMesh); pushPresence(); renderPeople(); }
function showSnacks(){ const body=openPanel('矮櫃',`<p class="meta">拉開櫃門，裡面偷偷塞了零食、飲料和香菸。拿一樣，坐下時會擺在你面前。${mySnack>=0?`現在手上是${esc(SNACKS[mySnack][0])}。`:''}</p><ul class="list menu">${SNACKS.map(([n,d,,,hide],i)=>hide?'':`<li data-sn="${i}"><div><div class="bt">${n}</div><div class="ba">${d}</div></div><span class="ba">${i===mySnack?'手上這個':'拿這個'}</span></li>`).join('')}</ul>${mySnack>=0?'<button class="btn" id="snback">放回櫃子</button>':''}`);
  body.querySelector('.list').onclick=e=>{ const li=e.target.closest('li[data-sn]'); if(!li) return; const i=+li.dataset.sn; setSnack(i); try{ knock(); }catch{} toast(`從矮櫃裡摸出${SNACKS[i][0]}。`); closePanel(); };
  const bk=body.querySelector('#snback'); if(bk) bk.onclick=()=>{ setSnack(-1); toast('放回櫃子了。'); closePanel(); }; }

/* ================= 知了間（依平面圖，第二版） ================= */
// The hall keeps its own floor and walls. Plan layout, re-fitted to the real room: entrance and corridor on the hall door (x 0),
// a small 四疊半 of tatami in the left-back corner, the tea rooms on the right (world -x). All sizes live in ZP.
const ZP={
  front:15.6, back:23.6, left:7.36, right:-7.36,      // hall inner faces
  corridorX:0,                                         // the entrance axis: door, 玄關桌 and scroll line up on it
  tatami:2.73, tatamiRise:.15, tokoDepth:.6,           // a real 四疊半 (3 x 0.91 m) and its tokonoma behind
  irori:.86,                                           // the 囲炉裏 fills one half mat (about 90 cm, the usual size)
  genkan:{w:.93,d:.3,h:.8},
  display:{cx:-4.815,w:4.19,d:.45,h:1.8}, _d0:{d:.4,h:1.9},
  modern:{cx:-4.95,cz:21.95,w:2.5,d:.95,h:.72}, modernChairH:.45,
  fireplace:{cz:21.55},
  basin:{x:-6.2,z:19.6},
  teaShelf:{z0:16.62,z1:18.5,d:.3,h:2.0},
  gf:{cx:-4.6,cz:17.95,w:.9,h:.6,stool:.78}, stoolH:.38,
};
const PLAN={corridorX:590};
const PX=px=>-(px-590)/(1013-590)*7.36;   // kept for the plan's corridor reference (590 → x 0)
const ZL_DYN=[], ZL_LIVE=[];
const FACE=[0,Math.PI/2,Math.PI]; const faceYaw=c=>c===-1?-Math.PI/2:FACE[c];
// plan pixels of the tatami square (115..505, 285..675) mapped onto the real one
const TX=px=>ZP.left-(px-115)/390*ZP.tatami, TZ=py=>(ZP.back-ZP.tokoDepth)-(py-285)/390*ZP.tatami;
const OB=(x0,x1,z0,z1)=>OBST.push({x0:Math.min(x0,x1),x1:Math.max(x0,x1),z0:Math.min(z0,z1),z1:Math.max(z0,z1)});
/* ---------- materials ---------- */
const darkWood=new THREE.MeshStandardMaterial({color:0x2e1d14,roughness:.5});
// solid wood with grain, for the tea room's tables, stools and benches: one texture per wood, laid along the length of
// tops and rails (H) or up the legs (V)
function woodPair(base,line,rough=.5){ const mk=vert=>{ const t=ctex(512,128,(g,w,h)=>{ g.fillStyle=base; g.fillRect(0,0,w,h); const R=rnd(base.length*97+line.length);
    for(let i=0;i<70;i++){ const y=R()*h, a=.04+R()*.12, amp=1+R()*2.5, ph=R()*6; g.strokeStyle=`rgba(${line},${a})`; g.lineWidth=.6+R()*1.8; g.beginPath(); for(let x=0;x<=w;x+=8){ const yy=y+Math.sin(x/(60+R()*40)+ph)*amp; x?g.lineTo(x,yy):g.moveTo(x,yy); } g.stroke(); }
    for(let i=0;i<3;i++){ const cx=R()*w, cy=R()*h; for(let k=1;k<7;k++){ g.strokeStyle=`rgba(${line},.12)`; g.beginPath(); g.ellipse(cx,cy,k*7,k*2.2,0,0,Math.PI*2); g.stroke(); } } });
    if(vert){ t.center.set(.5,.5); t.rotation=Math.PI/2; } return new THREE.MeshStandardMaterial({map:t,roughness:rough}); };
  return {H:mk(false),V:mk(true)}; }
const WD_HHL=woodPair('#b8936a','95,65,35',.45), WD_HHD=woodPair('#9a7550','70,45,22',.48), WD_WAL=woodPair('#6e4a2e','35,20,10',.5), WD_OAK=woodPair('#a9825a','70,45,25',.55), WD_WALD=woodPair('#3a2618','15,8,4',.5);

const oak=new THREE.MeshStandardMaterial({color:0x8a6a48,roughness:.55});
const hinoki=new THREE.MeshStandardMaterial({color:0xcfae7e,roughness:.6});
const whitePorcelain=new THREE.MeshStandardMaterial({color:0xf6f3ec,roughness:.18,side:THREE.DoubleSide});
const blueWhite=new THREE.MeshStandardMaterial({color:0xe9eef2,roughness:.2,side:THREE.DoubleSide});
const zhuni=new THREE.MeshStandardMaterial({color:0xa8462c,roughness:.6});
const zisha=new THREE.MeshStandardMaterial({color:0x5c2c20,roughness:.62});
const celadonGlaze=new THREE.MeshStandardMaterial({color:0x9db8a0,roughness:.25});
const redClay=new THREE.MeshStandardMaterial({color:0x9c4128,roughness:.85});
const ironBlack=new THREE.MeshStandardMaterial({color:0x2a2826,roughness:.55,metalness:.55});
const ember=TW.coal();
const pewter=new THREE.MeshStandardMaterial({color:0xa9aaa4,metalness:.75,roughness:.38});
const plaster=new THREE.MeshStandardMaterial({color:0xc9b28c,roughness:1});
const bronzeOld=new THREE.MeshStandardMaterial({color:0x6a5236,metalness:.6,roughness:.45});
ZL_LIVE.push(ember);
const lathe=(pts,mat,seg=28)=>new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),seg),mat);
// a covered bowl on its saucer, for the hall
function lidded(mat){ const o=TW.gaiwan(mat), g=new THREE.Group(); o.g.position.y=o.seat; o.lid.position.y=o.seat+o.lidAt.y; g.add(o.saucer,o.g,o.lid); return g; }
const lookY=(yaw)=>[-Math.sin(yaw),-Math.cos(yaw)];


/* ================= 知了間 v19：和室（土間→式台→縁側→障子→疊）、明間（條案觀音、太師椅）、茶室 ================= */
const ZL_ANIM=[];   // per-frame updates of small living things (frogs in the tank)
// where a wall or a lamp rod meets the hall's roof: inside its thickness, 8 cm under the tiles (3.50+…) and 3 cm above the
// boards (3.39+…). Any higher and the wall heads show on the roof outside as pale lines.
const roofUnder=zl=>3.42+RISES.wing*Math.pow(1-Math.min(1,Math.abs(zl)/5.62),1.26);
const ZR={ wallX:2.65, wallT:.14, brickH:.9, door:{z0:19.1,z1:20.7,h:2.5}, win:{z:21.95,y:1.55,r:.5} };
// PP: the parent to build into (a wing group for the other halls); PB: records a wall as an obstacle
let PP=scene, PB=(x0,x1,z0,z1)=>OB(x0,x1,z0,z1);
function partition(x){ const TW=ZR.wallT, D=ZR.door, segs=[[ZP.front,D.z0],[D.z1,ZP.back]];
  for(const [z0,z1] of segs){ const L=z1-z0, cz=(z0+z1)/2;
    box(TW,ZR.brickH,L,mBrick(L*.78,ZR.brickH*1.05),x,ZR.brickH/2,cz,PP,BLOCK);
    { // the white upper wall either side of the door, each pierced by an octagonal window set symmetrically about the door
      const W={...ZR.win, z:z0<D.z0?D.z0+D.z1-ZR.win.z:ZR.win.z}, oct=(r)=>[...Array(8)].map((_,k)=>{ const a=Math.PI/8+k*Math.PI/4; return [W.z-19.6+Math.cos(a)*r, W.y+Math.sin(a)*r]; });
      const sh=new THREE.Shape(); sh.moveTo(z0-19.6,ZR.brickH); sh.lineTo(z1-19.6,ZR.brickH); sh.lineTo(z1-19.6,D.h); sh.lineTo(z0-19.6,D.h); sh.closePath();
      const h=new THREE.Path(); oct(W.r).forEach(([a,b],k)=>k?h.lineTo(a,b):h.moveTo(a,b)); h.closePath(); sh.holes.push(h);
      const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:TW,bevelEnabled:false}),new THREE.MeshStandardMaterial({map:texRep(T.white,1,1),roughness:.92})); m.rotation.y=-Math.PI/2; m.position.set(x+TW/2,0,19.6); PP.add(m);
      // wooden frame and a simple bagua lattice: an inner octagon tied to the frame by eight spokes
      const ring=(ro,ri,dep,mat)=>{ const s2=new THREE.Shape(); oct(ro).forEach(([a,b],k)=>k?s2.lineTo(a,b):s2.moveTo(a,b)); s2.closePath(); const hh=new THREE.Path(); oct(ri).forEach(([a,b],k)=>k?hh.lineTo(a,b):hh.moveTo(a,b)); hh.closePath(); s2.holes.push(hh);
        const g=new THREE.ExtrudeGeometry(s2,{depth:dep,bevelEnabled:false}); g.translate(0,0,-dep/2); const r=new THREE.Mesh(g,mat); r.rotation.y=-Math.PI/2; r.position.set(x,0,19.6); PP.add(r); };
      ring(W.r+.07,W.r-.03,TW+.06,darkWood); WINDOWS.push({k:'oct',parent:PP,x,y:W.y,z:W.z,r:W.r-.035});
      const lat=new THREE.MeshStandardMaterial({color:0x4a3020,roughness:.6}); ring(.17,.14,.04,lat);
      for(let k=0;k<8;k++){ const a=k*Math.PI/4, r0=.155, r1=W.r-.02, L2=r1-r0, mz=(r0+r1)/2;
        const b=box(.035,.025,L2,lat,x,W.y+Math.sin(a)*mz,W.z+Math.cos(a)*mz,PP); b.rotation.x=-a; } }
    PB(x-TW/2,x+TW/2,z0,z1); }
  const s=new THREE.Shape(); s.moveTo(-4.15,D.h); for(let i=0;i<=24;i++){ const z=-4.15+8.3*i/24; s.lineTo(z,roofUnder(z)); } s.lineTo(4.15,D.h); s.closePath();
  const m=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:TW,bevelEnabled:false}),new THREE.MeshStandardMaterial({map:texRep(T.white,1,1),roughness:.92}));
  m.rotation.y=-Math.PI/2; m.position.set(x+TW/2,0,19.6); PP.add(m);
  for(const z of [D.z0,D.z1]) box(TW+.06,D.h,.08,darkWood,x,D.h/2,z,PP);
  box(TW+.06,.1,D.z1-D.z0+.16,darkWood,x,D.h+.02,(D.z0+D.z1)/2,PP); box(TW+.06,.16,D.z1-D.z0,darkWood,x,.08,(D.z0+D.z1)/2,PP); }   // wooden frame and threshold
partition(ZR.wallX); partition(-ZR.wallX);
// 第二進、第一進 four wings, divided the same way as 知了間 (north room / 明間 / south room). Each is built in a group
// laid over the 知了間 frame: the west wings are 知了間 shifted south; the east wings are turned half round so they face
// the court from the other side (a turn, not a mirror, so every face keeps its front side out).
for(const cx of [2*courtAxis,4*courtAxis]) for(const west of [true,false]){
  const g=new THREE.Group(); g.position.set(cx,0,west?0:2*courtAxis); if(!west) g.rotation.y=Math.PI; scene.add(g);
  PP=g; PB=(x0,x1,z0,z1)=>west?OB(cx+x0,cx+x1,z0,z1):OB(cx-x1,cx-x0,2*courtAxis-z1,2*courtAxis-z0);
  partition(ZR.wallX); partition(-ZR.wallX); }
PP=scene; PB=(x0,x1,z0,z1)=>OB(x0,x1,z0,z1);

/* ================= left: the Japanese room ================= */
// Coming in through the doorway you stand on the 土間 (stone, floor level), take off your shoes at the 沓脱石, step up the 式台
// onto one open field of tatami with the irori and a tokonoma.
const JR={ dama:{x0:2.72,x1:3.6}, rise:.25, shojiX:4.6, u:.91,
  tat:{x1:ZP.left, z1:22.70},                 // tatami: 3 units wide (from the left wall), 6 units deep (from the tokonoma)
  shojiDoor:{z0:19.14,z1:21.0} };
JR.u=.8636; JR.tat.x0=JR.tat.x1-4*JR.u; JR.SK=.105; JR.tat.z0=JR.tat.z1-8*JR.u-JR.SK;   // 続き間: a 十畳 座敷 (4 × 5 units) before the alcove, a 敷居, and a 六畳 次の間 (4 × 3) with the irori half mat
const TATAMI={x0:JR.dama.x1, x1:ZP.left, z0:ZP.front, z1:ZP.back, h:JR.rise};
// 二進西廂南間 (the schoolroom): the teacher's platform along the west wall
const CLS_PLAT={x0:22.32,x1:26.96,z0:21.7,z1:23.6,h:.15}, CLS_ROOM={}, CLS_LAP={};
// 12 號房 電影院: the room, the riser (45 cm, to z 17.6) and its one step (22.5 cm, to z 17.9), the flat ceiling; the drinks in the fridge
const CIN={x0:12.24,x1:16.88,z0:15.6,z1:23.6,xc:14.56,rz:17.6,sz:17.9,rh:.45,sh:.225,ceil:3.4,
  DRINK:[{c:0xb5803e,k:'pack'},{c:0xb88a3a,k:'can'},{c:0x5a2416,k:'can'},{c:0x7fc6d8,k:'bottle',glass:true,cap:0x2a6ad0},{c:0xb02a24,k:'can'},{c:0x4f9a52,k:'can'},{c:0xc9952e,k:'bottle',glass:true,cap:0xe0e0e0},{c:0x9fb54a,k:'bottle',glass:true,cap:0x3f8a3a},{c:0xd9a441,k:'pack'},{c:0xc9a27a,k:'pack'},
    {c:0xf4f2ec,k:'box'},{c:0xf0e6f0,k:'bottle',cap:0xd04a7a},{c:0xff5a3a,k:'bottle',cap:0xe02a2a},{c:0xefe6d2,k:'box'},{c:0xe0d0a8,k:'box'},{c:0xf0961e,k:'box'},{c:0xd6e8a0,k:'box'},{c:0xb7c98a,k:'can'},{c:0x6ab0e0,k:'bottle',cap:0x2050a0},{c:0xd8eef8,k:'bottle',glass:true,cap:0x3a7ad0}],
  DRINK0:[{c:0x8a5a2b,k:'can'},{c:0x5a3a1c,k:'bottle',glass:true,cap:0xc8a040},{c:0x3a1f14,k:'can'},{c:0x7fb6d8,k:'bottle',glass:true,cap:0x2a6ad0},{c:0xc9952e,k:'bottle',glass:true,cap:0xe0e0e0},
    {c:0x9fb54a,k:'bottle',glass:true,cap:0x3f8a3a},{c:0xf0961e,k:'box'},{c:0xb7c98a,k:'can'},{c:0xf2eee4,k:'box'},{c:0xd8eef8,k:'bottle',glass:true,cap:0x3a7ad0}]};
const DAIS=[];   // low platforms one can step onto: {x0,x1,z0,z1,h}
function floorY(x,z){ for(const d of DAIS) if(x>d.x0&&x<d.x1&&z>d.z0&&z<d.z1) return d.h; if(typeof TWP!=='undefined'&&TWP.floorY){ const y=TWP.floorY(x,z); if(y!=null) return y; } if(x>CIN.x0&&x<CIN.x1&&z>CIN.z0&&z<CIN.sz) return z<CIN.rz?CIN.rh:CIN.sh; if(x>CLS_PLAT.x0&&x<CLS_PLAT.x1&&z>CLS_PLAT.z0&&z<CLS_PLAT.z1) return CLS_PLAT.h; return (x>TATAMI.x0&&x<TATAMI.x1&&z>TATAMI.z0&&z<TATAMI.z1)?TATAMI.h:0; }
const IRS=ZP.irori, IY=JR.rise;
const TXu=(ux)=>JR.tat.x1-ux*JR.u, TZu=(uz)=>JR.tat.z1-uz*JR.u-(uz>5?JR.SK:0);
const IRC={x:TXu(2.5), z:TZu(6.5)};   // the middle of the 次の間
{ const R=JR.rise, T=TATAMI;
  // 土間: stone floor, the 沓脱石 and a wooden 式台 at the doorway
  const dW=JR.dama.x1-JR.dama.x0, dD=ZP.back-ZP.front;
  const doma=new THREE.Mesh(new THREE.PlaneGeometry(dW,dD),Object.assign(stoneFloorM.clone(),{color:new THREE.Color(0xd2ccc2)})); doma.rotation.x=-Math.PI/2; doma.position.set((JR.dama.x0+JR.dama.x1)/2,.009,ZP.front+dD/2); doma.userData={type:'floor'}; scene.add(doma); pickables.push(doma);
  const D=ZR.door; box(.2,.18,D.z1-D.z0,hinoki,JR.dama.x1-.1,.09,(D.z0+D.z1)/2);
  box(.42,.12,.62,new THREE.MeshStandardMaterial({color:0x7d776d,roughness:.95}),JR.dama.x1-.42,.06,(D.z0+D.z1)/2);
  for(const dz of [-.1,.1]){ const z=(D.z0+D.z1)/2+dz; box(.24,.015,.09,new THREE.MeshStandardMaterial({color:0xc9b48a,roughness:.9}),JR.dama.x1-.45,.127,z); }   // a pair of zōri on the stone
  // raised floor round the irori pit (boards), the edge beam (框) facing the 土間
  const half=IRS/2, pit={x0:IRC.x-half,x1:IRC.x+half,z0:IRC.z-half,z1:IRC.z+half};
  const tH=.028, subH=R-tH, subX0=T.x0+.08;
  for(const [a,b,c,d] of [[subX0,T.x1,pit.z1,T.z1],[subX0,T.x1,T.z0,pit.z0],[subX0,pit.x0,pit.z0,pit.z1],[pit.x1,T.x1,pit.z0,pit.z1]]) box(Math.abs(b-a),subH,Math.abs(d-c),hinoki,(a+b)/2,subH/2,(c+d)/2);
  box(.08,R,T.z1-T.z0,darkWood,T.x0+.04,R/2,(T.z0+T.z1)/2);
  if(JR.tat.x0>T.x0+.08) box(JR.tat.x0-(T.x0+.08),tH,T.z1-T.z0,hinoki,(T.x0+.08+JR.tat.x0)/2,R-tH/2,(T.z0+T.z1)/2);   // 板の間 (itama) wooden border flush with tatami
  const pickTop=new THREE.Mesh(new THREE.PlaneGeometry(T.x1-T.x0,T.z1-T.z0),new THREE.MeshBasicMaterial({visible:false})); pickTop.rotation.x=-Math.PI/2; pickTop.position.set((T.x0+T.x1)/2,R+.001,(T.z0+T.z1)/2); pickTop.userData={type:'floor'}; scene.add(pickTop); pickables.push(pickTop);
  // authentic Japanese shūgi-jiki layout matching photo (mats along the tokonoma, never end-on to it; 0.002m tight seams, dark heri)
  const tex=(full)=>ctex(256,full?512:256,(g,w,h)=>{ g.fillStyle='#c6b483'; g.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=2){ g.fillStyle=y%4===0?'rgba(138,126,68,.30)':'rgba(230,220,156,.26)'; g.fillRect(0,y,w,1); }
    for(let x=0;x<w;x+=8){ g.fillStyle='rgba(95,88,42,.07)'; g.fillRect(x,0,1,h); }
    { // the heri down both long sides; the half mat has them too
      g.fillStyle='#4a4030'; g.fillRect(0,0,10,h); g.fillRect(w-10,0,10,h);
      g.fillStyle='rgba(120,104,74,.30)'; for(let y=4;y<h;y+=8){ g.fillRect(2,y,6,2); g.fillRect(w-8,y,6,2); }
    }
    g.strokeStyle='rgba(40,35,18,.55)'; g.lineWidth=2; g.strokeRect(1,1,w-2,h-2); });
  const fullMat=new THREE.MeshStandardMaterial({map:tex(true),roughness:.93}), halfMat=new THREE.MeshStandardMaterial({map:tex(false),roughness:.93}), edgeMat=new THREE.MeshStandardMaterial({color:0x9e9654,roughness:.95});
  JR.matF=fullMat; JR.matH=halfMat;
  const mats=[[0,0,2,1],[2,0,2,1],[0,1,1,2],[1,1,2,1],[3,1,1,2],[1,2,1,2],[2,2,1,2],[0,3,1,2],[3,3,1,2],[1,4,2,1],   // the usual 十畳: no four corners meet, the first row lies along the tokonoma
    [0,5,1,2],[1,5,2,1],[3,5,1,2],[1,6,1,2],[0,7,1,1],[2,7,2,1]];   // the 次の間; (2,6) is the irori
  for(const [ux,uz,w,h] of mats){ const x0=TXu(ux+w), x1=TXu(ux), z1=TZu(uz+.001), z0=z1-h*JR.u; const W=x1-x0, Dd=z1-z0, full=w*h===2;
    const topMat=full?fullMat:halfMat, boxMats=[edgeMat,edgeMat,topMat,edgeMat,edgeMat,edgeMat];
    const m=new THREE.Mesh(W>Dd?new THREE.BoxGeometry(Dd-.002,tH,W-.002):new THREE.BoxGeometry(W-.002,tH,Dd-.002),boxMats);
    if(W>Dd) m.rotation.y=Math.PI/2; m.position.set((x0+x1)/2,R-tH/2,(z0+z1)/2); scene.add(m); }
  /* The room as a 座敷, by the usual 木割 (柱 .105 = 1): 内法 5尺8寸 (1.76), 長押 .9 柱 high, 落掛 7-8寸 above the 鴨居 line,
     床框 3寸5分, alcove 3尺 deep, ceiling 8尺3寸 (2.52) over the mats, 竿縁 1尺4寸 apart and parallel to the alcove. */
  const y1=R+1.76, nag=y1+.04, nh=.085, CEIL=R+2.52, zF=ZP.front, zf=JR.tat.z1, xw=ZP.left, xs=JR.dama.x1+.04;
  const {H:sugi,V:sugiV}=woodPair('#bd9566','124,82,46',.62);   // plain cedar, a little aged: posts, rails, lintels
  const juraku=ctex(256,256,(g,w,h)=>{ g.fillStyle='#dcc5a0'; g.fillRect(0,0,w,h); const q=rnd(71); for(let i=0;i<4200;i++){ g.fillStyle=q()<.5?'rgba(120,96,58,.10)':'rgba(240,226,190,.10)'; g.fillRect(q()*w,q()*h,1+q()*1.5,1); } });
  juraku.wrapS=juraku.wrapT=THREE.RepeatWrapping;
  const tsuchi=new THREE.MeshStandardMaterial({map:juraku,roughness:1}), kokabe=new THREE.MeshStandardMaterial({color:0xe2d2b2,roughness:1,side:THREE.DoubleSide});
  // a slab of earthen wall, its grain the same size on every wall (one tile to 50 cm)
  const earth=(w,h,d,x,y,z)=>{ const m=box(w,h,d,tsuchi,x,y,z), uv=m.geometry.attributes.uv, L=Math.max(w,d)*2; for(let k=0;k<uv.count;k++) uv.setXY(k,uv.getX(k)*L,uv.getY(k)*h*2); return m; };
  const post=(x,z,w=.105,d=.105,top=CEIL)=>box(w,top-R,d,sugiV,x,(R+top)/2,z);
  // the 土間 side keeps its earthen walls
  earth(xs-JR.dama.x0,nag+nh,.025,(xs+JR.dama.x0)/2,(nag+nh)/2,ZP.back-.013); earth(xs-JR.dama.x0,nag+nh,.025,(xs+JR.dama.x0)/2,(nag+nh)/2,zF+.013);
  for(const [z0,z1] of [[zF,ZR.door.z0],[ZR.door.z1,ZP.back]]) earth(.02,.905,z1-z0,ZR.wallX+ZR.wallT/2+.01,.4525,(z0+z1)/2);
  const DAYLIT=[], daylit=(m,k)=>{ m.emissive=new THREE.Color(1,.965,.90); m.emissiveMap=m.map; if(!m.map) m.emissive.multiply(m.color); m.emissiveIntensity=0; ZL_LIVE.push(m); DAYLIT.push([m,k]); return m; };
  // ---- papers. A shoji shows the same lattice on both its faces
  const DARK='#8a6138', frame=(g,w,h,foot)=>{ g.fillStyle=DARK; g.fillRect(0,0,w,14); g.fillRect(0,h-14,w,14); g.fillRect(0,0,11,h); g.fillRect(w-11,0,11,h); if(foot) g.fillRect(0,h*.8,w,h*.2); };
  const washi=(g,w,h)=>{ g.fillStyle='#ebe0c6'; g.fillRect(0,0,w,h); const q=rnd(9); for(let i=0;i<260;i++){ g.strokeStyle='rgba(190,176,140,.22)'; g.beginPath(); const x=q()*w,y=q()*h; g.moveTo(x,y); g.lineTo(x+q()*26-13,y+q()*14-7); g.stroke(); } };
  const grid=(g,w,h,foot,nx,ny,col,t)=>{ const b=foot?h*.8:h; g.fillStyle=col; for(let i=1;i<nx;i++) g.fillRect(w*i/nx-t/2,0,t,b); for(let i=1;i<ny;i++) g.fillRect(0,b*i/ny-t/2,w,t); };
  const PAPER=[]; const paper=(draw,k)=>{ const t=ctex(256,512,draw), m=new THREE.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:k,roughness:.92}); ZL_LIVE.push(m); PAPER.push([m,k]); return m; };
  const inner=paper((g,w,h)=>{ washi(g,w,h); grid(g,w,h,true,4,6,DARK,4); frame(g,w,h,true); },.32);
  const winP=paper((g,w,h)=>{ washi(g,w,h); grid(g,w,h,false,4,5,DARK,4); frame(g,w,h,false); },.42);
  ZL_ANIM.push(()=>{ const d=typeof SKY_DAY==='number'?SKY_DAY:1; for(const [m,k] of PAPER) m.emissiveIntensity=k*(.12+.88*d); const lv=d+(1-d)*.7*Math.min(1,Number(lightLevel.value)/100); for(const [m,k] of DAYLIT) m.emissiveIntensity=k*lv; });   // at night the house lamps, by the light slider   // the light in the paper is the day outside
  // ---- toward the 土間: eight shoji, 鴨居 and 長押 on both faces, posts; the middle pair is the door (key Z), on the room's track
  const H=y1-R-.008, leaf=(lw,dx)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(.03,H,lw),[inner,inner,sugi,sugi,sugiV,sugiV]); m.position.set(xs+dx,R+H/2,0); m.userData={type:'door',key:'Z'}; scene.add(m); pickables.push(m); return m; };
  const sB=TZu(5)-JR.SK/2+.0525, sA=ZR.door.z0+ZR.door.z1-sB, sw4=(sA-sB)/4, sz=i=>sB+sw4*(i+.5);   // four equal leaves from the post between the two rooms, their middle on the middle of the 明間's door
  earth(.05,y1-R,zf-sA,xs,(R+y1)/2,(zf+sA)/2); earth(.05,y1-R,sB-zF,xs,(R+y1)/2,(sB+zF)/2);   // earthen either side: only the four leaves are paper
  for(const i of [0,3]) leaf(sw4+.02,-.018).position.z=sz(i);
  const mid=[[1,-1],[2,1]].map(([i,dir])=>{ const pv=leaf(sw4+.02,.018); ZL_DYN.push(pv); return {pv,i,dir}; });
  DOORS.Z={leaves:mid,bar:null,open:true,k:1,barK:0,slide:true,pose(d){ d.barK=0; for(const {pv,i,dir} of d.leaves) pv.position.z=sz(i+dir*d.k*.98); }}; DOORS.Z.pose(DOORS.Z);
  DOOR_BLOCKS.push({key:'Z',x0:xs-.06,x1:xs+.06,z0:sB+sw4,z1:sA-sw4});
  OB(xs-.05,xs+.05,zF,sB+sw4-.02); OB(xs-.05,xs+.05,sA-sw4+.02,ZP.back);
  box(.105,.04,zf-zF,sugi,xs,y1+.02,(zf+zF)/2); box(.105,.012,sA-sB,sugi,xs,R+.004,(sA+sB)/2);   // 鴨居, 敷居
  for(const q of [-1,1]) box(.03,nh,zf-zF,sugi,xs+q*.055,nag+nh/2,(zf+zF)/2);
  for(const z of [TZu(0),sA+.0525]) post(xs,z); post(xs,zF+.05);
  { const q=new THREE.Shape(), a=zF-19.6, b=ZP.back-19.6; q.moveTo(a,y1+.04); q.lineTo(b,y1+.04); for(let i=16;i>=0;i--){ const z=a+(b-a)*i/16; q.lineTo(z,roofUnder(z)); } q.closePath();   // 小壁, and on up to the roof
    const m=new THREE.Mesh(new THREE.ExtrudeGeometry(q,{depth:.03,bevelEnabled:false}),kokabe); m.rotation.y=-Math.PI/2; m.position.set(xs+.015,0,19.6); scene.add(m); }
  // ---- side wall: a painting in the 座敷, earthen in the 次の間
  const zK=TZu(5)-JR.SK/2;   // zK: the line between the two rooms
  const SD=CATR.secret, sh2=SD.h-R;   // 暗門的洞（通貓房）
  for(const [a,b] of [[zF,SD.z0],[SD.z1,ZP.back]]) earth(.03,nag-R,b-a,xw-.015,(R+nag)/2,(a+b)/2); earth(.03,nag-SD.h,SD.z1-SD.z0,xw-.015,(SD.h+nag)/2,(SD.z0+SD.z1)/2); box(.03,CEIL-nag+.05,ZP.back-zF,kokabe,xw-.015,(nag+CEIL+.05)/2,(ZP.back+zF)/2);
  box(.04,nh,zK-zF,sugi,xw-.05,nag+nh/2,(zF+zK)/2); post(xw,zF+.03);
  box(.03,.02,zf-zF,sugi,xw-.035,R-.008,(zf+zF)/2); box(.3,.12,SD.z1-SD.z0,sugi,xw+.15,R-.06,(SD.z0+SD.z1)/2);   // 疊寄, level with the mats
  { const ko=daylit(new THREE.MeshStandardMaterial({color:0xe0d3b8,roughness:.95}),.18), c=zK-.053, e=zF+.06, h=.36;   // 腰張り: white paper along the foot of the earthen wall
    box(.004,h,c-e,ko,xw-.032,R+h/2,(c+e)/2); box(.004,h,c-e,ko,xs+.027,R+h/2,(c+e)/2); }
  // ---- 松林図屏風 as a wall painting: the whole wall of the 座敷, mats to ceiling
  { const z0=zK+.0525, z1=zf-.04, L=z1-z0, h=CEIL-R-.045, ar=1.72, tex=vrTex('shorin','screen-shorin.jpg',ar); tex.anisotropy=MAXANI;
    const pm=daylit(new THREE.MeshStandardMaterial({map:tex,color:0xf4ece0,roughness:.9}),.10);
    const part=(a,b,u,x=xw-.036,g=scene,z=(a+b)/2)=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(b-a,h),pm), uv=m.geometry.attributes.uv; for(let k=0;k<4;k++) uv.setX(k,(a-z0+uv.getX(k)*(b-a))/L); m.rotation.y=-Math.PI/2; m.position.set(x,R+.02+h/2,z); m.userData=u; g.add(m); pickables.push(m); return m; };
    part(z0,SD.z0,{type:'shorin'}); part(SD.z1,z1,{type:'shorin'});
    // 六扇屏風的第四扇是暗門：先往牆裡退一點，再滑到隔壁那扇後面
    { const u={type:'door',key:'dsecret',aim:()=>NT('sdoor.hidden',0)}, pv=new THREE.Group(), w=SD.z1-SD.z0; scene.add(pv); ZL_DYN.push(pv); part(SD.z0,SD.z1,u,0,pv,0);
      const lf=box(.026,h,w-.004,sugiV,.0145,R+.02+h/2,0,pv,u); for(const y of [R+.5,R+1.4]) box(.012,.05,w-.004,sugi,.033,y,0,pv,u);
      DOORS.dsecret={leaves:[pv],bar:null,open:false,k:0,barK:0,slide:true,cat:()=>!!window.__catAtDoor&&window.__catAtDoor(SD),pose(d){ d.barK=0; const i=Math.min(1,d.k/.2), s=Math.max(0,(d.k-.2)/.8); pv.position.set(xw-.036+.03*i,0,(SD.z0+SD.z1)/2+s*(w-.03)); }}; DOORS.dsecret.pose(DOORS.dsecret);
      DAIS.push({x0:xw-.01,x1:xw+.3,z0:SD.z0,z1:SD.z1,h:R}); DOOR_BLOCKS.push({key:'dsecret',x0:xw-.06,x1:xw+.24,z0:SD.z0,z1:SD.z1}); }
    box(.02,.02,L,sugi,xw-.036,R+.01,(z0+z1)/2); }
  // ---- between the two rooms: posts, 敷居, 鴨居, 長押, the 欄間 above and four shoji below
  { const L=xw-xs, cx=(xw+xs)/2; for(const x of [xs,xw-.03]) post(x,zK);
    box(L,.03,JR.SK,sugi,cx,R-.012,zK); box(L,.04,.105,sugi,cx,y1+.02,zK); for(const q of [-1,1]) box(L,nh,.03,sugi,cx,nag+nh/2,zK+q*.055);
    { const a=nag+nh, b=CEIL-.02, S=L*.5, t=ctex(512,128,(g,w,h)=>{ g.clearRect(0,0,w,h); g.fillStyle='#c79f6c'; for(let x=0;x<w;x+=16) g.fillRect(x,0,6,h); for(const y of [.16,.5,.84]) for(const q of [-6,0,6]) g.fillRect(0,h*y+q-1,w,3); });   // 筬欄間: fine reeds, light and air pass over the lintel
      const m=new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,side:THREE.DoubleSide,roughness:.7});
      for(const q of [-1,1]){ box(S-.12,b-a-.1,.012,m,cx+q*S/2,(a+b)/2,zK); for(const y of [a+.025,b-.025]) box(S-.06,.05,.04,sugi,cx+q*S/2,y,zK); }
      for(const x of [xs+.08,cx,xw-.08]) box(.09,b-a,.05,sugiV,x,(a+b)/2,zK); } for(const q of [-1,1]) box(L,.05,.04,sugi,cx,CEIL-.005,zK+q*.035); }
  { const x0=xs+.0525, x1=xw-.0825, w=(x1-x0)/4, pick={type:'door',key:'Z2'};   // the same latticed shoji as toward the 土間, the lattice on both faces; the middle pair is the door (key Z2; W is a 正廳 door), on the 座敷's track
    const pane=(i,dz)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(w+.02,H,.028),[sugiV,sugiV,sugi,sugi,inner,inner]); m.position.set(x0+w*(i+.5),R+H/2,zK+dz); m.userData=pick; scene.add(m); pickables.push(m); return m; };
    pane(0,-.016); pane(3,-.016); const mv=[[1,-1],[2,1]].map(([i,dir])=>{ const pv=pane(i,.016); ZL_DYN.push(pv); return {pv,i,dir}; });
    DOORS.Z2={leaves:mv,bar:null,open:true,k:1,barK:0,slide:true,pose(d){ d.barK=0; for(const {pv,i,dir} of d.leaves) pv.position.x=x0+w*(i+.5+dir*d.k*.98); }}; DOORS.Z2.pose(DOORS.Z2);
    DOOR_BLOCKS.push({key:'Z2',x0:x0+w,x1:x1-w,z0:zK-.05,z1:zK+.05}); OB(xs,x0+w-.02,zK-.04,zK+.04); OB(x1-w+.02,xw,zK-.04,zK+.04); }
  // ---- window wall: earthen, with a pair of shoji inside the stone frame, boards beneath
  { const wx0=4.42, wx1=5.83, yb=R+.62, z=zF+.05, w=(wx1-wx0)/2;
    for(const [a,b] of [[xs,wx0],[wx1,xw]]) earth(b-a,nag-R,.03,(a+b)/2,(R+nag)/2,z-.02);
    earth(wx1-wx0,yb-R,.03,(wx0+wx1)/2,(R+yb)/2,z-.02); box(xw-xs,CEIL-nag+.05,.03,kokabe,(xs+xw)/2,(nag+CEIL+.05)/2,z-.02);
    for(let i=0;i<2;i++) box(w+.01,y1-yb,.02,winP,wx0+w*(i+.5),(yb+y1)/2,z+(i?0:.014));   // kept shut: behind them are only the stone bars and the brick wall opposite, and shut they are the room's light
    box(wx1-wx0+.1,.04,.09,sugi,(wx0+wx1)/2,yb-.02,z+.01); box(wx1-wx0+.1,.04,.07,sugi,(wx0+wx1)/2,y1+.02,z+.01); for(const x of [wx0-.02,wx1+.02]) box(.05,y1-yb,.07,sugiV,x,(yb+y1)/2,z);
    box(xw-xs,nh,.04,sugi,(xs+xw)/2,nag+nh/2,z+.02);
    if(JR.tat.z0-zF>.03) box(xw-xs,.02,JR.tat.z0-zF,sugi,(xs+xw)/2,R-.008,(JR.tat.z0+zF)/2); }
  // 文机: a low writing desk under the window of the 次の間, its ends turned up (筆返し)
  { const DX=xw-.98, DZ=zF+.27, g=new THREE.Group(), top=.31, shoin={type:'shoin'}, blk=new THREE.MeshStandardMaterial({color:0x111010,roughness:.25}); g.position.set(DX,R,DZ); scene.add(g);
    box(1.0,.028,.36,sugi,0,top-.014,0,g,shoin); for(const q of [-1,1]){ box(.03,.28,.3,sugiV,q*.42,.14,0,g,shoin); box(.045,.014,.36,sugi,q*.49,top+.01,0,g).rotation.z=q*.6; }
    box(.26,.05,.18,blk,-.28,top+.025,0,g,shoin);
    for(const dx of [-.04,.03]) cylinder(.006,.006,.22,new THREE.MeshStandardMaterial({color:0xc8a868}),-.04+dx,top+.014,0,g).rotation.x=Math.PI/2;
    const cs=[0x5a5648,0x5a5648,0x6a4a2a]; for(let i=0;i<3;i++) box(.19,.022,.26,new THREE.MeshStandardMaterial({color:cs[i],roughness:.9}),.2,top+.011+i*.024,0,g,shoin);
    const cen=lathe([[0,0],[.035,0],[.05,.03],[.048,.055],[.04,.06]],new THREE.MeshStandardMaterial({color:0x6a5a3a,metalness:.6,roughness:.4}),18); cen.position.set(.4,top,0); g.add(cen);
    OB(DX-.5,DX+.5,zF,DZ+.18); }
  // ---- 竿縁天井: boards running away from the alcove, battens parallel to it
  { const bt=ctex(512,64,(g,w,h)=>{ g.fillStyle='#c8aa80'; g.fillRect(0,0,w,h); for(let i=0;i<40;i++){ g.fillStyle=`rgba(130,90,50,${.03+(i*7%10)/130})`; g.fillRect((i*83)%w,0,1+i%3,h); } g.fillStyle='rgba(90,60,34,.45)'; g.fillRect(0,0,2,h); });
    bt.wrapS=bt.wrapT=THREE.RepeatWrapping; bt.repeat.set((xw-xs)/.43,1); const cx=(xw+xs)/2, L=xw-xs;
    box(L,.02,zf-zF,JR.ceil=new THREE.MeshStandardMaterial({map:bt,roughness:.75}),cx,CEIL+.03,(zf+zF)/2);
    for(let z=zf-JR.u/2;z>zF+.12;z-=JR.u/2) box(L,.026,.022,sugi,cx,CEIL+.008,z);
    for(const z of [zf-.03,zF+.07]) box(L,.05,.045,sugi,cx,CEIL-.005,z); for(const x of [xs+.05,xw-.05]) box(.045,.05,zf-zF,sugi,x,CEIL-.005,(zf+zF)/2); }
  // ---- 床之間 (two mats' width, 3尺 deep) and 床脇
  const tx1=JR.tat.x1, tx0=tx1-2*JR.u, zb=ZP.back-.03, toY=nag+nh+.17, xk=JR.tat.x0, d=zb-zf, cz=(zf+zb)/2;   // 落掛: its underside 7寸 above the 鴨居
  const tokoM=new THREE.MeshStandardMaterial({color:0xb89d75,roughness:1});   // the alcove's own wall, an earth a shade deeper than the room's, so the scroll stands off it
  const urushi=new THREE.MeshStandardMaterial({color:0x14100e,roughness:.22}), ita=woodPair('#a67a4a','96,60,28',.38).H;
  earth(xw-xk,CEIL-R+.05,.03,(xw+xk)/2,(R+CEIL)/2,ZP.back-.013);
  box(tx1-tx0,.10,d,ita,(tx0+tx1)/2,R+.05,cz,scene,BLOCK); box(tx1-tx0,.106,.075,urushi,(tx0+tx1)/2,R+.053,zf+.02);   // 床板, 床框
  earth(.05,CEIL-R,d,tx0,(R+CEIL)/2,cz+.03); box(tx1-tx0-.03,CEIL-R,.012,tokoM,(tx0+tx1)/2,(R+CEIL)/2,ZP.back-.034); box(.012,CEIL-R,d,tokoM,tx0+.031,(R+CEIL)/2,cz+.03);
  box(.012,CEIL-R,ZP.back-zf,tokoM,xw-.034,(R+CEIL)/2,(ZP.back+zf)/2);   // the alcove is earthen to the top
  cylinder(.058,.064,CEIL-R,new THREE.MeshStandardMaterial({color:0x9a7650,roughness:.5}),tx0,(R+CEIL)/2,zf);   // 床柱: a polished cedar log
  post(xw-.02,zf,.08);
  box(tx1-tx0,.06,.085,sugi,(tx0+tx1)/2,toY,zf); box(tx1-tx0,CEIL-toY-.03,.03,kokabe,(tx0+tx1)/2,(toY+.03+CEIL)/2,zf);
  { const wx0=xk, wx1=tx0-.03, cx=(wx0+wx1)/2, W=wx1-wx0, sh=ita, fus=new THREE.MeshStandardMaterial({map:ctex(256,128,(g,w,h)=>{ g.fillStyle='#d2bf98'; g.fillRect(0,0,w,h); const q=rnd(17); for(let i=0;i<520;i++){ const y=h*(1-q()*q()*1.1); g.fillStyle=`rgba(168,124,52,${.3+q()*.45})`; const z=.8+q()*2; g.fillRect(q()*w,y,z,z); } }),roughness:.8}), pull=darkWood, yT=nag+nh+.02;
    const cup=(y0,h,pk)=>{ box(W,.03,d,sh,cx,y0+.015,cz,scene,BLOCK); box(W,.03,d,sh,cx,y0+h-.015,cz,scene,BLOCK); for(const q of [-1,1]){ const zz=zf+.03+(q<0?0:.016); box(W/2+.01,h-.06,.012,fus,cx+q*W/4,y0+h/2,zz,scene,pk); for(const e of [-1,1]) box(.012,h-.06,.016,sugiV,cx+q*W/4+e*(W/4-.002),y0+h/2,zz-.002); cylinder(.015,.015,.006,pull,cx+q*W/4+q*W/7,y0+h/2,zz-.009).rotation.x=Math.PI/2; } };
    cup(R,.36,{type:'snack'}); cup(yT-.30,.30);   // 地袋 1尺2寸, 天袋 its head on the 長押 line
    box(W,CEIL-yT,.03,kokabe,cx,(yT+CEIL)/2,zf); box(W,.05,.06,sugi,cx,yT+.0,zf);
    // 違い棚: the higher shelf by the alcove post, a 海老束 between, a 筆返し on its free end
    const hi=R+1.12, lo=hi-.115, wd=W*.56, dd=d*.62, zz=zb-dd/2;
    box(wd,.024,dd,sh,wx1-wd/2,hi,zz); box(wd,.024,dd,sh,wx0+wd/2,lo,zz);
    box(.03,hi-lo-.024,.03,sugiV,wx1-wd+.05,(hi+lo)/2,zb-dd+.04);
    { const f=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,dd,10,1,false,0,Math.PI),sh); f.rotation.x=Math.PI/2; f.position.set(wx1-wd+.012,hi+.012,zz); scene.add(f); }
    // 日式扇子 (sensu) on a small dark-wood stand atop the 地袋
    { const fg=new THREE.Group(); fg.position.set(cx,R+.36,cz); fg.rotation.y=Math.PI; scene.add(fg);
      box(.14,.012,.06,darkWood,0,.006,0,fg); for(const sx of [-.04,.04]) box(.012,.04,.016,darkWood,sx,.028,.01,fg);
      const leafT=ctex(256,128,(g,w,h)=>{ g.fillStyle='#f4ebd4'; g.fillRect(0,0,w,h); g.fillStyle='#b83227'; g.beginPath(); g.arc(w*.5,h*.55,34,0,Math.PI*2); g.fill();
        g.fillStyle='rgba(202,162,72,.38)'; for(let i=0;i<18;i++) g.fillRect((i*37)%w,(i*23)%h,8,5); });
      const fan=new THREE.Group(); fan.position.set(0,.035,0); fan.rotation.x=-.18; fg.add(fan);
      const leaf=new THREE.Mesh(new THREE.RingGeometry(.055,.15,28,1,Math.PI*.14,Math.PI*.72),new THREE.MeshStandardMaterial({map:leafT,roughness:.85,side:THREE.DoubleSide})); fan.add(leaf);
      const ribM=new THREE.MeshStandardMaterial({color:0x4a2e1a,roughness:.5});
      for(let i=0;i<=8;i++){ const a=Math.PI*.14+i*(Math.PI*.72)/8; const r=new THREE.Mesh(new THREE.BoxGeometry(.004,.145,.003),ribM); r.position.set(Math.cos(a)*.072,Math.sin(a)*.072,-.002); r.rotation.z=a-Math.PI/2; fan.add(r); }
      cylinder(.005,.005,.008,new THREE.MeshStandardMaterial({color:0xc8a44a,metalness:.7,roughness:.3}),0,.008,0,fan).rotation.x=Math.PI/2; } }
  earth(.05,CEIL-R,d+.03,xk-.025,(R+CEIL)/2,cz+.015); post(xk-.03,zf,.09);   // closes the 床脇 toward the step
  earth(xk-.03-xs,CEIL-R,.03,(xk-.03+xs)/2,(R+CEIL)/2,zf);
  for(const [m,k] of [[tsuchi,.15],[kokabe,.13],[sugi,.12],[sugiV,.12],[ita,.08],[tokoM,.10],[JR.ceil,.17],[JR.matF,.08],[JR.matH,.08]]) daylit(m,k);
  OB(JR.tat.x0,tx1,zf,ZP.back);
  const tex2=vrTex('scroll','scroll-tea.jpg',640/1274); tex2.colorSpace=THREE.SRGBColorSpace; tex2.anisotropy=MAXANI;
  const sw=.62, sh=sw*1274/640, sx=(tx0+tx1)/2, sy=R+.10+.3+sh/2, wz=ZP.back-.05;
  const pic=new THREE.Mesh(new THREE.PlaneGeometry(sw,sh),new THREE.MeshStandardMaterial({map:tex2,roughness:.9})); pic.position.set(sx,sy,wz-.006); pic.rotation.y=Math.PI; pic.userData={type:'cicada'}; scene.add(pic); pickables.push(pic);
  for(const dy of [sh/2,-sh/2]) cylinder(.014,.014,sw+.08,darkWood,sx,sy+dy,wz-.012).rotation.z=Math.PI/2;
  cylinder(.002,.002,toY+.1-(sy+sh/2),M.ink,sx,(toY+.1+sy+sh/2)/2,wz-.01);   // the hook is out of sight above the 落掛
  // a bamboo 花入 on the tokonoma board; the flower follows the season (Taipei month)
  const SEASON_FLOWER=(()=>{ const m=new Date().getMonth(); return m>=2&&m<=4?{c:0xf4c6d0,n:'山櫻',t:'春天插一枝山櫻。'}:m>=5&&m<=7?{c:0x6a4cb0,n:'桔梗',t:'夏天插桔梗。'}:m>=8&&m<=10?{c:0xe8b030,n:'小菊',t:'秋天插小菊。'}:{c:0xb21e2e,n:'紅椿',t:'冬天插一朵紅椿。'}; })(); window.SEASON_FLOWER=SEASON_FLOWER;
  const fx=tx0+.35, fz=(zf+zb)/2, y0=R+.10, ipick={type:'ikebana'};
  const vase=cylinder(.045,.05,.32,new THREE.MeshStandardMaterial({color:0x8a7444,roughness:.6}),fx,y0+.16,fz); vase.userData=ipick; pickables.push(vase);
  const twig=new THREE.MeshStandardMaterial({color:0x3b2a1c,roughness:1}), leafM=new THREE.MeshStandardMaterial({color:0x234a2a,roughness:.6,side:THREE.DoubleSide}), petal=new THREE.MeshStandardMaterial({color:SEASON_FLOWER.c,roughness:.6});
  const c=new THREE.CatmullRomCurve3([[0,.3,0],[.03,.42,-.02],[.09,.5,-.05],[.16,.52,-.08]].map(p=>new THREE.Vector3(fx+p[0],y0+p[1],fz+p[2]))); scene.add(new THREE.Mesh(new THREE.TubeGeometry(c,16,.005,6,false),twig));
  for(let i=0;i<4;i++){ const p=c.getPoint(.3+i*.2); const l=new THREE.Mesh(new THREE.SphereGeometry(.03,8,6),leafM); l.scale.set(1.6,.25,.8); l.position.copy(p); l.rotation.y=i; scene.add(l); }
  const fl=c.getPoint(1); for(let i=0;i<6;i++){ const pt=new THREE.Mesh(new THREE.SphereGeometry(.026,8,6),petal); pt.scale.set(1,.45,.8); const a=i/6*Math.PI*2; pt.position.set(fl.x+Math.cos(a)*.02,fl.y,fl.z+Math.sin(a)*.02); scene.add(pt); }
}
// irori: thick wooden frame, ash bed in the pit, charcoal, jizai-kagi from the ceiling, Nanbu tetsubin
const irori=(()=>{ const g=new THREE.Group(); g.position.set(IRC.x,IY,IRC.z); scene.add(g); const pick={type:'irori'}; const half=IRS/2, fw=.12;
  const frame=new THREE.MeshStandardMaterial({color:0x3a2416,roughness:.35});
  for(const s of [-1,1]){ box(IRS,.1,fw,frame,0,-.02,s*(half-fw/2),g,pick); box(fw,.1,IRS-2*fw,frame,s*(half-fw/2),-.02,0,g,pick); }
  for(const s of [-1,1]){ box(IRS-2*fw,.3,.02,darkWood,0,-.2,s*(half-fw-.01),g); box(.02,.3,IRS-2*fw,darkWood,s*(half-fw-.01),-.2,0,g); }
  box(IRS-2*fw,.02,IRS-2*fw,new THREE.MeshStandardMaterial({color:0x8b8681,roughness:1}),0,-.1,0,g,pick);   // ash bed
  const R=rnd(5); const coals=[];
  { const L=[]; for(let i=0;i<20;i++){ const a=i*2.4, r=.02+.13*Math.sqrt(R()), c=i%3?new THREE.CylinderGeometry(.017+R()*.008,.019+R()*.008,.07+R()*.05,8,2):new THREE.DodecahedronGeometry(.026+R()*.012,0); if(i%3) c.rotateZ(Math.PI/2); L.push(TW.moved(c,Math.cos(a)*r,-.078+(r<.08?.028:0)+R()*.01,Math.sin(a)*r,R()*6,R()*3,(R()-.5)*.5)); } coals.push(TW.one(L,ember,g));   // charcoal, laid in a heap
    const am=new THREE.MeshStandardMaterial({color:0x9b9690,roughness:1}); TW.put(TW.turn([[.27,-.004],[.2,.012],[.12,.02],[0,.022]],30),am,g,0,-.092,0); }
  const light=new THREE.PointLight(0xff7a2a,0,4.5,2); light.position.set(0,.2,0); g.add(light);
  const top=2.5;   // 自在鉤 hung from a beam under the ceiling
  const bamboo=new THREE.MeshStandardMaterial({color:0x5a4628,roughness:.5}); box(.9,.055,.07,oak,0,top-.01,0,g);
  cylinder(.024,.024,1.0,bamboo,0,top-.55,0,g);
  const fish=new THREE.Mesh(new THREE.SphereGeometry(.065,16,10),new THREE.MeshStandardMaterial({color:0x4a2c18,roughness:.4})); fish.scale.set(1.7,.7,.35); fish.position.set(0,top-1.08,0); g.add(fish);
  const tail=new THREE.Mesh(new THREE.ConeGeometry(.045,.08,4),fish.material); tail.rotation.z=Math.PI/2; tail.position.set(-.14,top-1.08,0); tail.scale.z=.35; g.add(tail);
  cylinder(.007,.007,top-1.08-.5,ironBlack,0,(top-1.08+.5)/2,0,g);
  g.add(new THREE.Mesh(TW.pipe([[0,.56,0],[0,.515,0],[.012,.497,0],[.024,.51,0],[.022,.524,0]],[.0055,.005,.004],18,8),ironBlack));   // the hook; the 鉄瓶 that hangs on it, the tray and the 蓋碗 are in 04b-tea-brew.js
  OB(IRC.x-half+.1,IRC.x+half-.1,IRC.z-half+.1,IRC.z+half-.1);
  return {g,coals,light,fire:0}; })();
const VIV={on:false,level:0,lights:[],mat:null};   // the rainforest tank light, switched/dimmed by anyone in the room

// zabuton round the hearth, a tray, two andon, the instruments on the left wall
const IRORI_SEATS=[];
{ const zab=new THREE.MeshStandardMaterial({color:0x80593f,roughness:1}); const r=.94;   // one set of four, 柿渋 brown; a hand's breadth and more between the knees and the frame (齋主 2026-12-26)
  const zg=new THREE.BoxGeometry(.55,.075,.59,12,2,12); { const P=zg.attributes.position; for(let k=0;k<P.count;k++){ const x=P.getX(k)/.275, z=P.getZ(k)/.295, e=(1-x*x*x*x)*(1-z*z*z*z); P.setY(k,P.getY(k)*(.3+.9*e)); P.setX(k,P.getX(k)*(1-.03*(1-Math.abs(z)))); P.setZ(k,P.getZ(k)*(1-.03*(1-Math.abs(x)))); } zg.computeVertexNormals(); }   // 銘仙判 55 × 59, stuffed
  [[0,r,0],[0,-r,2],[r,0,1],[-r,0,-1]].forEach(([dx,dz,f],i)=>{ const x=IRC.x+dx, z=IRC.z+dz, yaw=faceYaw(f); const si=addSeat(x,z,yaw,'irori','囲炉裏・座布團'); IRORI_SEATS.push(si); SEATS[si].ap={x,z};
    const c=new THREE.Mesh(zg,zab); c.position.set(x,IY+.036,z); c.rotation.y=yaw; c.userData={type:'seat',si}; scene.add(c); pickables.push(c); });
  // 炬燵 in the middle of the 座敷: a low table over a quilt, a cushion on each side, mikan in a basket
  const KX=TXu(2), KZ=TZu(2.5), kr=.86, kg=new THREE.Group(); kg.position.set(KX,IY,KZ); scene.add(kg);
  const KS=[[0,kr,0],[0,-kr,2],[kr,0,1],[-kr,0,-1]].map(([dx,dz,f])=>{ const x=KX+dx, z=KZ+dz, yaw=faceYaw(f), si=addSeat(x,z,yaw,'kotatsu'); SEATS[si].ap={x,z};
    Object.defineProperty(SEATS[si],'name',{get:()=>NT('kotatsu.seat',0)});
    const c=new THREE.Mesh(zg,zab); c.position.set(x,IY+.036,z); c.rotation.y=yaw; c.userData={type:'seat',si}; scene.add(c); pickables.push(c); return si; });
  const koushi=ctex(512,512,(g,w,h)=>{ g.fillStyle='#d8cbb0'; g.fillRect(0,0,w,h); for(const [o,t,c] of [[0,22,'rgba(120,98,70,.38)'],[30,5,'rgba(92,66,42,.42)']]){ g.fillStyle=c; for(let q=0;q<w;q+=64){ g.fillRect(q+o,0,t,h); g.fillRect(0,q+o,w,t); } } });   // 格子: a fine check on undyed cloth
  // the quilt: let fall over the table and the edges of the cushions (03y-quilt.js), so its corners gather into folds of their own
  const quilt=QUILT.body(QUILT.sheet({w:1.62,l:1.62,nu:38,nv:38,ground:0,bend:.16,bend2:.03,boxes:[[-.41,.41,-.1,.318,-.41,.41,.03],...[[0,1],[0,-1],[1,0],[-1,0]].map(([a,b])=>[a*kr-.27,a*kr+.27,-.05,.05,b*kr-.28,b*kr+.28,.03])],at:(x,z)=>[-x,.375+.004*Math.sin(x*13+z*9),z]}).run(1.2),new THREE.MeshStandardMaterial({map:koushi,roughness:1}),{su:4,sv:4,th:.02,hem:.6,lining:1}); quilt.userData={type:'seat',group:KS}; kg.add(quilt); pickables.push(quilt);
  { const a=.41, r=.05, sh=new THREE.Shape(); sh.moveTo(-a+r,-a); sh.lineTo(a-r,-a); sh.quadraticCurveTo(a,-a,a,-a+r); sh.lineTo(a,a-r); sh.quadraticCurveTo(a,a,a-r,a); sh.lineTo(-a+r,a); sh.quadraticCurveTo(-a,a,-a,a-r); sh.lineTo(-a,-a+r); sh.quadraticCurveTo(-a,-a,-a+r,-a);
    const top=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.034,bevelEnabled:false}),new THREE.MeshStandardMaterial({color:0x8a5c36,roughness:.42})); top.rotation.x=-Math.PI/2; top.position.y=.362; top.userData=quilt.userData; kg.add(top); pickables.push(top); }
  { const bk=new THREE.MeshStandardMaterial({color:0xb08a52,roughness:.8,side:THREE.DoubleSide}), om=new THREE.MeshStandardMaterial({color:0xe08a28,roughness:.55}), sn={type:'snack'}, y=.396;
    const b=lathe([[0,.004],[.085,.004],[.12,.03],[.135,.062],[.128,.062],[.112,.032],[.08,.012]],bk); b.position.set(.02,y,-.03); b.userData=sn; kg.add(b); pickables.push(b);
    for(const [x,h,z] of [[.055,.045,0],[-.03,.045,.05],[-.035,.045,-.045],[.045,.045,-.075],[.005,.09,-.015]]){ const o=new THREE.Mesh(new THREE.SphereGeometry(.036,14,10),om); o.scale.y=.82; o.position.set(x+.02,y+h,z-.03); o.userData=sn; kg.add(o); pickables.push(o); }
    for(const [x,z] of [[.27,.2],[-.26,-.22]]){ const c=TW.cup(.036,.078,TW.M.blueCup); c.userData.tea.userData.set(.8); c.position.set(x,y,z); kg.add(c); } }
  // a plain paper lamp over it: a cedar frame, one bar across each face
  { const lg=new THREE.Group(), a=.44, h=.22, pg=new THREE.MeshStandardMaterial({color:0xf3ead6,emissive:0xffd2a0,emissiveIntensity:.6,roughness:.95,side:THREE.DoubleSide}), wd=woodPair('#bd9566','124,82,46',.62); lg.position.set(KX,IY+2.06,KZ); scene.add(lg);
    box(a-.02,h-.02,a-.02,pg,0,0,0,lg); for(const p of [-1,1]) for(const q of [-1,1]){ box(.02,h,.02,wd.V,p*a/2,0,q*a/2,lg); box(a,.018,.018,wd.H,0,p*h/2,q*a/2,lg); box(.018,.018,a,wd.V,q*a/2,p*h/2,0,lg); }
    for(const q of [-1,1]){ box(.01,h,.01,wd.V,0,0,q*(a/2-.004),lg); box(.01,h,.01,wd.V,q*(a/2-.004),0,0,lg); box(a,.01,.01,wd.H,0,0,q*(a/2-.004),lg); box(.01,.01,a,wd.V,q*(a/2-.004),0,0,lg); }
    cylinder(.005,.005,2.52-2.06-h/2,new THREE.MeshStandardMaterial({color:0x4a3a2a}),0,h/2+(2.52-2.06-h/2)/2,0,lg);
    LAMPS.push({f:{on:true},mat:pg}); softLight(KX,IY+1.8,KZ,1.8,3.6); }
  OB(KX-.43,KX+.43,KZ-.43,KZ+.43); }
for(const [x,z] of [[ZP.left-.3,JR.tat.z0+.3]]){ const g=furn(x,z,0); g.position.y=IY; const paperGlow=new THREE.MeshStandardMaterial({color:0xf3ead6,emissive:0xffc88a,emissiveIntensity:.6,roughness:.95,side:THREE.DoubleSide});
  for(const sx of [-1,1]) for(const sz of [-1,1]) box(.025,.72,.025,M.woodDark,sx*.15,.36,sz*.15,g);
  for(const [px,pz,ry] of [[0,.15,0],[0,-.15,0],[.15,0,Math.PI/2],[-.15,0,Math.PI/2]]){ const p=new THREE.Mesh(new THREE.PlaneGeometry(.29,.56),paperGlow); p.position.set(px,.41,pz); p.rotation.y=ry; g.add(p); }
  box(.34,.03,.34,M.woodDark,0,.015,0,g); LAMPS.push({f:{on:true},mat:paperGlow}); softLight(x,IY+.5,z,1.8,2.8); OB(x-.2,x+.2,z-.2,z+.2); }
{ const wx=ZR.wallX+ZR.wallT/2+.02, iy=1.5,   // the 土間 side of the partition, either side of the door
     board=new THREE.MeshStandardMaterial({color:0xc29a62,roughness:.6}), sb=new THREE.MeshStandardMaterial({color:0x6a3a1e,roughness:.45}), str=new THREE.MeshStandardMaterial({color:0xd8d0b8});
  const yq=new THREE.Group(); yq.position.set(wx,iy,21.04); yq.rotation.y=Math.PI/2; scene.add(yq); const ypick={type:'inst',k:'yq'};
  const bodyY=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.06,40),sb); bodyY.rotation.x=Math.PI/2; bodyY.position.z=.04; bodyY.userData=ypick; yq.add(bodyY); pickables.push(bodyY);
  const face=new THREE.Mesh(new THREE.CircleGeometry(.18,40),board); face.position.z=.071; face.userData=ypick; yq.add(face); pickables.push(face);
  box(.05,.26,.04,sb,0,.31,.05,yq,ypick); box(.07,.12,.04,sb,0,.49,.05,yq,ypick);
  for(const [sx,y] of [[-1,.46],[1,.46],[-1,.52],[1,.52]]) cylinder(.008,.006,.08,M.woodDark,sx*.06,y,.05,yq).rotation.z=Math.PI/2;
  for(let i=0;i<8;i++) box(.04,.006,.008,new THREE.MeshStandardMaterial({color:0xe8e0cc}),0,.2+i*.025,.075,yq);
  for(const sx of [-.008,.008]) box(.0015,.62,.0015,str,sx,.2,.083,yq);
  const kz=new THREE.Group(); kz.position.set(wx,iy-.15,18.72); kz.rotation.y=Math.PI/2; scene.add(kz); const kpick={type:'inst',k:'kz'};
  const shell=new THREE.Mesh(new THREE.SphereGeometry(.075,20,12,0,Math.PI*2,0,Math.PI*.55),new THREE.MeshStandardMaterial({color:0x4a3020,roughness:.7})); shell.rotation.x=Math.PI/2; shell.position.z=.04; shell.userData=kpick; kz.add(shell); pickables.push(shell);
  const kf=new THREE.Mesh(new THREE.CircleGeometry(.07,24),board); kf.position.z=.042; kf.userData=kpick; kz.add(kf); pickables.push(kf);
  const neck=cylinder(.01,.01,.72,sb,0,.36,.04,kz); neck.userData=kpick; pickables.push(neck);
  for(const y of [.62,.68]) cylinder(.007,.005,.08,M.woodDark,.03,y,.04,kz).rotation.z=Math.PI/2;
  for(const sx of [-.006,.006]) box(.0012,.62,.0012,str,sx,.34,.05,kz);
  const bowC=new THREE.QuadraticBezierCurve3(new THREE.Vector3(.08,-.05,.06),new THREE.Vector3(.12,.3,.08),new THREE.Vector3(.08,.62,.06)); kz.add(new THREE.Mesh(new THREE.TubeGeometry(bowC,16,.004,6,false),M.woodDark)); }

/* ================= centre bay: a long altar table under 丁雲鵬《玉川煎茶圖》 and a couplet; a pair of 太師椅 with a tea stand on each side ================= */
{ const W=1.9, Dd=.45, H=.9, cx=ZP.corridorX, z=ZP.back-.06-Dd/2; const wood=new THREE.MeshStandardMaterial({color:0x3a2014,roughness:.38}); const pick={type:'altar2'};
  const g=furn(cx,z,0);
  box(W,.05,Dd,wood,0,H-.025,0,g,pick); for(const sx of [-1,1]){ const end=box(.16,.06,Dd,wood,sx*(W/2-.02),H+.02,0,g,pick); end.rotation.z=-sx*.25; }   // 翹頭
  for(const sx of [-1,1]){ for(const sz of [-1,1]) box(.06,H-.05,.06,wood,sx*(W/2-.2),(H-.05)/2,sz*(Dd/2-.06),g); box(.04,.5,Dd-.14,wood,sx*(W/2-.2),.5,0,g); box(.04,.06,Dd-.1,wood,sx*(W/2-.2),.05,0,g); }
  box(W-.5,.09,.025,wood,0,H-.1,-Dd/2+.03,g); for(const sx of [-1,1]){ const sp=box(.18,.14,.02,wood,sx*(W/2-.32),H-.17,-Dd/2+.03,g); sp.rotation.z=sx*.5; }
  OB(cx-W/2,cx+W/2,z-Dd/2,ZP.back);
  // 丁雲鵬《玉川煎茶圖》 on the back wall over the table, with the couplet 知味粗茶堪作伴／了心陋室可安身 either side
  const wz=ZP.back-.03, pw=1.0, ph=pw*1314/640, py=H+.25+ph/2+.12;
  const ptex=vrTex('teapaint','painting-teapaint.jpg',640/1314); ptex.colorSpace=THREE.SRGBColorSpace; ptex.anisotropy=MAXANI;
  const mount=new THREE.MeshStandardMaterial({color:0xd9ccb0,roughness:.95}), silk=new THREE.MeshStandardMaterial({color:0x5a6a5a,roughness:.9});
  box(pw+.14,ph+.5,.008,mount,cx,py+.06,wz-.004); box(pw+.06,ph+.06,.006,silk,cx,py,wz-.01);
  const pic=new THREE.Mesh(new THREE.PlaneGeometry(pw,ph),new THREE.MeshStandardMaterial({map:ptex,roughness:.9})); pic.position.set(cx,py,wz-.015); pic.rotation.y=Math.PI; pic.userData={type:'teapaint'}; scene.add(pic); pickables.push(pic);
  for(const dy of [ph/2+.31,-ph/2-.19]) cylinder(.016,.016,pw+.24,darkWood,cx,py+dy,wz-.02).rotation.z=Math.PI/2;
  cylinder(.002,.002,.35,M.ink,cx,py+ph/2+.5,wz-.01);
  const cw=.3, ch=ph+.2, cy=py+.05;
  const coupletTex=(txt)=>{ const c=document.createElement('canvas'); c.width=160; c.height=Math.round(160*ch/cw); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=MAXANI;
    const draw=()=>{ const g=c.getContext('2d'), W=c.width, Hh=c.height; g.fillStyle='#a8261e'; g.fillRect(0,0,W,Hh); g.globalAlpha=.18; for(let k=0;k<900;k++){ g.fillStyle=k%2?'#6e140e':'#d8543c'; g.fillRect(Math.random()*W,Math.random()*Hh,2,2); } g.globalAlpha=1;
      g.strokeStyle='#d8b060'; g.lineWidth=3; g.strokeRect(8,8,W-16,Hh-16); g.fillStyle='#16100c'; g.textAlign='center'; g.textBaseline='middle';
      const n=[...txt].length, step=(Hh-60)/n, fs=Math.min(W*.74,step*.86); g.font=`${fs}px Reisho,ReishoFull,"Noto Serif TC",serif`; [...txt].forEach((ch2,k)=>g.fillText(ch2,W/2,30+step*(k+.5))); t.needsUpdate=true; };
    draw(); if(document.fonts&&document.fonts.load) document.fonts.load('40px Reisho,ReishoFull',txt).then(draw).catch(()=>{}); return t; };
  // 上聯 on the viewer's right (facing +z, the right hand is -x)
  for(const [txt,sx] of [[(VRD.couplet&&VRD.couplet.upper)||'知味粗茶堪作伴',-1],[(VRD.couplet&&VRD.couplet.lower)||'了心陋室可安身',1]]){ const m=new THREE.Mesh(new THREE.PlaneGeometry(cw,ch),new THREE.MeshStandardMaterial({map:coupletTex(txt),roughness:.85}));
    const x=cx+sx*(pw/2+.5); m.position.set(x,cy,wz-.012); m.rotation.y=Math.PI; m.userData={type:'couplet'}; scene.add(m); pickables.push(m);
    for(const dy of [ch/2+.02,-ch/2-.02]) cylinder(.012,.012,cw+.06,darkWood,x,cy+dy,wz-.02).rotation.z=Math.PI/2; }
  const halo=new THREE.PointLight(0xfff0d8,0,2.6,2); halo.position.set(cx,py+.4,wz-1.1); scene.add(halo); fixtures.push({light:halo,power:1.6});
  // 清供 on the table: a bronze censer in the middle, a crackled celadon vase and a small marble screen (瓶、鏡) on either side.
  // The censer is low, so the painting over it is seen whole; the front of the table is toward -z
  { const V=TW.put, std=o=>new THREE.MeshStandardMaterial(o), rose=std({color:0x3a1c12,roughness:.34}), bronze=TW.M.brass.clone(); bronze.color.set(0x8a5c34); bronze.roughness=.36; bronze.envMapIntensity=.8;
    const own=(m)=>{ m.userData=pick; pickables.push(m); return m; }, at=(x,yaw=0)=>{ const o=new THREE.Group(); o.position.set(x,H,0); o.rotation.y=yaw; g.add(o); return o; }, B=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);
    // a round low stand with a waist and little feet
    const seat=(r,h)=>mergeGeos([TW.turn([[0,h-.028],[r*.95,h-.028,1],[r*.98,h-.024,1],[r*.9,h-.019],[r*.88,h-.013],[r,h-.01,1],[r*1.02,h-.005],[r,h,1],[0,h]],40),...[0,1,2,3,4].map(i=>{ const a=i*Math.PI*.4+.3; return new THREE.CylinderGeometry(.011,.007,h-.02,10).translate(Math.cos(a)*r*.86,(h-.02)/2,Math.sin(a)*r*.86); })]);
    // 宣德爐: a squat belly on three nipple feet, two loop ears standing on the lip, ash inside
    { const o=at(0), sh=.034; V(seat(.078,sh),rose,o);
      const loop=s=>TW.pipe([[s*.05,.083,-.02],[s*.056,.104,-.021],[s*.058,.118,-.011],[s*.058,.12,0],[s*.058,.118,.011],[s*.056,.104,.021],[s*.05,.083,.02]],[.0052,.005,.005,.005,.005,.005,.0052],26,10);
      const feet=[0,1,2].map(i=>{ const a=-Math.PI/2+i*Math.PI*2/3; return TW.turn([[0,0],[.007,.001],[.009,.006],[.017,.026],[.012,.034]],16).translate(Math.cos(a)*.042,0,Math.sin(a)*.042); });
      own(V(mergeGeos([TW.turn([[0,.016],[.035,.018],[.063,.034],[.071,.052],[.064,.07],[.055,.077],[.056,.082],[.064,.086,1],[.0645,.09,1],[.057,.09,1],[.05,.078],[.058,.06],[.05,.056]],48),loop(1),loop(-1),...feet]),bronze,o,0,sh,0));
      V(TW.turn([[.056,.062],[.045,.064],[.02,.069],[0,.07]],28),std({color:0xb9b3a8,roughness:1}),o,0,sh,0); }
    // the vase: Longquan celadon, long neck, two ring ears, a fine brown crackle under the glaze
    { const o=at(-.62), sh=.03; V(seat(.056,sh),rose,o);
      const crack=ctex(1024,1024,(c,w,h)=>{ c.fillStyle='#a8bfae'; c.fillRect(0,0,w,h); const R=rnd(44), n=13, P=[]; for(let j=0;j<n;j++) for(let i=0;i<n;i++) P.push([(i+R()*.9)*w/n,(j+R()*.9)*h/n]);
        for(let i=0;i<40;i++){ const x=R()*w,yy=R()*h,r=60+R()*140,a=c.createRadialGradient(x,yy,0,x,yy,r); a.addColorStop(0,i%2?'rgba(140,172,154,.22)':'rgba(196,208,190,.25)'); a.addColorStop(1,'rgba(168,191,174,0)'); c.fillStyle=a; c.fillRect(0,0,w,h); }
        const at=(i,j)=>{ const p=P[((j+n)%n)*n+(i+n)%n]; return [p[0]+(i<0?-w:i>=n?w:0),p[1]+(j<0?-h:j>=n?h:0)]; };
        for(let j=-1;j<n;j++) for(let i=-1;i<n;i++) for(const [a,b] of [[1,0],[0,1],[1,1]]){ if(R()<.2) continue; const p=at(i,j), q=at(i+a,j+b); c.strokeStyle=`rgba(98,74,44,${.22+R()*.34})`; c.lineWidth=.8+R()*1.1; c.beginPath(); c.moveTo(...p); c.quadraticCurveTo((p[0]+q[0])/2+(R()-.5)*26,(p[1]+q[1])/2+(R()-.5)*26,...q); c.stroke(); } });
      const glaze=TW.M.celadon.clone(); glaze.color.set(0xffffff); glaze.map=crack; glaze.roughness=.2;
      const ear=s=>new THREE.TorusGeometry(.0125,.0028,8,22).rotateY(.35*s).translate(s*.0335,.196,0), lug=s=>new THREE.SphereGeometry(.0065,10,8).translate(s*.0225,.209,0);
      own(V(mergeGeos([TW.turn([[0,.006],[.034,.004,1],[.037,0,1],[.041,.002],[.042,.012],[.05,.03],[.066,.066],[.069,.086],[.06,.114],[.038,.14],[.025,.164],[.0205,.2],[.0205,.24],[.025,.262],[.035,.274,1],[.034,.277,1],[.021,.26],[.0165,.235],[.016,.18]],56,8),ear(1),ear(-1),lug(1),lug(-1)]),glaze,o,0,sh,0)); }
    // the screen: a slab of Dali marble whose veins make a landscape, in a rosewood frame between two drum-stone feet
    { const o=at(.61); o.scale.setScalar(.88); const W2=.225, y0=.062, h2=.225, stone=ctex(512,512,(c,w,h)=>{ const a=c.createLinearGradient(0,0,0,h); a.addColorStop(0,'#ece9e0'); a.addColorStop(.6,'#e2dfd5'); a.addColorStop(1,'#cfcdc4'); c.fillStyle=a; c.fillRect(0,0,w,h); const R=rnd(73);
        for(const [base,amp,al,s] of [[230,95,.24,1],[300,80,.36,2.6],[385,70,.55,4.1],[455,40,.5,6.3]]){ const ridge=x=>base-amp*Math.pow(Math.abs(Math.sin(x*.0062*(1+s*.09)+s)),1.7)-amp*.32*Math.sin(x*.021+s*3)-7*Math.sin(x*.071+s*5)-3*Math.sin(x*.19+s);
          for(let x=0;x<w;x+=2){ const yy=ridge(x), l=55+amp*.9, q=c.createLinearGradient(0,yy,0,yy+l); q.addColorStop(0,`rgba(58,68,72,${al})`); q.addColorStop(.25,`rgba(84,96,98,${al*.6})`); q.addColorStop(1,'rgba(150,156,152,0)'); c.fillStyle=q; c.fillRect(x,yy,2.4,l); } }
        c.filter='blur(5px)'; c.globalAlpha=.75; c.drawImage(c.canvas,0,0); c.filter='none'; c.globalAlpha=1; for(let i=0;i<60;i++){ const x=R()*w,yy=R()*h,r=20+R()*90,b=c.createRadialGradient(x,yy,0,x,yy,r); b.addColorStop(0,i%3?'rgba(244,240,228,.22)':'rgba(176,146,100,.16)'); b.addColorStop(1,'rgba(230,224,208,0)'); c.fillStyle=b; c.fillRect(0,0,w,h); }   // clouds soften the ridges, as in the stone
        for(let i=0;i<26;i++){ let x=R()*w, yy=120+R()*h*.8; c.strokeStyle=i%4?`rgba(70,80,82,${.08+R()*.14})`:`rgba(150,112,66,${.1+R()*.16})`; c.lineWidth=.8+R()*3; c.beginPath(); c.moveTo(x,yy); for(let k=0;k<6;k++) c.lineTo(x+=18+R()*30,yy+=(R()-.5)*26); c.stroke(); } });
      const face=V(new THREE.PlaneGeometry(W2,h2).rotateY(Math.PI),std({map:stone,roughness:.32}),o,0,y0+h2/2,-.0065); own(face); V(new THREE.PlaneGeometry(W2,h2),face.material,o,0,y0+h2/2,.0065);
      const f=.017, X=W2/2+f/2; own(V(mergeGeos([B(f,h2+f*2+.03,.021,-X,y0+h2/2-.015,0),B(f,h2+f*2+.03,.021,X,y0+h2/2-.015,0),B(W2,f,.021,0,y0-f/2,0),B(W2,f,.021,0,y0+h2+f/2,0),B(W2,.024,.011,0,.031,0),B(W2+f*2+.012,.008,.026,0,y0+h2+f+.004,0),
        ...[-1,1].flatMap(s=>[B(.026,.016,.12,s*X,.008,0),...[-1,1].flatMap(k=>[new THREE.CylinderGeometry(.02,.02,.022,22).rotateZ(Math.PI/2).translate(s*X,.034,k*.031),new THREE.CylinderGeometry(.0085,.0085,.026,14).rotateZ(Math.PI/2).translate(s*X,.034,k*.031)])])]),rose,o)); } } }
// 太師椅: a pair on each side wall with a tea stand between, facing across the bay
const TAISHI_SEATS=[];
function taishi(x,z,yaw){ const g=furn(x,z,yaw); const wood=new THREE.MeshStandardMaterial({color:0x3a2014,roughness:.38}); const si=addSeat(x,z,yaw,'taishi','太師椅'); TAISHI_SEATS.push(si); const tag={type:'seat',si};
  box(.62,.05,.5,wood,0,.5,0,g,tag); box(.56,.03,.44,new THREE.MeshStandardMaterial({color:0x6e2e32,roughness:.9}),0,.54,0,g,tag);
  for(const sx of [-1,1]) for(const sz of [-1,1]) box(.05,.5,.05,wood,sx*.28,.25,sz*.22,g,tag);
  for(const sx of [-1,1]){ box(.04,.04,.46,wood,sx*.28,.06,0,g); box(.05,.32,.05,wood,sx*.29,.66,-.2,g,tag); box(.05,.05,.44,wood,sx*.29,.8,0,g,tag); box(.03,.26,.03,wood,sx*.29,.66,.1,g); }
  box(.04,.62,.04,wood,-.27,.84,.23,g,tag); box(.04,.62,.04,wood,.27,.84,.23,g,tag);
  const back=box(.5,.6,.035,wood,0,.86,.24,g,tag); const panel=box(.3,.32,.02,new THREE.MeshStandardMaterial({color:0x5a3420,roughness:.5}),0,.88,.22,g);
  const crest=box(.66,.08,.06,wood,0,1.2,.24,g,tag); for(const sx of [-1,1]){ const s=box(.1,.06,.06,wood,sx*.35,1.22,.24,g); s.rotation.z=sx*.4; }
  return si; }
for(const side of [1,-1]){ const x=side*(ZR.wallX-.38), yaw=side>0?Math.PI/2:-Math.PI/2;
  const zc=ZR.door.z0+ZR.door.z1-ZR.win.z;   /* centred under the front octagonal window */
  taishi(x,zc-.72,yaw); taishi(x,zc+.72,yaw);
  const tg=furn(x+side*.02,zc,yaw); const wood=new THREE.MeshStandardMaterial({color:0x3a2014,roughness:.38});
  box(.46,.04,.4,wood,0,.72,0,tg,{type:'taishi'}); for(const sx of [-1,1]) for(const sz of [-1,1]) box(.04,.7,.04,wood,sx*.19,.35,sz*.16,tg); box(.4,.03,.34,wood,0,.15,0,tg);
  for(const dx of [-.12,.12]){ const c=lidded(TW.M.blue); c.position.set(dx,.74,.02); tg.add(c); }
  OB(x+side*.02-.23,x+side*.02+.23,zc-.2,zc+.2); }

// a matching pair of tall rosewood stands flanking the table, each with an old penjing in an oval Yixing pot:
// a plum stump in flower (老樁梅) on the right, a firethorn with red berries (火棘) on the left.
// Bark, leaves, petals and berries are each gathered into one mesh, so a whole tree is a handful of draws
{ const z=ZP.back-.36, y=1.05, V=(a,b,c)=>new THREE.Vector3(a,b,c), std=o=>new THREE.MeshStandardMaterial(o), UP=V(0,1,0), wood=std({color:0x2a1810,roughness:.38}), potM=TW.M.zisha();
  const barkOf=(base,dk,lt,seed)=>ctex(256,256,(g,w,h)=>{ g.fillStyle=base; g.fillRect(0,0,w,h); const q=rnd(seed);
    for(let i=0;i<46;i++){ const X=q()*w, Y=q()*h, r=10+q()*26; for(const x of [X-w,X,X+w]) for(const yy of [Y-h,Y,Y+h]){ const a=g.createRadialGradient(x,yy,0,x,yy,r); a.addColorStop(0,`rgba(${i%4?lt:'104,116,82'},.4)`); a.addColorStop(1,`rgba(${lt},0)`); g.fillStyle=a; g.fillRect(x-r,yy-r,r*2,r*2); } }
    for(let i=0;i<520;i++){ let x=q()*w, yy=q()*h; g.strokeStyle=q()<.68?`rgba(${dk},${.2+q()*.4})`:`rgba(${lt},${.15+q()*.3})`; g.lineWidth=.8+q()*2.2; g.beginPath(); g.moveTo(x,yy); for(let k=0;k<4;k++) g.lineTo(x+=(q()-.5)*7,yy+=5+q()*10); g.stroke(); } });
  const mossT=ctex(256,256,(g,w,h)=>{ g.fillStyle='#3e4628'; g.fillRect(0,0,w,h); speck(g,w,h,5200,['#5f6a34','#2a3119','#7a8046','#4a5429','#3a2f20','#5a4a30'],.8,[1,3.4]); });
  const mossM=std({map:mossT,bumpMap:mossT,bumpScale:2.5,roughness:1}), stoneM=std({roughness:.6,map:ctex(256,256,(g,w,h)=>{ g.fillStyle='#4a4d4e'; g.fillRect(0,0,w,h); speck(g,w,h,2600,['#6c7071','#2e3132','#85898a'],.6,[1,3]); const q=rnd(8); for(let i=0;i<9;i++){ g.strokeStyle=`rgba(226,226,218,${.25+q()*.4})`; g.lineWidth=.8+q()*2; let x=q()*w, yy=q()*h; g.beginPath(); g.moveTo(x,yy); for(let k=0;k<7;k++) g.lineTo(x+=(q()-.3)*36,yy+=(q()-.4)*30); g.stroke(); } })});
  // a limb: a tube through pts whose thickness follows radii, ridged and knotted by amp like old wood
  const limb=(pts,radii,seg,rs,amp=0,s=0)=>{ const c=new THREE.CatmullRomCurve3(pts,false,'centripetal'), F=c.computeFrenetFrames(seg,false), L=c.getLength(), P=[],U=[],I=[], rep=Math.max(1,Math.round(radii[0]*36));
    for(let i=0;i<=seg;i++){ const t=i/seg, p=c.getPointAt(t), f=t*(radii.length-1), k=Math.min(radii.length-2,Math.floor(f)), r=radii[k]+(radii[k+1]-radii[k])*(f-k), l=t*L*26;
      for(let j=0;j<=rs;j++){ const a=(j%rs)/rs*Math.PI*2, d=r*(1+amp*(.5*Math.sin(2*a+l*.32+s)+.42*Math.sin(3*a-l*.5+s*2)+.32*Math.sin(5*a+l*.4+s*3)+.3*Math.sin(l*.9+s)*Math.cos(a-s)));
        const q=p.clone().addScaledVector(F.normals[i],-Math.cos(a)*d).addScaledVector(F.binormals[i],Math.sin(a)*d); P.push(q.x,q.y,q.z); U.push(j/rs*rep,t*L*7); } }
    for(let i=0;i<seg;i++) for(let j=0;j<rs;j++){ const a=i*(rs+1)+j, b=a+rs+1; I.push(a,b,a+1,b,b+1,a+1); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(I); g.computeVertexNormals();
    const N=g.attributes.normal; for(let i=0;i<=seg;i++){ const a=i*(rs+1), b=a+rs, n=V(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize(); N.setXYZ(a,n.x,n.y,n.z); N.setXYZ(b,n.x,n.y,n.z); }   // no seam down the back
    return {geo:g,c}; };
  const set=(geo,p,q,s)=>geo.clone().applyMatrix4(new THREE.Matrix4().compose(p,q,V(s,s,s)));
  const toward=(d,spin)=>new THREE.Quaternion().setFromUnitVectors(UP,d).multiply(new THREE.Quaternion().setFromAxisAngle(UP,spin));
  const lump=(r,det,amp,f,s)=>{ const g=new THREE.SphereGeometry(r,det*2,det), p=g.attributes.position, v=V(); for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); const n=v.clone().divideScalar(r), k=1+amp*(Math.sin(n.x*f+s)*Math.cos(n.y*f*1.3+s*2)+.6*Math.sin(n.z*f*2.1+n.y*f+s)); p.setXYZ(i,v.x*k,v.y*k,v.z*k); } g.computeVertexNormals(); return g; };
  const stand=(x,pick)=>{ const g=furn(x,z,0), H=y;
    box(.4,.04,.4,wood,0,H-.02,0,g,pick); box(.36,.08,.36,wood,0,H-.08,0,g);
    for(const sx of [-1,1]) for(const sz of [-1,1]){ box(.04,H-.06,.04,wood,sx*.16,(H-.06)/2,sz*.16,g); box(.05,.05,.05,wood,sx*.165,.025,sz*.165,g); }
    for(const sz of [-1,1]) box(.32,.03,.025,wood,0,.2,sz*.16,g); for(const sx of [-1,1]) box(.025,.03,.32,wood,sx*.16,.2,0,g);
    // the pot: a shallow oval on four feet, a rolled lip and a raised line round the belly
    const t=new THREE.Group(); t.position.y=y; g.add(t);
    const body=TW.turn([[0,.014],[.128,.014,1],[.14,.02],[.163,.052],[.168,.058],[.169,.063],[.171,.068],[.18,.092,1],[.193,.094],[.196,.1],[.192,.106,1],[.176,.106,1],[.166,.08],[0,.08]],48); body.scale(1,1,.68);
    const feet=[-1,1].flatMap(a=>[-1,1].map(b=>{ const f=new THREE.CylinderGeometry(.026,.018,.02,14); f.scale(1,1,.7); f.translate(a*.098,.01,b*.056); return f; }));
    const pot=TW.put(mergeGeos([body,...feet]),potM,t); pot.userData=pick; pickables.push(pot);
    const mound=new THREE.SphereGeometry(1,32,10,0,Math.PI*2,0,Math.PI/2), mp=mound.attributes.position; for(let i=0;i<mp.count;i++){ const a=mp.getX(i), b=mp.getZ(i), h=mp.getY(i); mp.setXYZ(i,a*.176,.086+h*(.03+.007*Math.sin(a*9+x)+.006*Math.cos(b*11)),b*.12); } mound.computeVertexNormals();
    TW.put(mound,mossM,t); OB(x-.24,x+.24,z-.24,z+.24); return t; };

  // right (-x): the plum. A stump split into three strands round a hollow, bare angular twigs, five-petalled flowers and red buds
  { const pick={type:'plum2'}, t=stand(-1.55,pick), R=rnd(91), W=[], tips=[];
    const tr=(p,r,seg,rs,amp,s)=>{ const o=limb(p.map(a=>V(...a)),r,seg,rs,amp,s); W.push(o.geo); return o.c; };
    const A=tr([[.05,.085,.01],[.035,.16,.012],[-.012,.23,.02],[-.05,.3,.004],[-.035,.38,-.012]],[.05,.036,.032,.026,.014],34,16,.3,1.2);
    const B=tr([[.012,.085,-.012],[-.012,.15,-.02],[-.045,.21,-.014],[-.06,.27,.012],[-.1,.33,.02]],[.042,.034,.029,.022,.012],30,14,.34,3.1);
    const C=tr([[.08,.09,.0],[.088,.15,-.008],[.072,.21,-.014],[.1,.27,-.01]],[.03,.024,.017,.009],22,12,.36,4.4);
    for(const [a,l] of [[.2,.1],[1.5,.05],[2.7,.1],[3.6,.09],[4.9,.055],[5.7,.085]]) tr([[.03+Math.cos(a)*.02,.13,Math.sin(a)*.015],[.03+Math.cos(a)*l*.6,.112,Math.sin(a)*l*.5],[.03+Math.cos(a)*l,.098,Math.sin(a)*l*.7]],[.022,.014,.004],8,8,.2,a);
    // every bough bends at its joints, and stiff young shoots stand up from it
    const bough=(pts,r,n)=>{ const c=tr(pts,[r,r*.72,r*.5,.0026],22,8,.16,n); 
      for(let i=0;i<n;i++){ const u=.24+.72*(i+.3+R()*.4)/n, p=c.getPointAt(u), side=c.getTangentAt(u), d=V((R()-.5)*1.1+side.x*.5,.75+R()*.35,(R()-.5)*.9).normalize(), l=.055+R()*.1*(1.2-u*.4), m=p.clone().addScaledVector(d,l*.5).add(V((R()-.5)*.014,0,(R()-.5)*.014)), e=p.clone().addScaledVector(d,l), o=limb([p,m,e],[.0036,.0026,.0013],6,5); W.push(o.geo); tips.push([o.c,l]); }
      tips.push([c,.2]); };
    bough([[-.036,.37,-.01],[-.012,.44,.012],[-.05,.52,.02],[-.02,.62,-.01],[.03,.69,-.02]],.0135,8);
    bough([[-.1,.325,.02],[-.16,.36,.04],[-.2,.345,.05],[-.27,.39,.03],[-.315,.385,.01]],.011,7);
    bough([[-.03,.27,.01],[.03,.33,.05],[.1,.35,.07],[.15,.41,.05],[.225,.43,.06]],.0105,7);
    bough([[.1,.265,-.01],[.15,.31,-.05],[.21,.31,-.04],[.27,.36,-.05]],.0085,4);
    bough([[-.045,.5,.018],[-.11,.55,-.02],[-.15,.61,-.03],[-.2,.62,-.05]],.007,4);
    const bark=barkOf('#5b4d40','34,26,20','142,130,112',21), trunk=TW.put(mergeGeos(W),std({map:bark,bumpMap:bark,bumpScale:2,roughness:.95}),t); trunk.userData=pick; pickables.push(trunk);
    // one flower: five round cupped petals, a red calyx behind, a spray of yellow stamens
    const petal=(()=>{ const g=new THREE.CircleGeometry(.5,10), p=g.attributes.position, u=g.attributes.uv; for(let i=0;i<p.count;i++){ const a=p.getX(i), b=p.getY(i)+.5; u.setXY(i,.5+a,b); p.setXYZ(i,a*(.72+.36*b),.42*b*b-.08*b+.34*a*a,b+.06); } g.computeVertexNormals(); g.scale(.0088,.0088,.0088); return g; })();
    const flower=mergeGeos([0,1,2,3,4].map(i=>petal.clone().rotateY(i*Math.PI*.4))), stamen=mergeGeos([...Array(6)].flatMap((_,i)=>{ const a=i*1.05, l=.0052+(i%3)*.0008, s=new THREE.CylinderGeometry(.00018,.00024,l,3,1,true); s.translate(0,l/2,0); s.rotateZ(.25+(i%3)*.22); s.rotateY(a); const d=new THREE.OctahedronGeometry(.0007); const e=.25+(i%3)*.22; d.translate(-Math.sin(e)*l,Math.cos(e)*l,0); d.rotateY(a); return [s,d]; })), calyx=new THREE.SphereGeometry(.0032,6,4), F=[],S=[],K=[];
    for(const [c,l] of tips){ const n=Math.max(2,Math.round(l*42)); for(let i=0;i<n;i++){ const u=.3+.7*(i+R())/n, p=c.getPointAt(Math.min(1,u)), T=c.getTangentAt(Math.min(1,u)), d=V(R()-.5,(R()-.35)*.9,R()-.72).addScaledVector(T,-.2).normalize(); p.addScaledVector(d,.0045); const q=toward(d,R()*6);
      if(R()<.24||u>.95){ K.push(set(calyx,p,q,1.25)); if(R()<.5) K.push(set(calyx,p.clone().addScaledVector(T,-.011).addScaledVector(d,.002),q,.95)); } else { const s=1.5+R()*.45; F.push(set(flower,p,q,s)); S.push(set(stamen,p,q,s)); K.push(set(calyx,p.clone().addScaledVector(d,-.0022),q,.8)); } } }
    const petT=ctex(64,64,(g,w,h)=>{ const a=g.createLinearGradient(0,h,0,0); a.addColorStop(0,'#cf5f7c'); a.addColorStop(.3,'#eaa9b8'); a.addColorStop(.75,'#f7dfe3'); a.addColorStop(1,'#fbeef0'); g.fillStyle=a; g.fillRect(0,0,w,h); });
    TW.put(mergeGeos(F),std({map:petT,roughness:.75,side:THREE.DoubleSide,emissive:0x2c1a1c}),t); TW.put(mergeGeos(S),std({color:0xe6bf58,roughness:.7}),t); TW.put(mergeGeos(K),std({color:0x9c2740,roughness:.6}),t);
    const st=lump(.036,16,.2,4.2,2); st.scale(.8,1.75,.62); st.rotateZ(-.12); const s2=lump(.018,10,.18,4,5); s2.scale(1.3,.8,1); s2.translate(-.036,-.036,-.018); TW.put(mergeGeos([st,s2]),stoneM,t,-.112,.142,-.022); }

  // left (+x): the firethorn. A leaning trunk that sweeps out and hangs past the lip of the pot, small dark leaves in tiers, berries in bunches under them
  { const pick={type:'pyra'}, t=stand(1.55,pick), R=rnd(57), W=[], Lf=[], Be=[], Ca=[];
    const tr=(p,r,seg,rs,amp,s)=>{ const o=limb(p.map(a=>V(...a)),r,seg,rs,amp,s); W.push(o.geo); return o.c; };
    tr([[-.05,.085,0],[-.055,.16,.008],[-.015,.24,.018],[.035,.3,.006],[.03,.38,-.01],[-.005,.45,-.012],[.01,.53,0]],[.052,.037,.031,.026,.02,.014,.007],46,16,.24,2.2);
    for(const [a,l] of [[.4,.09],[1.7,.05],[2.8,.085],[3.7,.09],[4.8,.055],[5.8,.09]]) tr([[-.05+Math.cos(a)*.022,.135,Math.sin(a)*.018],[-.05+Math.cos(a)*l*.6,.112,Math.sin(a)*l*.5],[-.05+Math.cos(a)*l,.097,Math.sin(a)*l*.7]],[.022,.014,.004],8,8,.2,a);
    const leaf=(()=>{ const g=new THREE.PlaneGeometry(1,1,2,3), p=g.attributes.position, w=[.16,.88,1,.3]; for(let i=0;i<p.count;i++){ const v=p.getY(i)+.5, k=Math.round(v*3), a=p.getX(i)*w[k]; p.setXYZ(i,a*.0088,.0045*Math.sin(v*2.6)+Math.abs(a)*.0036,v*.021); } g.computeVertexNormals(); return g; })(), berry=new THREE.SphereGeometry(.0052,7,5), eye=new THREE.OctahedronGeometry(.0013);
    const spray=(p,n,r)=>{ for(let i=0;i<n;i++){ const a=R()*6.283, q=Math.sqrt(R())*r, d=V(Math.cos(a),.25+R()*.5,Math.sin(a)).normalize(), at=p.clone().add(V(Math.cos(a)*q,(R()-.35)*.022,Math.sin(a)*q*.85)), e=new THREE.Quaternion().setFromEuler(new THREE.Euler(-.15-R()*.55,Math.PI/2-a+(R()-.5)*1.1,(R()-.5)*.7,'YXZ')); Lf.push(set(leaf,at,e,.8+R()*.45)); } };
    const bunch=(p,n)=>{ for(let i=0;i<n;i++){ const a=i*2.4, q=.0052*Math.sqrt(i)*.98, b=p.clone().add(V(Math.cos(a)*q,-.008-R()*.006+q*.2,Math.sin(a)*q-.004)), s=.85+R()*.3; Be.push(set(berry,b,new THREE.Quaternion(),s)); Ca.push(eye.clone().translate(b.x,b.y-.0045*s,b.z-.0022)); } };
    // a bough carries side twigs both ways, and each twig ends in a flat spray of leaves
    const bough=(pts,r,n,len)=>{ const c=tr(pts,[r,r*.7,r*.45,.0024],20,8,.15,n+len*9);
      for(let i=0;i<=n;i++){ const u=.28+.72*i/n, p=c.getPointAt(u), T=c.getTangentAt(u), sd=i%2?1:-1, d=V(-T.z*sd+T.x*.7,.28+R()*.25,T.x*sd*.9+T.z*.7+(R()-.5)*.4).normalize(), l=i===n?.012:len*(.65+R()*.5), e=p.clone().addScaledVector(d,l); if(i<n) W.push(limb([p,p.clone().lerp(e,.5).add(V(0,.006,0)),e],[.003,.0022,.0012],5,5).geo);
        spray(e,15,.032); spray(p.clone().lerp(e,.45),8,.022); if((i+n)%2===0||R()<.45) bunch(e.clone().add(V((R()-.5)*.02,-.004,-.016-R()*.012)),7+Math.floor(R()*7)); } };
    bough([[.034,.33,0],[.1,.39,.02],[.17,.385,.02],[.235,.33,.0],[.275,.255,-.01]],.0115,8,.05);
    bough([[-.03,.215,.014],[-.1,.27,-.02],[-.17,.295,-.03],[-.235,.27,-.02],[-.27,.215,-.02]],.011,7,.05);
    bough([[-.002,.44,-.01],[-.07,.475,.02],[-.14,.48,.03],[-.2,.45,.02]],.0085,6,.045);
    bough([[.032,.36,-.006],[.04,.42,-.05],[.1,.47,-.07],[.16,.475,-.06]],.0075,5,.042);
    bough([[.008,.51,0],[.04,.565,.01],[.05,.61,0],[.03,.645,-.01]],.0065,6,.05);
    bough([[-.002,.48,-.01],[-.03,.54,-.03],[-.075,.575,-.03]],.0055,4,.042);
    const bark=barkOf('#574a3e','30,24,18','136,126,108',33), trunk=TW.put(mergeGeos(W),std({map:bark,bumpMap:bark,bumpScale:2,roughness:.95}),t); trunk.userData=pick; pickables.push(trunk);
    const leafT=ctex(128,128,(g,w,h)=>{ const a=g.createLinearGradient(0,0,0,h); a.addColorStop(0,'#5f7f3a'); a.addColorStop(.6,'#3a5a2a'); a.addColorStop(1,'#2b4522'); g.fillStyle=a; g.fillRect(0,0,w,h); g.strokeStyle='rgba(190,208,140,.6)'; g.lineWidth=5; g.beginPath(); g.moveTo(w/2,0); g.lineTo(w/2,h); g.stroke(); g.lineWidth=1.5; g.strokeStyle='rgba(190,208,140,.28)'; for(let k=10;k<h;k+=16){ g.beginPath(); g.moveTo(w/2,k+12); g.lineTo(0,k-8); g.moveTo(w/2,k+12); g.lineTo(w,k-8); g.stroke(); } });
    const half=Math.floor(Lf.length*.62); TW.put(mergeGeos(Lf.slice(0,half)),std({map:leafT,roughness:.42,side:THREE.DoubleSide}),t); TW.put(mergeGeos(Lf.slice(half)),std({map:leafT,color:0xc8d8a0,roughness:.45,side:THREE.DoubleSide}),t);
    TW.put(mergeGeos(Be),std({color:0xc8281a,roughness:.28}),t); TW.put(mergeGeos(Ca),std({color:0x2c1610,roughness:.9}),t);
    const st=lump(.026,12,.2,4,7); st.scale(1.5,.8,.8); TW.put(st,stoneM,t,.085,.112,-.03); }
}
await __step('zl1');
/* ================= right: the tea room ================= */
// the tea cabinet along the right wall, light zelkova, 1.5 m high like the teapot case on the back wall. Its ends are blind fillers
// exactly as deep as the cabinets that meet it (the front low cabinet, the back teapot case), so both corners close flush.
// Nine bays between equal fillers (b0 at the back), so the three-bay tank (b3–b5) and the painting over it sit on the wall's centre line: lower half b0 pu-erh, b6 the wash basin;
// upper half b3–b5 (beside the basin) one wide rainforest tank, nothing over the basin.
{ const d=ZP.display.d, H=.9, TOP=1.5, TOP2=1.8, fF=ZP.display.d, fB=ZP.display.d, z0=ZP.front, z1=ZP.back, wood=new THREE.MeshStandardMaterial({color:0xb48a58,roughness:.5}), inner=new THREE.MeshStandardMaterial({color:0x9a7448,roughness:.6});
  const G=new THREE.Group(); G.position.set(ZP.right,0,(z0+z1)/2); G.rotation.y=Math.PI/2; scene.add(G);   // local x runs along the wall (toward -z), local z points into the room
  const Lall=z1-z0, xa=-Lall/2+fB, xb=Lall/2-fF, L=xb-xa, bays=9, bw=L/bays, U=b=>xa+bw*(b+.5), mid=.46, upY=1.2;
  box(fB,TOP2,d,wood,-Lall/2+fB/2,TOP2/2,d/2,G,BLOCK); box(fF,TOP2,d,wood,Lall/2-fF/2,TOP2/2,d/2,G,BLOCK);          // blind corner fillers
  box(L,.06,d,wood,(xa+xb)/2,.03,d/2,G,BLOCK); box(L,.04,d,wood,(xa+xb)/2,H-.02,d/2,G,BLOCK); { const t0=xa+3*bw, t1=xa+7*bw;   /* open over the tank (b3–b5) and over the basin (b6) */ box(t0+Lall/2,.04,d,wood,(-Lall/2+t0)/2,TOP-.02,d/2,G,BLOCK); box(Lall/2-t1,.04,d,wood,(t1+Lall/2)/2,TOP-.02,d/2,G,BLOCK); }
  box(L,TOP2,.02,inner,(xa+xb)/2,TOP2/2,.01,G);
  for(let b=0;b<=bays;b++){ if(b===4||b===5){ box(.03,H,d,wood,xa+bw*b,H/2,d/2,G,BLOCK); } else box(.03,TOP2,d,wood,xa+bw*b,TOP2/2,d/2,G,BLOCK); }   // b3–b5 open into one wide tank above the counter; an open top row over everything, no cap   // b3–b5 open into one wide tank above the counter
  OB(ZP.right,ZP.right+d,z0,z1);
  const TIN_PICK=TEAS.map((_,t)=>({type:'tin',t}));
  // five kinds of jar, by the kind of tea: 錫 (烏龍), 陶 (岩茶, 單叢), 青瓷 (清香), 木 (紅茶, 白茶), 漆. Each has a straight middle where its label sits: [paper, line, ink, radius there, height, middle]
  const JAR={錫:['#b4302a','#e6c27a','#1a0f0a',.05,.1,.066],陶:['#e6dac0','#8a6a48','#2a1a10',.06,.05,.0725],青瓷:['#f0eadb','#7c9484','#24382e',.052,.074,.082],木:['#efe4cc','#6a4a2e','#3a2416',.0485,.08,.062],漆:['#2a100c','#c89a4c','#dcb264',.05,.08,.062]};
  const jarOf=t=>{ const k=(TEAS[t][3]||{}).jar; return JAR[k]?k:'錫'; };
  const LAB_M=TEAS.map(([n],t)=>{ const [bg,ln,ink,,lh,]=JAR[jarOf(t)], H_=Math.round(96*lh/.052); return new THREE.MeshStandardMaterial({roughness:.8,map:textCanvas(96,H_,(c,w,h)=>{ c.fillStyle=bg; c.fillRect(0,0,w,h); speck(c,w,h,160,[ln],.12); c.strokeStyle=ln; c.lineWidth=3; c.strokeRect(6,6,w-12,h-12); c.fillStyle=ink;
    const name=n.replace('鳳凰單叢・','').split('・')[0]; const fs=Math.min(34,(h-24)/[...name].length/1.04); c.font=F(700,fs); vtext(c,name,w/2,Math.max(14,(h-[...name].length*fs*1.04)/2),fs,h-8,1.04); })}); });
  const shelf=(b,y)=>box(bw-.03,.025,d-.03,wood,U(b),y,d/2-.005,G);
  const JM={錫:pewter,陶:new THREE.MeshStandardMaterial({color:0x4e3222,roughness:.62}),青瓷:TW.M.celadon,木:new THREE.MeshStandardMaterial({color:0x9c6c42,roughness:.5}),漆:new THREE.MeshStandardMaterial({color:0x6e1a14,roughness:.3})}, JCORK=new THREE.MeshStandardMaterial({color:0x6a4a30,roughness:.8});
  const JP={ // body, then lid
    錫:[[[0,0],[.047,0,1],[.05,.004,1],[.05,.126,1],[.041,.144],[.034,.147,1]],[[.037,.142,1],[.037,.166],[.031,.174],[0,.177]]],
    陶:[[[0,0],[.042,0,1],[.046,.003],[.0595,.045,1],[.06,.05,1],[.06,.096,1],[.05,.121],[.036,.13,1]],[[.036,.127,1],[.042,.131],[.042,.14],[.014,.149],[.011,.156],[.016,.165],[0,.171]]],
    青瓷:[[[0,0],[.036,0,1],[.039,.004],[.0515,.043,1],[.052,.046,1],[.052,.12,1],[.044,.146],[.031,.156,1]],[[.036,.153,1],[.037,.158],[.026,.172],[.008,.178],[.01,.188],[0,.193]]],
    木:[[[0,0],[.047,0,1],[.0485,.002,1],[.0485,.108,1],[.046,.11,1]],[[.046,.11,1],[.0485,.112],[.0485,.146],[.046,.149,1],[0,.15]]],
    漆:[[[0,0],[.045,0,1],[.05,.006,1],[.05,.108,1],[.047,.11,1]],[[.047,.11,1],[.051,.113],[.051,.128],[.04,.142],[.012,.147],[.012,.156],[0,.16]]]};
  const tin=(u,y,t)=>{ const kind=jarOf(t), [,,,r,lh,ly]=JAR[kind], pick=TIN_PICK[t], tg=new THREE.Group(); tg.position.set(u,y,d/2); G.add(tg);
    for(const m of [TW.put(TW.turn(JP[kind][0],36),JM[kind],tg),TW.put(TW.turn(JP[kind][1],32),kind==='陶'?JCORK:JM[kind],tg),TW.put(new THREE.CylinderGeometry(r+.0009,r+.0009,lh,20,1,true,-.026/r,.052/r),LAB_M[t],tg,0,ly,0)]){ m.userData=pick; pickables.push(m); }
    return tg; };
  // which teas stand on the shelves: the ones ticked in the back office (up to 16), 台灣 in one bay and the others in the other
  const ONS=(l=>l.length?l:TEAS.map((_,i)=>i))(TEAS.map((_,i)=>i).filter(i=>{ const v=(TEAS[i][3]||{}).shelf; return v===true||v==='true'; })).slice(0,16), TWN=TEA_GROUPS[0], ON_A=ONS.filter(i=>(TEAS[i][3]||{}).group===TWN).slice(0,8), ON_B=ONS.filter(i=>!ON_A.includes(i)).slice(0,8);
  const tins=(b,ids)=>ids.forEach((t,i)=>{ const n=Math.ceil(ids.length/2), row=i<n?0:1, c=row?ids.length-n:n, q=row?i-n:i; tin(U(b)+(q-(c-1)/2)*.16,row?L2:L3,t); });
  const TWD=new THREE.MeshStandardMaterial({color:0xd8c39a,roughness:.8}), TW2=new THREE.MeshStandardMaterial({color:0x8a6440,roughness:.6}), kraft=new THREE.MeshStandardMaterial({color:0xb89868,roughness:.95}), redLab=new THREE.MeshStandardMaterial({color:0xb4302a,roughness:.8});
  const iron=new THREE.MeshStandardMaterial({color:0x2a2826,roughness:.6,metalness:.35}), clay=new THREE.MeshStandardMaterial({color:0x7a4a30,roughness:.7}), clay2=new THREE.MeshStandardMaterial({color:0x4a3a2c,roughness:.55}), celadon=new THREE.MeshStandardMaterial({color:0x8fa898,roughness:.25});
  const ware={type:'teaware'};
  const put=(m,u,y)=>{ m.position.set(u,y,d/2); G.add(m); m.userData=ware; pickables.push(m); return m; };
  const place=(o,u,y,ry=0)=>{ o.position.set(u,y,d/2); o.rotation.y=ry; G.add(o); return TW.tag(o,ware); };
  const bigPot=(u,y,s,m)=>{ const o=new THREE.Group(); TW.put(TW.turn([[0,.003],[.09,.003,1],[.1,0,1],[.108,.006],[.152,.09],[.16,.17],[.128,.262],[.084,.296,1],[.092,.312],[.088,.318,1],[.078,.31]].map(([a,b,c])=>[a*s,b*s,c]),40),m,o); TW.put(TW.turn([[0,.3],[.076,.3,1],[.1,.314],[.098,.326],[.06,.342],[.022,.35],[.018,.36],[.03,.374],[.02,.388],[0,.39]].map(([a,b,c])=>[a*s,b*s,c]),36),m,o); place(o,u,y); };
  const kettle=(u,y,tall)=>place(TW.tetsubin(tall?.98:.86).g,u,y,tall?.5:-.4);
  const woodBox=(u,y)=>{ box(.28,.15,.22,TWD,u,y+.075,d/2,G,ware); box(.285,.01,.225,TW2,u,y+.12,d/2,G); box(.06,.1,.005,new THREE.MeshStandardMaterial({color:0xf2ead8}),u,y+.07,d/2+.112,G); };
  const pack=(u,y)=>{ box(.09,.15,.065,kraft,u,y+.075,d/2,G,ware); box(.05,.06,.004,redLab,u,y+.08,d/2+.034,G); box(.092,.008,.067,new THREE.MeshStandardMaterial({color:0x5a3a20}),u,y+.11,d/2,G); };
  const cups=(u,y,n=4)=>{ for(let i=0;i<n;i++) place(TW.cup(.04,.042,i%2?TW.M.celadon:TW.M.blueCup),u,y+i*.0165); };
  const pot=(u,y,m)=>{ const p=TW.pot(.06,m===clay?TW.M.zhuni():TW.M.zisha()), o=new THREE.Group(); p.lid.position.copy(p.lidAt); o.add(p.g,p.lid); place(o,u,y,-.5); };   /* the same Yixing pot as on the tea tables */
  const books=(u,y,n)=>{ const cs=[0x2c3e5a,0x6a4a2a,0x3a4a3a,0x8a2a2a]; for(let i=0;i<n;i++) box(.22,.028,.16,new THREE.MeshStandardMaterial({color:cs[i%4],roughness:.9}),u+(i%2?.01:-.01),y+.014+i*.03,d/2,G,ware); };
  const gai=(u,y,m)=>place(lidded(m),u,y,.3);
  // 竹籃: a round bamboo basket with a hoop to carry it by, empty or with charcoal
  const weave=new THREE.MeshStandardMaterial({roughness:.8,side:THREE.DoubleSide,map:ctex(256,128,(g,w,h)=>{ g.fillStyle='#6e5228'; g.fillRect(0,0,w,h); const R=rnd(23); for(let y=0;y<8;y++) for(let x=0;x<16;x++){ const o=(x+y)%2; g.fillStyle=o?`rgb(${184+R()*22|0},${150+R()*18|0},${92+R()*16|0})`:`rgb(${160+R()*18|0},${126+R()*16|0},${72+R()*14|0})`; if(o) g.fillRect(x*16-2,y*16+1.5,20,13); else g.fillRect(x*16+2,y*16-1,12,18); } })}); weave.map.wrapS=weave.map.wrapT=THREE.RepeatWrapping; weave.map.repeat.set(4,2);
  const basket=(u,y,r,h,fill)=>{ const o=new THREE.Group(); TW.put(TW.turn([[0,.004],[r*.8,.004,1],[r*.84,0,1],[r*.95,h*.35],[r,h,1],[r*.95,h,1],[r*.89,h*.35],[r*.76,.012]],36),weave,o); const hoop=(R,yy,q)=>TW.put(new THREE.TorusGeometry(R,q,6,40).rotateX(Math.PI/2),TW2,o,0,yy,0); hoop(r*.99,h,.006); hoop(r*.965,h*.42,.004); hoop(r*.86,.01,.005);
    if(fill){ const R=rnd(31); for(let i=0;i<16;i++){ const a=R()*6.3, q=Math.sqrt(R())*r*.7; TW.put(new THREE.CylinderGeometry(.018,.02,.07+R()*.04,7).rotateZ(Math.PI/2+(R()-.5)*.6).rotateY(R()*3),fill,o,Math.cos(a)*q,h*(.62+R()*.32),Math.sin(a)*q); } }
    else TW.put(TW.pipe([[-r,h,0],[-r*.86,h+r*.55,0],[0,h+r*.85,0],[r*.86,h+r*.55,0],[r,h,0]],[.006,.006,.006],26,8),TW2,o);
    place(o,u,y,.4); };
  const towels=(u,y,n)=>{ for(let i=0;i<n;i++) place(TW.towel(.2,.13),u+(i%2?.004:-.003),y+i*.0145,(i%3-1)*.03); };
  const scroll=(u,y,z,L,r=.022)=>{ const o=new THREE.Group(); TW.put(new THREE.CylinderGeometry(r,r,L,20).rotateZ(Math.PI/2),TW.M.paper,o); for(const s of [-1,1]) TW.put(new THREE.CylinderGeometry(r*.5,r*.5,.03,14).rotateZ(Math.PI/2),TW.M.wood,o,s*(L/2+.013),0,0); TW.put(new THREE.CylinderGeometry(r+.001,r+.001,.012,20,1,true).rotateZ(Math.PI/2),redLab,o); place(o,u,y+r); o.position.z=d/2+z; };
  // 舊鐵盒: the foreign tea nobody likes and nobody may throw away
  const oldTin=(u,y)=>{ const pick={type:'oldtin'}, side=new THREE.MeshStandardMaterial({roughness:.55,metalness:.25,map:textCanvas(256,256,(c,w,h)=>{ c.fillStyle='#24483e'; c.fillRect(0,0,w,h); c.strokeStyle='#c9a55a'; c.lineWidth=6; c.strokeRect(18,18,w-36,h-36); c.lineWidth=2; c.strokeRect(28,28,w-56,h-56); c.fillStyle='#d8bc78'; c.beginPath(); c.ellipse(w/2,h*.44,62,46,0,0,7); c.fill(); c.fillStyle='#24483e'; c.font='700 44px serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('TEA',w/2,h*.45); c.fillStyle='#d8bc78'; c.font='700 24px serif'; c.fillText('CEYLON',w/2,h*.76); const R=rnd(19); for(let i=0;i<46;i++){ c.fillStyle=['#7a4422','#5a3018','#94603a'][i%3]; const e=R()<.7, x=e?(R()<.5?R()*26:w-R()*26):R()*w, yy=R()*h; c.beginPath(); c.ellipse(x,yy,3+R()*13,2+R()*9,R()*3,0,7); c.fill(); } })}), top=new THREE.MeshStandardMaterial({color:0x4a4a38,roughness:.6,metalness:.25});
    const o=new THREE.Group(); TW.put(new THREE.BoxGeometry(.105,.125,.075),side,o,0,.0625,0); TW.put(new THREE.BoxGeometry(.109,.018,.079),top,o,0,.132,0); o.position.set(u,y,d/2+.05); o.rotation.y=-.3; G.add(o); TW.tag(o,pick); };
  // 小花器: a spray from the garden that follows the months — 山茶, 杜鵑, 野薑花, 桂花
  const flower=(u,y)=>{ const o=new THREE.Group(), q=Math.floor((taipeiMonth()%12)/3), [col,n,sz]=[[0xb8262c,2,.024],[0xd8688c,5,.015],[0xf6f3ea,3,.022],[0xe2a23a,16,.0055]][q], R=rnd(8+q), bl=new THREE.MeshStandardMaterial({color:col,roughness:.7}), lf=new THREE.MeshStandardMaterial({color:0x2f5230,roughness:.6}), st=new THREE.MeshStandardMaterial({color:0x4a3826,roughness:.9});
    TW.put(TW.turn([[0,0],[.022,0,1],[.026,.003],[.04,.03],[.036,.055],[.014,.082],[.013,.1],[.017,.108,1],[.013,.107]],32),TW.M.celadon,o);
    for(const [dx,dz,hh] of [[-.075,.02,.2],[.05,.03,.225]]){ const c=t=>new THREE.Vector3(dx*t*t,.09+(hh-.09)*t,dz*t); TW.put(TW.pipe([0,.35,.7,1].map(t=>c(t).toArray()),[.0024,.002,.0014],14,6),st,o);
      for(let i=0;i<7;i++){ const p=c(.3+i*.11), g=new THREE.SphereGeometry(1,8,6); g.scale(.021,.0025,.0095); const m=TW.put(g,lf,o,p.x+(i%2?1:-1)*.016,p.y,p.z+(R()-.5)*.016); m.rotation.set((R()-.5)*.8,R()*1.2,(i%2?1:-1)*.5); }
      for(let i=0;i<Math.ceil(n/2);i++){ const p=c(n>8?.45+R()*.55:1-i*.22); if(n>8) TW.put(new THREE.SphereGeometry(sz,7,5),bl,o,p.x+(R()-.5)*.022,p.y+(R()-.5)*.012,p.z+(R()-.5)*.022); else for(let k=0;k<6;k++){ const a=k/6*6.28, g=new THREE.SphereGeometry(1,9,7); g.scale(sz*.62,sz*.3,sz*.5); const m=TW.put(g,bl,o,p.x+Math.cos(a)*sz*.55,p.y+.004,p.z+Math.sin(a)*sz*.55+.006); m.rotation.set(0,-a,.5); } } }
    place(o,u,y); };
  const scoop=(u,y)=>{ const s=box(.16,.012,.04,new THREE.MeshStandardMaterial({color:0xc8a868,roughness:.8}),u,y+.02,d/2+.05,G,ware); s.rotation.z=.12; };
  const jar1=(u,y,m,s=1)=>{ const o=new THREE.Group(); TW.put(TW.turn([[0,.003],[.062,.003,1],[.068,0,1],[.072,.005],[.1,.075],[.102,.145],[.07,.208],[.052,.222,1],[.056,.236,1],[.05,.236]],40),m===whitePorcelain?TW.M.blue:m===celadon?TW.M.celadon:m,o); TW.put(TW.turn([[0,.232],[.05,.232,1],[.062,.238],[.058,.25],[.02,.262],[.012,.268],[.018,.28],[0,.288]],34),m===clay2?m:TW.M.porc,o); o.scale.setScalar(s); place(o,u,y); };
  const L0=.06, L1=mid+.013, L2=H, L3=upY+.013, L4=TOP;
  for(const b of [0,1,2,3,4,5,7,8]) shelf(b,mid); for(const b of [0,1,2,7,8]) shelf(b,upY);
  const u=b=>U(b);
  // one tin to a tea, about a third of the shelves left empty. b0 普洱, b1 茶具, b2 台灣茶, b3–b5 (under the tank) big low things and no tins, b7 the house's own tea and a flower, b8 books and the other teas
  const coalM=new THREE.MeshStandardMaterial({color:0x1c1a19,roughness:.95});
  bigPot(u(1),L0,.92,clay); gai(u(1)-.2,L1,TW.M.blue); gai(u(1)+.02,L1,TW.M.celadon); gai(u(1)+.23,L1,TW.M.porc); cups(u(1)-.21,L2); pot(u(1)+.06,L2,clay);
  place(TW.cup(.036,.05,TW.M.celadon),u(1)-.24,L3); place(TW.cup(.042,.038,TW.M.blueCup),u(1)-.11,L3); place(TW.cup(.033,.044,TW.M.stone),u(1)+.01,L3); oldTin(u(1)+.24,L3); pot(u(1)-.05,L4,clay2);
  kettle(u(2)-.12,L0,false); pack(u(2)+.1,L1); pack(u(2)+.23,L1); tins(2,ON_A); jar1(u(2)-.18,L4,celadon,1);
  basket(u(3),L0,.17,.2); towels(u(3)+.1,L1,5);
  bigPot(u(4),L0,.92,clay2); basket(u(4)-.14,L1,.1,.1); jar1(u(4)+.17,L1,clay2,.95);
  basket(u(5),L0,.17,.21,coalM); woodBox(u(5)-.1,L1);
  kettle(u(7)-.1,L0,true); jar1(u(7)+.15,L1,whitePorcelain,.9);
  { const own=TEAS.map((_,i)=>i).filter(i=>(TEAS[i][3]||{}).group===TEA_GROUPS[3]), R=[]; for(let i=0;i<3;i++) R.push(tin(u(7)+(i-1)*.14,L2,own.length?own[i%own.length]:i%TEAS.length)); for(const g of R){ ZL_DYN.push(g); g.traverse(o=>{ if(!o.isMesh) return; const f=o.raycast; o.raycast=function(r,h){ if(g.visible) f.call(this,r,h); }; }); } window.__TEAROW={x:ZP.right+d,z:(z0+z1)/2-u(7),tins:R}; }   /* 阿翔每天送來的茶罐（自製的三款），最多三罐，喝掉就少；要換地方搬這一段就好（18la-guoshui.js） */
  flower(u(7)+.06,L3);
  bigPot(u(8)-.06,L0,.9,clay2); books(u(8)-.18,L1,4); scroll(u(8)+.16,L1,.05,.26); scroll(u(8)+.15,L1,-.02,.24); tins(8,ON_B); cups(u(8)+.18,L4,3);
  // pu-erh
  { const bamboo=new THREE.MeshStandardMaterial({color:0xb89a62,roughness:.9}), cord=new THREE.MeshStandardMaterial({color:0x7a5a34,roughness:1}), paper=new THREE.MeshStandardMaterial({color:0xece4d0,roughness:.95}); const pick={type:'puer'};
    const tongs=(u,y)=>{ const t=new THREE.Group(); t.position.set(u,y,d/2); G.add(t); const tong=cylinder(.1,.1,.34,bamboo,0,.1,0,t); tong.rotation.z=Math.PI/2; tong.userData=pick; pickables.push(tong); for(const dx of [-.11,0,.11]){ const r=new THREE.Mesh(new THREE.TorusGeometry(.102,.006,6,20),cord); r.position.set(dx,.1,0); r.rotation.y=Math.PI/2; t.add(r); } };
    const cakes=(b,y,n)=>{ for(let i=0;i<n;i++){ const cx=U(b)-bw/2+.13+i*(bw-.26)/(n-1); const cake=cylinder(.1,.1,.025,new THREE.MeshStandardMaterial({color:[0x5a3a22,0x6a4a2a,0x3a2416,0x7a5a34][(i+b)%4],roughness:.95}),cx,y+.11,d/2,G); cake.rotation.x=Math.PI/2-.25; cake.userData=pick; pickables.push(cake);
      const wrap=new THREE.Mesh(new THREE.CircleGeometry(.112,24),paper); wrap.position.set(cx,y+.11,d/2+.015); wrap.rotation.x=-.25; G.add(wrap); } };
    // pu-erh, one bay only (b0)
    tongs(U(0)-.2,L0); tongs(U(0)+.2,L0); cakes(0,L1,4);
    for(let i=0;i<4;i++) box(.16,.04,.22,new THREE.MeshStandardMaterial({color:0x4a3020,roughness:.95}),U(0)-.2,L2+.02+i*.045,d/2,G,pick);
    const jar=lathe([[0,0],[.1,0],[.14,.1],[.14,.22],[.09,.3],[.07,.32]],new THREE.MeshStandardMaterial({color:0x5a4030,roughness:.5}),20); jar.position.set(U(0),L3,d/2); G.add(jar); cakes(0,L4,4); }
  // wash basin on the counter of b6, doors below, a short bronze tap, and a cupboard over it
  { const pick={type:'wash'}, u=U(6); for(const s of [-1,1]){ box(bw/2-.04,H-.16,.02,wood,u+s*bw/4,H/2-.02,d+.008,G,pick); box(.012,.08,.02,bronzeOld,u+s*.06,H-.2,d+.025,G); }
    const stone=new THREE.MeshStandardMaterial({color:0xb8b5ae,roughness:.9}); box(bw-.03,.03,d,stone,u,H+.015,d/2,G,pick);
    const bowl=lathe([[0,0],[.1,0],[.14,.05],[.15,.1],[.145,.11]],new THREE.MeshStandardMaterial({color:0xf2efe8,roughness:.25,side:THREE.DoubleSide}),32); bowl.position.set(u,H+.03,d/2+.02); bowl.userData=pick; G.add(bowl); pickables.push(bowl);
    const tap=new THREE.CatmullRomCurve3([[0,H+.03,.05],[0,H+.2,.05],[0,H+.23,.12],[0,H+.18,d/2]].map(v=>new THREE.Vector3(u+v[0],v[1],v[2]))); G.add(new THREE.Mesh(new THREE.TubeGeometry(tap,16,.011,8,false),bronzeOld));
   }
  // the red-cased painting on the wall above the tank
  { const W=1.25, Hh=W*477/560, y=TOP2+.18+Hh/2; const tex=vrTex('beauty','painting-beauty.jpg',560/477); tex.colorSpace=THREE.SRGBColorSpace; tex.anisotropy=MAXANI;
    const pic=new THREE.Mesh(new THREE.PlaneGeometry(W,Hh),new THREE.MeshStandardMaterial({map:tex,roughness:.7})); pic.position.set(U(4),y,.024); pic.userData={type:'beauty'}; G.add(pic); pickables.push(pic);
    box(W+.06,Hh+.06,.02,new THREE.MeshStandardMaterial({color:0x1a1210,roughness:.4}),U(4),y,.012,G); }
  // the rainforest tank in the upper half of b3–b5 is built in 04a-rainforest-tank.js
}
// pleated floor lamps by the two tables (no hanging lamps)
const FLOOR_LAMPS=[];
function pleatFloorLamp(x,z){ const b=new THREE.Mesh(new THREE.SphereGeometry(.16,24,10,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0x1c1b1a,roughness:.45,metalness:.2})); b.scale.y=.5; b.position.set(x,0,z); scene.add(b);
  cylinder(.012,.012,1.35,b.material,x,.7,z);
  const glow=new THREE.MeshStandardMaterial({color:0xf6f1e6,roughness:.9,side:THREE.DoubleSide,emissive:0xffd9a8,emissiveIntensity:.7});
  const light=new THREE.PointLight(0xffe2bc,0,3.6,1.65); light.position.set(x,1.25,z); scene.add(light); const fx={light,power:3,on:false}; fixtures.push(fx); LAMPS.push({f:fx,mat:glow});   /* switched by hand */
  const i=FLOOR_LAMPS.length, pick={type:'floorlamp',i}; FLOOR_LAMPS.push({fx,key:'FL'+i});
  const sh=pleatedShade(.09,.26,.3,glow); sh.position.set(x,1.45,z); scene.add(sh); sh.traverse(o=>{ if(o.isMesh){ o.userData=pick; pickables.push(o); } }); OB(x-.2,x+.2,z-.2,z+.2); }
pleatFloorLamp(-6.62,22.78);
const fireplace={on:false,light:null,flames:[],glow:null};

// a plain old enamel pendant over the gongfu table: white bell shade, brass cap, cloth cord
{ const x=ZP.gf.cx, z=ZP.gf.cz, y=1.55, top=3.4; const cordM=new THREE.MeshStandardMaterial({color:0x2a2420,roughness:.9}), brass=new THREE.MeshStandardMaterial({color:0xa8854a,metalness:.7,roughness:.35});
  cylinder(.006,.006,top-y-.12,cordM,x,(top+y+.12)/2,z); cylinder(.035,.035,.02,brass,x,top,z);
  cylinder(.022,.03,.08,brass,x,y+.1,z);
  const outer=lathe([[.03,.06],[.07,.04],[.15,-.02],[.2,-.08],[.21,-.09]],new THREE.MeshStandardMaterial({color:0xf0ece2,roughness:.35,side:THREE.DoubleSide}),32); outer.position.set(x,y,z); scene.add(outer);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.21,.006,6,32),new THREE.MeshStandardMaterial({color:0x1e2a3a,roughness:.4})); rim.rotation.x=Math.PI/2; rim.position.set(x,y-.09,z); scene.add(rim);
  const glow=new THREE.MeshStandardMaterial({color:0xfff4e0,emissive:0xffd9a0,emissiveIntensity:1.2}); LAMPS.push({f:{on:true},mat:glow});
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.035,12,8),glow); bulb.position.set(x,y-.04,z); scene.add(bulb);
  softLight(x,y-.15,z,4,3.6); }
// an ikebana in a tall white porcelain vase on the low cabinet, on the other side of the window from the painting
{ const x=-6.33, z=ZP.front+.2, y=.9, pick={type:'ikebana2'};
  const vase=lathe([[0,0],[.06,0],[.075,.04],[.08,.16],[.06,.26],[.035,.32],[.03,.36],[.045,.39]],new THREE.MeshStandardMaterial({color:0xf6f3ec,roughness:.12}),32); vase.position.set(x,y,z); vase.userData=pick; scene.add(vase); pickables.push(vase);
  const twig=new THREE.MeshStandardMaterial({color:0x3b2a1c,roughness:1}), leafM=new THREE.MeshStandardMaterial({color:0x2f5a2c,roughness:.6,side:THREE.DoubleSide}), petal=new THREE.MeshStandardMaterial({color:0xc8283a,roughness:.55}), petal2=new THREE.MeshStandardMaterial({color:0xf2ece0,roughness:.6}), stamen=new THREE.MeshStandardMaterial({color:0xe8c040}); const R=rnd(41);
  // 真・副・控: a tall branch, a second leaning out, a short one low; camellias on them
  for(const [pts,n,pm] of [[[[0,.38,0],[.03,.6,0],[.02,.85,.02],[.08,1.05,0]],3,petal],[[[0,.38,0],[-.1,.52,.04],[-.22,.62,.06],[-.3,.66,.05]],2,petal2],[[[0,.38,0],[.1,.44,.05],[.18,.46,.08]],1,petal]]){
    const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(x+p[0],y+p[1],z+p[2]))); scene.add(new THREE.Mesh(new THREE.TubeGeometry(c,16,.006,6,false),twig));
    for(let i=0;i<6;i++){ const p=c.getPoint(.3+i*.12); const l=new THREE.Mesh(new THREE.SphereGeometry(.026,8,6),leafM); l.scale.set(1.7,.25,.8); l.position.copy(p).add(new THREE.Vector3((R()-.5)*.04,0,(R()-.5)*.04)); l.rotation.y=R()*6; scene.add(l); }
    for(let k=0;k<n;k++){ const fl=c.getPoint(1-k*.3); for(let i=0;i<6;i++){ const pt=new THREE.Mesh(new THREE.SphereGeometry(.024,8,6),pm); pt.scale.set(1,.45,.8); const a=i/6*Math.PI*2; pt.position.set(fl.x+Math.cos(a)*.02,fl.y,fl.z+Math.sin(a)*.02); scene.add(pt); } const st=new THREE.Mesh(new THREE.SphereGeometry(.01,6,4),stamen); st.position.copy(fl).add(new THREE.Vector3(0,.008,0)); scene.add(st); } } }
/* ---------- right-back: contemporary tea table with three seats ---------- */
const MODERN_SEATS=[];
{ const MT=ZP.modern, x0=MT.cx-MT.w/2, x1=MT.cx+MT.w/2, z0=MT.cz-MT.d/2, z1=MT.cz+MT.d/2, W=MT.w, D=MT.d, cx=MT.cx, cz=MT.cz, h=MT.h; const pick={type:'modern'};
  /* a single solid walnut slab on two slab legs */
  box(W,.06,D,WD_WAL.H,cx,h-.03,cz,scene,BLOCK);
  for(const sx of [-1,1]) box(.07,h-.06,D-.2,WD_WAL.V,cx+sx*(W/2-.25),(h-.06)/2,cz,scene,BLOCK);
  box(W-.5,.05,.05,WD_WAL.H,cx,.2,cz);
  OB(x0,x1,z0,z1);
  // what stands on it, and the brewing, is in 04b-tea-brew.js
  // seats: long benches with linen cushions, three guests on the window side facing the host, the host alone on the
  //        screen side, sitting square to the window
  { const bench=(z,L)=>{ const bh=.4, bd=.36; box(L,.05,bd,WD_WAL.H,cx,bh-.025,z,scene); for(const sx of [-1,1]) box(.05,bh-.05,bd-.04,WD_WAL.V,cx+sx*(L/2-.12),(bh-.05)/2,z); box(L-.3,.04,.04,WD_WAL.H,cx,.12,z); OB(cx-L/2,cx+L/2,z-bd/2,z+bd/2); };
    const cushM=new THREE.MeshStandardMaterial({color:0xcfc2a4,roughness:1}), pipe=new THREE.MeshStandardMaterial({color:0x6b5d48,roughness:1});
    bench(z0-.32,Math.min(W-.2,2.1)); bench(z1+.32,.8);
    [[-.66,z0-.32,2],[0,z0-.32,2],[.66,z0-.32,2],[0,z1+.32,0]].forEach(([dx,z,f])=>{ const x=cx+dx, yaw=faceYaw(f); const si=addSeat(x,z,yaw,'modern','當代茶席'); MODERN_SEATS.push(si); const tag={type:'seat',si};
      const c=new THREE.Mesh(new THREE.BoxGeometry(.5,.05,.33),cushM); c.position.set(x,.425,z); c.userData=tag; scene.add(c); pickables.push(c);
      for(const sx of [-1,1]) box(.012,.012,.3,pipe,x+sx*.235,.432,z); }); }
  // a linear pendant over the table
  const pend=new THREE.Group(); pend.position.set(cx,1.75,cz); scene.add(pend);
  const glow=new THREE.MeshStandardMaterial({color:0xf3ead6,emissive:0xffcf96,emissiveIntensity:.7,roughness:.9}); LAMPS.push({f:{on:true},mat:glow});
  box(1.7,.05,.08,darkWood,0,0,0,pend); box(1.64,.012,.06,glow,0,-.03,0,pend); for(const sx of [-.72,.72]) cylinder(.003,.003,1.6,M.ink,sx,.8,0,pend);
  softLight(cx,1.65,cz,3.2,3.4); }


/* ---------- right-front: Chaozhou gongfu tea, small square table, four backless stools ---------- */
const GX=ZP.gf.cx, GZ=ZP.gf.cz, GH=ZP.gf.h, GW=ZP.gf.w;
const GF_SEATS=[];
{ const g=furn(GX,GZ,0); const pick=BLOCK, hw=GW/2;
  box(GW,.04,GW,WD_HHL.H,0,GH-.02,0,g,pick); box(GW-.04,.03,GW-.04,WD_HHD.H,0,GH-.055,0,g); box(GW-.08,.05,GW-.08,WD_HHL.H,0,GH-.095,0,g);
  for(const sx of [-1,1]) for(const sz of [-1,1]){ box(.05,GH-.04,.05,WD_HHL.V,sx*(hw-.04),(GH-.04)/2,sz*(hw-.04),g); box(.06,.04,.06,WD_HHL.V,sx*(hw-.035),.02,sz*(hw-.035),g); }
  for(const s of [-1,1]){ box(GW-.12,.025,.025,WD_HHD.H,0,.13,s*(hw-.04),g); box(.025,.025,GW-.12,WD_HHD.H,s*(hw-.04),.13,0,g); }
  OB(GX-hw,GX+hw,GZ-hw,GZ+hw);
  const o=ZP.gf.stool;   // the host's seat first: it looks straight at the window that gives on the world outside the house
  [[0,o,0,'茶席・主位'],[-o,0,-1,'茶席・客位'],[0,-o,2,'茶席・客位'],[o,0,1,'茶席・客位']].forEach(([dx,dz,f,name])=>{ const x=GX+dx, z=GZ+dz, yaw=faceYaw(f); const si=addSeat(x,z,yaw,'gongfu',name); GF_SEATS.push(si); const sg=furn(x,z,yaw); const tag={type:'seat',si}; const sh=ZP.stoolH;
    box(.36,.035,.36,WD_HHL.H,0,sh-.015,0,sg,tag); box(.33,.01,.33,WD_HHL.H,0,sh+.005,0,sg,tag);   /* solid board seat */
    for(const sx of [-1,1]) for(const sz of [-1,1]) box(.035,sh-.03,.035,WD_HHL.V,sx*.155,(sh-.03)/2,sz*.155,sg,tag);
    for(const s of [-1,1]){ box(.3,.02,.02,WD_HHD.H,0,.1,s*.155,sg); box(.02,.02,.3,WD_HHD.H,s*.155,.1,0,sg); } }); }
// the stove, the pots and the cups, and how they are used: 04b-tea-brew.js (models: 03z-teaware.js)
/* ---------- lighting: each room lit on its own ---------- */
// each room keeps one small fixed set of lights (the pool only ever uses the room you stand in), few and broad
softLight(0,2.35,ZP.back-1.0,3,3);                           // hall: a gentle wash on 玉川煎茶圖 and the couplet
for(const s of [-1,1]) softLight(s*1.55,1.1,ZP.back-.3,1,1.4);   // up-light under each penjing stand
softLight(IRC.x,1.6,IRC.z,2.6,4); softLight(TXu(2),1.7,TZu(2.4),5,5.5); softLight(3.15,2.3,19.9,1.6,3);   // washitsu: low over the hearth; the 土間
softLight(6.45,1.9,22.7,1.5,1.8);                            // the tokonoma
softLight(-4.8,2.75,19.8,4.6,7.5);                           // tea room: the slim LED bar along the ceiling, one broad even light
const ZM={
  cabinet:{z:15.6, d:.45, h:.9, doorGap:1.95, leftEnd:6.35},   // front wall: starts clear of the folded door leaves
  luohan:{x0:6.41, z0:15.62, len:2.0, depth:.95, seatH:.45},
  bookshelf:{z0:17.8, z1:19.1, h:1.3, d:.35},
  potCase:{z0:19.2, z1:20.6, h:1.9, d:.36},
  screenH:1.5,
  aquarium:{x:2.9, z:18.3, len:1.2, w:.45, standH:.7, tankH:.55},
  bogu:{x0:1.15, x1:4.15, h:2.0, d:.35},
  puer:{z0:18.75, z1:20.45, h:1.9, d:.4},
  lamp:{x:0, y:3.0, z:19.6, r:.45, h:.75},
};
/* ---------- front wall: a run of low cabinets either side of the door, snacks inside ---------- */
function zlCabinet(xa,xb){ const C=ZM.cabinet, x0=Math.min(xa,xb), x1=Math.max(xa,xb), len=x1-x0, cx=(x0+x1)/2, z=C.z+C.d/2, h=C.h, pick={type:'snack'};
  box(len,h-.03,C.d,M.woodDark,cx,(h-.03)/2,z,scene,BLOCK); box(len+.01,.03,C.d+.02,M.wood,cx,h-.015,z+.005,scene,BLOCK);
  const n=Math.max(1,Math.round(len/.55)), dw=len/n;
  for(let i=0;i<n;i++){ const x=x0+dw*(i+.5); box(dw-.05,h-.16,.012,M.wood,x,(h-.03)/2+.01,z+C.d/2+.006,scene,pick); cylinder(.012,.012,.02,bronze,x+(i%2?-1:1)*(dw/2-.07),.42,z+C.d/2+.016).rotation.x=Math.PI/2; }
  box(len,.06,.01,M.woodDark,cx,.03,z+C.d/2+.005);
  OB(x0,x1,C.z,C.z+C.d); }
zlCabinet(-2.72,ZP.right+ZP.display.d);
/* ---------- the hall's lamp: the same two-tier bronze chandelier with crystal drops as the study's ---------- */
{ const ch=chandelier.clone(true); ch.position.set(0,2.72,19.6); scene.add(ch); ch.traverse(o=>{ if(o.isMesh){ o.userData={type:'chandelier2'}; } }); softLight(0,2.55,19.6,6,8); }

await __step('zl2');
/* ================= v29: 書院 in the washitsu, 博古架, a dragon spout, a censer, light that has a shape ================= */

// ---- a noren at the washitsu's door (the room itself is built above, with the mats)
{
  // noren on the hall doorway: indigo, three panels, a small white crest with 知了
  const D=ZR.door, nw=(D.z1-D.z0-.06)/3, nh=.72, nx=ZR.wallX-ZR.wallT/2-.05;
  const ncan=document.createElement('canvas'); ncan.width=768; ncan.height=360; const ntex=new THREE.CanvasTexture(ncan); ntex.colorSpace=THREE.SRGBColorSpace;
  const drawNoren=()=>{ const g=ncan.getContext('2d'); g.fillStyle='#1f2f4f'; g.fillRect(0,0,768,360); g.globalAlpha=.12; for(let i=0;i<4000;i++){ g.fillStyle=i%2?'#0e1830':'#3a4a70'; g.fillRect(Math.random()*768,Math.random()*360,2,1); } g.globalAlpha=1;
    g.strokeStyle='#efe8da'; g.lineWidth=7; g.beginPath(); g.arc(384,150,74,0,7); g.stroke(); g.fillStyle='#efe8da'; g.textAlign='center'; g.textBaseline='middle'; g.font='64px Reisho,"Noto Serif TC",serif'; g.fillText('知',384,112); g.fillText('了',384,186); ntex.needsUpdate=true; };
  drawNoren(); if(document.fonts&&document.fonts.load) document.fonts.load('40px Reisho','知了').then(drawNoren).catch(()=>{});
  const nm=[]; for(let i=0;i<3;i++){ const t=ntex.clone(); t.needsUpdate=true; t.repeat.set(1/3,1); t.offset.set(i/3,0); nm.push(new THREE.MeshStandardMaterial({map:t,roughness:.95})); }
  cylinder(.012,.012,D.z1-D.z0+.06,darkWood,nx,D.h-.04,(D.z0+D.z1)/2).rotation.x=Math.PI/2;
  const panels=[]; for(let i=0;i<3;i++){ const g=new THREE.Group(); g.position.set(nx,D.h-.05,D.z0+.03+nw*(i+.5)); g.rotation.y=-Math.PI/2; scene.add(g); ZL_DYN.push(g);
    const piv=new THREE.Group(); g.add(piv);
    const geo=new THREE.PlaneGeometry(nw-.01,nh); geo.translate(0,-nh/2,0);
    const mf=new THREE.Mesh(geo,nm[i]); mf.position.z=.001; piv.add(mf);
    const mb=new THREE.Mesh(geo,nm[2-i]); mb.rotation.y=Math.PI; mb.position.z=-.001; piv.add(mb);
    panels.push({m:piv,ph:i*1.3}); }
  ZL_ANIM.push(dt=>{ const dist=Math.hypot(ME.x-nx,ME.z-(D.z0+D.z1)/2), amp=.03+.3*Math.max(0,1-dist/.9); for(const p of panels){ p.ph+=dt*(1.4+amp*4); p.m.rotation.x=Math.sin(p.ph)*amp; } });
}

// ---- tea room back wall: a six-fold ink-landscape screen across the whole wall, flat against it, raised on its frame legs
{ const xa=-2.72-.02, xb=ZP.right+ZP.display.d+.02, cx=(xa+xb)/2, n=6, gap=.012, pw=(xa-xb-gap*(n-1))/n, fw=.045, fd=.04, lift=.2, ar=2048/948;
  const aw=pw-2*fw, ah=aw*n/ar, H=lift+fw+ah+fw, pick={type:'screen'};
  const tex=vrTex('screen','screen-cinema.jpg',2048/948); tex.colorSpace=THREE.SRGBColorSpace; tex.anisotropy=MAXANI;
  const wood=new THREE.MeshStandardMaterial({color:0x3a2416,roughness:.42}), back=new THREE.MeshStandardMaterial({color:0x4a3626,roughness:.9}), art=new THREE.MeshStandardMaterial({map:tex,color:0xf4ece0,roughness:.85});
  const zb=ZP.back-.004, zc=zb-fd/2;
  for(let i=0;i<n;i++){ const x0=xa-i*(pw+gap), x1=x0-pw, mx=(x0+x1)/2;
    for(const sx of [x0-fw/2,x1+fw/2]){ box(fw,H,fd,wood,sx,H/2,zc,scene,BLOCK); box(fw+.02,.04,.12,wood,sx,.02,zb-.06,scene); }
    box(pw-2*fw,fw,fd,wood,mx,lift+fw/2,zc,scene); box(pw-2*fw,fw,fd,wood,mx,H-fw/2,zc,scene);
    box(pw-2*fw,ah,.01,back,mx,lift+fw+ah/2,zb-.006,scene);
    const geo=new THREE.PlaneGeometry(aw,ah), uv=geo.attributes.uv; for(let k=0;k<uv.count;k++) uv.setX(k,(i+uv.getX(k))/n);
    const m=new THREE.Mesh(geo,art); m.position.set(mx,lift+fw+ah/2,zc-.004); m.rotation.y=Math.PI; m.userData=pick; scene.add(m); pickables.push(m); }
  OB(xb,xa,ZP.back-.13,ZP.back);
  softLight(cx,1.5,ZP.back-1.4,3,3.6);
}

// ---- a stone dragon's head on the door wall, spouting into a tall pottery urn (front corner of the tea room)
const LADLE={};   // the urn's ladle, for whoever fetches the tea water (04b-tea-brew.js)
{ const wallX=-ZR.wallX-ZR.wallT/2, ux=wallX-.27, uz=16.72, H=.78, pick={type:'fountain'};
  const urnM=new THREE.MeshStandardMaterial({color:0x5a3e2c,roughness:.6}), glaze=new THREE.MeshStandardMaterial({color:0x2e3a34,roughness:.25});
  const urn=lathe([[0,0],[.12,0],[.18,.12],[.21,.36],[.2,.56],[.15,.7],[.13,.76],[.145,.78]],urnM,32); urn.position.set(ux,0,uz); urn.userData=pick; scene.add(urn); pickables.push(urn);
  const band=new THREE.Mesh(new THREE.CylinderGeometry(.212,.212,.08,32,1,true),glaze); band.position.set(ux,.5,uz); scene.add(band);
  const water=new THREE.Mesh(new THREE.CircleGeometry(.135,32),new THREE.MeshStandardMaterial({color:0x24403a,roughness:.04,metalness:.4})); water.rotation.x=-Math.PI/2; water.position.set(ux,H-.03,uz); scene.add(water);
  const ring=new THREE.Mesh(new THREE.RingGeometry(.02,.03,32),new THREE.MeshBasicMaterial({color:0xcfe6e0,transparent:true,opacity:.5,depthWrite:false})); ring.rotation.x=-Math.PI/2; ring.position.set(ux,H-.028,uz); scene.add(ring); ZL_DYN.push(ring);
  // the dragon's head (石龍頭), carved after a photograph of an old spring spout the owner sent: a long muzzle, bulging eyes, the mane swept back into the wall.
  // dragon-spout.bin (made by tools/make-dragon.py): faces, positions, then for each point its normal and how deep it lies in the folds
  const my=1.36, mx=wallX-.001, K=1.13;
  LATE.push((async()=>{ const b=await (await fetch('dragon-spout.bin')).arrayBuffer(), [n,m]=new Uint32Array(b,0,2), S=.3, I=new Uint16Array(b,8,m), P=new Int16Array(b,8+m*2,n*3), Q=new Int8Array(b,8+m*2+n*6,n*4), N=new Int8Array(n*3), C=new Float32Array(n*3);
    const top=new THREE.Color(0xc6b9a4), mid=new THREE.Color(0x85755f), low=new THREE.Color(0x2a231c), rust=new THREE.Color(0x94694c), wet=new THREE.Color(0x4b4030), k=new THREE.Color(), ss=THREE.MathUtils.smoothstep;
    for(let i=0;i<n;i++){ for(let j=0;j<3;j++) N[i*3+j]=Q[i*4+j]; const v=(Q[i*4+3]&255)/255, x=P[i*3]/32767*S, y=P[i*3+1]/32767*S, z=P[i*3+2]/32767*S, sp=Math.sin(x*310+z*190)*Math.sin(y*270-x*120)*Math.sin(z*330+y*90);
      if(v<.22) k.copy(top).lerp(mid,v/.22); else k.copy(mid).lerp(low,Math.min(1,(v-.22)/.4));
      k.lerp(rust,(.3+.3*sp)*ss(z,.2,.262)*ss(y,-.03,0)); k.lerp(wet,.75*ss(-y,.035+.012*sp,.07)*ss(z,.07,.13)); k.multiplyScalar(1+.12*sp).toArray(C,i*3); }   // iron stain on the nose, dark and wet round the lower jaw
    const g=new THREE.BufferGeometry(); g.setIndex(new THREE.BufferAttribute(I,1)); g.setAttribute('position',new THREE.BufferAttribute(P,3,true)); g.setAttribute('normal',new THREE.BufferAttribute(N,3,true)); g.setAttribute('color',new THREE.BufferAttribute(C,3));
    const head=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88})); head.scale.setScalar(S*K); head.position.set(mx,my,uz); head.rotation.y=-Math.PI/2;   // local +z faces into the room
    head.castShadow=head.receiveShadow=true; head.userData=pick; pickables.push(head); ZL_DYN.push(head); scene.add(head); renderer.shadowMap.needsUpdate=true; })().catch(e=>console.warn('dragon',e)));
  // the stream: along the floor of the mouth, over the lip, then straight down (齋主: 水流直的就好); it draws thinner as it falls, bright streaks running down it
  const sCan=ctex(512,64,(g,w,h)=>{ g.fillStyle='rgba(205,228,226,.34)'; g.fillRect(0,0,w,h); const R=rnd(41); for(let i=0;i<150;i++){ const x=R()*w, y=R()*h, l=30+R()*150, t=.6+R()*2; g.fillStyle=R()<.6?`rgba(255,255,255,${.16+R()*.4})`:`rgba(110,150,150,${.1+R()*.2})`; for(const o of [0,-w]){ g.beginPath(); g.ellipse(x+l/2+o,y,l/2,t,0,0,7); g.fill(); } } });
  sCan.wrapS=sCan.wrapT=THREE.RepeatWrapping; sCan.repeat.set(1.5,1);
  const V3=(o,y)=>new THREE.Vector3(mx-o*K,my+y*K,uz), curve=new THREE.CurvePath(), out=.237, bed=-.054; curve.add(new THREE.LineCurve3(V3(.1,bed),V3(.195,bed-.003))); curve.add(new THREE.QuadraticBezierCurve3(V3(.195,bed-.003),V3(out,bed-.005),V3(out,bed-.055))); curve.add(new THREE.LineCurve3(V3(out,bed-.055),V3(out,(H-.03-my)/K)));
  const sg=new THREE.TubeGeometry(curve,90,1,16,false), sp=sg.attributes.position, c0=new THREE.Vector3(), v0=new THREE.Vector3();
  for(let i=0;i<=90;i++){ const t=i/90; curve.getPointAt(t,c0); const f=THREE.MathUtils.smoothstep(t,.12,.45), w=.0175-.0095*f, d=.007+.0008*f; for(let j=0;j<=16;j++){ const q=i*17+j; v0.fromBufferAttribute(sp,q).sub(c0); const e=1+.07*f*Math.sin(t*46+j*1.2); v0.z*=w*e; v0.x*=d*e; v0.y*=d*e; v0.add(c0); sp.setXYZ(q,v0.x,v0.y,v0.z); } }
  const stream=new THREE.Mesh(sg,new THREE.MeshStandardMaterial({map:sCan,transparent:true,roughness:.08,depthWrite:false})); ring.position.x=mx-out*K; scene.add(stream); ZL_DYN.push(stream);
  // a bamboo ladle resting across the rim
  { const lad=new THREE.MeshStandardMaterial({color:0xc8b078,roughness:.75,side:THREE.DoubleSide}), node=new THREE.MeshStandardMaterial({color:0xa58c58,roughness:.8});
    const lg=new THREE.Group(); lg.position.set(ux,H+.007,uz); lg.rotation.y=Math.PI+.48; scene.add(lg); ZL_DYN.push(lg); Object.assign(LADLE,{g:lg,x:ux,y:H,z:uz,yaw:lg.rotation.y});   /* bamboo ladle (竹水杓): the cup over the water, the handle out over the rim to the right hand of whoever stands there */
    const hl=cylinder(.0055,.0065,.36,lad,.14,0,0,lg); hl.rotation.z=Math.PI/2;
    const cupG=lathe([[0,-.05],[.031,-.05],[.031,0],[.028,0],[.028,-.046],[0,-.046]],lad,20); cupG.position.set(-.07,.008,0); lg.add(cupG);
    for(const yy of [-.05,0]){ const rn=new THREE.Mesh(new THREE.TorusGeometry(.031,.002,6,20),node); rn.rotation.x=Math.PI/2; rn.position.set(-.07,yy+.008,0); lg.add(rn); }
    const joint=box(.012,.016,.012,node,-.036,0,0,lg); }
  OB(ux-.22,ux+.22,uz-.22,uz+.22);
  // sound: a soft trickle, louder as you come near
  let snd=null; addEventListener('pointerdown',()=>{ try{ if(!actx) actx=new (window.AudioContext||window.webkitAudioContext)(); }catch{} });
  ZL_ANIM.push(dt=>{ sCan.offset.x-=dt*1.7; const k=(ring.userData.k=((ring.userData.k||0)+dt*.9)%1); ring.scale.setScalar(1+k*4); ring.material.opacity=.5*(1-k);
    if(typeof actx==='undefined'||!actx) return;
    if(!snd){ try{ const n=actx.sampleRate*2, buf=actx.createBuffer(1,n,actx.sampleRate), dd=buf.getChannelData(0); let b=0; for(let i=0;i<n;i++){ dd[i]=(Math.random()*2-1)*.18; }   /* fine splash fizz */
        const sr=actx.sampleRate; for(let k=0;k<n/sr*130;k++){ const t0=Math.floor(Math.random()*(n-sr*.03)), f0=900+Math.random()*1900, len=Math.floor(sr*(.004+Math.random()*.012)), a0=.15+Math.random()*.45;   /* droplets and small bubbles plinking under the stream */
          for(let i=0;i<len;i++){ const t=i/sr; dd[(t0+i)%n]+=Math.sin(2*Math.PI*f0*(1+t*30)*t)*a0*Math.exp(-i/(len*.3)); } }
      const src=actx.createBufferSource(); src.buffer=buf; src.loop=true; const f=actx.createBiquadFilter(); f.type='highpass'; f.frequency.value=650; f.Q.value=.5; const g=actx.createGain(); g.gain.value=0; src.connect(f); f.connect(g); g.connect(actx.destination); src.start(); snd=g; }catch{ snd={gain:{value:0}}; } }
    const dist=Math.hypot(ME.x-ux,ME.z-uz), v=VIEW.mode==='plan'?0:.09*Math.max(0,1-dist/4.5)**2; if(snd.gain.setTargetAtTime) snd.gain.setTargetAtTime(v,actx.currentTime,.3); });
}

// ---- the study's censer, on the contemporary table
censer(ZP.modern.cx-.98,ZP.modern.h,ZP.modern.cz+.02);

// ---- the rainforest tank light: click to switch, shared with everyone in the room
// hand switches shared with everyone in the room (off until someone turns them on)
function swState(key){ let best=myDoors[key]?{o:myDoors[key][0],at:myDoors[key][1]}:null;
  for(const [,o] of others){ const r=o.p&&o.p.dr&&o.p.dr[key]; if(Array.isArray(r)&&r.length===2&&typeof r[1]==='number'&&(!best||r[1]>best.at)) best={o:!!r[0],at:r[1]}; }
  return best&&best.at>doorRule().since?best.o:false; }   // out again at lights-out and at getting-up, like every lamp (20b)
function flipSwitch(key,on,msg){ myDoors={...myDoors,[key]:[on?1:0,Date.now()]}; pushPresence(); toast(msg); }
function toggleFloorLamp(i){ const L=FLOOR_LAMPS[i]; if(L) flipSwitch(L.key,!L.fx.on,L.fx.on?'關掉立燈。':'打開立燈。'); }
ZL_ANIM.push(()=>{ let ch=false; for(const L of FLOOR_LAMPS){ const w=swState(L.key); if(L.fx.on!==w){ L.fx.on=w; ch=true; } } if(ch) applyLighting(); });
const VIV_STEPS=[0,0.35,0.7,1];
const VIV_NAMES=['關掉雨林燈管。','雨林燈管亮度：微亮（35%）。','雨林燈管亮度：中亮（70%）。','雨林燈管亮度：最亮（100%）。'];
function vivLevel(){ let best=myDoors.V?{v:Number(myDoors.V[0])||0,at:myDoors.V[1]}:null;
  for(const [,o] of others){ const r=o.p&&o.p.dr&&o.p.dr.V; if(Array.isArray(r)&&r.length===2&&typeof r[1]==='number'&&(!best||r[1]>best.at)) best={v:Number(r[0])||0,at:r[1]}; }
  const H=doorRule(); return best&&(best.at>H.since||!H.night)?Math.max(0,Math.min(1,best.v)):H.night?0:0.7; }   // dark from lights-out to getting-up, unless someone turns it on then
function toggleViv(){ const cur=VIV.level||0; const idx=VIV_STEPS.findIndex(s=>Math.abs(s-cur)<0.05); const next=(idx+1)%VIV_STEPS.length; const lv=VIV_STEPS[next]; myDoors={...myDoors,V:[lv,Date.now()]}; pushPresence(); toast(VIV_NAMES[next]); }
ZL_ANIM.push(()=>{ const want=vivLevel(); if(VIV.lights.length&&want!==VIV.level){ VIV.level=want; VIV.on=want>0; for(const f of VIV.lights){ f.on=want>0; f.light.intensity=f.power*want; } if(VIV.mat) VIV.mat.emissiveIntensity=want>0?(0.3+1.1*want):0; if(VIV.glow) for(const m of VIV.glow) m.emissiveIntensity=want*0.25; if(VIV.swLever) VIV.swLever.rotation.x=want>0?0:Math.PI*0.45; if(VIV.swLed) VIV.swLed.emissiveIntensity=want>0?(0.4+want*0.8):0; } });

// (inside 知了間, and every other room, the sky's fill steps back so the room's own lights carry it: 20b-light-plan.js)
// ---- rain in the courtyard, following Taipei's weather: streaks falling into the open court, splashes on the paving,
//      wet stone, the sound of it (muffled indoors), and thunder when there is a storm
{ const WX_CODE={0:['晴',0],1:['晴時多雲',0],2:['多雲',0],3:['陰',0],45:['霧',0],48:['霧',0],51:['毛毛雨',.18],53:['毛毛雨',.28],55:['毛毛雨',.38],56:['毛毛雨',.25],57:['毛毛雨',.38],
    61:['小雨',.35],63:['中雨',.62],65:['大雨',.92],66:['小雨',.35],67:['大雨',.9],80:['陣雨',.45],81:['陣雨',.72],82:['大陣雨',1],95:['雷雨',.9],96:['雷雨',.95],99:['雷雨',1]};
  const todayBase=$('#today').textContent;
  function setWeather(code,cloud,temp,precip){ const e=WX_CODE[code]||['',0]; let r=e[1]; if(!r&&precip>.1) r=.25;
    WX.target=r; WX.targetCloud=Math.max(r>0?.88:0,Math.min(1,(cloud||0)/100)*(code>=3?1:.75)); WX.thunder=code>=95; WX.label=e[0]||(r?'雨':''); WX.temp=temp; if(!WX.init){ WX.init=true; WX.rain=WX.target; WX.cloud=WX.targetCloud; updateSky(); }   /* the first reading applies at once; later changes drift in */
    WX.code=code; showToday(); }
  // the date line: Taipei's weather, temperature and wind (a hand-set weather shows as such)
  function showToday(){ const lab=WX_FORCE?((NTX&&NTX('wx.'+WX_FORCE))||WX.label):WX.label, temp=WX_FORCE?(live&&live.t):WX.temp;
    const w=(NTX?NTX('wx.windShow'):'風 {風速} m/s').replace('{風速}',WIND.speed<.5?'0':WIND.speed.toFixed(1));
    $('#today').textContent=todayBase+(lab?'・臺北'+lab+(Number.isFinite(temp)?' '+Math.round(temp)+'°':''):'')+'・'+w; }
  WX.show=showToday;
  let live=null, handAt=0, fedAt=-1e9;
  /* one weather for everybody in the room (07c-creatures.js): whoever runs the house says what Taipei's is, and hands on what somebody has set by
     hand. Setting it is open to all, the latest holds; what is kept in your own browser is only what you set yourself. */
  const hand=()=>[WX_FORCE||'',WIND.force||'',SKY_FORCE||'',handAt], KINDS=['clear','cloudy','rain','storm'], handed=f=>{ if(!Array.isArray(f)) return; const was=JSON.stringify(hand()), [w,v,s,t]=f; WX_FORCE=KINDS.includes(w)?w:null; WIND.force=WIND_PRESET[v]?v:null; SKY_FORCE=s==='day'||s==='night'?s:null; handAt=num(t); if(JSON.stringify(hand())===was) return; applyNow(); updateSky(); window.__hudTheme?.(); if(typeof bIsOpen==='function'&&bIsOpen()&&typeof bAt==='function'&&bAt()[0]==='sky') bRender(); };
  WX.byHand=()=>{ handAt=Date.now(); CRE.say('wx',{f:hand()}); };
  const read=()=>live?[live.c,live.cl,live.t,live.p,WIND.ls,WIND.lg,WIND.dir]:null, readIn=l=>{ if(!Array.isArray(l)||!l.every(v=>typeof v==='number'&&isFinite(v))||JSON.stringify(read())===JSON.stringify(l)) return; live={c:l[0],cl:l[1],t:l[2],p:l[3]}; WIND.ls=l[4]; WIND.lg=l[5]; WIND.dir=l[6]; WIND.live=true; applyNow(); };
  let told='', ledAt=0; WX.share={ get:full=>{ const o={f:hand(),l:read()}, j=JSON.stringify(o); if(!full&&j===told) return undefined; told=j; if(full) o.v=[WX.rain,WX.cloud,RAINY.level].map(v=>Math.round(v*1000)/1000); return o; },
    put:d=>{ const n=performance.now(); if(n-fedAt>12000) ledAt=Date.now(); fedAt=n; if(Array.isArray(d.f)&&(num(d.f[3])>=handAt||handAt<ledAt)) handed(d.f); if(d.l) readIn(d.l); else if(live) CRE.say('wx',{l:read()});
      if(Array.isArray(d.v)){ if(Math.abs(num(d.v[0])-WX.rain)>.12){ WX.rain=num(d.v[0]); updateSky(); } if(Math.abs(num(d.v[1])-WX.cloud)>.12){ WX.cloud=num(d.v[1]); updateSky(); } if(Math.abs(num(d.v[2])-RAINY.level)>.05) RAINY.level=num(d.v[2]); } },
    on:(d,from)=>{ if(d.b!=null) strike(num(d.b)); if(!from) return; if(d.f&&num(d.f[3])>=handAt) handed(d.f); if(d.l&&!CRE.led&&!live) readIn(d.l); } };
  function applyNow(){ const f=WX_FORCE; applyWind(); if(f==='storm') setWeather(95,100,NaN,5); else if(f==='rain') setWeather(63,100,NaN,2); else if(f==='clear') setWeather(0,0,NaN,0); else if(f==='cloudy') setWeather(3,100,NaN,0); else if(live) setWeather(live.c,live.cl,live.t,live.p); else showToday(); }
  async function fetchWeather(){ const h=location.hash, f=WX_FORCE||(h.includes('storm')?'storm':h.includes('rain')?'rain':h.includes('clear')?'clear':h.includes('cloudy')?'cloudy':null);
    if(f&&live===null) live=false;
    applyWind();
    if(f==='storm') setWeather(95,100,NaN,5); else if(f==='rain') setWeather(63,100,NaN,2); else if(f==='clear') setWeather(0,0,NaN,0); else if(f==='cloudy') setWeather(3,100,NaN,0);
    else if(live) setWeather(live.c,live.cl,live.t,live.p);
    applyWind(); if(CRE_READY()&&CRE.led&&live) return;   // told by whoever runs the house
    try{ const c=new AbortController(), t=setTimeout(()=>c.abort(),8000);
      const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude=25.0375&longitude=121.5637&current=temperature_2m,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_gusts_10m,wind_direction_10m&wind_speed_unit=ms&timezone=Asia%2FTaipei',{signal:c.signal}); clearTimeout(t);
      if(!r.ok) return; const j=await r.json(), k=j&&j.current; if(!k||CRE_READY()&&CRE.led&&live) return;
      live={c:+k.weather_code,cl:+k.cloud_cover,t:+k.temperature_2m,p:+k.precipitation||0};
      // wind: the service gives where it blows FROM (0 = north); the world has north at +x and east at +z
      if(Number.isFinite(+k.wind_speed_10m)){ WIND.ls=+k.wind_speed_10m; WIND.lg=Math.max(WIND.ls,+k.wind_gusts_10m||WIND.ls*1.6); const to=((+k.wind_direction_10m||0)+180)*Math.PI/180-Math.PI/4; WIND.dir=Math.atan2(Math.sin(to),Math.cos(to));   /* the game's +x is north-east */ WIND.live=true; }
      applyWind(); if(!f) setWeather(live.c,live.cl,live.t,live.p); else showToday(); }catch{} }
  WX.refresh=fetchWeather;
  fetchWeather(); setInterval(fetchWeather,600000); addEventListener('hashchange',fetchWeather);
  // streaks
  const N=2400, RECTS=[[-4.2,4.2,5.6,14.0],[15.4,23.8,5.6,14.0],[35.0,48.2,5.6,14.0],[48.2,53.1,-4.1,23.7]]   /* the open sky between the eaves */, TOP=11, LEN=.42, ri=new Uint8Array(N), pickRect=r=>{ const q=r(); return q<.4?0:q<.78?1:2; };
  const pos=new Float32Array(N*6), sp=new Float32Array(N), R=rnd(777);
  const reset=(i,any)=>{ const q=ri[i]=pickRect(R), [X0,X1,Z0,Z1]=RECTS[q], x=X0+R()*(X1-X0), z=Z0+R()*(Z1-Z0), y=any?R()*TOP:TOP+R()*2; pos[i*6]=x; pos[i*6+1]=y; pos[i*6+2]=z; sp[i]=8.5+R()*3.5; };
  for(let i=0;i<N;i++) reset(i,true);
  const rg=new THREE.BufferGeometry(); rg.setAttribute('position',new THREE.BufferAttribute(pos,3)); rg.boundingSphere=new THREE.Sphere(new THREE.Vector3(15,5,courtAxis),30);
  const rainM=new THREE.LineBasicMaterial({color:0xc9d3dc,transparent:true,opacity:.32,depthWrite:false});
  const rain=new THREE.LineSegments(rg,rainM); rain.visible=false; rain.frustumCulled=false; scene.add(rain); ZL_DYN.push(rain);
  // splashes: flecks on the paving that jump about
  const SN=260, spos=new Float32Array(SN*3), splashAt=(i,r)=>{ const [X0,X1,Z0,Z1]=RECTS[pickRect(r)]; spos[i*3]=X0+r()*(X1-X0); spos[i*3+2]=Z0+r()*(Z1-Z0); spos[i*3+1]=.03+r()*.05; }; for(let i=0;i<SN;i++) splashAt(i,R);
  const sg=new THREE.BufferGeometry(); sg.setAttribute('position',new THREE.BufferAttribute(spos,3)); sg.boundingSphere=rg.boundingSphere;
  const splash=new THREE.Points(sg,new THREE.PointsMaterial({color:0xdfe6ec,size:.09,sizeAttenuation:true,transparent:true,opacity:.38,depthWrite:false,map:textCanvas(32,32,(g,w,h)=>{ g.strokeStyle='#fff'; g.lineWidth=3; g.beginPath(); g.ellipse(16,16,12,6,0,0,Math.PI*2); g.stroke(); })})); splash.visible=false; splash.frustumCulled=false; scene.add(splash); ZL_DYN.push(splash);
  // wet paving
  const wetMats=[court.material,yard.material,FIRST.lawn&&FIRST.lawn.material,FIRST.pave&&FIRST.pave.material,FRONT.lawn&&FRONT.lawn.material].filter(m=>m&&m.color).map(m=>({m,c:m.color.clone(),r:m.roughness}));
  WX.fx=[rain,splash]; WX.wetMats=wetMats;   // 18r-rain.js
  // sound: a looped hiss, brighter outdoors, low and muffled under a roof
  let snd=null;
  function rainSound(){ if(snd||!actx||actx.state!=='running') return; const sr=actx.sampleRate, n=sr*3, buf=actx.createBuffer(1,n,sr), d=buf.getChannelData(0); let b=0;
    for(let i=0;i<n;i++){ const w=Math.random()*2-1; b=.6*b+.4*w; d[i]=(w*.55+b*.45)*(.8+.2*Math.sin(i/sr*2.1)); }
    for(let i=0;i<2000;i++){ const f=i/2000; d[n-2000+i]=d[n-2000+i]*(1-f)+d[i]*f; }
    const src=actx.createBufferSource(); src.buffer=buf; src.loop=true; const hp=actx.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=350; const lp=actx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=5000;
    const g=actx.createGain(); g.gain.value=0; src.connect(hp).connect(lp).connect(g).connect(actx.destination); src.start(); snd={g,lp}; }
  function strike(d){ flash=1; thunder(d); }
  function thunder(d){ try{ if(!actx||actx.state!=='running') return; const sr=actx.sampleRate, n=sr*4, buf=actx.createBuffer(1,n,sr), d=buf.getChannelData(0); let b=0;
      for(let i=0;i<n;i++){ b=.985*b+.015*(Math.random()*2-1); const t=i/sr; d[i]=b*9*Math.exp(-t*.9)*(1+.6*Math.sin(t*7)); }
      const src=actx.createBufferSource(); src.buffer=buf; const g=actx.createGain(); g.gain.value=.5; src.connect(g).connect(actx.destination); src.start(actx.currentTime+.6+d); }catch{} }
  const flashL=new THREE.HemisphereLight(0xdfe8ff,0x8090a8,0); scene.add(flashL); let flash=0, nextThunder=12+Math.random()*20, sunk=0;
  ZL_ANIM.push(dt=>{ WIND.off=Date.now()/1000-performance.now()/1000; const prevR=WX.rain, prevC=WX.cloud; WX.rain+=(WX.target-WX.rain)*Math.min(1,dt*.25); WX.cloud+=(WX.targetCloud-WX.cloud)*Math.min(1,dt*.25);
    if(Math.abs(WX.rain-WX.target)<.004) WX.rain=WX.target; if(Math.abs(WX.cloud-WX.targetCloud)<.004) WX.cloud=WX.targetCloud;
    sunk+=dt; if((prevR!==WX.rain||prevC!==WX.cloud)&&sunk>.5){ sunk=0; updateSky(); }
    const r=WX.rain, show=r>.01&&VIEW.mode!=='plan'; rain.visible=splash.visible=show;
    const wet=Math.min(1,r*1.6); for(const w of wetMats){ w.m.color.copy(w.c).multiplyScalar(1-.16*wet); w.m.roughness=w.r-(w.r-.42)*wet; }
    if(show){ const n=Math.floor(N*Math.min(1,.25+r*.85)); rg.setDrawRange(0,n*2); rainM.opacity=.2+.2*r;
      const sl=Math.min(.7,.03+windAt(performance.now()/1000)*.045), sx=Math.cos(WIND.dir)*sl, sz=Math.sin(WIND.dir)*sl;
      for(let i=0;i<n;i++){ const k=i*6, v=sp[i]*dt, Rc=RECTS[ri[i]]; pos[k+1]-=v; pos[k]+=sx*v; pos[k+2]+=sz*v; if(pos[k+1]<0||pos[k]<Rc[0]||pos[k]>Rc[1]||pos[k+2]<Rc[2]||pos[k+2]>Rc[3]) reset(i,false); pos[k+3]=pos[k]-sx*LEN; pos[k+4]=pos[k+1]+LEN; pos[k+5]=pos[k+2]-sz*LEN; }
      rg.attributes.position.needsUpdate=true;
      const m=Math.floor(SN*Math.min(1,.3+r)); sg.setDrawRange(0,m); for(let j=0;j<12;j++){ splashAt(Math.floor(Math.random()*m),Math.random); } sg.attributes.position.needsUpdate=true; }
    if(r>.01) rainSound();
    if(snd){ const zn=zoneOf(ME), out=zn==='C'||(zn==='F'&&ME.x>14.2&&ME.x<24.9&&ME.z>4.6&&ME.z<15)||ME.x>33.8&&!(Math.abs(ME.z-courtAxis)>5.2&&ME.x<46.8), near=Math.max(0,1-Math.max(0,Math.min(Math.hypot(ME.x,ME.z-courtAxis),Math.hypot(ME.x-20.4,ME.z-courtAxis))-5)/9), tg=VIEW.mode==='plan'?0:r*(out?.2:(.035+.05*near)*(window.__inZT&&window.__inZT(ME)?.45:1)), now=actx.currentTime;
      snd.g.gain.setTargetAtTime(tg,now,.4); snd.lp.frequency.setTargetAtTime(out?5200:900,now,.4); }
    if(WX.thunder&&r>.3&&!CRE.led){ nextThunder-=dt; if(nextThunder<=0){ nextThunder=25+Math.random()*50; CRE.say('wx',{b:Math.round(Math.random()*1500)/1000}); } }
    if(flash>0){ flash=Math.max(0,flash-dt*2.2); flashL.intensity=2.2*flash*(flash>.55||flash<.35?1:.25); } else if(flashL.intensity) flashL.intensity=0; }); }

// ---- the tea room's wall lanterns: antique-bronze, oval back plate, a scrolled arm curling over the top, and a six-sided
//      frosted-glass lantern flaring toward its roof, with a curled bracket and drop finial underneath
function lanternSconce(x,y,z,ry){ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=ry; scene.add(g);
  const br=new THREE.MeshStandardMaterial({color:0x6b5333,metalness:.55,roughness:.42});
  const glass=new THREE.MeshStandardMaterial({color:0xf3e2bc,emissive:0xffc77a,emissiveIntensity:.8,roughness:.5,side:THREE.DoubleSide}); LAMPS.push({f:{on:true},mat:glass});
  const tube=(pts,r=.007)=>{ const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),28,r,6),br); g.add(m); return m; };
  const plate=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.016,28),br); plate.rotation.x=Math.PI/2; plate.scale.set(1,1,1.9); plate.position.set(0,.02,.008); g.add(plate);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.05,.005,6,28),br); rim.scale.set(1,1.9,1); rim.position.set(0,.02,.017); g.add(rim);
  const cz=.2, s=[];   // scrolled arm: up off the plate, over in a curl, down onto the lantern's ring
  for(let i=0;i<=14;i++){ const a=Math.PI*1.75*i/14, r=.045*(1-i/18); s.push([0,.27+Math.sin(a)*r,.08-Math.cos(a)*r]); }
  tube([[0,.1,.02],[0,.2,.03],...s.reverse()]);
  tube([[0,.21,.06],[0,.26,.13],[0,.25,cz],[0,.215,cz]]);
  tube([[0,-.08,.02],[0,-.15,.05],[0,-.17,.12],[0,-.13,cz-.03],[0,-.105,cz]],.006);
  // lantern
  const gl=new THREE.Mesh(new THREE.CylinderGeometry(.085,.062,.17,6,1,true),glass); gl.position.set(0,.03,cz); g.add(gl);
  for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; tube([[Math.sin(a)*.064,-.055,cz+Math.cos(a)*.064],[Math.sin(a)*.087,.115,cz+Math.cos(a)*.087]],.005); }
  const ring=(r0,r1,h,yy)=>{ const m=new THREE.Mesh(new THREE.CylinderGeometry(r0,r1,h,6),br); m.position.set(0,yy,cz); g.add(m); return m; };
  ring(.092,.09,.012,.12); ring(.035,.112,.055,.152); ring(.026,.036,.03,.192); ring(.012,.02,.02,.215);
  const fin=new THREE.Mesh(new THREE.SphereGeometry(.013,10,8),br); fin.position.set(0,.232,cz); g.add(fin);
  ring(.066,.05,.02,-.062); ring(.045,.02,.03,-.085);
  const drop=new THREE.Mesh(new THREE.SphereGeometry(.016,10,8),br); drop.position.set(0,-.11,cz); g.add(drop);
  for(const sd of [-1,1]) tube([[sd*.05,-.06,cz],[sd*.075,-.09,cz],[sd*.07,-.12,cz],[sd*.05,-.115,cz]],.004);
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.018,10,8),new THREE.MeshBasicMaterial({color:0xffe2a8})); bulb.position.set(0,.02,cz); g.add(bulb);
  return g; }

// ---- wall sconces like the study's, where the light is thin: the hall's side walls either side of the octagonal windows,
//      and the tea room's front wall either side of the window
for(const sx of [-1,1]){ const x=sx*(ZR.wallX-ZR.wallT/2); sconce(x,2.05,23.05,sx>0?-Math.PI/2:Math.PI/2); softLight(x-sx*.35,2.0,19.9,1.4,4.6); }
for(const x of [-3.62,-6.3]) lanternSconce(x,2.05,ZP.front+.01,0); softLight(-4.95,2.0,ZP.front+.4,1.4,3.6);

// which room a point is in: inside 知了間 the hall, the washitsu (left) and the tea room (right) each count as their own
function roomOf(p){ const z=zoneOf(p); if(z!=='N'||p.z<15.6||p.z>ZP.back+.5) return z; return 'N'+(p.x>ZR.wallX?'L':p.x<-ZR.wallX?'R':'M'); }
// the contemporary table now sits close to the screen: its back chair is approached from the side
for(const st of SEATS) if(st.z>ZP.modern.cz+.5&&Math.abs(st.x-ZP.modern.cx)<.2) st.ap={x:st.x+.7,z:st.z};

// ---- the tea room's main light: one slim LED bar hung along the room, dark metal body, a warm strip of light underneath
{ const x=-4.8, y=2.85, z=19.8, L=2.6, pick={type:'teapendant'};
  const body=new THREE.MeshStandardMaterial({color:0x2a2622,metalness:.5,roughness:.45});
  const strip=new THREE.MeshStandardMaterial({color:0xfff4e4,emissive:0xffdcb0,emissiveIntensity:.9,roughness:.6}); LAMPS.push({f:{on:true},mat:strip});
  box(.045,.035,L,body,x,y,z,scene,pick); box(.03,.006,L-.04,strip,x,y-.02,z,scene,pick);
  for(const s of [-1,1]) cylinder(.0025,.0025,.75,M.ink,x,y+.39,z+s*(L/2-.25));
}

// ---- a second gramophone, on the low cabinet to the right of the tea room window; it plays the same record as the study's
let TEA_REC=null, TEA_PLATTER=null;
{ const x=-3.55, z=ZP.front+.24, g=new THREE.Group(); g.position.set(x,.9-.58,z); scene.add(g); const pick={type:'record'};
  const walnut=new THREE.MeshStandardMaterial({color:0x3b2416,roughness:.4}), brass=new THREE.MeshStandardMaterial({color:0xc29a4a,metalness:.85,roughness:.28,side:THREE.DoubleSide});
  box(.38,.15,.38,walnut,0,.655,0,g,pick); box(.4,.02,.4,walnut,0,.735,0,g,pick); box(.34,.1,.005,new THREE.MeshStandardMaterial({color:0x4a2e1c,roughness:.5}),0,.655,.191,g);
  const pl=new THREE.Group(); pl.position.set(0,.75,0); g.add(pl); ZL_DYN.push(pl);
  cylinder(.15,.15,.012,new THREE.MeshStandardMaterial({color:0x3a1f1a,roughness:.9}),0,0,0,pl);
  const disc=new THREE.Mesh(new THREE.CylinderGeometry(.145,.145,.005,40),new THREE.MeshStandardMaterial({color:0x111111,roughness:.3,metalness:.2})); disc.position.y=.009; pl.add(disc);
  const lab=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.006,24),new THREE.MeshStandardMaterial({color:0x3e5873,roughness:.7})); lab.position.y=.010; pl.add(lab);
  const crank=cylinder(.006,.006,.12,brass,.25,.65,.05,g); crank.rotation.z=Math.PI/2; box(.012,.07,.012,brass,.31,.62,.05,g);
  const neck=new THREE.CatmullRomCurve3([[.13,.74,-.13],[.13,.86,-.14],[.1,.98,-.1],[.04,1.06,.0],[-.04,1.1,.1]].map(p=>new THREE.Vector3(...p))); g.add(new THREE.Mesh(new THREE.TubeGeometry(neck,30,.018,10,false),brass));
  const arm=new THREE.CatmullRomCurve3([[.13,.76,-.13],[.08,.78,-.05],[.05,.775,.04]].map(p=>new THREE.Vector3(...p))); g.add(new THREE.Mesh(new THREE.TubeGeometry(arm,12,.007,8,false),brass));
  cylinder(.022,.022,.03,brass,.13,.755,-.13,g); box(.025,.02,.035,brass,.05,.77,.05,g);
  const prof=[]; for(let i=0;i<=24;i++){ const t=i/24; prof.push(new THREE.Vector2(.02+.22*Math.pow(t,2.6),t*.42)); }
  const horn=new THREE.Mesh(new THREE.LatheGeometry(prof,36),brass); horn.userData=pick; pickables.push(horn);
  const hornG=new THREE.Group(); hornG.position.set(-.04,1.1,.1); hornG.add(horn); g.add(hornG); hornG.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(-.3,.5,.8).normalize());
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.24,.006,8,48),brass); rim.position.y=.42; rim.rotation.x=Math.PI/2; horn.add(rim);
  TEA_REC={x,z}; TEA_PLATTER=pl; }

// ---- a potted banana (芭蕉) in the back-left corner of the tea room: a clump of four pseudostems, fibrous brown at the
//      foot and green above, carrying broad oblong leaves on short stalks that spiral up the stems and arch outward
{ const x=-3.02, z=ZP.back-.42, pick={type:'banana'}, bg=new THREE.Group(); bg.position.set(x,0,z); scene.add(bg);
  const pot=lathe([[0,0],[.15,0],[.16,.02],[.19,.34],[.2,.36]],new THREE.MeshStandardMaterial({color:0x1d1c1b,roughness:.5}),32); pot.userData=pick; bg.add(pot); pickables.push(pot);
  const soil=new THREE.Mesh(new THREE.CircleGeometry(.185,28),new THREE.MeshStandardMaterial({color:0x3a2e22,roughness:1})); soil.rotation.x=-Math.PI/2; soil.position.set(0,.34,0); bg.add(soil);
  const barkTex=ctex(64,256,(g,w,h)=>{ g.fillStyle='#7a5c3c'; g.fillRect(0,0,w,h); const R0=rnd(5);
    for(let i=0;i<90;i++){ g.strokeStyle=`rgba(${60+R0()*80|0},${40+R0()*50|0},${25+R0()*30|0},.7)`; g.lineWidth=1+R0()*3; const xx=R0()*w, y0=R0()*h; g.beginPath(); g.moveTo(xx,y0); g.lineTo(xx+(R0()-.5)*6,y0+30+R0()*80); g.stroke(); }
    g.fillStyle='rgba(190,160,110,.25)'; for(let i=0;i<14;i++) g.fillRect(R0()*w,R0()*h,2+R0()*6,20+R0()*40); });
  const barkM=new THREE.MeshStandardMaterial({map:barkTex,roughness:.95}), stemM=new THREE.MeshStandardMaterial({color:0x6e8a3a,roughness:.65}), stalkM=new THREE.MeshStandardMaterial({color:0x7d9a45,roughness:.6});
  const mkLeafTex=(base,vein)=>ctex(128,512,(g,w,h)=>{ g.clearRect(0,0,w,h); g.fillStyle=base; g.beginPath(); g.moveTo(w/2,0);   /* blunt rounded tip (top), broadest a third down, easing in to a rounded base */
      g.quadraticCurveTo(w*.62,h*.005,w*.82,h*.04); g.bezierCurveTo(w*1.0,h*.12,w*1.0,h*.55,w*.9,h*.8); g.quadraticCurveTo(w*.78,h*.97,w/2,h); g.quadraticCurveTo(w*.22,h*.97,w*.1,h*.8); g.bezierCurveTo(w*0,h*.55,w*0,h*.12,w*.18,h*.04); g.quadraticCurveTo(w*.38,h*.005,w/2,0); g.fill();
      const gr=g.createLinearGradient(0,0,w,0); gr.addColorStop(0,'rgba(0,0,0,.18)'); gr.addColorStop(.45,'rgba(255,255,220,.08)'); gr.addColorStop(.55,'rgba(255,255,220,.08)'); gr.addColorStop(1,'rgba(0,0,0,.18)');
      g.globalCompositeOperation='source-atop'; g.fillStyle=gr; g.fillRect(0,0,w,h);
      g.strokeStyle='rgba(20,50,20,.28)'; g.lineWidth=1; for(let y=6;y<h-6;y+=5){ g.beginPath(); g.moveTo(w/2,y); g.quadraticCurveTo(w*.3,y+10,2,y+26); g.moveTo(w/2,y); g.quadraticCurveTo(w*.7,y+10,w-2,y+26); g.stroke(); }
      g.strokeStyle=vein; g.lineWidth=5; g.beginPath(); g.moveTo(w/2,0); g.lineTo(w/2,h*.97); g.stroke();
      g.globalCompositeOperation='destination-out'; g.lineWidth=2; for(const [y,sd] of [[220,1],[300,-1],[380,1]]){ g.beginPath(); g.moveTo(w/2+sd*7,y); g.quadraticCurveTo(w/2+sd*30,y+8,sd>0?w:0,y+26); g.stroke(); } g.globalCompositeOperation='source-over'; });
  const leafMs=[mkLeafTex('#4f9a3c','rgba(215,232,160,.75)'),mkLeafTex('#3f8432','rgba(200,225,150,.7)'),mkLeafTex('#5aa443','rgba(225,240,170,.75)')].map(t=>new THREE.MeshStandardMaterial({map:t,alphaTest:.5,side:THREE.DoubleSide,roughness:.45}));
  const R=rnd(23), up=new THREE.Vector3(0,1,0), base=.34;
  const aim=Math.atan2(-1,-1.15);   // lean the plant out of the corner, toward the room
  const stems=[[.03,.02,1.5,.065,10],[-.07,.05,1.2,.055,8],[.06,-.07,.95,.05,6],[-.04,-.06,.65,.045,5]], leaves=[];
  for(const [dx,dz,h,r,nL] of stems){
    const lean=.06+Math.hypot(dx,dz)*.6, la=Math.atan2(dx,dz)*.4+aim*.6;
    const top=new THREE.Vector3(dx+Math.sin(la)*lean*h,base+h,dz+Math.cos(la)*lean*h), foot=new THREE.Vector3(dx,base,dz);
    const dir=top.clone().sub(foot), len=dir.length(); dir.normalize(); const q=new THREE.Quaternion().setFromUnitVectors(up,dir);
    const barkH=len*.45, low=new THREE.Mesh(new THREE.CylinderGeometry(r*.9,r*1.25,barkH,10),barkM); low.position.copy(foot).addScaledVector(dir,barkH/2); low.quaternion.copy(q); low.userData=pick; bg.add(low); pickables.push(low);
    const hi=new THREE.Mesh(new THREE.CylinderGeometry(r*.55,r*.9,len-barkH,10),stemM); hi.position.copy(foot).addScaledVector(dir,barkH+(len-barkH)/2); hi.quaternion.copy(q); bg.add(hi);
    for(let i=0;i<nL;i++){ const t=.42+.58*(i+.5)/nL, at=foot.clone().addScaledVector(dir,len*t);
      const a=aim+(i*2.4+R()*.7)%(Math.PI*2.2)-1.25+(dx<0?-.3:.3);   // spiral round, but mostly facing the room
      const tilt=.28+(1-t)*.6+R()*.18, stalk=.08+R()*.1, L=.62+R()*.25+(t>.9?-.08:0), W=L*(.44+R()*.06);
      const sx=Math.sin(a)*Math.sin(tilt), sy=Math.cos(tilt), sz=Math.cos(a)*Math.sin(tilt);
      const st=new THREE.Mesh(new THREE.CylinderGeometry(.007,.012,stalk,6),stalkM); st.position.set(at.x+sx*stalk/2,at.y+sy*stalk/2,at.z+sz*stalk/2); st.quaternion.setFromUnitVectors(up,new THREE.Vector3(sx,sy,sz)); bg.add(st);
      const geo=new THREE.PlaneGeometry(W,L,4,12); geo.translate(0,L/2,0);
      const p=geo.attributes.position; for(let k=0;k<p.count;k++){ const tt=p.getY(k)/L, xx=p.getX(k); p.setZ(k,.22*tt*tt*(.7+tilt*.4)-Math.abs(xx)*.12-.04*Math.sin(tt*9)*Math.sign(xx)*.2); } geo.computeVertexNormals();
      const lf=new THREE.Mesh(geo,leafMs[(i+nL)%3]); lf.position.set(at.x+sx*stalk,at.y+sy*stalk,at.z+sz*stalk); lf.rotation.order='YXZ'; lf.rotation.y=a; lf.rotation.x=tilt; lf.rotation.z=(R()-.5)*.4;
      lf.userData=pick; bg.add(lf); pickables.push(lf); leaves.push(lf); } }
  // 3D physics collision-resolution solver for potted banana: pot rigid-body separation + per-vertex leaf collision vs partition/back wall/screen
  bg.updateMatrixWorld(true);
  const wallXMax=-ZR.wallX-ZR.wallT/2-.03, wallZMax=ZP.back-.06;
  if(bg.position.x+.26>wallXMax) bg.position.x=wallXMax-.26;
  if(bg.position.z+.26>wallZMax) bg.position.z=wallZMax-.26;
  bg.updateMatrixWorld(true);
  const vW=new THREE.Vector3(), inv=new THREE.Matrix4();
  for(const lf of leaves){ const pos=lf.geometry.attributes.position; inv.copy(lf.matrixWorld).invert(); let hit=false;
    for(let k=0;k<pos.count;k++){ vW.fromBufferAttribute(pos,k).applyMatrix4(lf.matrixWorld);
      if(vW.x>wallXMax){ vW.x=wallXMax; hit=true; }
      if(vW.z>wallZMax){ vW.z=wallZMax; hit=true; }
      if(hit){ vW.applyMatrix4(inv); pos.setXYZ(k,vW.x,vW.y,vW.z); } }
    if(hit){ pos.needsUpdate=true; lf.geometry.computeVertexNormals(); } }
  OB(bg.position.x-.25,bg.position.x+.25,bg.position.z-.25,bg.position.z+.25);
}

// ---- the palm-leaf fan by the gongfu brazier: click to fan the coals (they brighten, crackle, then settle)
var FAN={t:9,boost:0};
function fanFire(){ FAN.t=0; FAN.boost=1; try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); actx.resume(); }catch{} crackle(2.2); for(let i=0;i<5;i++) noiseBurst(.22,500,.7,.035,i*.45); toast('拿起葵扇，對著爐口搧了幾下，炭火亮了起來。'); }
ZL_ANIM.push(dt=>{ FAN.t+=dt; FAN.boost=Math.max(0,FAN.boost-dt*.12);
  if(GF_FAN&&!FAN.held){ const on=FAN.t<2.4; GF_FAN.rotation.x=on?.55+Math.sin(FAN.t*Math.PI*4.2)*.45:0; GF_FAN.position.y=on?.36:.3; GF_FAN.rotation.z=on?-.4:0; } });

// the panels, steps and effects of brewing at the three tables: 04b-tea-brew.js
var myMD=null;

// ---- drinking: a cup is three sips. Each sip lifts the cup from the table to the drinker's lips, tips it, and sets it
//      back where it was, a little emptier; the third leaves it empty on the table. Tea at the three tea tables and
//      coffee in 學鳩齋 alike. Shared, so others see your cup rise and go down.
//      A tea cup is never without a hand: the hand goes to it first (SIP.take), then the two go up together, and it is let go
//      only when it stands again (SIP.down). sipHand() gives the hand, for teaTools in 04b-tea-brew.js.
var mySip=null, myCoffeeAt=0;
const SIP_T=3.0, SIP={take:.55,up:1.35,tip:1.5,end:2.45,down:3.2,off:3.8}, sipTime=c=>c.type==='coffee'?SIP_T:SIP.off;
const LIQ={ tea:TW.sips(.031,.036), md:TW.sips(.0325,.043), ir:TW.sips(.033,.04) };
const SIP_TEXT={ tea:[t=>`第一口：${t}，先聞香，再小口啜。`,t=>'第二口：茶湯溫了，回甘慢慢出來。',t=>'最後一口：杯底留香，把杯子放回桌上。'],
  coffee:[t=>`第一口：${t}還燙，小口啜。`,t=>'第二口：溫度剛好，香氣出來了。',t=>'最後一口：杯子空了，放回碟上。'] };
// the cup in front of seat si right now: {g, liq, type, key, name}
function cupOf(si,mine){ if(si<0) return null; if(!SEATS[si]) return null;
  const T=teaSetOfSeat(si); if(T){ const {s,el,on}=teaNow(T); if(!on||el<teaServe(T,s)) return null; const g=T.cup(T.seats.indexOf(si)); return g?{g,liq:g.userData.tea,type:T.field==='gf'?'tea':T.field,key:T.field+s.at,name:TEAS[s.t][0]}:null; }
  if(mine&&myDrink>=0&&myCup.visible) return {g:myCup,type:'coffee',key:'cf'+myCoffeeAt,name:DRINKS[myDrink][0],tea:!!DRINKS[myDrink][4]};
  return null; }
// my cup: the one before my seat, or the drink I carry (standing, or on a seat with no table for it): it can be drunk anywhere
function myCupNow(){ return cupOf(ME.seat,true)||(myDrink>=0&&DRINKS[myDrink]?{g:myCup,type:'coffee',key:'cf'+myCoffeeAt,name:DRINKS[myDrink][0],tea:!!DRINKS[myDrink][4]}:null); }
function sipsLeft(c){ return mySip&&mySip.k===c.key?mySip.l:3; }
function takeSip(){ const c=myCupNow(); if(!c){ toast(ME.seat<0?'先坐下或點杯咖啡。':'面前還沒有茶。'); return; }
  const left=sipsLeft(c); if(left<=0){ if(tickSips.more){ wakeSound(); startTea(tickSips.more,true); } else toast('杯子已經空了。'); return; } if(mySip&&mySip.k===c.key&&(Date.now()-mySip.a)/1000<sipTime(c)) return;
  mySip={k:c.key,l:left-1,a:Date.now(),s:ME.seat}; pushPresence(true);
  const txt=SIP_TEXT[c.type==='coffee'&&!c.tea?'coffee':'tea'][3-left]; setTimeout(()=>toast(left===1&&c.g===myCup&&!myCup.visible?'最後一口：杯子空了。':txt(c.name),4500),900); if(left===3) setTimeout(()=>FOOD.fx(c.type==='coffee'&&!c.tea?['energy']:['energy','warm'],c.name),2400);
  try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); actx.resume(); }catch{} const tea=c.type!=='coffee'; noiseBurst(.45,650,.9,.03,tea?SIP.tip+.15:1.1); noiseBurst(.04,3400,9,.06,tea?SIP.down-.03:SIP_T-.08); }
const _sv=new THREE.Vector3(), _sq=new THREE.Quaternion(), _sa=new THREE.Vector3(), sEase=x=>{ x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x); };
const sipUp=t=>t<SIP.end?sEase((t-SIP.take)/(SIP.up-SIP.take)):1-sEase((t-SIP.end)/(SIP.down-SIP.end));   // 0 on the table, 1 at the lips
function fillCup(c,level){ const L=LIQ[c.type], liq=c.liq; if(!liq) return; if(level<=0) liq.visible=false; else { const i=3-level; liq.position.y=L.y[i]; liq.scale.setScalar(L.s[i]); } }
const CUP_OUT=new Set();   // cups that are not as they were laid
function cupHome(g){ if(g.userData.rest) g.position.copy(g.userData.rest); g.quaternion.identity(); CUP_OUT.delete(g); }
// t seconds into a sip; fp: seen from within, the cup comes up before the eyes and not to the lips of a figure
function poseCup(c,st,t,level,fp){ const g=c.g; if(c.type==='coffee') return;   // that one goes up in the hand (HAND.setCup)
  if(!g.userData.rest) g.userData.rest=g.position.clone(); const R=g.userData.rest; fillCup(c,level); if(t<0||t>=SIP.off){ cupHome(g); return; } CUP_OUT.add(g);
  const k=sipUp(t), bump=sEase((t-SIP.up)/.45)*(1-sEase((t-SIP.end+.35)/.4)), fx=-Math.sin(st.yaw), fz=-Math.cos(st.yaw), rx=-fz, rz=fx;
  if(fp){ const eye=(SEAT_KIND[st.kind]||{eye:1.1}).eye; _sv.set(st.x+fx*.25+rx*.03,eye-.14,st.z+fz*.25+rz*.03); }
  else { const P=seatPlace(st); const z=.139+.014*bump; _sv.set(P.x+fx*z,P.y+1.47+.035*bump,P.z+fz*z); }   // its rim at the lips of a seated figure (LIP in figure.js), upright and tipped
  g.position.lerpVectors(R,_sv,k); g.position.y+=.05*Math.sin(Math.PI*k)*(1-k); _sa.set(rx,0,rz); g.quaternion.setFromAxisAngle(_sa,.8*bump); }
// the hand of whoever is drinking, for the figure g: over the rim while the cup stands, round its side on the way up
const SIP_GRIP=new Map();
function sipHand(g,seat,c,t){ if(t<0||t>=SIP.off) return null; let G=SIP_GRIP.get(c.g); if(!G){ const r=c.type==='tea'?.031:c.type==='md'?.0325:.033, h=c.type==='tea'?.036:c.type==='md'?.043:.04; SIP_GRIP.set(c.g,G=[TEA.grips.rim(c.g,r,h),TEA.grips.sip(c.g,h*.5)]); }
  const yaw=SEATS[seat].yaw, k=sEase(t/SIP.take)*(1-sEase((t-SIP.down)/(SIP.off-SIP.down))), u=sEase(sipUp(t)*1.5); g.updateWorldMatrix(true,false); const L=[TEA.gripAt(G[0],1,yaw,g,k)]; if(u>0) L.push(TEA.gripAt(G[1],1,yaw,g,u)); return L; }
// how far into a sip somebody at seat si is, and how much is left: sp as shared
const sipOf=(sp,c)=>{ const on=sp&&sp.k===c.key; return {t:on?(Date.now()-(+sp.a||0))/1000:-1,left:on?Math.max(0,Math.min(3,+sp.l||0)):3}; };
const sipLevel=(c,s)=>s.t>=0&&s.t<(c.type==='coffee'?1.5:2)?Math.min(3,s.left+1):s.left;
// from tickTea, before the figures are posed, so that cup and hand move together
function sipCups(){ const done=new Set(), c=cupOf(ME.seat,true), put=(c,si,sp,fp)=>{ const s=sipOf(sp,c); poseCup(c,SEATS[si],s.t,sipLevel(c,s),fp); done.add(c.g); };
  if(c) put(c,ME.seat,mySip,!VIEW.thirdPerson);
  for(const [,o] of others){ const p=o.p||{}; if(typeof p.s!=='number'||p.s<0) continue; const oc=cupOf(p.s,false); if(oc&&!done.has(oc.g)) put(oc,p.s,p.sp,false); }
  for(const g of CUP_OUT) if(!done.has(g)) cupHome(g); }   // left in the middle of a sip
let sipHtml='';
function tickSips(){ window.__teaCups?.(); const c=myCupNow();
  // the bar at the bottom left
  const bar=$('#drink'), show=!!c; if(bar.classList.contains('hide')===show) bar.classList.toggle('hide',!show);
  const left=c?sipsLeft(c):-1, label=c?(c.type==='coffee'&&!c.tea?'☕ ':'🍵 ')+c.name+'　'+(left>0?'●'.repeat(left)+'○'.repeat(3-left):'已喝完'):'';
  const nm=$('#dname'); if(nm.textContent!==label) nm.textContent=label;   // setDrink() writes here too
  // an empty cup: the next pot from the same leaves, as long as they have one in them
  const set=c&&left<=0?teaSetOfSeat(ME.seat):null, pot=set&&teaNow(set).s, more=!!pot&&pot.n<TEA_BREWS, word=more?teaWord('tea.again.go',{...pot,n:pot.n+1}):''; tickSips.more=more?set:null;
  const sb=$('#dsip'), sv=!!c&&left>0||more; if(sb&&sb.dataset.w!==word){ sipHtml=sipHtml||sb.innerHTML; sb.dataset.w=word; sb.innerHTML=sipHtml; if(word) sb.lastChild.textContent=word; } if(sb&&sb.classList.contains('hide')===sv) sb.classList.toggle('hide',!sv);
  const fb=$('#dfin'), fv=myDrink>=0; if(fb&&fb.classList.contains('hide')===fv) fb.classList.toggle('hide',!fv); }

// {% endraw %}

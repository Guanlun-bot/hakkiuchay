// {% raw %}
/* ================= 曆：農曆、二十四節氣 =================
   Both from tables, good for 2026–2046. The browser's own Chinese calendar is a day off when the new moon falls close to
   midnight (it puts 春節 of 2027 on 7 February; it is the 6th), so it is asked only outside these years. The tables were
   worked out from the moon and the sun (new moons, the sun's longitude) in Taipei time, and agree with the 中央氣象署 calendar.
     LUNAR  first day of the lunar year (MMDD), the months in turn (1 = 30 days, 0 = 29), the month that has a 閏 after it (0: none)
     JQ     for each year the 24 terms from 小寒: how many days after JQ_BASE
   Days are counted as whole numbers (dayNum) so that nothing depends on the clock of the visitor's computer. */
const dayNum=d=>Math.round(Date.parse(d+'T00:00:00Z')/864e5), dayStr=n=>new Date(n*864e5).toISOString().slice(0,10);
const LUNAR=Object.fromEntries('2026:0217:101001001110:0 2027:0206:110100100110:0 2028:0126:1110100100110:5 2029:0213:110101010011:0 2030:0203:010110101010:0 2031:0123:0110101101010:3 2032:0211:100101101101:0 2033:0131:0100101011101:11 2034:0219:010010101101:0 2035:0208:101001001101:0 2036:0128:1101001001011:6 2037:0215:110100100101:0 2038:0204:110101010010:0 2039:0124:1101101010100:5 2040:0212:101101011010:0 2041:0201:010101101101:0 2042:0122:0100101011011:2 2043:0210:010010011011:0 2044:0130:1010010010111:7 2045:0217:101001001011:0 2046:0206:101010100101:0'.split(' ').map(s=>{ const [y,f,m,l]=s.split(':'); return [y,{at:dayNum(`${y}-${f.slice(0,2)}-${f.slice(2)}`),m,leap:+l}]; }));
// the lunar date of a day: {y,m,d,leap}
function lunarOf(n){ let y=+dayStr(n).slice(0,4); if(LUNAR[y]&&n<LUNAR[y].at) y--; const L=LUNAR[y];
  if(L){ let k=n-L.at, m=1, leap=false; for(const c of L.m){ const len=c==='1'?30:29; if(k<len) return {y,m,d:k+1,leap}; k-=len; if(m===L.leap&&!leap) leap=true; else { m++; leap=false; } } }
  const o={y,m:0,d:0,leap:false}; try{ for(const p of new Intl.DateTimeFormat('en-u-ca-chinese',{timeZone:'UTC',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date(n*864e5))){ if(p.type==='month'){ o.leap=/bis/i.test(p.value); o.m=parseInt(p.value,10)||0; } if(p.type==='day') o.d=+p.value||0; if(p.type==='relatedYear') o.y=+p.value||y; } }catch{} return o; }
// 丙午 …, and 初一 … 三十
const ganzhi=y=>'甲乙丙丁戊己庚辛壬癸'[(y+6)%10]+'子丑寅卯辰巳午未申酉戌亥'[(y+8)%12];
const lunarDay=d=>{ const c='〇一二三四五六七八九十'; return !d?'':d<=10?'初'+c[d]:d<20?'十'+c[d-10]:d===20?'二十':d<30?'廿'+c[d-20]:'三十'; }, lunarMonth=l=>(l.leap?'閏':'')+(['','正','二','三','四','五','六','七','八','九','十','冬','臘'][l.m]||'')+'月';
const JQ_N='小寒 大寒 立春 雨水 驚蟄 春分 清明 穀雨 立夏 小滿 芒種 夏至 小暑 大暑 立秋 處暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至'.split(' '), JQ_BASE=[5,20,3,18,5,20,4,19,5,20,5,21,6,22,7,22,7,22,7,23,7,21,6,21], JQ={2026:'001000110100110101100111',2027:'001111111110111111100111',2028:'101100000000000000100100',2029:'000000010100100101100110',2030:'001000110100110101100111',2031:'001111111110111111100111',2032:'101100000000000000100100',2033:'000000010100100101100110',2034:'001000110100110101100111',2035:'001111110110110111100111',2036:'101100000000000000100100',2037:'000000010100100101100110',2038:'001000110100110101100111',2039:'001111110110110111100111',2040:'101100000000000000100100',2041:'000000010000100100100110',2042:'001000010100110101100111',2043:'001111110110110111100111',2044:'101100000000000000000100',2045:'000000000000100100100110',2046:'001000010100100101100111'};
// the day term i of a year begins (the pattern comes back every four years, near enough, beyond the table)
function jqDay(y,i){ let t=y; while(!JQ[t]) t+=t>2046?-4:4; return dayNum(`${y}-${String((i>>1)+1).padStart(2,'0')}-${String(JQ_BASE[i]+ +JQ[t][i]).padStart(2,'0')}`); }
// the term a day falls in, and any number of terms before or after it: {i, y, n: its name, at: its first day}
const jqAt=(y,i)=>{ y+=Math.floor(i/24); i=((i%24)+24)%24; return {y,i,n:JQ_N[i],at:jqDay(y,i)}; };
function jqOf(n){ const y=+dayStr(n).slice(0,4); let i=23; while(i>=0&&jqDay(y,i)>n) i--; return jqAt(y,i); }
// {% endraw %}

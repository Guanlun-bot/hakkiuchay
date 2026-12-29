// {% raw %}
/* ================= 選單「近況」：鎮上的事、節氣養生、最近的節日、宅裡、剛才的事 =================
   Everything here goes by the date in Taipei, so everybody reads the same. Words in the back office (vr.yml):
     town   鎮上的事, one entry each. `when`: empty (any day), or words with a space between, any of which will do:
              12-01..02-28   every year between these days      2027-03-01..2027-03-31   that year only (one day: no ..)
              農1-3..1-7      the same by the lunar calendar     週三                      that day of the week
     jieqi  the 24 terms: sky (what 斗安 is like now), live 起居, eat 飲食          fests  what happens on a festival, by its name
   The dates of the festivals are in npc fest.solar and fest.lunar (festOf, 17-steward.js); of the terms in 15c-almanac.js. */
const TOWN=(Array.isArray(VRD.town)?VRD.town:[]).filter(t=>t&&t.title&&t.body), JIEQI=Object.fromEntries((Array.isArray(VRD.jieqi)?VRD.jieqi:[]).filter(q=>q&&q.name).map(q=>[q.name,q])), FESTS=(Array.isArray(VRD.fests)?VRD.fests:[]).filter(f=>f&&f.name);
const today=()=>dayNum(taipeiNow().day), dayText=n=>{ const [,m,d]=dayStr(n).split('-'); return HF('h.nw.day',{月:+m,日:+d},0); }, dayAway=k=>k?HF('h.nw.day',{天:k},1):HT2('h.nw.fest',1);
// does one word of `when` hold on day n: 0 no, otherwise how many days it goes on for (a day of the week: 7)
function townOn(w,n){ let m=/^(?:週|星期)([日天一二三四五六])$/.exec(w); if(m) return '日一二三四五六'.indexOf(m[1].replace('天','日'))===((n+4)%7)?7:0;   // day 0 was a Thursday
  m=/^(\d{4}-\d\d-\d\d)(?:\.\.(\d{4}-\d\d-\d\d))?$/.exec(w); if(m){ const a=dayNum(m[1]), b=m[2]?dayNum(m[2]):a; return n>=a&&n<=b?b-a+1:0; }
  m=/^(農?)(\d{1,2})-(\d{1,2})(?:\.\.(\d{1,2})-(\d{1,2}))?$/.exec(w); if(!m) return 0;
  const a=m[2]*31+ +m[3], b=m[4]?m[4]*31+ +m[5]:a, l=m[1]?lunarOf(n):null, s=dayStr(n).split('-'), t=l?l.m*31+l.d:s[1]*31+ +s[2];
  if(l&&l.leap) return 0; return (a<=b?t>=a&&t<=b:t>=a||t<=b)?(b-a+372)%372+1:0; }
// four for a day: up to two that belong to these very days, one of its weekday, and the rest in turn, each once before the first comes back
const TOWN_MIX=TOWN.map((t,i)=>[(i*37+11)%101,i,t]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]);
function townOf(n){ const near=[], week=[], rest=[]; for(const t of TOWN_MIX){ const ws=String(t.when||'').trim().split(/\s+/).filter(Boolean); if(!ws.length){ rest.push(t); continue; }
    const hit=ws.map(w=>[w,townOn(w,n)]).find(x=>x[1]); if(!hit) continue; (/^(週|星期)/.test(hit[0])?week:hit[1]<=20?near:rest).push(t); }
  const turn=(L,k,at)=>Array.from({length:Math.max(0,Math.min(k,L.length))},(_,j)=>L[(at+j)%L.length]), out=[...turn(near,2,n),...turn(week,1,Math.floor(n/7))], k=4-out.length, h=rest.length>>1;
  return [...new Set([...out,...turn(rest,Math.min(2,k),n*2),...turn(rest,k-2,n*2+h)])]; }   // two a day go round; what is still wanting comes from half way on
const festNote=x=>FESTS.find(f=>x.startsWith(f.name));
// the next festivals, today's too: [days from now, name]
function festNext(max=5,days=60){ const out=[]; for(let k=0;k<=days&&out.length<max;k++) for(const x of festOf(k)) out.push([k,x]); return out.slice(0,max); }
{ const st=document.createElement('style'); st.textContent=`.bp .nv.two .go{align-items:baseline}.bp .nv.two .go b{flex:1;min-width:0;line-height:1.5}.bp .nv.two .go span.v{flex:none}.bp .rd p{line-height:1.95;font-size:16px;margin:0 0 14px}.bp .rd p.meta{font-size:13.5px;margin-bottom:10px}.bp .rd h4{margin-top:22px}`; document.head.append(st); }
const two=(g,name,val,page,arg)=>nav(g,name,val,page,arg).classList.add('two');
// something to read: a line of small print, then the words
const readOut=(pane,meta,parts,foot)=>{ const d=para(pane,`${meta?`<p class="meta">${esc(meta)}</p>`:''}${parts.filter(p=>p[1]).map(([h,t])=>(h?`<h4>${esc(h)}</h4>`:'')+String(t).split(/\n+/).map(l=>`<p>${esc(l)}</p>`).join('')).join('')}${foot?`<p class="meta">${esc(foot)}</p>`:''}`); d.className='rd'; return d; };

PANES.news=pane=>{ const n=today(), T=taipeiNow(), Lb=L8('h.r.labels'), on=online(), seen=(VIS.day===T.day?VIS.names:[]).filter(x=>!on.includes(x));
  if(TOWN.length){ const g=grp(pane,HT2('h.nw.town')); for(const t of townOf(n)) two(g,t.title,t.place,'town',t); nav(g,HT2('h.nw.town',1),'','townold'); }
  { const q=jqOf(n), x=jqAt(q.y,q.i+1), J=JIEQI[q.n], g=grp(pane,HT2('h.nw.jq')); if(J){ row(g,'',esc(String((n%2?J.eat:J.live)||''))); two(g,q.n,dayText(q.at),'jieqi',[q.y,q.i]); } two(g,x.n,`${dayText(x.at)}　${dayAway(x.at-n)}`,'jieqi',[x.y,x.i]); }
  { const L=festNext(); if(L.length){ const g=grp(pane,HT2('h.nw.fest')); for(const [k,x] of L) two(g,x,k?`${dayText(n+k)}　${dayAway(k)}`:dayAway(0),'fest',[x,n+k]); } }
  const g=grp(pane,HT2('h.nw.home'));
  row(g,Lb[5],(on.length?esc(on.join('、'))+'<span class="meta">　'+esc(HT2('h.r.online'))+'</span>':seen.length?'':esc(HT2('h.r.none')))+(seen.length?`<span class="meta">${on.length?'<br>':''}${esc(HT2('h.r.earlier'))}${esc(seen.join('、'))}</span>`:''));
  row(g,Lb[4],houseStatus().map(esc).join('<br>')); nav(g,Lb[6],'','lesson'); nav(g,Lb[7],'','acct');
  if(EVENTS.length){ const e=grp(pane,HT('hud.just')); for(const v of EVENTS) row(e,hhmm(tpMin(v.t)),esc(v.s)); } };
PNAME.town=t=>t.title; PANES.town=(pane,t)=>readOut(pane,t.place,[['',t.body]]);
// the six days before, without what is on today's page
PNAME.townold=()=>HT2('h.nw.town',1);
PANES.townold=pane=>{ const n=today(), had=new Set(townOf(n)); for(let k=1;k<=6;k++){ const L=townOf(n-k).filter(t=>!had.has(t)); if(!L.length) continue; const g=grp(pane,dayText(n-k)); for(const t of L){ had.add(t); two(g,t.title,t.place,'town',t); } } };
PNAME.jieqi=a=>jqAt(...a).n;
PANES.jieqi=(pane,a)=>{ const q=jqAt(...a), x=jqAt(q.y,q.i+1), J=JIEQI[q.n]||{}; readOut(pane,dayText(q.at),[['',J.sky],[HT2('h.jq.part'),J.live],[HT2('h.jq.part',1),J.eat]],HT2('h.jq.note')); two(grp(pane),HT2('h.nw.jq',1),`${x.n}　${dayText(x.at)}`,'jieqi',[x.y,x.i]); };
PNAME.fest=a=>a[0]; PANES.fest=(pane,[x,at])=>{ const l=lunarOf(at), f=festNote(x); readOut(pane,`${dayText(at)}　${lunarMonth(l)}${lunarDay(l.d)}`,[['',f&&f.body]]); };
PNAME.lesson=()=>L8('h.r.labels')[6]; PNAME.acct=()=>L8('h.r.labels')[7];
PANES.lesson=pane=>{ const g=grp(pane), T=taipeiNow(); row(g,npcName('fu'),esc(HT2('lesson.'+T.dow,0))); row(g,npcName('lai'),esc(HT2('lesson.'+T.dow,1))); };
PANES.acct=pane=>{ para(pane,acctHtml()); };
if(/[?&]room=TEST/i.test(location.search)) window.__almanac={dayNum,dayStr,lunarOf,jqOf,jqAt,townOf,festNext,festOf,TOWN,today};
// {% endraw %}

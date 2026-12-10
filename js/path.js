/* ===== «Шлях до 200»: єдина модель, що зв'язує теми → «тест %» → пробники → прогноз → ціль → наступний крок =====
   Нічого нового в хмару не пише: усе рахується зі STATE. Єдине локальне налаштування — «дій на день» (nmt-daily).
   Підключається після review.js і перед shell.js. Дані й UI-обгортки (HTML) — нижче; тут немає звернень до DOM. */
var GOAL_DEF=200;                       // ціль за замовчуванням, якщо для предмета не вказано власну
var GOAL_PRESETS=[160,180,190,200];

/* ---------- ціль ---------- */
function goalEff(s){
var g=((STATE.cfg||{}).goal||{})[s];
return (g===undefined||g===null||g===''||!isFinite(+g))?GOAL_DEF:+g;
}
function goalAvg(){ var t=0; ORDER.forEach(function(s){ t+=goalEff(s); }); return Math.round(t/ORDER.length); }
function setAllGoals(v){ ORDER.forEach(function(s){ cfgSet('goal:'+s,+v); }); render(); persist(); }

/* ---------- оволодіння темою 0..1 ---------- */
function topicMastery(s,i){
var d=ST(s,i); if(!d||!d.done) return 0;
var p=pctOf(d); if(p!==null) return p/100;
var c=confOf(d); return c===3?.85:c===2?.65:c===1?.35:.5;
}
function topicW(s,i){ return wOf(TID[s][i])==='h'?2:1; }          // ★-теми важать удвічі (за специфікацією НМТ)
function subjMastery(s){
var sum=0, tot=0;
for(var i=0;i<TID[s].length;i++){ var w=topicW(s,i); tot+=w; sum+=w*topicMastery(s,i); }
return tot?sum/tot:0;
}

/* ---------- прогноз балу (шкала 100–200) ---------- */
function mockAvg3(s){
var v=((STATE.mockLog||{})[s]||[]).map(function(m){ return +m.score; }).filter(function(x){ return isFinite(x); });
if(!v.length) return null;
var l=v.slice(-3); return Math.round(l.reduce(function(a,b){ return a+b; },0)/l.length);
}
/* Є пробники → 70% вага пробників + 30% готовності за темами. Немає → лише теми (позначка «орієнтовно»). Нічого не пройдено → null. */
function forecast(s){
var m=mockAvg3(s), mas=subjMastery(s), t=mas>0?Math.round(100+100*mas):null;
if(m!==null) return {v:t===null?m:Math.round(.7*m+.3*t),src:'mock',mock:m,topic:t};
return {v:t,src:'topics',mock:null,topic:t};
}
function forecastAll(){
var rows=ORDER.map(function(s){ var f=forecast(s), g=goalEff(s); return {s:s,v:f.v,src:f.src,g:g,gap:f.v===null?null:Math.max(0,g-f.v)}; });
var have=rows.filter(function(r){ return r.v!==null; });
var avg=have.length?Math.round(have.reduce(function(a,r){ return a+r.v; },0)/have.length):null;
return {rows:rows,avg:avg,goal:goalAvg(),approx:have.some(function(r){ return r.src==='topics'; })};
}

/* ---------- що дасть найбільше балів ---------- */
// Кандидати: наступні відкриті теми (у порядку курсу), слабкі, прострочені. Вага = важливість × нестача знань × розрив предмета до цілі.
function gainList(limit,only){
var out=[], seen={};
ORDER.forEach(function(s){
if(only&&s!==only) return;
var f=forecast(s), gapF=Math.max(.15,Math.min(1,(goalEff(s)-(f.v===null?100:f.v))/100));
function add(i,why){
var id=s+i; if(seen[id]) return; seen[id]=1;
var m=topicMastery(s,i), w=topicW(s,i), x=dueIn(ST(s,i));
var due=x!==null&&x<=0;
out.push({s:s,i:i,why:why,g:w*(1-m+(due?.25:0))*gapF});
}
openTopics(s,WIN).forEach(function(i){ add(i,'нова'); });
for(var i=0;i<TID[s].length;i++){
var d=ST(s,i), p=pctOf(d);
if(d&&d.done&&((p!==null&&p<70)||(p===null&&confOf(d)===1))) add(i,'слабка');
else if(d&&d.done){ var x=dueIn(d); if(x!==null&&x<=0) add(i,'повтор'); }
}
});
out.sort(function(a,b){ return b.g-a.g; });
return out.slice(0,limit||5);
}
function whyLabel(o){
var d=ST(o.s,o.i), p=pctOf(d);
if(o.why==='слабка') return p!==null?'слабка · '+p+'%':'слабка тема';
if(o.why==='повтор') return 'час повторити';
return wOf(TID[o.s][o.i])?'нова · ★ важлива':'нова тема';
}
// Один найкращий наступний крок для предмета (або для всіх, якщо s не вказано)
function nextStep(s){ var a=gainList(1,s); return a.length?a[0]:null; }

/* ---------- ціль дня ---------- */
function dailyTarget(){ try{ var v=+localStorage.getItem('nmt-daily'); return v>=1&&v<=12?v:3; }catch(e){ return 3; } }
function setDaily(n){ n=Math.max(1,Math.min(12,+n||3)); try{ localStorage.setItem('nmt-daily',String(n)); }catch(e){} render(); }
function stepDaily(d){ setDaily(dailyTarget()+(+d)); }
function todayCount(){ return (STATE.act||{})[isoDay(Date.now())]||0; }

/* ---------- досягнення (виводяться зі STATE, нічого не зберігають) ---------- */
function achievements(){
var done=0, h100=0, hi=0, mocks=0, best=0;
ORDER.forEach(function(s){
for(var i=0;i<TID[s].length;i++){ var d=ST(s,i); if(d&&d.done){ done++; if(wOf(TID[s][i])) hi++; } if(pctOf(d)===100) h100++; }
(((STATE.mockLog||{})[s])||[]).forEach(function(m){ mocks++; if(+m.score>best) best=+m.score; });
});
var st=streak(), fa=forecastAll();
return [
{id:'first',ic:'🌱',t:'Перший крок',d:'Познач першу тему',ok:done>=1},
{id:'t10',ic:'📚',t:'10 тем',d:'Пройди 10 тем',ok:done>=10},
{id:'t50',ic:'🏔️',t:'50 тем',d:'Пройди 50 тем',ok:done>=50},
{id:'hi',ic:'⭐',t:'Головне — першим',d:'10 важливих (★) тем',ok:hi>=10},
{id:'s3',ic:'🔥',t:'Серія 3',d:'3 дні поспіль',ok:st>=3},
{id:'s7',ic:'🚀',t:'Серія 7',d:'7 днів поспіль',ok:st>=7},
{id:'p100',ic:'💯',t:'Сто відсотків',d:'100% у тесті теми',ok:h100>=1},
{id:'m1',ic:'📝',t:'Перший пробник',d:'Додай бал пробника',ok:mocks>=1},
{id:'m180',ic:'🎯',t:'180+',d:'Пробник від 180',ok:best>=180},
{id:'m200',ic:'🏆',t:'200!',d:'Пробник на 200',ok:best>=200},
{id:'fc',ic:'📈',t:'На шляху',d:'Прогноз ≥ 90% цілі',ok:fa.avg!==null&&fa.avg>=fa.goal*.9}
];
}

/* ---------- HTML-блоки ---------- */
function fcLine(s){
var f=forecast(s); if(f.v===null) return '';
return '<span class="sh-fcline">прогноз <b>'+f.v+'</b> → '+goalEff(s)+(f.src==='topics'?'<em>≈</em>':'')+'</span>';
}
function dailyHTML(){
var n=todayCount(), t=dailyTarget(), pct=Math.min(100,Math.round(n/t*100)), nx=nextStep();
var done=n>=t;
return '<section class="sh-daily'+(done?' ok':'')+'" aria-label="Ціль дня"><div class="sh-daily-ring">'+ring(pct,done?'var(--ok)':'var(--acc)',48)+'<b>'+(done?'✓':n)+'</b></div>'
+'<div class="sh-daily-t"><b>'+(done?'Ціль дня виконано!':'Сьогодні: '+n+' з '+t+' дій')+'</b><span>'+(done?'Усе, що далі — бонус до 200.':nx?'Далі: '+esc(shorten(TOPICS[nx.s][nx.i],44)):'Додай пробник або повтори теми')+'</span></div>'
+(nx&&!done?'<a class="sh-daily-go" href="#r-'+nx.s+'-'+nx.i+'" aria-label="Перейти до теми">Старт</a>':'')+'</section>';
}
function goalChipsHTML(){
var g=goalAvg();
return '<div class="sh-goals" role="group" aria-label="Цільовий бал">'+GOAL_PRESETS.map(function(v){ return '<button type="button" class="'+(g===v?'on':'')+'" aria-pressed="'+(g===v)+'" onclick="setAllGoals('+v+')">'+v+'</button>'; }).join('')+'</div>';
}
function pathHTML(){
var fa=forecastAll(), gl=gainList(5);
var h='<section class="sh-sec sh-path"><h2 class="sh-sech">Шлях до '+fa.goal+'</h2><div class="card sh-pathc">';
fa.rows.forEach(function(r){
var m=META[r.s], w=r.v===null?0:Math.max(0,Math.min(100,(r.v-100)));
h+='<button type="button" class="sh-pr" style="--c:'+m.color+'" onclick="openSubject(\''+r.s+'\');setSv(\'mock\')"><span class="sh-pr-n">'+ICON[r.s]+' '+esc(m.name.split(' ')[0])+'</span>'
+'<span class="sh-pr-b"><i style="width:'+w+'%"></i><u style="left:'+Math.max(0,Math.min(100,r.g-100))+'%"></u></span>'
+'<span class="sh-pr-v">'+(r.v===null?'—':'<b>'+r.v+'</b>')+(r.gap?'<small>−'+r.gap+'</small>':r.v!==null?'<small class="ok">✓</small>':'')+'</span></button>';
});
h+='<p class="meta sh-pnote">'+(fa.approx?'≈ прогноз за темами (без пробників він орієнтовний): додай бали пробників — і він стане точнішим. ':'Прогноз = 70% пробники + 30% готовність за темами. ')+'Жовта мітка — твоя ціль.</p></div>';
if(gl.length){
h+='<h3 class="sh-sub">Найбільший приріст балів</h3><div class="card sh-gain">';
gl.forEach(function(o,k){
h+='<a class="sh-gi" style="--c:'+META[o.s].color+'" href="#r-'+o.s+'-'+o.i+'"><span class="sh-gi-n">'+(k+1)+'</span><span class="sh-gi-t"><b>'+ICON[o.s]+' '+esc(shorten(TOPICS[o.s][o.i],64))+'</b><i>'+esc(whyLabel(o))+'</i></span><span class="sh-gi-go" aria-hidden="true">›</span></a>';
});
h+='</div>';
}
return h+'</section>';
}
function subjGapHTML(s){
var f=forecast(s), g=goalEff(s), nx=nextStep(s);
if(f.v===null&&!nx) return '';
var gap=f.v===null?null:Math.max(0,g-f.v);
return '<div class="sh-gap" style="--c:'+META[s].color+'"><div class="sh-gap-t"><b>'+(f.v===null?'Ще немає прогнозу':'Прогноз '+f.v+(f.src==='topics'?' ≈':''))+'</b><span>ціль '+g+(gap?' · бракує '+gap:f.v!==null?' · ціль досягнуто 🎉':'')+'</span></div>'
+'<a class="sh-gap-add" href="#mock-'+s+'">＋ Бал</a>'+(nx?'<a class="sh-gap-go" href="#r-'+s+'-'+nx.i+'">'+(nx.why==='нова'?'Нова тема':nx.why==='повтор'?'Повторити':'Закріпити')+' ›</a>':'')+'</div>';
}
function badgesHTML(){
var a=achievements(), n=a.filter(function(x){ return x.ok; }).length;
return '<section class="sh-sec"><h2 class="sh-sech">Досягнення <small class="sh-cnt">'+n+'/'+a.length+'</small></h2><div class="sh-badges">'
+a.map(function(x){ return '<div class="sh-bd'+(x.ok?' ok':'')+'" title="'+esc(x.d)+'"><span aria-hidden="true">'+(x.ok?x.ic:'🔒')+'</span><b>'+esc(x.t)+'</b><i>'+esc(x.d)+'</i></div>'; }).join('')+'</div></section>';
}
// Повне стирання даних на цьому пристрої (вимога Apple: користувач має мати змогу видалити свої дані)
function wipeAll(){
if(!window.confirm('Видалити весь прогрес, нотатки й налаштування на цьому пристрої? Дію не можна скасувати. Якщо ввімкнена хмара — дані там лишаться під твоїм кодом.')) return;
try{ Object.keys(localStorage).filter(function(k){ return /^nmt-/.test(k); }).forEach(function(k){ localStorage.removeItem(k); }); }catch(e){}
location.reload();
}
function aboutHTML(){
return '<div class="card sh-set sh-about"><h3>🔒 Конфіденційність і дані</h3>'
+'<p class="meta">Прогрес, нотатки й налаштування зберігаються лише на цьому пристрої. Акаунт не потрібен, реклами й трекерів немає.</p>'
+'<p class="meta">Додатково (за твоїм вибором): хмарна синхронізація за кодом — зберігає лише прогрес; помічник ШІ надсилає текст запитання на сервер-проксі. Вимкнено, доки ти сам не підключиш.</p>'
+'<div class="sh-row2"><button type="button" class="dk bad" onclick="wipeAll()">Видалити всі дані</button></div>'
+'<p class="meta sh-ver">Тренажер НМТ · версія 2.0 · матеріали — з відкритих джерел (osvita.ua, YouTube тощо)</p></div>';
}

/* ---------- значки біля тем (єдиний набір SVG замість емодзі) ---------- */
function li(k){
var p={
book:'<path d="M3 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H3z"/><path d="M21 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z"/>',
play:'<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5.5 3.5-5.5 3.5z" fill="currentColor"/>',
test:'<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4h6v3H9z"/><path d="M8.5 12.5l1.8 1.8 3.4-3.6M8.5 18h7"/>'
}[k]||'';
return '<svg class="li li-'+k+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
}
/* Кнопка «Повторив ✓» у рядку теми, коли настав час повторення */
function dueBtn(s,i,d){
return (d&&d.done&&isDue(d))?'<button type="button" class="rv-btn" onclick="reviewTopic(\''+s+'\','+i+',1)" aria-label="Позначити, що тему повторено">Повторив ✓</button>':'';
}

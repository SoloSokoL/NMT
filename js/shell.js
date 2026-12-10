/* ===== Оболонка застосунку: вкладки, екрани предметів, «Смарт», «Повторення», «Профіль» =====
   Підключається перед app.js. Уся логіка (стан, повтори, помилки, синхронізація) лишилась у старих файлах;
   тут лише нова розкладка й екрани. Обробники подій — у тому ж форматі onclick="fn('x')", який розбирає events.js. */
var SUBJ_HTML={};
UI.tab='subjects'; UI.view=''; UI.sv='topics'; UI.pf='all';
try{ var _tb=localStorage.getItem('nmt-tab'); if(_tb&&/^(subjects|smart|review|profile)$/.test(_tb)) UI.tab=_tb; }catch(e){}
// ярлики на іконці застосунку: ?tab=review | ?tab=smart
try{ var _qt=/[?&]tab=(subjects|smart|review|profile)(?:&|$)/.exec(location.search); if(_qt) UI.tab=_qt[1]; }catch(e){}

/* ---------- іконки ---------- */
function ic(name){
var p={
subjects:'<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3z"/><path d="M13.5 8.5l3 3"/><path d="M14 20h6"/>',
smart:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M18.5 16.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
review:'<path d="M20 11a8 8 0 0 0-14.3-4.6L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.3 4.6L20 16"/><path d="M20 20v-4h-4"/>',
profile:'<circle cx="12" cy="12" r="9"/><path d="M8.5 14.2c.9 1.2 2.1 1.8 3.5 1.8s2.6-.6 3.5-1.8"/><path d="M9 9.5h.01M15 9.5h.01"/>',
back:'<path d="M15 5l-7 7 7 7"/>',
moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
auto:'<circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
cards:'<rect x="4" y="6" width="12" height="14" rx="2.5"/><path d="M8 3h9a3 3 0 0 1 3 3v10"/>',
bug:'<path d="M5 4h14v16H5z" opacity="0"/><path d="M8 3h8l4 4v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h3"/><path d="M8 12h8M8 16h5"/>'
}[name]||'';
return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
}

/* ---------- малюнки предметів (лінійна графіка, чорний контур + кольорові плями) ---------- */
function artSVG(s){
var k='stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"';
var a={
ukr:'<g '+k+'><path d="M22 74l36-34 44 14-36 34z" fill="currentColor"/><path d="M22 74v8l44 14v-8" /><path d="M66 96l36-34v-8"/><path d="M66 88l36-34" stroke="var(--card2)" stroke-width="2"/><path d="M40 34c6-14 28-24 56-22-6 16-22 30-44 36" /><path d="M52 50c14-4 26-14 34-26"/><path d="M34 22c-12 0-20 8-20 18"/></g><circle cx="52" cy="66" r="3" fill="var(--card2)"/><circle cx="62" cy="62" r="3" fill="var(--card2)"/>',
math:'<g '+k+'><path d="M26 92V14"/><path d="M20 20l6-8 6 8"/><path d="M26 92h82"/><path d="M100 86l8 6-8 6"/><circle cx="54" cy="62" r="30"/><path d="M54 62V32"/><path d="M54 62l22-22" stroke-dasharray="4 5"/><path d="M54 32a30 30 0 0 0-30 30h30z" fill="currentColor"/><path d="M88 82l14-30 14 30" /><path d="M88 82c0 7 28 7 28 0" /></g><g fill="currentColor"><circle cx="104" cy="22" r="2.4"/><circle cx="112" cy="30" r="2.4"/><circle cx="96" cy="30" r="2.4"/></g>',
hist:'<g '+k+'><ellipse cx="58" cy="22" rx="20" ry="6"/><path d="M40 26c-2 10-26 16-26 42 0 20 14 28 44 28s44-8 44-28c0-26-24-32-26-42"/><path d="M18 62c14-8 26 6 40 0s26-8 40 0v12c-14-8-26 6-40 0s-26-8-40 0z" fill="currentColor"/></g><g fill="var(--card2)"><circle cx="34" cy="68" r="2.6"/><circle cx="50" cy="70" r="2.6"/><circle cx="66" cy="68" r="2.6"/><circle cx="82" cy="70" r="2.6"/></g><g '+k+'><path d="M100 30l6-10 6 10-6 8z"/><path d="M104 58c4-2 12-2 16 2l-6 2z" fill="currentColor"/></g>',
eng:'<g '+k+'><rect x="14" y="26" width="46" height="70" rx="5"/><path d="M12 26c0-8 10-12 25-12s25 4 25 12"/><path d="M26 40h22v44H26z"/><path d="M26 54h22M26 68h22M37 40v44"/><path d="M30 18c2-6 12-6 14 0"/></g><g '+k+'><path d="M70 36l40-10 4 38-40 10z" fill="currentColor"/><path d="M72 44l36-10M74 62l36-10M90 30l8 36M72 54l40-12" stroke="var(--card2)" stroke-width="2.2"/></g>'
}[s]||'';
return '<svg class="art" viewBox="0 0 124 104" aria-hidden="true">'+a+'</svg>';
}

/* ---------- підрахунки ---------- */
function subjStat(s){
var t=TID[s].length, d=0, tests=[], i;
for(i=0;i<t;i++){ var e=ST(s,i); if(e&&e.done) d++; var pc=pctOf(e); if(pc!==null) tests.push(pc); }
return {t:t,d:d,pct:t?Math.round(d/t*100):0,tests:tests.length,avg:tests.length?Math.round(tests.reduce(function(a,b){return a+b;},0)/tests.length):null};
}
function mockScores(s){ return ((STATE.mockLog||{})[s]||[]).map(function(m){ return +m.score; }).filter(function(x){ return isFinite(x); }); }
function fcOf(s){ var v=mockScores(s); if(!v.length) return null; var l=v.slice(-3); return Math.round(l.reduce(function(a,b){return a+b;},0)/l.length); }
function goalOf(s){ var g=((STATE.cfg||{}).goal||{})[s]; return (g===undefined||g===null||g===''||!isFinite(+g))?null:+g; }
function ring(pct,color,size){
var r=18, c=2*Math.PI*r, off=c*(1-Math.max(0,Math.min(100,pct))/100);
return '<svg class="ring" width="'+size+'" height="'+size+'" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="'+r+'" fill="none" stroke="var(--line)" stroke-width="5"/><circle cx="22" cy="22" r="'+r+'" fill="none" stroke="'+color+'" stroke-width="5" stroke-linecap="round" style="--circ:'+c.toFixed(1)+'" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+off.toFixed(1)+'" transform="rotate(-90 22 22)"/></svg>';
}
function todaySubs(){ var wd=(new Date().getDay()+6)%7; return SCHED[wd]||[]; }
function dueBadge(){
var n=0; try{ n+=reviewItems().filter(function(o){ return o.days<=0; }).length; }catch(e){}
try{ n+=dueErrs().length; }catch(e){}
return n;
}
function examChip(){
var dl=examDl();
if(dl>0) return '<span class="sh-chip">🎯 до НМТ '+dl+' '+(dl%10===1&&dl%100!==11?'день':(dl%10>=2&&dl%10<=4&&(dl%100<10||dl%100>=20))?'дні':'днів')+'</span>';
return '<button type="button" class="sh-chip sh-chip-b" onclick="shellGo(\'smart\')">🎯 Вказати дату НМТ</button>';
}

/* ---------- навігація ---------- */
var TABS=[['subjects','Предмети'],['smart','Смарт'],['review','Повторення'],['profile','Профіль']];
function scrollTop0(){ try{ window.scrollTo(0,0); }catch(e){} }
function shellGo(tab){
if(!/^(subjects|smart|review|profile)$/.test(tab)) return;
UI.tab=tab; UI.view='';
try{ localStorage.setItem('nmt-tab',tab); }catch(e){}
try{ if(history.state&&history.state.sh) history.replaceState(null,''); }catch(e){}
render(); scrollTop0();
}
function openSubject(s){
if(ORDER.indexOf(s)<0) return;
UI.tab='subjects'; UI.view=s; UI.sub=s; UI.sv='topics';
try{ localStorage.setItem('nmt-tab','subjects'); localStorage.setItem('nmt-sub',s); }catch(e){}
try{ history.pushState({sh:1,v:s},''); }catch(e){}
render(); scrollTop0();
}
function closeSubject(){
if(history.state&&history.state.sh){ history.back(); return; }
UI.view=''; render(); scrollTop0();
}
window.addEventListener('popstate',function(ev){
if(location.hash&&!(ev.state&&ev.state.sh)) return;   // перехід за якорем (#mock-…) — не наша історія
var v=(ev.state&&ev.state.sh&&ev.state.v)||'';
if(v===UI.view) return;
UI.view=v; if(v){ UI.tab='subjects'; UI.sub=v; } render(); scrollTop0();
});
function setSv(v){ UI.sv=v; render(); scrollTop0(); }
function setPf(v){ UI.pf=v; render(); }
function setTheme(t){ try{ localStorage.setItem('nmt-theme',t); }catch(e){} applyTheme(); render(); }
var _nameT=null;
function setName(v,live){
var raw=String(v||'').slice(0,30), clean=raw.trim();
try{ localStorage.setItem('nmt-name',live?raw:clean); }catch(e){}
if(typeof cfgSet==='function') cfgSet('name',live?raw:clean);
var ava=document.querySelector('.sh-ava');
if(ava) ava.textContent=(clean||'Учень').charAt(0).toUpperCase();
if(live){ clearTimeout(_nameT); _nameT=setTimeout(function(){ if(typeof persist==='function') persist(); },450); return; }
if(typeof persist==='function') persist();
}
function getName(){
var c=(typeof cfgGet==='function')?cfgGet('name'):'';
if(typeof c==='string'&&c.trim()) return c.trim();
try{ return (localStorage.getItem('nmt-name')||'').trim(); }catch(e){ return ''; }
}
function copySyncCode(){
var c=getSyncCode(); if(!c) return;
var st=document.getElementById('syncStatusMsg');
try{ navigator.clipboard.writeText(c).then(function(){ if(st) st.textContent='Код скопійовано ✓'; },function(){ if(st) st.textContent='Не вдалося скопіювати — виділи код і скопіюй вручну.'; }); }catch(e){}
}

/* Посилання виду #r-предмет-N, #mock-предмет з інших екранів (картка «Що робити зараз», слабкі теми…) відкривають потрібний предмет.
   Перевизначає setSub із core.js: тепер це не вкладка, а екран предмета. */
function setSub(s,keepScroll){
if(ORDER.indexOf(s)<0) return;
UI.sub=s; try{ localStorage.setItem('nmt-sub',s); }catch(e){}
var href=''; try{ var a=window.event&&window.event.target&&window.event.target.closest&&window.event.target.closest('a'); href=a?(a.getAttribute('href')||''):''; }catch(e){}
var sv=/^#mock-/.test(href)?'mock':'topics';
if(UI.tab==='subjects'&&UI.view===s&&UI.sv===sv) return;
UI.tab='subjects'; UI.view=s; UI.sv=sv;
try{ history.pushState({sh:1,v:s},''); }catch(e){}
render();
}
var _openBoxOrig=openBox;
openBox=function(id){
if(id==='errBox'&&UI.tab!=='review'){ UI.tab='review'; UI.view=''; try{ localStorage.setItem('nmt-tab','review'); }catch(e){} render(); }
return _openBoxOrig(id);
};

/* ---------- екран «Предмети» ---------- */
function subjectCardHTML(s){
var st=subjStat(s), m=META[s], today=todaySubs().indexOf(s)>-1;
return '<button type="button" class="sh-sc" style="--c:'+m.color+'" onclick="openSubject(\''+s+'\')" aria-label="'+esc(m.name)+': '+st.pct+'% тем'+'">'
+(today?'<span class="sh-today">Сьогодні</span>':'')
+'<span class="sh-art">'+artSVG(s)+'</span>'
+'<span class="sh-sn">'+esc(m.name)+'</span>'
+'<span class="sh-sm">'+ring(st.pct,m.color,36)+'<span><b data-count="'+st.pct+'" data-suf="%">'+st.pct+'%</b><i>'+st.d+' з '+st.t+' тем</i></span></span>'
+fcLine(s)
+'</button>';
}
function subjectsGridHTML(){
var d=0,t=0; ORDER.forEach(function(s){ var x=subjStat(s); d+=x.d; t+=x.t; });
var pct=t?Math.round(d/t*100):0;
return '<header class="sh-head"><h1 class="sh-h1">Предмети</h1><button type="button" class="sh-ibtn" onclick="cycleTheme()" aria-label="Тема оформлення: '+THEME_NM[getTheme()]+'" title="Тема: '+THEME_NM[getTheme()]+'">'+ic(getTheme()==='dark'?'moon':getTheme()==='light'?'sun':'auto')+'</button></header>'
+'<section class="sh-total"><div><b data-count="'+pct+'" data-suf="%">'+pct+'%</b><span>усього пройдено · '+d+' із '+t+' тем</span></div><div class="sh-bar"><i style="width:'+pct+'%"></i></div>'+'<div class="sh-total-r">'+examChip()+'</div></section>'
+dailyHTML()
+'<div class="sh-grid">'+ORDER.map(subjectCardHTML).join('')+'</div>';
}

/* ---------- екран одного предмета ---------- */
function subjectParts(s){
var raw=SUBJ_HTML[s]||'', a=raw.split('<!--@mock-->'), b=(a[1]||'').split('<!--@links-->'), c=(b[1]||'').split('<!--@rows-->');
return {mock:b[0]||'', links:c[0]||'', rows:c[1]||''};
}
function subjectViewHTML(s){
var m=META[s], st=subjStat(s), pt=subjectParts(s), fc=fcOf(s), gl=goalOf(s), seg=UI.sv==='mock'?'mock':'topics';
var due=0; try{ due=reviewItems().filter(function(o){ return o.s===s&&o.days<=0; }).length; }catch(e){}
var h='<header class="sh-sub-head" style="--c:'+m.color+'"><button type="button" class="sh-ibtn" onclick="closeSubject()" aria-label="Назад до предметів">'+ic('back')+'</button><div class="sh-sub-t"><h1 class="sh-h1 sm">'+esc(m.name)+'</h1><span>'+st.d+' з '+st.t+' тем · ≈'+esc(m.time)+'</span></div><div class="sh-ringbig">'+ring(st.pct,m.color,54)+'<b>'+st.pct+'%</b></div></header>';
h+=subjGapHTML(s);
h+='<div class="sh-seg" role="tablist" aria-label="Розділи предмета" style="--c:'+m.color+'">'
+'<button type="button" role="tab" aria-selected="'+(seg==='topics')+'" class="'+(seg==='topics'?'on':'')+'" onclick="setSv(\'topics\')">Теми</button>'
+'<button type="button" role="tab" aria-selected="'+(seg==='mock')+'" class="'+(seg==='mock'?'on':'')+'" onclick="setSv(\'mock\')">Пробники'+(fc!==null?' · '+fc:'')+'</button></div>';
if(seg==='mock'){
h+='<div class="sh-mockwrap" style="--c:'+m.color+'">'+pt.mock+pt.links+'</div>';
h+='<div class="sh-tiles2"><button type="button" class="sh-tile" onclick="shellGo(\'review\')"><span class="ico">'+ic('review')+'</span><b>Повторення</b><i>'+(due?due+' на сьогодні':'усе повторено')+'</i></button>'
+'<button type="button" class="sh-tile" onclick="openBox(\'errBox\')"><span class="ico">'+ic('bug')+'</span><b>Помилки</b><i>журнал помилок</i></button></div>';
} else {
h+=toolbarHTML();
h+='<div class="sh-rows" style="--c:'+m.color+'">'+pt.rows+'</div>';
h+='<details class="legend-d sh-legend"><summary>Умовні позначки</summary><ul class="legend">'
+'<li><span class="ic">'+li('book')+'</span> стаття з теорією</li>'
+'<li><span class="ic">'+li('play')+'</span> відеоурок</li>'
+'<li><span class="ic">'+li('test')+'</span> тест-пробник НМТ</li>'
+'<li><span class="ic">🏁</span> підсумковий тест блоку (математика)</li>'
+'<li>🟢🟡🔴 крапка — впевненість у темі (клік змінює). Поле «тест %» ставить її саме: ≥80 → 🟢, 50–79 → 🟡, &lt;50 → 🔴; слабкі теми повторюються частіше.</li>'
+'<li>Тьмяна іконка — другорядний варіант (спочатку інша).</li></ul></details>';
}
return h;
}

/* ---------- екран «Смарт» ---------- */
function forecastHTML(){
var fa=forecastAll(), avg=fa.avg, goal=fa.goal;
function pos(v){ return Math.max(0,Math.min(100,(v-100))); }
var h='<section class="sh-hero"><div class="sh-hero-top"><span class="sh-kicker">Прогноз балу</span>'+examChip()+'</div>';
if(avg===null){
h+='<div class="sh-fc"><b class="e">—</b><span>Познач пройдені теми або додай бал пробника — тут з\'явиться прогноз</span></div>';
} else {
h+='<div class="sh-fc"><b data-count="'+avg+'">'+avg+'</b><span>'+(fa.approx?'орієнтовно, за темами й пробниками':'за пробниками й темами')+(avg>=goal?' · ціль досягнуто 🎉':' · до цілі '+(goal-avg))+'</span></div>';
}
h+='<div class="sh-track" aria-hidden="true"><i style="width:'+(avg===null?0:pos(avg))+'%"></i><u style="left:'+pos(goal)+'%"></u></div><div class="sh-goal" style="margin-left:'+Math.max(0,Math.min(78,pos(goal)-10))+'%">Ціль '+goal+'</div>';
h+=goalChipsHTML();
h+='<div class="sh-fcs">'+fa.rows.map(function(r){ return '<button type="button" class="sh-fcchip" onclick="openSubject(\''+r.s+'\');setSv(\'mock\')"><i style="background:'+META[r.s].color+'"></i>'+esc(META[r.s].name.split(' ')[0])+'<b>'+(r.v===null?'—':r.v)+'</b></button>'; }).join('')+'</div></section>';
return h;
}
function smartHTML(){
return '<header class="sh-head"><h1 class="sh-h1">Смарт</h1></header>'
+forecastHTML()
+dailyHTML()
+pathHTML()
+'<section class="sh-sec"><h2 class="sh-sech">Сьогоднішня місія</h2>'+nowHTML()+'</section>'
+'<section class="sh-sec"><h2 class="sh-sech">План</h2>'+rhythmHTML()+dashHTML()+'</section>'
+'<section class="sh-sec"><h2 class="sh-sech">Аналітика</h2><div class="toolgrid">'+weakHTML()+weekHTML()+dynHTML()+'</div></section>'
+'<section class="sh-sec"><h2 class="sh-sech">Помічник</h2><div class="toolgrid">'+aiBoxHTML()+'</div></section>';
}

/* ---------- «Повторення» ---------- */
function reviewTabHTML(){
return '<header class="sh-head"><h1 class="sh-h1">Повторення</h1></header>'+reviewHTML()+'<div class="sh-sec" style="margin-top:14px">'+errsHTML()+'</div>';
}

/* ---------- «Профіль» ---------- */
function syncPanelHTML(){
var code=getSyncCode();
var h='<section class="card sh-cloud" id="cloud"><h3>☁️ Хмара</h3><div class="cloud-b sh-cloudst">'+esc(syncChipText())+'</div>';
if(!db){
h+='<p class="meta" id="syncStatusMsg">'+(SYNC.why==='config'?'Хмарну синхронізацію вимкнено: впиши свій Firebase-конфіг у js/sync.js (FIREBASE_CONFIG). Без цього прогрес зберігається лише в цьому браузері.':esc(syncStatusText()))+'</p>';
} else {
h+='<div class="sh-row2"><input id="syncCodeInput" type="text" placeholder="код синхронізації" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" value="'+esc(code)+'"><button type="button" class="pri" onclick="applySyncCode()">Підключити</button></div>'
+'<div class="sh-row2"><button type="button" onclick="genSyncCode()">Створити новий код</button>'+(code?'<button type="button" onclick="copySyncCode()">Скопіювати код</button>':'')+'</div>'
+'<p class="meta" id="syncStatusMsg">'+esc(syncStatusText())+'</p>';
}
return h+'</section>';
}
function profileHTML(){
var pf=UI.pf, subs=pf==='all'?ORDER:[pf];
var d=0,t=0,tests=0,sum=0,mocks=0,best=0,msum=0,mn=0;
subs.forEach(function(s){
var x=subjStat(s); d+=x.d; t+=x.t; tests+=x.tests; if(x.avg!==null) sum+=x.avg*x.tests;
var v=mockScores(s); mocks+=v.length; v.forEach(function(z){ msum+=z; mn++; if(z>best) best=z; });
});
var avg=tests?Math.round(sum/tests):null, mavg=mn?Math.round(msum/mn):null;
var name=getName(), shown=name||'Учень', code=getSyncCode();
var pills='<div class="sh-pills" role="tablist">'+[['all','Загальна']].concat(ORDER.map(function(s){ return [s,META[s].name.split(' ')[0]]; })).map(function(o){ return '<button type="button" role="tab" aria-selected="'+(pf===o[0])+'" class="'+(pf===o[0]?'on':'')+'" onclick="setPf(\''+o[0]+'\')">'+esc(o[1])+'</button>'; }).join('')+'</div>';
var h='<header class="sh-head"><h1 class="sh-h1">Профіль</h1></header>'
+'<section class="sh-me"><div class="sh-ava" aria-hidden="true">'+esc(shown.charAt(0).toUpperCase())+'</div><div class="sh-me-t"><input class="sh-name" type="text" value="'+esc(name)+'" placeholder="Як тебе звати?" maxlength="30" aria-label="Ім\'я" autocomplete="off" oninput="setName(this.value,1)" onchange="setName(this.value)"><span>'+(code&&db?'☁️ підключено до хмари':'збережено в цьому браузері')+'</span></div><div class="sh-streak">🔥<b data-count="'+streak()+'">'+streak()+'</b><i>днів поспіль</i></div></section>'
+pills
+'<div class="sh-tiles">'
+'<div class="sh-stat dark"><span class="sh-stat-ic">✔</span><b><span data-count="'+d+'">'+d+'</span><small>/'+t+'</small></b><i>тем пройдено</i></div>'
+'<div class="sh-stat"><span class="sh-stat-ic g">%</span><b class="'+(avg===null?'e':'')+'">'+(avg===null?'—':avg+'%')+'</b><i>середній «тест %» ('+tests+' тем)</i></div>'
+'<div class="sh-stat"><span class="sh-stat-ic y">★</span><b class="'+(mavg===null?'e':'')+'">'+(mavg===null?'—':mavg)+'</b><i>середній бал пробників · '+mocks+' шт.</i></div>'
+'<div class="sh-stat"><span class="sh-stat-ic b">↑</span><b class="'+(best?'':'e')+'">'+(best||'—')+'</b><i>найкращий пробник</i></div>'
+'</div>'
+badgesHTML()
+'<section class="sh-sec"><h2 class="sh-sech">Налаштування</h2>'
+'<div class="card sh-set"><h3>Тема</h3><div class="sh-seg sh-seg3">'+[['auto','Авто'],['light','Світла'],['dark','Темна']].map(function(o){ return '<button type="button" class="'+(getTheme()===o[0]?'on':'')+'" onclick="setTheme(\''+o[0]+'\')">'+o[1]+'</button>'; }).join('')+'</div></div>'
+syncPanelHTML()
+'<div class="card sh-set"><h3>💾 Копія даних</h3>'+backupHTML()+'</div>'+aboutHTML()+'</section>';
return h;
}

/* ---------- каркас ---------- */
function navItem(t,cls){
var on=UI.tab===t[0], badge=(t[0]==='review')?dueBadge():0;
return '<button type="button" class="'+cls+(on?' on':'')+'" onclick="shellGo(\''+t[0]+'\')"'+(on?' aria-current="page"':'')+'><span class="ico">'+ic(t[0])+(badge?'<em>'+(badge>99?'99+':badge)+'</em>':'')+'</span><span class="lb">'+t[1]+'</span></button>';
}
function shellRender(){
var body;
if(UI.tab==='smart') body=smartHTML();
else if(UI.tab==='review') body=reviewTabHTML();
else if(UI.tab==='profile') body=profileHTML();
else body=(UI.view&&ORDER.indexOf(UI.view)>-1)?subjectViewHTML(UI.view):subjectsGridHTML();
var ti=0; TABS.forEach(function(t,k){ if(t[0]===UI.tab) ti=k; });
var appEl=document.getElementById('app');
var mainEl=document.getElementById('main');
var shEl=appEl&&appEl.querySelector?appEl.querySelector('.sh'):null;
if(mainEl&&shEl){
shEl.setAttribute('data-tab',UI.tab);
mainEl.innerHTML=hx(body);
var sideEl=shEl.querySelector('.sh-side');
if(sideEl){
sideEl.innerHTML=hx('<div class="sh-brand"><img src="icon.svg" alt="" width="40" height="40"><div><b>НМТ</b><span>тренажер підготовки</span></div></div><nav class="sh-sidenav" aria-label="Розділи">'+TABS.map(function(t){ return navItem(t,'sh-n'); }).join('')+'</nav><div class="sh-side-b">'+examChip()+'<button type="button" class="sh-n" onclick="cycleTheme()">'+'<span class="ico">'+ic(getTheme()==='dark'?'moon':getTheme()==='light'?'sun':'auto')+'</span><span class="lb">Тема: '+THEME_NM[getTheme()]+'</span></button></div>');
}
var barEl=shEl.querySelector('.sh-tabbar');
if(barEl){
var pill=barEl.querySelector('.sh-pill');
if(pill){ pill.setAttribute('data-i',ti); pill.style.setProperty('--i',ti); }
var btns=barEl.querySelectorAll('.sh-t'), badge=dueBadge();
for(var k=0;k<btns.length&&k<TABS.length;k++){
var on=UI.tab===TABS[k][0];
btns[k].classList.toggle('on',on);
if(on) btns[k].setAttribute('aria-current','page'); else btns[k].removeAttribute('aria-current');
var ico=btns[k].querySelector('.ico');
if(ico&&TABS[k][0]==='review'){
var em=ico.querySelector('em');
if(badge){ if(!em){ em=document.createElement('em'); ico.appendChild(em); } em.textContent=badge>99?'99+':String(badge); }
else if(em){ em.remove(); }
}
}
}
afterRender();
return;
}
var side='<aside class="sh-side"><div class="sh-brand"><img src="icon.svg" alt="" width="40" height="40"><div><b>НМТ</b><span>тренажер підготовки</span></div></div><nav class="sh-sidenav" aria-label="Розділи">'+TABS.map(function(t){ return navItem(t,'sh-n'); }).join('')+'</nav><div class="sh-side-b">'+examChip()+'<button type="button" class="sh-n" onclick="cycleTheme()">'+'<span class="ico">'+ic(getTheme()==='dark'?'moon':getTheme()==='light'?'sun':'auto')+'</span><span class="lb">Тема: '+THEME_NM[getTheme()]+'</span></button></div></aside>';
var bar='<nav class="sh-tabbar" aria-label="Розділи"><i class="sh-pill" aria-hidden="true" data-i="'+ti+'" style="--i:'+ti+'"></i>'+TABS.map(function(t){ return navItem(t,'sh-t'); }).join('')+'</nav>';
appEl.innerHTML=hx('<div class="sh" data-tab="'+UI.tab+'">'+side+'<main class="sh-main" id="main">'+body+'</main>'+bar+'</div>');
afterRender();
}

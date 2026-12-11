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
if(!/^(ukr|math|hist|eng)$/.test(s)) return '';
return '<img class="art-img" src="icons/cover-'+s+'.png" alt="" loading="eager" decoding="async">';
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
if(typeof buzz==='function') buzz(6);
UI.tab=tab; UI.view='';
try{ localStorage.setItem('nmt-tab',tab); }catch(e){}
try{ if(history.state&&history.state.sh) history.replaceState(null,''); }catch(e){}
render(); scrollTop0();
}
function openSubject(s){
if(ORDER.indexOf(s)<0) return;
if(typeof buzz==='function') buzz(8);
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
function setSv(v){ if(typeof buzz==='function') buzz(6); UI.sv=v; render(); scrollTop0(); }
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
+daySessionBtnHTML()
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
var reached=avg>=goal;
var badge='<em class="sh-fc-pill'+(reached?' ok':'')+'">'+(reached?'Ціль досягнуто 🎉':'До цілі: '+(goal-avg)+' б.')+'</em>';
h+='<div class="sh-fc"><div class="sh-fc-row"><b data-count="'+avg+'">'+avg+'</b>'+badge+'</div><span>'+(fa.approx?'орієнтовно, за темами й пробниками':'за пробниками й темами')+'</span></div>';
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
+daySessionBtnHTML()
+pathHTML()
+'<section class="sh-sec"><h2 class="sh-sech">Сьогоднішня місія</h2>'+nowHTML()+'</section>'
+'<section class="sh-sec"><h2 class="sh-sech">План</h2>'+rhythmHTML()+dashHTML()+'</section>'
+'<section class="sh-sec"><h2 class="sh-sech">Аналітика</h2><div class="toolgrid">'+weakHTML()+weekHTML()+dynHTML()+'</div></section>';
}

/* ---------- «Повторення» ---------- */
function reviewTabHTML(){
return '<header class="sh-head"><h1 class="sh-h1">Повторення</h1></header>'+reviewHTML()+'<div class="sh-sec" style="margin-top:14px">'+errsHTML()+'</div>';
}

/* ---------- «Профіль» ---------- */
function syncPanelHTML(){
var code=getSyncCode();
var h='<details class="card sh-cloud box" id="cloud"'+(isOpen('cloud',false)?' open':'')+'><summary>☁️ Хмара <span class="sh-cloudst">'+esc(syncChipText())+'</span></summary>';
if(!db){
h+='<p class="meta" id="syncStatusMsg">'+(SYNC.why==='config'?'Хмарну синхронізацію вимкнено: впиши свій Firebase-конфіг у js/sync.js (FIREBASE_CONFIG). Без цього прогрес зберігається лише в цьому браузері.':esc(syncStatusText()))+'</p>';
} else {
h+='<div class="sh-row2"><input id="syncCodeInput" type="text" placeholder="код синхронізації" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" value="'+esc(code)+'"><button type="button" class="pri" onclick="applySyncCode()">Підключити</button></div>'
+'<div class="sh-row2"><button type="button" onclick="genSyncCode()">Створити новий код</button>'+(code?'<button type="button" onclick="copySyncCode()">Скопіювати код</button>':'')+'</div>'
+'<p class="meta" id="syncStatusMsg">'+esc(syncStatusText())+'</p>';
}
return h+'</details>';
}
function weekStreakHTML(){
var names=['Пн','Вт','Ср','Чт','Пт','Сб','Нд'], now=new Date(), dow=(now.getDay()+6)%7;
var act=STATE.act||{}, active=0, cells='', i;
for(i=0;i<7;i++){
var t=dayStart(now.getTime(),i-dow), on=(+act[isoDay(t)]||0)>0, isToday=i===dow, fut=i>dow;
if(on) active++;
cells+='<div class="sh-wd'+(on?' on':'')+(isToday?' today':'')+(fut?' fut':'')+'">'
+'<i>'+(on?'🔥':'')+'</i><span>'+names[i]+'</span></div>';
}
return '<section class="sh-week"><div class="sh-week-h"><b>Тижнева серія</b><span>'+active+' з 7 дн.</span></div><div class="sh-week-row">'+cells+'</div></section>';
}
function profileScoreChartHTML(subs,pf){
var pts=[], sColor=(pf!=='all'&&META[pf])?META[pf].color:'#FF6B4A';
if(pf!=='all'){
(STATE.mockLog[pf]||[]).forEach(function(e){ if(isFinite(+e.score)&&e.ts) pts.push({t:e.ts,v:+e.score}); });
} else {
var all=[];
subs.forEach(function(s){ (STATE.mockLog[s]||[]).forEach(function(e){ if(isFinite(+e.score)&&e.ts) all.push({s:s,t:e.ts,v:+e.score}); }); });
all.sort(function(a,b){ return a.t-b.t; });
var last={};
all.forEach(function(e){
last[e.s]=e.v;
var keys=Object.keys(last), sum=0;
keys.forEach(function(k){ sum+=last[k]; });
pts.push({t:e.t,v:Math.round(sum/keys.length)});
});
}
pts.sort(function(a,b){ return a.t-b.t; });
if(pts.length>12) pts=pts.slice(-12);
var delta=pts.length>=2?(pts[pts.length-1].v-pts[0].v):null;
var badge=delta===null?(pts.length?pts[0].v+' б.':'немає даних'):((delta>=0?'+':'')+delta+' б.');
var h='<section class="sh-pchart"><div class="sh-pchart-h"><b>Прогрес середнього балу</b><span class="sh-pchart-b'+(delta!==null&&delta>0?' up':'')+'">'+esc(badge)+'</span></div>';
if(!pts.length){
return h+'<p class="sh-pchart-e">Додай бали пробників у предметах, щоб побачити графік зростання.</p></section>';
}
var W=460, H=152, L=34, R=14, T=14, B=24;
var vals=pts.map(function(p){ return p.v; });
var lo=Math.min(100,Math.floor((Math.min.apply(null,vals)-10)/25)*25), hi=200;
lo=Math.max(100,lo); if(hi-lo<50) lo=150;
var tmin=pts[0].t, tmax=pts[pts.length-1].t;
if(tmin===tmax){ tmin-=DAY; tmax+=DAY; }
function X(idx){ return pts.length===1?(L+(W-L-R)/2):(L+idx/(pts.length-1)*(W-L-R)); }
function Y(v){ return T+(1-(Math.max(lo,Math.min(hi,v))-lo)/(hi-lo))*(H-T-B); }
var sv='<svg viewBox="0 0 '+W+' '+H+'" class="sh-pchart-svg" role="img" aria-label="Прогрес середнього балу">';
[100,150,200].forEach(function(g){
if(g<lo||g>hi) return;
var y=Y(g).toFixed(1);
sv+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y+'" y2="'+y+'" class="sh-pgrid-l"/><text x="'+(L-6)+'" y="'+(+y+3.5).toFixed(1)+'" text-anchor="end" class="sh-pgrid-t">'+g+'</text>';
});
if(pts.length>1){
var poly=pts.map(function(p,i){ return X(i).toFixed(1)+','+Y(p.v).toFixed(1); }).join(' ');
var area=X(0).toFixed(1)+','+(H-B)+' '+poly+' '+X(pts.length-1).toFixed(1)+','+(H-B);
sv+='<polygon fill="'+sColor+'" fill-opacity=".10" points="'+area+'"/>';
sv+='<polyline fill="none" stroke="'+sColor+'" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" points="'+poly+'"/>';
}
pts.forEach(function(p,i){
var cx=X(i).toFixed(1), cy=Y(p.v).toFixed(1);
sv+='<circle cx="'+cx+'" cy="'+cy+'" r="4" fill="'+sColor+'" stroke="var(--card2)" stroke-width="1.8"><title>'+fmtDM(p.t)+': '+p.v+'</title></circle>';
if(i===0||i===pts.length-1||(pts.length>4&&i===Math.floor(pts.length/2))){
sv+='<text x="'+cx+'" y="'+(H-6)+'" text-anchor="'+(i===0&&pts.length>1?'start':i===pts.length-1&&pts.length>1?'end':'middle')+'" class="sh-pgrid-t">'+fmtDM(p.t)+'</text>';
}
});
sv+='</svg>';
return h+sv+'</section>';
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
var icChk='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>';
var icAim='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>';
var icBook='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H12v17H4.5A2.5 2.5 0 0 0 2 22z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H12v17h7.5a2.5 2.5 0 0 1 2.5 2z"/></svg>';
var icTrophy='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4a2 2 0 0 1-2-2V5h4"/><path d="M18 9h2a2 2 0 0 0 2-2V5h-4"/><path d="M6 4h12v6a6 6 0 0 1-12 0z"/><path d="M12 16v4"/><path d="M8 20h8"/></svg>';
var h='<header class="sh-head"><h1 class="sh-h1">Профіль</h1></header>'
+'<section class="sh-me"><div class="sh-ava" aria-hidden="true">'+esc(shown.charAt(0).toUpperCase())+'</div><div class="sh-me-t"><input class="sh-name" type="text" value="'+esc(name)+'" placeholder="Як тебе звати?" maxlength="30" aria-label="Ім\'я" autocomplete="off" oninput="setName(this.value,1)" onchange="setName(this.value)"><span>'+(code&&db?'☁️ підключено до хмари':'збережено в цьому браузері')+'</span></div><div class="sh-streak">🔥<b data-count="'+streak()+'">'+streak()+'</b><i>днів поспіль</i></div></section>'
+weekStreakHTML()
+pills
+'<div class="sh-pgrid">'
+'<div class="sh-pcell"><span class="sh-pic g">'+icChk+'</span><b><span data-count="'+d+'">'+d+'</span><small>/'+t+'</small></b><i>тем засвоєно</i></div>'
+'<div class="sh-pcell"><span class="sh-pic b">'+icAim+'</span><b class="'+(avg===null?'e':'')+'"'+(avg!==null?' data-count="'+avg+'" data-suf="%"':'')+'>'+(avg===null?'—':avg+'%')+'</b><i>середній «тест %» ('+tests+' тем)</i></div>'
+'<div class="sh-pcell"><span class="sh-pic o">'+icBook+'</span><b class="'+(mavg===null?'e':'')+'"'+(mavg!==null?' data-count="'+mavg+'"':'')+'>'+(mavg===null?'—':mavg)+'</b><i>середній бал пробників · '+mocks+' шт.</i></div>'
+'<div class="sh-pcell"><span class="sh-pic p">'+icTrophy+'</span><b class="'+(best?'':'e')+'"'+(best?' data-count="'+best+'"':'')+'>'+(best||'—')+'</b><i>найкращий пробник</i></div>'
+'</div>'
+profileScoreChartHTML(subs,pf)
+badgesHTML()
+'<section class="sh-sec"><h2 class="sh-sech">Налаштування</h2>'
+'<div class="card sh-set"><h3>Тема</h3><div class="sh-seg sh-seg3">'+[['auto','Авто'],['light','Світла'],['dark','Темна']].map(function(o){ return '<button type="button" class="'+(getTheme()===o[0]?'on':'')+'" onclick="setTheme(\''+o[0]+'\')">'+o[1]+'</button>'; }).join('')+'</div></div>'
+syncPanelHTML()
+'</section>';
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

/* ---------- Liquid Glass модалки й онбординг ---------- */
function closeGlassModal(){ var el=document.getElementById('lgModal'); if(!el) return; el.id=''; if(reducedMotion()){ el.remove(); return; } el.classList.add('out'); setTimeout(function(){ if(el.parentNode) el.remove(); },190); }
function glassConfirm(title,msg,onOk,danger){
closeGlassModal();
var d=document.createElement('div'); d.id='lgModal'; d.className='lg-backdrop';
d.innerHTML='<div class="lg-sheet" role="dialog" aria-modal="true"><div class="lg-handle"></div><h3>'+esc(title)+'</h3><p>'+esc(msg)+'</p><div class="lg-acts"><button type="button" id="lgCancel">Скасувати</button><button type="button" id="lgOk" class="'+(danger?'bad':'pri')+'">Підтвердити</button></div></div>';
document.body.appendChild(d);
d.addEventListener('click',function(e){ if(e.target===d) closeGlassModal(); });
document.getElementById('lgCancel').onclick=closeGlassModal;
document.getElementById('lgOk').onclick=function(){ closeGlassModal(); if(onOk) onOk(); };
}
function glassPrompt(title,msg,val,onOk){
closeGlassModal();
var d=document.createElement('div'); d.id='lgModal'; d.className='lg-backdrop';
d.innerHTML='<div class="lg-sheet" role="dialog" aria-modal="true"><div class="lg-handle"></div><h3>'+esc(title)+'</h3><p>'+esc(msg)+'</p><input type="text" id="lgInp" value="'+esc(val||'')+'" maxlength="60"><div class="lg-acts"><button type="button" id="lgCancel">Скасувати</button><button type="button" id="lgOk" class="pri">Зберегти</button></div></div>';
document.body.appendChild(d);
var inp=document.getElementById('lgInp'); if(inp){ inp.focus(); inp.select(); }
d.addEventListener('click',function(e){ if(e.target===d) closeGlassModal(); });
document.getElementById('lgCancel').onclick=closeGlassModal;
document.getElementById('lgOk').onclick=function(){ var v=inp?inp.value:''; closeGlassModal(); if(onOk) onOk(v); };
}
function startDaySession(){
var cDue=(typeof cardsDueCount==='function')?cardsDueCount(''):0;
var rDue=0; try{ rDue=reviewItems().filter(function(o){ return o.days<=0; }).length; }catch(e){}
if(cDue>0){
UI.tab='review'; UI.view=''; UI.review.tab='cards';
try{ localStorage.setItem('nmt-tab','review'); }catch(e){}
cardStart(''); render(); scrollTop0(); return;
}
if(rDue>0){
UI.tab='review'; UI.view=''; UI.review.tab='topics';
try{ localStorage.setItem('nmt-tab','review'); }catch(e){}
reviewStart(5); render(); scrollTop0(); return;
}
var nx=(typeof nextStep==='function')?nextStep():null;
if(nx){ openSubject(nx.s); return; }
shellGo('smart');
}
function daySessionBtnHTML(){
var cDue=(typeof cardsDueCount==='function')?cardsDueCount(''):0;
var rDue=0; try{ rDue=reviewItems().filter(function(o){ return o.days<=0; }).length; }catch(e){}
var sub=cDue?'Картки на сьогодні: '+cDue+' шт.':rDue?'Тем на повторення: '+rDue:'Швидкий старт за твоїм планом';
return '<button type="button" class="sh-cta-ses" onclick="startDaySession()"><div><b>▶ Почати сесію дня (10 хв)</b><span>'+sub+'</span></div><em>Старт</em></button>';
}
function openOnboarding(){
closeGlassModal();
var step=1, ob={name:getName(),goal:goalAvg()||200,exam:cfgGet('exam')||''};
var d=document.createElement('div'); d.id='lgModal'; d.className='lg-backdrop';
document.body.appendChild(d);
function draw(){
if(step===1){
d.innerHTML='<div class="lg-sheet" role="dialog" aria-modal="true"><div class="lg-handle"></div><h3>Крок 1 з 3 · Знайомство</h3><p>Як до тебе звертатися? Ім’я збережеться в профілі та хмарі.</p><input type="text" id="obName" value="'+esc(ob.name)+'" placeholder="Наприклад, Лев" maxlength="30"><div class="lg-acts"><button type="button" id="obSkip">Пропустити</button><button type="button" id="obNext" class="pri">Далі →</button></div></div>';
var i1=document.getElementById('obName'); if(i1) i1.focus();
document.getElementById('obSkip').onclick=function(){ try{ localStorage.setItem('nmt-onb','1'); }catch(e){} closeGlassModal(); };
document.getElementById('obNext').onclick=function(){ ob.name=(document.getElementById('obName').value||'').trim(); step=2; draw(); };
}else if(step===2){
d.innerHTML='<div class="lg-sheet" role="dialog" aria-modal="true"><div class="lg-handle"></div><h3>Крок 2 з 3 · Ціль балів</h3><p>На який середній бал НМТ націлюєшся?</p><div class="lg-pills">'+[160,180,190,200].map(function(g){ return '<button type="button" data-g="'+g+'" class="'+(ob.goal===g?'on':'')+'">'+g+'</button>'; }).join('')+'</div><div class="lg-acts"><button type="button" id="obBack">← Назад</button><button type="button" id="obNext" class="pri">Далі →</button></div></div>';
[].forEach.call(d.querySelectorAll('[data-g]'),function(b){ b.onclick=function(){ ob.goal=+b.getAttribute('data-g'); draw(); }; });
document.getElementById('obBack').onclick=function(){ step=1; draw(); };
document.getElementById('obNext').onclick=function(){ step=3; draw(); };
}else{
d.innerHTML='<div class="lg-sheet" role="dialog" aria-modal="true"><div class="lg-handle"></div><h3>Крок 3 з 3 · Дата НМТ</h3><p>Обери орієнтовну дату іспиту, щоб тренажер рахував темп.</p><input type="date" id="obDate" value="'+esc(ob.exam)+'"><div class="lg-acts"><button type="button" id="obBack">← Назад</button><button type="button" id="obDone" class="pri">Готово ✓</button></div></div>';
document.getElementById('obBack').onclick=function(){ step=2; draw(); };
document.getElementById('obDone').onclick=function(){
var dt=document.getElementById('obDate').value;
if(ob.name) setName(ob.name);
if(typeof setAllGoals==='function') setAllGoals(ob.goal);
if(dt&&typeof setExam==='function') setExam(dt);
try{ localStorage.setItem('nmt-onb','1'); }catch(e){}
closeGlassModal(); render();
};
}
}
draw();
}

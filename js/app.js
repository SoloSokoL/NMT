/* ===== Застосунок: рендер сторінки, збереження, запуск =====
   Підключається останнім; наприкінці викликається init(). */
var STATE = {};
var artifactCap = null;
function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function todayStr(){ var d=new Date(); return String(d.getDate()).padStart(2,'0')+'.'+String(d.getMonth()+1).padStart(2,'0'); }
function render(){
var overallDone=0, overallTotal=0, subjHtml=''; SUBJ_HTML={};
ORDER.forEach(function(subj){
var m=META[subj], list=TOPICS[subj], st=STATE[subj]||{};
var done=0;
list.forEach(function(_,i){ var e=st[TID[subj][i]]; if(e&&e.done) done++; });
overallDone+=done; overallTotal+=list.length;
var pct=Math.round(done/list.length*100);
subjHtml+='<div class="subject" id="sub-'+subj+'" data-s="'+subj+'" style="--c:'+m.color+'">';
var SUBJ_ICON={math:'📐',ukr:'🔤',hist:'🏛️',eng:'💬'};
subjHtml+='<h2>'+SUBJ_ICON[subj]+' '+m.name+'</h2>';
subjHtml+='<p class="meta">'+done+'/'+list.length+' · ≈'+m.time+'</p>';
subjHtml+='<div class="bar"><i style="width:'+pct+'%"></i></div>';
subjHtml+='<!--@mock-->';
var mocks=STATE.mockLog[subj]||[];
subjHtml+='<div class="mock" id="mock-'+subj+'"><h3>Додати бал пробника</h3><p class="meta mock-hint">Пройшов пробник НМТ/ЗНО на osvita.ua чи деінде? Впиши свій бал (100–200) — він піде в прогноз і графік.</p><form class="mock-form" onsubmit="return addMock(event,\''+subj+'\')"><label>Бал<input type="number" inputmode="numeric" min="0" max="200" placeholder="напр. 172" required id="mi-'+subj+'"></label><label>Джерело<select id="ms-'+subj+'"><option value="osvita.ua">osvita.ua</option><option value="НМТ">Офіційний НМТ</option><option value="школа">Школа / репетитор</option><option value="інше">Інше</option></select></label><label>Помилок<input type="number" inputmode="numeric" min="0" max="99" placeholder="—" id="me-'+subj+'"></label><button type="submit" class="pri">Додати</button></form>';
if(mocks.length){
subjHtml+='<div class="hist">';
mocks.forEach(function(mk,mi){ subjHtml+='<span class="chip">'+esc(mk.date)+': '+esc(mk.score)+(mk.src?' · '+esc(mk.src):'')+(mk.errs!==undefined&&mk.errs!==null?' · ❌'+esc(mk.errs):'')+'<button type="button" class="chip-x" title="Видалити" onclick="removeMock(\''+subj+'\','+mi+')">✕</button></span>'; });
subjHtml+='</div>';
} else {
subjHtml+='<p class="meta" style="padding-left:0">Ще немає записів</p>';
}
subjHtml+=trendHTML(mocks,m.color)+statsHTML(subj,mocks);
subjHtml+='</div>';
subjHtml+='<!--@links-->';
if(subj==='math'){
subjHtml+='<p class="meta" style="padding-left:0">🔢 Повні варіанти НМТ: <a href="'+MATH_TAG_BASE+'nmt.html" target="_blank" rel="noopener">тренувальні 2027</a> · <a href="'+MATH_TAG_BASE+'846/" target="_blank" rel="noopener">НМТ 2026, 1 сесія</a> · <a href="'+MATH_TAG_BASE+'847/" target="_blank" rel="noopener">2 сесія</a></p>';
}
if(subj==='eng'){
subjHtml+='<p class="meta" style="padding-left:0">Формат НМТ-2026: 32 завдання, 32 бали, 60 хв — 11 на відповідність (читання), 5 з вибором відповіді (читання), 16 на заповнення пропусків (граматика й лексика).</p>';
subjHtml+='<p class="meta" style="padding-left:0">🔢 Тести НМТ: <a href="'+FULL.ePR+'" target="_blank" rel="noopener">тренувальні 2027 (8 варіантів)</a> · '+[1,2,3,4,5,6,7,8].map(function(n){return '<a href="'+FULL['eV'+n]+'" target="_blank" rel="noopener">№'+n+'</a>';}).join(' ')+' · <a href="'+FULL.eT1+'" target="_blank" rel="noopener">НМТ 2026, 1 сесія</a> · <a href="'+FULL.eT2+'" target="_blank" rel="noopener">2 сесія</a> · <a href="'+FULL.eDEMO+'" target="_blank" rel="noopener">демо 2026</a> · <a href="'+FULL.eRQ+'" target="_blank" rel="noopener">10 випадкових завдань</a></p>';
}
subjHtml+='<!--@rows-->';
var seq=0;
BLOCKS[subj].forEach(function(block){
subjHtml+='<div class="block-h">'+esc(block.t)+'</div>';
block.idx.forEach(function(i){
seq++;
var title=list[i];
var d=st[TID[subj][i]]||{};
if(subj==='math'&&FINAL_ROWS[i]){
var chips=finalLinks(i).map(function(l){
return '<a class="fin-chip" href="'+l.url+'" target="_blank" rel="noopener">🔢 '+esc(l.label)+'</a>';
}).join('');
subjHtml+='<div class="row row-final'+(isDue(d)?' due':'')+'" id="r-'+subj+'-'+i+'" data-t="'+esc(title.toLowerCase())+'" data-d="'+(d.done?1:0)+'" data-w="'+wOf(TID[subj][i])+'">'
+'<div class="row-main">'
+'<input type="checkbox" aria-label="Тема виконана" '+(d.done?'checked':'')+' onchange="toggle(\''+subj+'\','+i+')">'+confBtn(subj,i,d)
+'<span class="t'+(d.done?' done':'')+'"><span class="num">'+seq+'.</span><span class="tt">🏁 '+esc(title)+'</span>'+wtTag(subj,i)+'</span>'
+'</div>'
+'<div class="fin-chips">'+chips+'</div>'
+'<div class="row-sub">'
+'<span class="date">'+esc(d.date||'')+'</span>'
+'<input class="n" placeholder="бал/нотатка" aria-label="Нотатка до теми" value="'+esc(d.note||'')+'" onchange="noteChange(\''+subj+'\','+i+',this.value)">'
+pctInput(subj,i,d)
+'</div>'
+'</div>';
return;
}
var linksHtml='';
if(subj==='eng'){
var engMock=/^Пробний НМТ/.test(title);
var artUrl=linkURL(ENG_THEORY[i])||webSearch(title,"англійська мова");
var engVid=ytSearch(title,"англійська мова");
var engTest=linkURL(ENG_TEST[i]);
linksHtml+=engMock?'<span class="lnk lnk-empty"></span><span class="lnk lnk-empty"></span>'
:'<a class="lnk" href="'+artUrl+'" target="_blank" rel="noopener" title="Теорія">'+li('book')+'</a><a class="lnk" href="'+engVid+'" target="_blank" rel="noopener" title="Відеоурок (пошук на YouTube)">'+li('play')+'</a>';
linksHtml+=engTest?'<a class="lnk" href="'+engTest+'" target="_blank" rel="noopener" title="Тестування-пробник НМТ з англійської">'+li('test')+'</a>':'<span class="lnk lnk-empty"></span>';
} else if(subj==='math'){
var existingUrl=linkURL(LINKS[subj][i]);
var articleUrl=(LINKS[subj][i]==='mPR')?null:existingUrl;
var videoUrl=ytSearch(title,"математика");
var testIcon=li('test');
var testUrl=MATH_TAG_BASE+(mathTestTag(title)||MATH_TAG_FALLBACK);
var testTitle='Тестування-пробник НМТ (osvita.ua)';
var mode=mathMode(title);
var artSecondary=(mode==='video');
var vidSecondary=(mode==='text');
var artHtml=articleUrl?'<a class="lnk'+(artSecondary?' lnk-secondary':'')+'" href="'+articleUrl+'" target="_blank" rel="noopener" title="Теорія (стаття)'+(artSecondary?' — додатково, спочатку відео':'')+'">'+li('book')+'</a>':'<span class="lnk lnk-empty"></span>';
var vidHtml='<a class="lnk'+(vidSecondary?' lnk-secondary':'')+'" href="'+videoUrl+'" target="_blank" rel="noopener" title="Відеоурок'+(vidSecondary?' — додатково, спочатку стаття':'')+'">'+li('play')+'</a>';
linksHtml+=(mode==='video'?(vidHtml+artHtml):(artHtml+vidHtml))
+(testUrl?'<a class="lnk" href="'+testUrl+'" target="_blank" rel="noopener" title="'+esc(testTitle)+'">'+testIcon+'</a>':'<span class="lnk lnk-empty"></span>');
} else {
var existingUrl=linkURL(LINKS[subj][i]);
var testUrl=existingUrl;
var subjCtx=(subj==='ukr')?"українська мова":"історія України";
var videoUrl=ytSearch(title,subjCtx);
var articleUrl=webSearch(title,subjCtx);
var mode=(subj==='ukr')?ukrMode(title):histMode(title);
var artSecondary=(mode==='video');
var vidSecondary=(mode==='text');
var artHtml='<a class="lnk'+(artSecondary?' lnk-secondary':'')+'" href="'+articleUrl+'" target="_blank" rel="noopener" title="Теорія (пошук статті)'+(artSecondary?' — додатково, спочатку відео':'')+'">'+li('book')+'</a>';
var vidHtml='<a class="lnk'+(vidSecondary?' lnk-secondary':'')+'" href="'+videoUrl+'" target="_blank" rel="noopener" title="Відеоурок'+(vidSecondary?' — додатково, спочатку стаття':'')+'">'+li('play')+'</a>';
linksHtml+=(mode==='video'?(vidHtml+artHtml):(artHtml+vidHtml))
+(testUrl?'<a class="lnk" href="'+testUrl+'" target="_blank" rel="noopener" title="Тестування-пробник НМТ">'+li('test')+'</a>':'<span class="lnk lnk-empty"></span>');
}
subjHtml+='<div class="row'+(isDue(d)?' due':'')+'" id="r-'+subj+'-'+i+'" data-t="'+esc(title.toLowerCase())+'" data-d="'+(d.done?1:0)+'" data-w="'+wOf(TID[subj][i])+'">'
+'<div class="row-main">'
+'<input type="checkbox" aria-label="Тема виконана" '+(d.done?'checked':'')+' onchange="toggle(\''+subj+'\','+i+')">'+confBtn(subj,i,d)
+'<span class="t'+(d.done?' done':'')+'"><span class="num">'+seq+'.</span><span class="tt">'+esc(title)+'</span>'+wtTag(subj,i)+'</span>'
+linksHtml
+'</div>'
+'<div class="row-sub">'
+'<span class="date">'+esc(d.date||'')+'</span>'
+'<input class="n" placeholder="бал/нотатка" aria-label="Нотатка до теми" value="'+esc(d.note||'')+'" onchange="noteChange(\''+subj+'\','+i+',this.value)">'
+pctInput(subj,i,d)+dueBtn(subj,i,d)
+'</div>'
+'</div>';
});
});
subjHtml+='</div>';
SUBJ_HTML[subj]=subjHtml; subjHtml='';
});
shellRender();
}

function noteChange(subj,i,val){
STATE[subj]=STATE[subj]||{};
var cur=STATE[subj][TID[subj][i]]||{};
cur.note=val; cur.upd=Date.now();
STATE[subj][TID[subj][i]]=cur;
persist();
}
function countChange(subj,i,val){
STATE[subj]=STATE[subj]||{};
var cur=STATE[subj][TID[subj][i]]||{};
cur.count=val; cur.upd=Date.now();
STATE[subj][TID[subj][i]]=cur;
persist();
}

function addMock(ev,subj){
ev.preventDefault();
var inp=document.getElementById('mi-'+subj);
var val=parseFloat(inp.value);
if(isNaN(val)) return false;
var before=forecast(subj).v;
var se=document.getElementById('ms-'+subj), ee=document.getElementById('me-'+subj);
logMock(subj,val,{src:se?se.value:'',errs:ee&&ee.value!==''?+ee.value:undefined});
render();
if(_lsLoadErr&&typeof toast==='function') toast('⚠️ Локальний запис пошкоджено — завантажено чистий стан (копію збережено).','err');
persist();
if(typeof mockToast==='function') mockToast(subj,before);
return false;
}

function removeMock(subj,idx){
var a=STATE.mockLog&&STATE.mockLog[subj]; if(!a||!a[idx]) return;
var e=a.splice(idx,1)[0];
STATE.del=STATE.del||{}; if(e&&e.id) STATE.del[e.id]=Date.now();
STATE.lupd=Date.now();
render();
if(_lsLoadErr&&typeof toast==='function') toast('⚠️ Локальний запис пошкоджено — завантажено чистий стан (копію збережено).','err');
persist();
}

var _lsSaveErr=false, _lsLoadErr=false;
// Запис у localStorage відкладено на 250 мс: серія швидких дій (галочки, картки) серіалізує стан один раз, а не щоразу.
// Перед згортанням/закриттям сторінки запис виконується негайно (pagehide / visibilitychange).
var _pT=null;
function persist(){ if(_pT) return; _pT=setTimeout(persistNow,250); }
function persistFlush(){ if(_pT) persistNow(); }
if(typeof window!=='undefined'&&window.addEventListener) window.addEventListener('pagehide',persistFlush);
if(typeof document!=='undefined'&&document.addEventListener) document.addEventListener('visibilitychange',function(){ if(document.visibilityState==='hidden') persistFlush(); });
function persistNow(){
if(_pT){ clearTimeout(_pT); _pT=null; }
try{
localStorage.setItem('nmt-tracker-state', JSON.stringify(STATE));
_lsSaveErr=false;
}catch(e){
if(!_lsSaveErr){
_lsSaveErr=true;
if(typeof toast==='function') toast('⚠️ Не вдалося зберегти прогрес у пам\'ять браузера. Збережи копію даних.','err');
}
}
cloudSave();
}

function loadSaved(){
try{
var raw=localStorage.getItem('nmt-tracker-state');
return raw?JSON.parse(raw):null;
}catch(e){
_lsLoadErr=true;
try{
var bad=localStorage.getItem('nmt-tracker-state');
if(bad) localStorage.setItem('nmt-tracker-state-corrupt',bad);
}catch(e2){}
return null;
}
}

function init(state){
backupLegacy();
try{ localStorage.removeItem('nmt-timer'); }catch(e){}
STATE=migrate(loadSaved()||state||{});
norm();
if(typeof seedStarterCards==='function') seedStarterCards(false); if(typeof seedTopicCards==='function') seedTopicCards(); if(typeof seedExtraCards==='function') seedExtraCards();
initFirebase();
if(!db&&SYNC.why==='sdk') SYNC.why='loading';
render();
if(_lsLoadErr&&typeof toast==='function') toast('⚠️ Локальний запис пошкоджено — завантажено чистий стан (копію збережено).','err');
bootLater(bootCloud);
}
// Хмара й шрифт Inter — після показу екрана, щоб повільний LTE не блокував запуск.
function bootLater(fn){ if(typeof requestIdleCallback==='function') requestIdleCallback(fn,{timeout:1500}); else setTimeout(fn,300); }
function bootCloud(){
try{ var l=document.createElement('link'); l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap'; document.head.appendChild(l); }catch(e){}
if(FIREBASE_CONFIG.apiKey==="ВСТАВ_СЮДИ") return;
ensureFirebase(function(err){
if(err){ SYNC.why='sdk'; syncUI(); return; }
initFirebase();
var code=getSyncCode();
if(!db||!code){ if(document.getElementById('cloud')) render(); return; }
cloudLoad(code,function(remote){
if(remote){
STATE=mergeState(STATE,remote); norm();
if(_lsLoadErr&&typeof toast==='function') toast('⚠️ Локальний запис пошкоджено — завантажено чистий стан (копію збережено).','err');
}
render();
});
});
}
init({"math":{},"ukr":{},"hist":{},"eng":{},"mockLog":{"math":[],"ukr":[],"hist":[],"eng":[]}});

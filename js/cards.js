// Вбудовані стартові колоди та seedStarterCards() визначені в js/cards-builtin.js
/* ===== Картки (Leitner) =====
    */
// ---- Картки (Leitner, 5 коробок) ----
var LB=[1,3,7,14,30];
function decksLive(){
return Object.keys(STATE.decks||{}).map(function(k){ return STATE.decks[k]; }).filter(function(d){ return d&&!d.x; }).sort(function(a,b){ return (a.o||0)-(b.o||0)||(a.id<b.id?-1:1); });
}
function cardsOf(deck){
return Object.keys(STATE.cards||{}).map(function(k){ return STATE.cards[k]; }).filter(function(c){ return c&&!c.x&&(!deck||c.d===deck); });
}
// ---- Теми карток: кожна картка відповідає темі предмета (індекс у TOPICS[предмет]) ----
function cardTopic(c){
if(!c) return -1;
if(typeof c.t==='number'&&c.t>=0) return c.t;
var m=/^bt-\w+-(\d+)-\d+$/.exec(c.id||'');
if(m) return +m[1];
m=/^(.*)-c(\d+)$/.exec(c.id||'');
if(m&&typeof CARD_TOPIC!=='undefined'&&CARD_TOPIC[m[1]]){ var v=CARD_TOPIC[m[1]][+m[2]]; if(typeof v==='number') return v; }
return -1;
}
function deckSubj(id){ var d=STATE.decks[id]; return (d&&d.subj)||''; }
function topicName(s,i){ return (typeof TOPICS!=='undefined'&&TOPICS[s]&&TOPICS[s][i])||''; }
function topicOpts(s,sel,first){
return '<option value="">'+first+'</option>'+((typeof TOPICS!=='undefined'&&TOPICS[s])||[]).map(function(n,i){ return '<option value="'+i+'"'+(i===sel?' selected':'')+'>'+esc(n)+'</option>'; }).join('');
}
function cdTopic(v){ UI.ct=v; cardsRefresh(); }
function cardDue(c){ return (c.n||0)<=Date.now(); }
function cardsDueCount(deck){ return cardsOf(deck).filter(cardDue).length; }
function curDeck(){
var ds=decksLive();
if(UI.cd&&STATE.decks[UI.cd]&&!STATE.decks[UI.cd].x) return UI.cd;
return ds.length?ds[0].id:'';
}
var _szT=0, _szV=0;
function stateSize(){ var n=Date.now(); if(n-_szT>30000){ _szT=n; try{ _szV=JSON.stringify(STATE).length; }catch(e){ _szV=0; } } return _szV; }
function cardsRefresh(){ updBox('cardBox',cardsHTML); }
function cdSel(id){ UI.cd=id; UI.ce=''; UI.ct=''; cardsRefresh(); }
function deckAdd(ev){
if(ev&&ev.preventDefault) ev.preventDefault();
var n=document.getElementById('dk-n'), s=document.getElementById('dk-s'); var name=(n.value||'').trim(); if(!name) return false;
var id='deck-'+uid('').slice(-8), t=Date.now();
STATE.decks[id]={id:id,name:name.slice(0,60),subj:s.value,o:t,upd:t};
UI.cd=id; persist(); cardsRefresh(); return false;
}
function deckRename(id){
var d=STATE.decks[id]; if(!d) return;
var go=function(v){ v=String(v||'').trim().slice(0,60); if(!v) return; d.name=v; d.upd=Date.now(); persist(); cardsRefresh(); };
if(typeof glassPrompt==='function') glassPrompt('Перейменувати колоду','Введи нову назву:',d.name,go);
else{ var v=prompt('Нова назва колоди:',d.name); if(v!==null) go(v); }
}
function deckDel(id){
var d=STATE.decks[id]; if(!d) return;
var cs=cardsOf(id);
var go=function(){
var n=Date.now();
cs.forEach(function(c){ STATE.cards[c.id]={id:c.id,x:1,upd:n}; });
STATE.decks[id]={id:id,x:1,upd:n};
UI.cd=''; render(); persist();
};
if(typeof glassConfirm==='function') glassConfirm('Видалити колоду?','Колода «'+d.name+'» і всі її картки будуть видалені.',go,true);
else if(confirm('Видалити колоду «'+d.name+'» разом із картками?')) go();
}
function cardAdd(ev){
if(ev&&ev.preventDefault) ev.preventDefault();
var q=document.getElementById('cd-q'), a=document.getElementById('cd-a'), dk=curDeck();
var qq=(q.value||'').trim().slice(0,500), aa=(a.value||'').trim().slice(0,500);
if(!dk||!qq||!aa) return false;
var id=uid('c'), n=Date.now();
var tt=document.getElementById('cd-tt'), tv=(tt&&tt.value!=='')?parseInt(tt.value,10):NaN;
STATE.cards[id]={id:id,d:dk,q:qq,a:aa,b:1,n:0,ts:n,upd:n};
if(tv>=0) STATE.cards[id].t=tv;
bump(); persist(); cardsRefresh();
setTimeout(function(){ var e=document.getElementById('cd-q'); if(e) e.focus(); },30);
return false;
}
function cardEdit(id){ UI.ce=id; cardsRefresh(); }
function cardSave(id){
var c=STATE.cards[id]; if(!c) return;
var qq=(document.getElementById('ce-q').value||'').trim().slice(0,500), aa=(document.getElementById('ce-a').value||'').trim().slice(0,500);
if(!qq||!aa) return;
var te=document.getElementById('ce-t'); if(te){ if(te.value==='') delete c.t; else c.t=parseInt(te.value,10); }
c.q=qq; c.a=aa; c.upd=Date.now(); UI.ce=''; persist(); cardsRefresh();
}
function cardDel(id){
if(!STATE.cards[id]) return;
var go=function(){ STATE.cards[id]={id:id,x:1,upd:Date.now()}; persist(); cardsRefresh(); };
if(typeof glassConfirm==='function') glassConfirm('Видалити картку?','Цю картку буде видалено з колоди.',go,true);
else if(confirm('Видалити картку?')) go();
}
function cardStart(deck,topic){
var tp=(topic===undefined||topic===null||topic==='')?-1:+topic;
var ids=cardsOf(deck).filter(function(c){ return cardDue(c)&&(tp<0||cardTopic(c)===tp); }).sort(function(a,b){ return (a.b-b.b)||((a.n||0)-(b.n||0)); }).slice(0,50).map(function(c){ return c.id; });
if(!ids.length) return;
UI.cs={q:ids,tot:ids.length,ok:0,flip:false,fin:false,deck:deck};
cardsRefresh(); cardFocus();
}
function cardFocus(){ setTimeout(function(){ var b=document.getElementById('cardNext'); if(b) b.focus(); },40); }
function cardFlip(){ if(typeof buzz==='function') buzz(6); UI.cs.flip=true; cardsRefresh(); cardFocus(); }
function cardAns(ok){
var cs=UI.cs; if(!cs||!cs.q.length) return;
if(typeof buzz==='function') buzz(ok?10:14);
var id=cs.q[0], c=STATE.cards[id], n=Date.now();
if(c&&!c.x){
if(ok) c.b=Math.min(5,(c.b||1)+1); else c.b=1;
c.n=dayStart(n,LB[c.b-1]); c.upd=n; bump(); dstat('cr');
}
if(ok){ cs.q.shift(); cs.ok++; } else cs.q.push(cs.q.shift());
cs.flip=false;
if(!cs.q.length) cs.fin=true;
persist(); cardsRefresh(); cardFocus();
}
function cardEnd(){ UI.cs=null; render(); }
function cardsSession(){
var cs=UI.cs;
var h='<div class="csess">';
if(cs.fin||!cs.q.length){
return h+'<h4>Сесію завершено 🎉</h4><p class="meta">Усі картки з цієї черги закріплено (знав без помилки: '+cs.ok+' з '+cs.tot+').</p><button type="button" class="ok" onclick="cardEnd()">Готово</button></div>';
}
var c=STATE.cards[cs.q[0]];
var tn=''; if(c){ var tq=cardTopic(c); if(tq>=0) tn=topicName(deckSubj(c.d),tq); }
h+='<p class="meta">'+(tn?'Тема: '+esc(tn)+' · ':'')+'Коробка '+(c?c.b:1)+' з 5</p>'
+'<div class="cface swipeable" aria-live="polite"><div class="cq">'+esc(c?c.q:'')+'</div>'+(cs.flip?'<div class="ca">'+esc(c?c.a:'')+'</div>':'')+'</div>'
+'<div class="plan-row">';
if(!cs.flip) h+='<button type="button" class="ok" id="cardNext" onclick="cardFlip()">Показати відповідь</button>';
else h+='<button type="button" class="ok" id="cardNext" onclick="cardAns(true)">✓ Знаю</button><button type="button" onclick="cardAns(false)">✗ Не знаю</button>';
return h+'<button type="button" onclick="cardEnd()">Завершити</button></div>'+(cs.flip?'<p class="swipe-hint">Свайп вправо — знаю · вліво — повторити</p>':'<p class="swipe-hint">Тапни по картці, щоб побачити відповідь</p>')+'</div>';
}
function cardsHTML(){
var ds=decksLive(), dk=curDeck(), due=cardsDueCount('');
var h='<details class="card blk box" id="cardBox"'+(isOpen('cardBox',false)||UI.cs?' open':'')+'><summary>🃏 Картки</summary>';
if(UI.cs) return h+cardsSession()+'</details>';
h+='<p class="meta">Інтервали за коробками (Leitner): 1 → 3 → 7 → 14 → 30 днів. «Не знаю» повертає картку в коробку 1.</p>';
h+='<div class="dks">'+ds.map(function(d){
var dc=cardsDueCount(d.id);
return '<button type="button" class="dk'+(d.id===dk?' on':'')+'" aria-pressed="'+(d.id===dk)+'" onclick="cdSel(\''+d.id+'\')">'+(d.subj?ICON[d.subj]+' ':'')+esc(d.name)+'</button>';
}).join('')+'</div>';
h+='<form class="plan-row" onsubmit="return deckAdd(event)"><input id="dk-n" type="text" maxlength="60" placeholder="нова колода" aria-label="Назва нової колоди"><select id="dk-s" aria-label="Предмет колоди"><option value="">без предмета</option>'+ORDER.map(function(s){ return '<option value="'+s+'">'+esc(META[s].name)+'</option>'; }).join('')+'</select><button type="submit">➕ Колода</button></form>';
if(dk){
var d=STATE.decks[dk], cs=cardsOf(dk), sj=deckSubj(dk), tsel=(UI.ct===''||UI.ct===undefined||UI.ct===null)?-1:+UI.ct;
var inT=function(c){ return tsel<0||cardTopic(c)===tsel; };
var dc=cs.filter(function(c){ return cardDue(c)&&inT(c); }).length, dAll=cs.filter(cardDue).length;
h+='<h4>'+esc(d.name)+' <button type="button" onclick="deckRename(\''+dk+'\')" aria-label="Перейменувати колоду">✎</button> <button type="button" onclick="deckDel(\''+dk+'\')" aria-label="Видалити колоду">🗑</button></h4>';
var tp={}; cs.forEach(function(c){ var t=cardTopic(c); if(t>=0) tp[t]=1; });
var tk=Object.keys(tp).map(Number).sort(function(x,y){ return x-y; });
if(sj&&tk.length) h+='<label class="fl">Тема<select id="cd-tf" aria-label="Фільтр за темою" onchange="cdTopic(this.value)"><option value="">Усі теми</option>'+tk.map(function(i){ return '<option value="'+i+'"'+(i===tsel?' selected':'')+'>'+esc(topicName(sj,i))+'</option>'; }).join('')+'</select></label>';
h+='<div class="plan-row"><button type="button" class="ok" '+(dc?'':'disabled ')+'onclick="cardStart(\''+dk+'\','+tsel+')">▶ '+(tsel>=0?'Повторювати тему':'Повторювати')+'</button>'+(due>dAll?'<button type="button" onclick="cardStart(\'\')">▶ Усі колоди</button>':'')+'</div>';
if(!cs.length) h+='<p class="meta">Колода порожня. Додай картки вручну.</p>';
h+='<form class="errform" onsubmit="return cardAdd(event)"><label class="fl">Питання<input id="cd-q" type="text" maxlength="500" required></label><label class="fl">Відповідь<input id="cd-a" type="text" maxlength="500" required></label>'+(sj?'<label class="fl">Тема<select id="cd-tt" aria-label="Тема картки">'+topicOpts(sj,tsel,'без теми')+'</select></label>':'')+'<button type="submit" class="ok">➕ Додати картку</button></form>';

var shown=cs.filter(inT);
if(shown.length){
var row=function(c){
if(UI.ce===c.id) return '<div class="er"><div class="eb"><input id="ce-q" type="text" maxlength="500" value="'+esc(c.q)+'" aria-label="Питання"><input id="ce-a" type="text" maxlength="500" value="'+esc(c.a)+'" aria-label="Відповідь">'+(sj?'<select id="ce-t" aria-label="Тема картки">'+topicOpts(sj,cardTopic(c),'без теми')+'</select>':'')+'</div><div class="ea"><button type="button" class="ok" onclick="cardSave(\''+c.id+'\')">💾</button><button type="button" onclick="cdSel(\''+dk+'\')">✕</button></div></div>';
return '<div class="er"><div class="eb"><b class="et">'+esc(c.q)+'</b><div class="em"><i>'+esc(c.a)+'</i> · <i>коробка '+c.b+'</i></div></div><div class="ea"><button type="button" aria-label="Редагувати" onclick="cardEdit(\''+c.id+'\')">✎</button><button type="button" aria-label="Видалити" onclick="cardDel(\''+c.id+'\')">🗑</button></div></div>';
};
var gr={}; shown.forEach(function(c){ var t=cardTopic(c); (gr[t]=gr[t]||[]).push(c); });
var gk=Object.keys(gr).map(Number).sort(function(x,y){ return (x<0?1e9:x)-(y<0?1e9:y); });
h+='<details class="subd"'+(tsel>=0||UI.ce?' open':'')+'><summary>Усі картки колоди</summary>';
gk.forEach(function(t){
if(sj&&(gk.length>1||t>=0)) h+='<h5 class="meta ctopic">'+esc(t>=0?topicName(sj,t):'Без теми')+'</h5>';
gr[t].slice().sort(function(x,y){ return (x.ts||0)-(y.ts||0); }).forEach(function(c){ h+=row(c); });
});
h+='</details>';
}
}else h+='<p class="meta">Колод немає — створи першу.</p>';
var sz=stateSize();
if(sz>700000) h+='<p class="meta warn">⚠️ Дані займають ≈'+Math.round(sz/1024)+' КБ. Хмара (Firestore) приймає документ до ≈1 МБ — не додавай багато зайвих карток.</p>';
return h+'</details>';
}


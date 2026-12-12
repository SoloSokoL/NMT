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
function cdSel(id){ UI.cd=id; UI.ce=''; cardsRefresh(); }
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
STATE.cards[id]={id:id,d:dk,q:qq,a:aa,b:1,n:0,ts:n,upd:n};
bump(); persist(); cardsRefresh();
setTimeout(function(){ var e=document.getElementById('cd-q'); if(e) e.focus(); },30);
return false;
}
function cardEdit(id){ UI.ce=id; cardsRefresh(); }
function cardSave(id){
var c=STATE.cards[id]; if(!c) return;
var qq=(document.getElementById('ce-q').value||'').trim().slice(0,500), aa=(document.getElementById('ce-a').value||'').trim().slice(0,500);
if(!qq||!aa) return;
c.q=qq; c.a=aa; c.upd=Date.now(); UI.ce=''; persist(); cardsRefresh();
}
function cardDel(id){
if(!STATE.cards[id]) return;
var go=function(){ STATE.cards[id]={id:id,x:1,upd:Date.now()}; persist(); cardsRefresh(); };
if(typeof glassConfirm==='function') glassConfirm('Видалити картку?','Цю картку буде видалено з колоди.',go,true);
else if(confirm('Видалити картку?')) go();
}
function cardStart(deck){
var ids=cardsOf(deck).filter(cardDue).sort(function(a,b){ return (a.b-b.b)||((a.n||0)-(b.n||0)); }).slice(0,50).map(function(c){ return c.id; });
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
h+='<p class="meta">Залишилось: '+cs.q.length+' · коробка '+(c?c.b:1)+' з 5</p>'
+'<div class="cface swipeable" aria-live="polite"><div class="cq">'+esc(c?c.q:'')+'</div>'+(cs.flip?'<div class="ca">'+esc(c?c.a:'')+'</div>':'')+'</div>'
+'<div class="plan-row">';
if(!cs.flip) h+='<button type="button" class="ok" id="cardNext" onclick="cardFlip()">Показати відповідь</button>';
else h+='<button type="button" class="ok" id="cardNext" onclick="cardAns(true)">✓ Знаю</button><button type="button" onclick="cardAns(false)">✗ Не знаю</button>';
return h+'<button type="button" onclick="cardEnd()">Завершити</button></div>'+(cs.flip?'<p class="swipe-hint">Свайп вправо — знаю · вліво — повторити</p>':'<p class="swipe-hint">Тапни по картці, щоб побачити відповідь</p>')+'</div>';
}
function cardsHTML(){
var ds=decksLive(), dk=curDeck(), due=cardsDueCount('');
var h='<details class="card blk box" id="cardBox"'+(isOpen('cardBox',false)||UI.cs?' open':'')+'><summary>🃏 Картки ('+due+' на повторення)</summary>';
if(UI.cs) return h+cardsSession()+'</details>';
h+='<p class="meta">Інтервали за коробками (Leitner): 1 → 3 → 7 → 14 → 30 днів. «Не знаю» повертає картку в коробку 1.</p>';
h+='<div class="dks">'+ds.map(function(d){
var dc=cardsDueCount(d.id);
return '<button type="button" class="dk'+(d.id===dk?' on':'')+'" aria-pressed="'+(d.id===dk)+'" onclick="cdSel(\''+d.id+'\')">'+(d.subj?ICON[d.subj]+' ':'')+esc(d.name)+(dc?' <i>'+dc+'</i>':'')+'</button>';
}).join('')+'</div>';
h+='<form class="plan-row" onsubmit="return deckAdd(event)"><input id="dk-n" type="text" maxlength="60" placeholder="нова колода" aria-label="Назва нової колоди"><select id="dk-s" aria-label="Предмет колоди"><option value="">без предмета</option>'+ORDER.map(function(s){ return '<option value="'+s+'">'+esc(META[s].name)+'</option>'; }).join('')+'</select><button type="submit">➕ Колода</button></form>';
if(dk){
var d=STATE.decks[dk], cs=cardsOf(dk), dc=cs.filter(cardDue).length, bx=[0,0,0,0,0];
cs.forEach(function(c){ bx[(c.b||1)-1]++; });
h+='<h4>'+esc(d.name)+' <button type="button" onclick="deckRename(\''+dk+'\')" aria-label="Перейменувати колоду">✎</button> <button type="button" onclick="deckDel(\''+dk+'\')" aria-label="Видалити колоду">🗑</button></h4>';
h+='<p class="meta">Коробки: '+bx.map(function(x,i){ return (i+1)+': '+x; }).join(' · ')+'</p>';
h+='<div class="plan-row"><button type="button" class="ok" '+(dc?'':'disabled ')+'onclick="cardStart(\''+dk+'\')">▶ Повторювати ('+dc+')</button>'+(due>dc?'<button type="button" onclick="cardStart(\'\')">▶ Усі колоди ('+due+')</button>':'')+'</div>';
if(!cs.length) h+='<p class="meta">Колода порожня. Додай картки вручну.</p>';
h+='<form class="errform" onsubmit="return cardAdd(event)"><label class="fl">Питання<input id="cd-q" type="text" maxlength="500" required></label><label class="fl">Відповідь<input id="cd-a" type="text" maxlength="500" required></label><button type="submit" class="ok">➕ Додати картку</button></form>';

if(cs.length){
h+='<details class="subd"><summary>Усі картки колоди</summary>';
cs.slice().sort(function(a,b){ return (a.ts||0)-(b.ts||0); }).slice(0,150).forEach(function(c){
if(UI.ce===c.id) h+='<div class="er"><div class="eb"><input id="ce-q" type="text" maxlength="500" value="'+esc(c.q)+'" aria-label="Питання"><input id="ce-a" type="text" maxlength="500" value="'+esc(c.a)+'" aria-label="Відповідь"></div><div class="ea"><button type="button" class="ok" onclick="cardSave(\''+c.id+'\')">💾</button><button type="button" onclick="cdSel(\''+dk+'\')">✕</button></div></div>';
else h+='<div class="er"><div class="eb"><b class="et">'+esc(c.q)+'</b><div class="em"><i>'+esc(c.a)+'</i> · <i>коробка '+c.b+'</i></div></div><div class="ea"><button type="button" aria-label="Редагувати" onclick="cardEdit(\''+c.id+'\')">✎</button><button type="button" aria-label="Видалити" onclick="cardDel(\''+c.id+'\')">🗑</button></div></div>';
});
if(cs.length>150) h+='<p class="meta">Показано перші 150.</p>';
h+='</details>';
}
}else h+='<p class="meta">Колод немає — створи першу.</p>';
var sz=stateSize();
if(sz>700000) h+='<p class="meta warn">⚠️ Дані займають ≈'+Math.round(sz/1024)+' КБ. Хмара (Firestore) приймає документ до ≈1 МБ — не додавай багато зайвих карток.</p>';
return h+'</details>';
}


/* ===== Рух і відгук інтерфейсу: переходи між екранами, лічильники, «пілюля» вкладок, конфеті, тости =====
   Підключається після shell.js: обгортає shellRender() і toggle(), нічого не змінюючи в логіці даних.
   Анімації входу запускаються лише коли змінився екран (вкладка/предмет/розділ) або при першому показі —
   а не при кожному кліку, бо render() перебудовує весь DOM. При prefers-reduced-motion усе вимкнено. */
var MOTION={key:null,tab:-1,cnt:null,t:null};
function reducedMotion(){ try{ return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches); }catch(e){ return false; } }
var _tpLbl=null, _tpLast=0;
function iosTaptic(doubleTap){
try{
if(!document.body) return;
var now=Date.now(); if(now-_tpLast<28) return; _tpLast=now;
if(!_tpLbl){
_tpLbl=document.createElement('label');
_tpLbl.setAttribute('aria-hidden','true');
_tpLbl.style.cssText='position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:0.001;pointer-events:none;z-index:-1;overflow:hidden';
var inp=document.createElement('input');
inp.type='checkbox'; inp.setAttribute('switch',''); inp.tabIndex=-1;
_tpLbl.appendChild(inp); document.body.appendChild(_tpLbl);
}
_tpLbl.click();
if(doubleTap) setTimeout(function(){ try{ _tpLbl.click(); }catch(e){} },48);
}catch(e){}
}
function buzz(ms){
var lvl=ms||12;
try{
var H=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Haptics;
if(H){
if(lvl>=16&&H.notification) H.notification({type:'SUCCESS'});
else if(lvl<=6&&H.impact) H.impact({style:'MEDIUM'});
else if(H.impact) H.impact({style:'HEAVY'});
return;
}
}catch(e){}
try{
if(navigator.vibrate){
navigator.vibrate(lvl>=14?[24,35,32]:lvl>=10?22:15);
return;
}
}catch(e){}
iosTaptic(lvl>=12);
}

/* ---------- тости ---------- */
var TOAST_T=null;
function toast(msg,kind){
var t=document.getElementById('toast');
if(!t){ t=document.createElement('div'); t.id='toast'; t.className='sh-toast'; t.setAttribute('role','status'); t.setAttribute('aria-live','polite'); document.body.appendChild(t); }
t.textContent=msg; t.setAttribute('data-k',kind||'');
t.classList.remove('on'); void t.offsetWidth; t.classList.add('on');
clearTimeout(TOAST_T); TOAST_T=setTimeout(function(){ t.classList.remove('on'); },2600);
}

/* ---------- конфеті ---------- */
function confetti(x,y,n){
if(reducedMotion()) return;
var box=document.getElementById('fx');
if(!box){ box=document.createElement('div'); box.id='fx'; box.className='sh-fx'; box.setAttribute('aria-hidden','true'); document.body.appendChild(box); }
var cols=['#5B93FF','#F8DE55','#2F9E44','#FF7A59','#B38BFF'], i;
n=n||18;
for(i=0;i<n;i++){
var p=document.createElement('i'), a=Math.random()*Math.PI*2, d=50+Math.random()*90;
p.className='cf'; p.style.left=x+'px'; p.style.top=y+'px';
p.style.setProperty('--dx',(Math.cos(a)*d).toFixed(0)+'px');
p.style.setProperty('--dy',(Math.sin(a)*d-40).toFixed(0)+'px');
p.style.setProperty('--r',((Math.random()*720-360)|0)+'deg');
p.style.background=cols[i%cols.length];
box.appendChild(p);
(function(el){ setTimeout(function(){ if(el.parentNode) el.parentNode.removeChild(el); },1100); })(p);
}
}
function burstAt(el){
if(!el||!el.getBoundingClientRect) return;
var r=el.getBoundingClientRect(); confetti(r.left+r.width/2,r.top+r.height/2);
}

/* ---------- лічильники: від 0 до значення data-count ---------- */
function countUp(root){
if(reducedMotion()) return;
var els=root.querySelectorAll('[data-count]');
[].forEach.call(els,function(el){
var to=+el.getAttribute('data-count'), suf=el.getAttribute('data-suf')||'';
if(!isFinite(to)||to<=0) return;
var t0=null, dur=750;
function step(ts){
if(t0===null) t0=ts;
var k=Math.min(1,(ts-t0)/dur), e=1-Math.pow(1-k,3);
el.textContent=Math.round(to*e)+suf;
if(k<1) requestAnimationFrame(step); else el.textContent=to+suf;
}
el.textContent='0'+suf;
requestAnimationFrame(step);
});
}

/* ---------- «пілюля» нижньої навігації їде до нової вкладки ---------- */
function slidePill(){
var bar=document.querySelector('.sh-tabbar'), pill=bar&&bar.querySelector('.sh-pill'); if(!pill) return;
var cur=+pill.getAttribute('data-i');
MOTION.tab=cur;
pill.style.setProperty('--i',cur);
}

/* ---------- обгортка рендера ---------- */
var _shellRenderBase=shellRender;
shellRender=function(){
var key=UI.tab+'|'+UI.view+'|'+(UI.view?UI.sv:''), first=MOTION.key===null, changed=key!==MOTION.key;
var prevView=MOTION.key?MOTION.key.split('|')[1]:'', dir=first?'fade':(UI.view&&!prevView)?'fwd':(!UI.view&&prevView)?'back':'fade';
var y=window.pageYOffset||0;
_shellRenderBase();
MOTION.key=key;
var main=document.querySelector('.sh-main');
if(main&&changed&&!reducedMotion()){
main.classList.remove('sh-in'); void main.offsetWidth;
main.setAttribute('data-dir',dir); main.classList.add('sh-in');
clearTimeout(MOTION.t); MOTION.t=setTimeout(function(){ if(main) main.classList.remove('sh-in'); },950);
countUp(main); // числа ростуть від 0 і при першому показі, і при кожному перемиканні вкладки/екрана
} else if(!changed){
// перемальовано без зміни екрана (клік по темі, фільтр…) — лишаємось на місці
if(y&&Math.abs((window.pageYOffset||0)-y)>2){ try{ window.scrollTo(0,y); }catch(e){} }
}
slidePill();
initSegThumb();
initTabDrag();
initCardSwipe();
checkDaily();
};

/* ---------- ціль дня: святкуємо лише коли лічильник реально виріс за цю сесію ---------- */
function checkDaily(){
var n=todayCount(), t=dailyTarget(), key='nmt-cel-'+isoDay(Date.now());
if(MOTION.cnt===null){ MOTION.cnt=n; return; }
if(n>MOTION.cnt&&n>=t){
var seen=false; try{ seen=!!localStorage.getItem(key); localStorage.setItem(key,'1'); }catch(e){}
if(!seen){ toast('🎉 Ціль дня виконано · '+n+' дій. Серія: '+streak()+' дн.','ok'); confetti(window.innerWidth/2,window.innerHeight*0.35,36); buzz(20); }
}
MOTION.cnt=n;
}

/* ---------- позначка теми → конфеті + короткий підсумок ---------- */
var _toggleBase=toggle;
toggle=function(s,i){
var was=!!(ST(s,i)&&ST(s,i).done);
_toggleBase(s,i);
if(was) return;
buzz(10);
var cb=document.querySelector('#r-'+s+'-'+i+' input[type=checkbox]');
burstAt(cb);
var f=forecast(s);
toast('✅ Тема пройдена'+(f.v!==null?' · прогноз '+META[s].name.split(' ')[0]+': '+f.v+(f.src==='topics'?' ≈':''):''));
};
/* ---------- запис пробника → одразу показуємо, як змінилась відстань до цілі (викликається з addMock в app.js) ---------- */
function mockToast(subj,before){
var after=forecast(subj).v; if(after===null) return;
toast('📝 Пробник збережено · прогноз '+after+(before!==null&&after!==before?' ('+(after>before?'+':'')+(after-before)+')':'')+' · ціль '+goalEff(subj)); buzz(12);
}

/* ---------- «Повторив ✓» → підтвердження й коли наступне повторення ---------- */
var _reviewTopicBase=reviewTopic;
reviewTopic=function(s,i,ok){
_reviewTopicBase(s,i,ok);
var x=dueIn(ST(s,i)); buzz(10);
toast(ok?'🔁 Повторено'+(x>0?' · наступний раз через '+x+' '+pl(x,['день','дні','днів']):''):'Позначено: треба закріпити');
};

/* ---------- Перетягуваний повзунок нижньої навігації (точна прив'язка до вкладок) ---------- */
var _drag={on:false,moved:false,startX:0,baseX:0,curX:0,maxX:0,xs:[],idx:0};
function initTabDrag(){
var bar=document.querySelector('.sh-tabbar');
if(!bar||bar._dragInit) return;
bar._dragInit=true;
function clamp(v,a,b){ return Math.max(a,Math.min(b,v)); }
function measure(){
var btns=bar.querySelectorAll('.sh-t'), xs=[];
for(var i=0;i<btns.length;i++) xs.push(btns[i].offsetLeft-5);
return xs;
}
function setHot(ni){
var btns=bar.querySelectorAll('.sh-t');
for(var i=0;i<btns.length;i++) btns[i].classList.toggle('drag-hot',i===ni);
}
function nearest(x,xs){
var best=0, bd=1e9;
for(var i=0;i<xs.length;i++){ var d=Math.abs(x-xs[i]); if(d<bd){ bd=d; best=i; } }
return best;
}
function onDown(e){
var pill=bar.querySelector('.sh-pill'); if(!pill) return;
if(e.button&&e.button!==0) return;
var xs=measure(); if(!xs.length) return;
_drag.on=true; _drag.moved=false; _drag.startX=e.clientX;
_drag.xs=xs; _drag.maxX=xs[xs.length-1];
var cur=clamp(+(pill.getAttribute('data-i')||0),0,xs.length-1);
_drag.baseX=xs[cur]; _drag.curX=_drag.baseX; _drag.idx=cur;
if(bar.setPointerCapture&&e.pointerId!==undefined){ try{ bar.setPointerCapture(e.pointerId); }catch(err){} }
}
function onMove(e){
if(!_drag.on) return;
var dx=e.clientX-_drag.startX;
if(!_drag.moved&&Math.abs(dx)>5){
_drag.moved=true; bar.classList.add('dragging');
bar.style.setProperty('--drag-x',_drag.baseX.toFixed(1)+'px');
setHot(_drag.idx);
}
if(!_drag.moved) return;
_drag.curX=clamp(_drag.baseX+dx,0,_drag.maxX);
bar.style.setProperty('--drag-x',_drag.curX.toFixed(1)+'px');
var ni=nearest(_drag.curX,_drag.xs);
if(ni!==_drag.idx){ _drag.idx=ni; setHot(ni); buzz(6); }
}
function onUp(){
if(!_drag.on) return;
var wasMoved=_drag.moved, ni=_drag.idx;
_drag.on=false; _drag.moved=false;
bar.classList.remove('dragging');
setHot(-1);
if(wasMoved&&TABS[ni]){
bar._skipClick=true;
setTimeout(function(){ bar._skipClick=false; },90);
if(TABS[ni][0]!==UI.tab||UI.view){ shellGo(TABS[ni][0]); }
else{ slidePill(); }
}
}
bar.addEventListener('pointerdown',onDown);
bar.addEventListener('pointermove',onMove);
bar.addEventListener('pointerup',onUp);
bar.addEventListener('pointercancel',onUp);
bar.addEventListener('click',function(e){ if(bar._skipClick){ e.preventDefault(); e.stopPropagation(); } },true);
}

/* ---------- Свайпи на флеш-картках ---------- */
function initCardSwipe(){
var cf=document.querySelector('.cface.swipeable');
if(!cf||cf._swInit) return;
cf._swInit=true;
var sx=0, sy=0, dx=0, active=false;
cf.addEventListener('pointerdown',function(e){
if(e.button&&e.button!==0) return;
active=true; sx=e.clientX; sy=e.clientY; dx=0;
cf.classList.add('swiping');
if(cf.setPointerCapture&&e.pointerId!==undefined){ try{ cf.setPointerCapture(e.pointerId); }catch(err){} }
});
cf.addEventListener('pointermove',function(e){
if(!active) return;
dx=e.clientX-sx;
if(Math.abs(e.clientY-sy)>45&&Math.abs(dx)<20){ active=false; cf.classList.remove('swiping'); cf.style.transform=''; return; }
if(UI.cs&&!UI.cs.flip) return;
cf.style.transform='translateX('+dx.toFixed(0)+'px) rotate('+(dx*0.04).toFixed(1)+'deg)';
cf.classList.toggle('swipe-ok',dx>55);
cf.classList.toggle('swipe-no',dx<-55);
});
function endSwipe(){
if(!active) return;
active=false; cf.classList.remove('swiping','swipe-ok','swipe-no');
if(UI.cs&&!UI.cs.flip){
if(Math.abs(dx)<10) cardFlip();
cf.style.transform=''; return;
}
if(dx>65){ cf.style.transform='translateX(120px) rotate(6deg)'; buzz(10); setTimeout(function(){ cardAns(true); },120); }
else if(dx<-65){ cf.style.transform='translateX(-120px) rotate(-6deg)'; buzz(10); setTimeout(function(){ cardAns(false); },120); }
else{ cf.style.transform=''; }
}
cf.addEventListener('pointerup',endSwipe);
cf.addEventListener('pointercancel',endSwipe);
}

var _hapticHook=true;
document.addEventListener('click',function(e){
var t=e.target&&e.target.closest?e.target.closest('.conf,.sh-goals button,.sh-pills button,.review-tabs button,.sh-seg button,.sh-sc'):null;
if(t) buzz(10);
},true);

/* ---------- ковзний повзунок у сегментах (FLIP: після перебудови DOM їде зі старого місця на нове) ---------- */
var _segPos={};
function initSegThumb(){
if(reducedMotion()) return;
[].forEach.call(document.querySelectorAll('.sh-seg'),function(seg,n){
var on=seg.querySelector('button.on'); if(!on) return;
var th=document.createElement('i'); th.className='sh-thumb'; th.setAttribute('aria-hidden','true');
var c=seg.style.getPropertyValue('--c'); if(c) th.style.background=c;
seg.insertBefore(th,seg.firstChild); seg.classList.add('has-thumb');
var key=n+'|'+(UI.tab||'')+'|'+(UI.sv||''), x=on.offsetLeft, w=on.offsetWidth, prev=_segPos[n];
th.style.width=w+'px';
if(prev&&prev.x!==x&&prev.tab===UI.tab){
th.style.transition='none'; th.style.transform='translateX('+prev.x+'px)'; th.style.width=prev.w+'px';
void th.offsetWidth; th.style.transition=''; th.style.width=w+'px';
}
th.style.transform='translateX('+x+'px)';
_segPos[n]={x:x,w:w,tab:UI.tab};
});
}

/* ---------- блиск під пальцем/курсором на картках предметів ---------- */
document.addEventListener('pointermove',function(e){
var c=e.target&&e.target.closest?e.target.closest('.sh-sc'):null; if(!c) return;
var r=c.getBoundingClientRect();
c.style.setProperty('--mx',((e.clientX-r.left)/r.width*100).toFixed(0)+'%');
c.style.setProperty('--my',((e.clientY-r.top)/r.height*100).toFixed(0)+'%');
},{passive:true});

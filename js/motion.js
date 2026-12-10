/* ===== Рух і відгук інтерфейсу: переходи між екранами, лічильники, «пілюля» вкладок, конфеті, тости =====
   Підключається після shell.js: обгортає shellRender() і toggle(), нічого не змінюючи в логіці даних.
   Анімації входу запускаються лише коли змінився екран (вкладка/предмет/розділ) або при першому показі —
   а не при кожному кліку, бо render() перебудовує весь DOM. При prefers-reduced-motion усе вимкнено. */
var MOTION={key:null,tab:-1,cnt:null};
function reducedMotion(){ try{ return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches); }catch(e){ return false; } }
function buzz(ms){ try{ if(navigator.vibrate) navigator.vibrate(ms||8); }catch(e){} }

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
var cur=+pill.getAttribute('data-i'), prev=MOTION.tab;
MOTION.tab=cur;
if(prev<0||prev===cur||reducedMotion()||!pill.animate) return;
function tf(i){ return 'translateX(calc('+i+' * (100% + 4px)))'; }
pill.animate([{transform:tf(prev)},{transform:tf(cur)}],{duration:420,easing:'cubic-bezier(.3,1.35,.5,1)'});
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
main.setAttribute('data-dir',dir); main.classList.add('sh-in');
setTimeout(function(){ if(main) main.classList.remove('sh-in'); },1200);
countUp(main);
} else if(!changed){
// перемальовано без зміни екрана (клік по темі, фільтр…) — лишаємось на місці
if(y&&Math.abs((window.pageYOffset||0)-y)>2){ try{ window.scrollTo(0,y); }catch(e){} }
}
slidePill();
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

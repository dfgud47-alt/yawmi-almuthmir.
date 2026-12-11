const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const KEY = "yawmi-almuthmir-v1";
const quotes = [
 "لا تنظري إلى حجم المهمة؛ اختاري خطوتك القادمة فقط.",
 "القليل المستمر يفتح أبواباً كبيرة.",
 "ابدئي بما تستطيعين، وسيأتي الباقي بالتدرّج.",
 "أنتِ لا تتأخرين؛ أنتِ تتعلمين كيف تسيرين بخطوتك.",
 "اجعلي العمل أيسر على نفسك، لا أثقل.",
 "استراحتك ليست تقصيراً؛ خذي نفساً ثم عودي متى استطعتِ."
];
let data = JSON.parse(localStorage.getItem(KEY) || '{"tasks":[],"sessions":[]}');
let remaining = 25*60, timerInterval = null, running = false, sessionStartedAt = null, selectedMinutes = 25;
function save(){localStorage.setItem(KEY,JSON.stringify(data));render();}
function safe(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function todayKey(){const d=new Date();return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;}
function todaySessions(){return data.sessions.filter(x=>x.day===todayKey());}
function minutesToday(){return todaySessions().reduce((a,x)=>a+x.minutes,0);}
function allMinutes(){return data.sessions.reduce((a,x)=>a+x.minutes,0);}
function allStepsDone(){return data.tasks.reduce((a,t)=>a+t.steps.filter(s=>s.done).length,0);}
function allSteps(){return data.tasks.reduce((a,t)=>a+t.steps.length,0);}
function showToast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2300);}
function render(){
 const done=data.tasks.filter(t=>t.done|| (t.steps.length && t.steps.every(s=>s.done))).length;
 $('#homeTaskCount').textContent=data.tasks.length;
 $('#homeDoneCount').textContent=allStepsDone();
 $('#homeFocus').textContent=minutesToday()+' د';
 $('#totalFocus').textContent=allMinutes()+' د';
 $('#totalDone').textContent=done;
 const next=data.tasks.find(t=>!t.done && !(t.steps.length&&t.steps.every(s=>s.done)));
 $('#nextTask').className='next-task'+(next?'':' empty');
 $('#nextTask').textContent=next?next.title:'لا توجد مهمة معلّقة الآن. أحسنتِ، يمكنك إضافة مهمة جديدة أو أخذ استراحة.';
 const list=$('#taskList');
 if(!data.tasks.length){list.innerHTML='<div class="empty-state">لم تضيفي مهام بعد 🌱<br>ابدئي بمهمة واحدة تشغل بالك، ثم قسّميها.</div>';}
 else list.innerHTML=data.tasks.map(t=>{
   const total=t.steps.length, count=t.steps.filter(s=>s.done).length, pct=total?Math.round(count/total*100):(t.done?100:0);
   return `<article class="task-card" data-id="${t.id}">
    <div class="task-head"><span class="task-title ${t.done?'done':''}">${safe(t.title)}</span><button class="icon-btn finish-task" title="إنهاء المهمة">${t.done?'✓':'○'}</button><button class="icon-btn delete-task" title="حذف">×</button></div>
    <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div><div class="progress-label">${total?`${count} من ${total} خطوات · ${pct}%`:(t.done?'اكتملت المهمة':'أضيفي خطوات صغيرة لتتبعي تقدمك')}</div>
    <ul class="subtasks">${t.steps.map(s=>`<li class="${s.done?'checked':''}"><input type="checkbox" data-step="${s.id}" ${s.done?'checked':''}><span>${safe(s.title)}</span></li>`).join('')}</ul>
    <form class="add-step"><input name="step" maxlength="100" placeholder="أضيفي خطوة صغيرة..."><button class="btn" type="submit">إضافة خطوة</button></form>
   </article>`;
 }).join('');
 const log=$('#sessionLog');
 const sessions=[...data.sessions].reverse().slice(0,12);
 log.innerHTML=sessions.length?sessions.map(x=>`<div class="session-item"><span>${safe(x.task||'جلسة تركيز')} <small>· ${safe(x.date)}</small></span><b>${x.minutes} دقيقة</b></div>`).join(''):'<p class="empty">ستظهر جلسات التركيز هنا بعد إتمامها.</p>';
}
function switchTab(name){$$('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===name));$$('.view').forEach(v=>v.classList.toggle('active',v.id===name));}
$$('.tab,[data-tab]').forEach(b=>b.addEventListener('click',()=>switchTab(b.dataset.tab)));
$('#taskForm').addEventListener('submit',e=>{e.preventDefault();const title=$('#taskTitle').value.trim();if(!title)return;data.tasks.unshift({id:Date.now().toString(),title,steps:[],done:false});$('#taskTitle').value='';save();showToast('أُضيفت المهمة. قسّميها على مهل 🌿');});
$('#taskList').addEventListener('submit',e=>{if(!e.target.matches('.add-step'))return;e.preventDefault();const card=e.target.closest('.task-card'),task=data.tasks.find(t=>t.id===card.dataset.id),input=e.target.elements.step,title=input.value.trim();if(!title)return;task.steps.push({id:Date.now().toString(),title,done:false});save();showToast('خطوة صغيرة جديدة!');});
$('#taskList').addEventListener('change',e=>{if(!e.target.matches('[data-step]'))return;const card=e.target.closest('.task-card'),task=data.tasks.find(t=>t.id===card.dataset.id),step=task.steps.find(s=>s.id===e.target.dataset.step);step.done=e.target.checked;if(task.steps.length&&task.steps.every(s=>s.done))showToast('أحسنتِ! اكتملت خطوات المهمة ✨');save();});
$('#taskList').addEventListener('click',e=>{const card=e.target.closest('.task-card');if(!card)return;const task=data.tasks.find(t=>t.id===card.dataset.id);if(e.target.closest('.delete-task')){if(confirm('هل تريدين حذف هذه المهمة؟')){data.tasks=data.tasks.filter(t=>t.id!==task.id);save();}}if(e.target.closest('.finish-task')){task.done=!task.done;save();showToast(task.done?'أحسنتِ، تم إنهاء المهمة!':'أُعيدت المهمة إلى القائمة.');}});
function displayTimer(){const m=Math.floor(remaining/60),s=remaining%60;$('#timerDisplay').textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');}
function stopTimer(){if(timerInterval)clearInterval(timerInterval);timerInterval=null;running=false;$('#timerStatus').textContent='جلسة تركيز';}
function startTimer(){if(running)return;running=true;sessionStartedAt=Date.now();$('#timerStatus').textContent='أنتِ في جلسة تركيز';timerInterval=setInterval(()=>{remaining--;displayTimer();if(remaining<=0){const mins=selectedMinutes;data.sessions.push({day:todayKey(),date:new Date().toLocaleDateString('ar'),minutes:mins,task:$('#timerTask').value.trim()});stopTimer();remaining=selectedMinutes*60;displayTimer();save();showToast('انتهت الجلسة! خذي استراحة لطيفة 🌿');}},1000);}
$('#startTimer').addEventListener('click',()=>{startTimer();});
$('#pauseTimer').addEventListener('click',()=>{stopTimer();$('#timerStatus').textContent='متوقف مؤقتاً';});
$('#resetTimer').addEventListener('click',()=>{stopTimer();remaining=selectedMinutes*60;displayTimer();});
$$('.timer-presets button').forEach(b=>b.addEventListener('click',()=>{stopTimer();selectedMinutes=Number(b.dataset.min);remaining=selectedMinutes*60;displayTimer();$$('.timer-presets button').forEach(x=>x.classList.toggle('selected',x===b));}));
$('#clearData').addEventListener('click',()=>{if(confirm('سيتم حذف المهام وسجل الوقت من هذا الجهاز. هل تريدين المتابعة؟')){data={tasks:[],sessions:[]};save();showToast('تم مسح بيانات التطبيق من هذا الجهاز.');}});
$('#todayLabel').textContent=new Date().toLocaleDateString('ar',{weekday:'long',day:'numeric',month:'long'});
$('#dailyQuote').textContent=quotes[new Date().getDate()%quotes.length];
displayTimer();render();
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
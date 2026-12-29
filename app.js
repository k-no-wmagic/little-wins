import { JOBS, tasksFor } from './routine.js';
import { registerPlugin } from '@capacitor/core';
import { extraTasks } from './extra-tasks.js';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

const categories={
  'Feel good':{icon:'🌿',tint:'#e6eddf',items:[['Take three slow, deep breaths.','Let your shoulders drop with each exhale.','1 MINUTE','🌿'],['Step outside and notice the sky.','A tiny change of scenery can reset your day.','2 MINUTES','☀️'],['Drink a glass of water.','Give yourself a small, kind reset.','1 MINUTE','💧'],['Stretch your arms above your head.','Reach tall, then let everything soften.','1 MINUTE','🙆']]},
  'Move a little':{icon:'🚶',tint:'#f4e8d9',items:[['Take a five-minute walk.','No destination needed. Just move.','5 MINUTES','🚶'],['Do ten easy shoulder rolls.','Slow circles, forward and back.','1 MINUTE','🌼'],['Stand up and stretch your legs.','A little movement is plenty.','2 MINUTES','🧘'],['Dance to one song you love.','There are no wrong moves.','3 MINUTES','💃']]},
  'Clear your space':{icon:'🪴',tint:'#e3ede9',items:[['Clear one small surface.','A desk corner or bedside table counts.','3 MINUTES','🪴'],['Put five things back in their place.','Stop at five. That’s already a win.','2 MINUTES','🧺'],['Open a window for fresh air.','Let the room take a slow breath too.','1 MINUTE','🪟'],['Tidy your bag or backpack.','Take out one thing you don’t need.','3 MINUTES','🎒']]},
  'Make a moment':{icon:'☕',tint:'#f1e8e4',items:[['Send someone a kind message.','A small hello can make someone’s day.','2 MINUTES','💌'],['Write down one good thing from today.','Little things count, too.','1 MINUTE','✍️'],['Make yourself a favorite drink.','Take a moment to enjoy the first sip.','4 MINUTES','☕'],['Put on a song that makes you smile.','Stay for the whole song if you can.','3 MINUTES','🎶']]}
};
const defaults=Object.entries(categories).flatMap(([category,data])=>data.items.map((x,i)=>({id:`${category}-${i}`,title:x[0],detail:x[1],duration:x[2],emoji:x[3],category,active:true,custom:false})));
defaults.push(...extraTasks);
let state=JSON.parse(localStorage.getItem('littlewins')||'null')||{tasks:defaults,done:0,randomNotifications:{enabled:true,minMinutes:2,maxMinutes:30},randomNotificationsConfigured:false,lastDay:new Date().toDateString(),seen:[]};
for(const t of extraTasks)if(!state.tasks.some(s=>s.id===t.id))state.tasks.push({...t});
if(!state.randomNotifications)state.randomNotifications={enabled:true,minMinutes:2,maxMinutes:30};
if(typeof state.randomNotificationsConfigured!=='boolean')state.randomNotificationsConfigured=false;
const dayKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
if(!state.history){state.history={};if(state.done>0)state.history[dayKey(new Date(state.lastDay))]=Array.from({length:state.done},()=>({title:'Completed task'}))}
for(const t of state.tasks)if(String(t.id).startsWith('extra-'))t.detail='';
if(state.lastDay!==new Date().toDateString()){state.done=0;state.seen=[];state.lastDay=new Date().toDateString()}
const $=id=>document.getElementById(id);let current=null,toastTimer;
function save(){localStorage.setItem('littlewins',JSON.stringify(state));$('doneCount').textContent=state.done;$('streakText').textContent=state.done?`${state.done} little ${state.done===1?'win':'wins'} today`:'Your day, your pace';$('streakSub').textContent=state.done?'Look at you, making space for yourself.':'No pressure. Every little bit counts.'}
function nextTask(cat=null){let items=state.tasks.filter(t=>t.active&&(!cat||groupFor(t.category)===(GROUPS[cat]?cat:groupFor(cat))));if(!items.length){showToast('No tasks in this collection yet');return}let unseen=items.filter(t=>!state.seen.includes(t.id));if(!unseen.length){state.seen=[];unseen=items}let t=unseen[Math.floor(Math.random()*unseen.length)];current=t;state.seen.push(t.id);$('taskTitle').textContent=t.title;$('taskDetail').textContent=t.detail;$('taskDuration').innerHTML=`◷ &nbsp;${t.duration}`;$('taskEmoji').textContent=t.emoji;$('taskCategory').textContent=`✦\u00a0${t.category.toUpperCase()}`;$('taskCount').textContent=cat?`${cat} collection`:'A tiny win, waiting';save()}
function showToast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2200)}
const reminderIdStart=700000;
async function syncDeviceNotifications(requestPermission=false){
  if(!Capacitor.isNativePlatform())return false;
  try{
    const pending=await LocalNotifications.getPending();
    const owned=pending.notifications.filter(n=>n.id>=reminderIdStart&&n.id<reminderIdStart+500);
    if(owned.length)await LocalNotifications.cancel({notifications:owned.map(n=>({id:n.id}))});
    if(!state.randomNotifications.enabled)return true;
    let permission=await LocalNotifications.checkPermissions();
    if(permission.display!=='granted'&&requestPermission)permission=await LocalNotifications.requestPermissions();
    if(permission.display!=='granted')return false;
    const active=state.tasks.filter(t=>t.active);if(!active.length)return false;
    const notifications=[];let at=new Date();let previousTaskId=null;
    const minimum=state.randomNotifications.minMinutes;const maximum=state.randomNotifications.maxMinutes;
    for(let slot=0;notifications.length<400&&slot<3000;slot++){
      const gap=minimum+Math.floor(Math.random()*(maximum-minimum+1));
      at=new Date(at.getTime()+gap*60*1000);
      const suitable=at<(state.pausedUntil||0)?[]:tasksFor(state.routine,active,at);if(!suitable.length)continue;
      const choices=suitable.length>1?suitable.filter(t=>t.id!==previousTaskId):suitable;
      const task=choices[Math.floor(Math.random()*choices.length)];previousTaskId=task.id;
      notifications.push({id:reminderIdStart+notifications.length,title:'A little win for you',body:task.title,schedule:{at},isExactNotification:false,actionTypeId:'task-actions',extra:{taskId:task.id,emoji:task.emoji||'✨'}});
    }
    if(notifications.length)await LocalNotifications.schedule({notifications});
    return true;
  }catch(error){console.error('Could not schedule reminders',error);return false}
}
function groupFor(category){return Object.keys(GROUPS).find(n=>GROUPS[n].includes(category))||'Reset'}
const GROUP_CARDS={Unwind:{icon:'🟣',tint:'#e8eee0'},Move:{icon:'🟠',tint:'#f5e8da'},Breathe:{icon:'🔵',tint:'#e1ede9'},Reset:{icon:'🟢',tint:'#f0e7e5'}};
function renderCategories(){const box=$('categoryList');box.innerHTML='';Object.entries(GROUP_CARDS).forEach(([name,c])=>{let b=document.createElement('button');b.className='category-card';b.style.background=`linear-gradient(140deg,${c.tint},#fffefa 75%)`;b.innerHTML=`<span class="cat-icon">${c.icon}</span><strong>${name}</strong>`;b.onclick=()=>nextTask(name);box.appendChild(b)})}
function openDialog(title,eyebrow,html){$('dialogTitle').textContent=title;$('dialogEyebrow').textContent=eyebrow;$('dialogBody').innerHTML=html;$('panelDialog').showModal()}
function taskPanel(){queueMicrotask(groupTasks);let rows=state.tasks.map((t,i)=>`<div class="task-list-item"><span class="mini-emoji" aria-hidden="true">${t.emoji}</span><label class="task-list-copy" for="task-${i}"><b>${esc(t.title)}</b><small>${esc(t.category)} · ${t.duration.toLowerCase()}</small></label><input class="list-check" id="task-${i}" type="checkbox" data-index="${i}" ${t.active?'checked':''} aria-label="Include ${esc(t.title)}">${t.custom?`<button class="remove-task" type="button" data-index="${i}" aria-label="Remove ${esc(t.title)}">×</button>`:''}</div>`).join('');openDialog('Your little list','MAKE IT YOURS',`<div class="task-list">${rows}</div><form class="add-form" id="addForm"><input id="newTask" maxlength="70" placeholder="Add your own tiny task…" required><button type="submit">Add</button></form>`);document.querySelectorAll('.list-check').forEach(c=>c.onchange=()=>{state.tasks[+c.dataset.index].active=c.checked;save();if(state.randomNotificationsConfigured)syncDeviceNotifications(false)});document.querySelectorAll('.remove-task').forEach(b=>b.onclick=()=>{const index=Number(b.dataset.index);const task=state.tasks[index];if(!task?.custom||!window.confirm(`Remove “${task.title}” from your list?`))return;state.tasks.splice(index,1);state.seen=state.seen.filter(id=>id!==task.id);const wasCurrent=current?.id===task.id;if(wasCurrent)current=null;save();if(state.randomNotificationsConfigured)syncDeviceNotifications(false);if(wasCurrent)nextTask();taskPanel();showToast('Removed from your list')});$('addForm').onsubmit=e=>{e.preventDefault();let title=$('newTask').value.trim();if(!title)return;state.tasks.push({id:`custom-${Date.now()}`,title,detail:'Your own little win, at your own pace.',duration:'2 MINUTES',emoji:'✨',category:'My tasks',active:true,custom:true});save();if(state.randomNotificationsConfigured)syncDeviceNotifications(false);taskPanel();showToast('Added to your list ✨')}}
function reminderPanel(){queueMicrotask(addRoutineSection);queueMicrotask(addExtras);const prefs=state.randomNotifications;openDialog('Random task nudges','YOUR RHYTHM',`<div class="reminder-card"><h3>A task, at a random moment</h3><p>We’ll pick an active task at random, then send the next nudge after a random gap in this range.</p><div class="interval-row"><label class="interval-field">Minimum gap<input type="number" min="2" max="30" value="${prefs.minMinutes}" data-min-gap></label><span class="interval-to">to</span><label class="interval-field">Maximum gap<input type="number" min="2" max="30" value="${prefs.maxMinutes}" data-max-gap></label><label class="interval-toggle">On <input class="toggle" type="checkbox" data-random-enabled ${prefs.enabled?'checked':''}></label></div></div><button class="save-button" id="saveReminders">Save reminder settings</button><p style="font-size:10px;color:#879187;line-height:1.5">The Android app queues 400 upcoming random nudges and refreshes the queue when you open the app. Battery settings may delay notifications slightly.</p>`);$('saveReminders').onclick=async()=>{const min=Number(document.querySelector('[data-min-gap]').value);const max=Number(document.querySelector('[data-max-gap]').value);if(!Number.isInteger(min)||!Number.isInteger(max)||min<2||max>30||min>=max){showToast('Choose a range from 2 to 30 minutes');return}state.randomNotifications={enabled:document.querySelector('[data-random-enabled]').checked,minMinutes:min,maxMinutes:max};state.randomNotificationsConfigured=true;save();const ok=await syncDeviceNotifications(true);$('panelDialog').close();if(!Capacitor.isNativePlatform())showToast('Saved. Alerts work in the Android app.');else showToast(ok?(state.randomNotifications.enabled?'Random task nudges are set ✨':'Reminders are off'):'Allow notifications in Android settings to receive nudges')}}
function esc(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
document.addEventListener('DOMContentLoaded',()=>{let d=new Date();$('todayLabel').textContent=d.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}).toUpperCase();renderCategories();$('shuffleBtn').onclick=()=>nextTask();$('skipBtn').onclick=()=>nextTask(current?.category==='My tasks'?null:current?.category||null);$('doneBtn').onclick=()=>{if(!current)return;state.done++;(state.history[dayKey(new Date())]??=[]).push({title:current.title,emoji:current.emoji});showToast('That counts. Nice work ✨');nextTask(current.category==='My tasks'?null:current.category)};$('allTasksBtn').onclick=taskPanel;$('tasksNav').onclick=taskPanel;$('logNav').onclick=logPanel;$('remindersNav').onclick=reminderPanel;$('settingsOpen').onclick=reminderPanel;$('dialogClose').onclick=()=>$('panelDialog').close();$('panelDialog').addEventListener('click',e=>{if(e.target===$('panelDialog'))$('panelDialog').close()});save();nextTask();if(state.randomNotificationsConfigured)syncDeviceNotifications(false)});

function logPanel(){
  const days=Object.keys(state.history).sort().reverse();
  const body=days.map(key=>{
    const [y,m,d]=key.split('-').map(Number);
    const label=new Date(y,m-1,d).toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short',year:'numeric'});
    const items=state.history[key];
    return `<h3 class="log-day">${label} · ${items.filter(t=>!t.skipped).length} done</h3>`+items.map(t=>`<div class="task-list-item"><span class="mini-emoji" aria-hidden="true">${t.skipped?'↷':t.emoji||'✓'}</span><div><b>${esc(t.title)}</b>${t.skipped?'<small>Skipped</small>':''}</div></div>`).join('');
  }).join('');
  openDialog('Your little log','PAST WINS',`<div class="task-list">${body||'<p>No wins logged yet.</p>'}</div>`);
}

// Win and Skip buttons on reminders
const WinInbox=registerPlugin('WinInbox');
async function collectReminderActions(){
  const {items}=await WinInbox.drain();
  if(!items.length)return;
  const today=new Date().toDateString();
  if(state.lastDay!==today){state.done=0;state.seen=[];state.lastDay=today}
  for(const item of items){
    const at=new Date(item.at);
    const task=state.tasks.find(t=>t.id===item.taskId);
    const entry={title:task?.title||item.title,emoji:task?.emoji};
    if(item.action==='skip')entry.skipped=true;else if(at.toDateString()===today)state.done++;
    (state.history[dayKey(at)]??=[]).push(entry);
  }
  save();
  $('doneCount').textContent=state.done;
}
if(Capacitor.isNativePlatform()){
  LocalNotifications.registerActionTypes({types:[{id:'task-actions',actions:[{id:'win',title:'Win'},{id:'skip',title:'Skip'}]}]}).catch(console.error);
  const collect=()=>collectReminderActions().catch(console.error);
  WinInbox.addListener('changed',collect);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)collect()});
  collect();
}

function routineValues(){
  return state.routine??{jobs:[],workStart:'09:00',workEnd:'17:00',days:[1,2,3,4,5],wake:'07:00',sleep:'23:00'};
}
function addRoutineSection(){
  const r=routineValues(),box=document.createElement('div');
  box.className='reminder-card routine';
  const tick=(name,value,label,on)=>`<label><input type="checkbox" name="${name}" value="${value}" ${on?'checked':''}> ${label}</label>`;
  const time=(name,label)=>`<label>${label} <input type="time" name="${name}" value="${r[name]}"></label>`;
  box.innerHTML=`<h3>What’s your day mostly like?</h3>${Object.entries(JOBS).map(([k,v])=>tick('job',k,v,r.jobs.includes(k))).join('')}
    ${time('workStart','Work starts')}${time('workEnd','Work ends')}
    <p>Work days</p><div class="days">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d,i)=>tick('day',i,d,r.days.includes(i))).join('')}</div>
    ${time('wake','Wake up')}${time('sleep','Bedtime')}
    <p>After work you get everything. No reminders while you sleep.</p>
    <button type="button" data-save>Save my day</button> <button type="button" data-off>Day off today</button>`;
  const apply=async(extra,message)=>{
    const picked=name=>[...box.querySelectorAll(`[name=${name}]:checked`)].map(i=>i.value);
    const value=name=>box.querySelector(`[name=${name}]`).value||r[name];
    state.routine={saved:true,jobs:picked('job'),days:picked('day').map(Number),workStart:value('workStart'),workEnd:value('workEnd'),wake:value('wake'),sleep:value('sleep'),dayOff:r.dayOff,...extra};
    save();await syncDeviceNotifications();showToast(message);
  };
  box.querySelector('[data-save]').onclick=()=>apply({},'Your day is saved');
  box.querySelector('[data-off]').onclick=()=>apply({dayOff:new Date().toDateString()},'Enjoy your day off');
  $('dialogBody').append(box);
}
// ask once, on first launch
if(!state.routine){reminderPanel();state.routine=routineValues();save()}

const GROUPS={
  'Unwind':['Eyes','Jaw','Neck','Shoulders','Wrists','Fingers','Hands'],
  'Move':['Move a little','Spine','Core','Hips','Knees','Legs','Ankles','Feet','Posture','Balance','Mobility','Micro-mobility'],
  'Breathe':['Feel good','Make a moment','Breathing','Grounding','Relaxation','Anxiety'],
  'Reset':['My tasks','Reset','Clear your space']
};
const openGroups=new Set();
function groupTasks(){
  const list=$('dialogBody').querySelector('.task-list');
  if(!list)return;
  const rows=[...list.querySelectorAll('.task-list-item')];
  const names=Object.keys(GROUPS);
  const groupOf=row=>{const c=state.tasks[+row.querySelector('.list-check').dataset.index].category;return names.find(n=>GROUPS[n].includes(c))||'Reset'};
  for(const name of names){
    const mine=rows.filter(r=>groupOf(r)===name);
    const box=document.createElement('details'),title=document.createElement('summary'),all=document.createElement('input'),text=document.createElement('span');
    box.className='task-group';box.open=openGroups.has(name);
    box.ontoggle=()=>box.open?openGroups.add(name):openGroups.delete(name);
    all.type='checkbox';all.setAttribute('aria-label',`Include all of ${name}`);
    const refresh=()=>{
      const on=mine.filter(r=>r.querySelector('.list-check').checked).length;
      all.checked=on>0&&on===mine.length;all.indeterminate=on>0&&on<mine.length;
      text.textContent=`${name} (${on}/${mine.length})`;
    };
    all.onclick=e=>e.stopPropagation();
    all.onchange=()=>{
      for(const row of mine){const c=row.querySelector('.list-check');c.checked=all.checked;state.tasks[+c.dataset.index].active=all.checked}
      refresh();save();
      if(state.randomNotificationsConfigured)syncDeviceNotifications(false);
    };
    box.addEventListener('change',refresh);
    title.append(all,text);box.append(title,...mine);list.append(box);refresh();
  }
}

function weekSummary(){
  const from=Date.now()-6*864e5,first=dayKey(new Date(from)),counts={};let total=0;
  for(const [day,items] of Object.entries(state.history))if(day>=first)for(const item of items){
    if(item.skipped)continue;
    total++;
    const task=state.tasks.find(t=>t.title===item.title);
    if(task){const g=groupFor(task.category);counts[g]=(counts[g]||0)+1}
  }
  const best=Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0];
  return `${total} wins in the last 7 days${best?`, mostly ${best}`:''}.`;
}
function updateWidget(){
  if(!Capacitor.isNativePlatform())return;
  WinInbox.setWidget({tasks:state.tasks.filter(t=>t.active).map(t=>({id:t.id,title:t.title,emoji:t.emoji||'✨'}))}).catch(console.error);
}
function addExtras(){
  const box=document.createElement('div');box.className='reminder-card extras';
  box.innerHTML=`<h3>This week</h3><p>${weekSummary()}</p>
    <h3>Reminders</h3><button data-do="pause">Quiet for 1 hour</button><button data-do="resume">Resume</button><button data-do="test">Send test reminder</button>
    <p>Late or missing? In Android settings, allow Little Wins to use the battery without restrictions.</p>
    <h3>Backup</h3><textarea rows="3" aria-label="Backup text" placeholder="Paste a backup here to restore"></textarea>
    <button data-do="copy">Copy backup</button><button data-do="restore">Restore</button>
    <h3>Share</h3><button data-do="share">Copy app link</button><button data-do="feedback">Copy feedback link</button>
    <p>Your tasks and log stay on this phone. No account, ads or tracking.</p>`;
  const area=box.querySelector('textarea'),repo='https://github.com/k-no-wmagic/little-wins';
  const copy=async(text,message)=>{try{await navigator.clipboard.writeText(text);showToast(message)}catch{area.value=text;area.select();showToast('Select and copy the text in the box')}};
  const pause=async(until,message)=>{state.pausedUntil=until;save();await syncDeviceNotifications(false);showToast(message)};
  const actions={
    pause:()=>pause(Date.now()+36e5,'Quiet for 1 hour'),
    resume:()=>pause(0,'Reminders resumed'),
    test:async()=>{
      if(!Capacitor.isNativePlatform())return showToast('Works in the Android app');
      if((await LocalNotifications.requestPermissions()).display!=='granted')return showToast('Allow notifications first');
      await LocalNotifications.schedule({notifications:[{id:799999,title:'Test reminder',body:'Reminders are working.',schedule:{at:new Date(Date.now()+5000)}}]});
      showToast('Arriving in a few seconds');
    },
    copy:()=>copy(JSON.stringify(state),'Backup copied. Save it somewhere safe.'),
    restore:()=>{
      let data;try{data=JSON.parse(area.value)}catch{}
      if(!Array.isArray(data?.tasks)||!data.history)return showToast('That is not a Little Wins backup');
      if(!area.dataset.sure){area.dataset.sure='1';return showToast('This replaces your data. Tap Restore again.')}
      Object.assign(state,data);save();location.reload();
    },
    share:()=>copy(repo+'/releases/latest','App link copied'),
    feedback:()=>copy(repo+'/issues','Feedback link copied')
  };
  box.onclick=e=>{const action=actions[e.target.dataset.do];if(action)Promise.resolve(action()).catch(console.error)};
  $('dialogBody').append(box);
}
updateWidget();
document.addEventListener('visibilitychange',()=>{if(document.hidden)updateWidget()});

'use strict';
// 每個任務都有固定 ID：更改名稱或排列順序不會遺失當天進度。
// priority: 1=優先、2=一般；duration: 1=短、2=中、3=長（建議值，可自行調整）。
const TASKS = [
  {id:'trees', title:'砍伐樹木', reward:'每棵砍完 3 下再記 1 棵 · 建議目標', target:30, unit:'棵', art:'1F333', emoji:'🌳', type:'採集', priority:2, duration:2},
  {id:'mounds', title:'挖土丘', reward:'獲得隕星礦石 · 參考目標', target:4, unit:'個', art:'1FAA8', emoji:'🪨', type:'採集', priority:1, duration:2},
  {id:'stars', title:'漂流星', reward:'3 顆飛在天上的、1 顆海灘上', art:'1F31F', emoji:'🌟', type:'採集', priority:1, duration:2},
  {id:'cooking', title:'製作料理', reward:'獲得 100 點經驗', art:'1F373', emoji:'🍳', type:'生活', priority:1, duration:1},
  ...[1,2,3].map(n=>({id:`order-${n}`,group:'orders',title:`星訂單 ${n}`,reward:'完成每日星訂單',art:'1F4CB',emoji:'📋',type:'生活',priority:1,duration:2})),
  {id:'mining', title:'開採礦石堆', reward:'每處採完再記 1 個 · 參考目標', target:6, unit:'個', art:'26CF', emoji:'⛏️', type:'採集', priority:2, duration:3},
  ...[['harvest','收成作物'],['plant','種植作物'],['water','澆水']].map(([id,title])=>({id,group:'farming',title,reward:'照顧農田',art:'1F33E',emoji:'🌾',type:'生活',priority:2,duration:2})),
  {id:'snow-piles', title:'清掃雪堆', reward:'獲得雪晶', art:'2744', emoji:'❄️', type:'雪季', priority:1, duration:2, snow:true},
  {id:'snowmen', title:'堆三隻雪人', reward:'獲得純淨雪花', art:'26C4', emoji:'⛄', type:'雪季', priority:1, duration:3, snow:true},
  ...[['neighbor-talk','友鄰對話'],['neighbor-gift','友鄰送禮']].map(([id,title])=>({id,group:'neighbors',title,reward:'每日友鄰互動',art:'1F381',emoji:'🎁',type:'社交',priority:2,duration:3,unit:'位'})),
  {id:'anchors', title:'每天在電視購物買三個星錨', reward:'購買 3 個星錨', art:'1F4FA', emoji:'📺', type:'生活', priority:1, duration:1},
  {id:'flowers', title:'花朵雜交、澆水', reward:'照顧花朵與雜交', art:'1F33C', emoji:'🌼', type:'生活', priority:2, duration:2},
  {id:'minigame', title:'星空街市｜玩小遊戲', reward:'領取 80 果凍', art:'1F3AE', emoji:'🎮', type:'街市', priority:1, duration:2},
  {id:'ticket', title:'星空街市｜兌換櫃檯', reward:'換 1 張免費的禮貌魔術券', art:'1F39F', emoji:'🎟️', type:'街市', priority:1, duration:1},
  {id:'quiz', title:'萬相館｜一次智識問答', reward:'完成每日一次問答', art:'1F4D6', emoji:'📖', type:'街市', priority:1, duration:1}
];
// 限時活動獨立於常駐任務；遊戲日採台灣時間 06:00。
const EVENT_TASK = {id:'christmas-balloons', title:'星禮鈴鐺瞄準氣球打下星禮禮盒', reward:'每日參考目標 3 個 · 可繼續累加', target:3, unit:'個', art:'1F388', emoji:'🎈', type:'限時活動', priority:2, duration:2};
const EVENT_START = '2026-12-16';
const EVENT_END = '2026-12-28'; // 不含此遊戲日
const ALL_TASKS = [...TASKS, EVENT_TASK];
function eventActive(now=Date.now()) { const day=gameDay(now); return day>=EVENT_START && day<EVENT_END; }
// 貼上 Google Apps Script 部署後的 /exec 網址
const ANALYTICS_URL = 'https://script.google.com/macros/s/AKfycbwjLxsQLLsvY7-H6AuxZZ_dMah0GU8mctrl8u3VhW_EB0nZJgA6f8UHzFSZGydd5_RO/exec';
const ANALYTICS_KEY = 'starvalley.analytics.consent';
const VISITOR_KEY = 'starvalley.analytics.visitor';
function track(event, task = '') {
  try {
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/.test(ANALYTICS_URL) || localStorage.getItem(ANALYTICS_KEY) === 'no') return;
    let visitor = localStorage.getItem(VISITOR_KEY);
    if (!visitor) { visitor = crypto.randomUUID(); localStorage.setItem(VISITOR_KEY, visitor); }
    const body = new URLSearchParams({event, task, visitor});
    fetch(ANALYTICS_URL, {method:'POST', mode:'no-cors', credentials:'omit', body, keepalive:true}).catch(()=>{});
  } catch (_) { /* 統計失敗不影響遊戲 */ }
}
function initAnalytics() {
  const toggle = document.getElementById('analyticsToggle');
  function refresh() {
    toggle.textContent = localStorage.getItem(ANALYTICS_KEY) === 'no' ? '啟用使用統計' : '停止使用統計';
  }
  try {
    refresh();
    toggle.addEventListener('click', () => {
      try {
        const disabled = localStorage.getItem(ANALYTICS_KEY) === 'no';
        localStorage.setItem(ANALYTICS_KEY, disabled ? 'yes' : 'no');
        if (disabled) track('open'); else localStorage.removeItem(VISITOR_KEY);
        refresh();
      } catch (_) {}
    });
  } catch (_) {}
  track('open');
}
function initTheme() {
  const root = document.documentElement;
  const button = document.getElementById('themeToggle');
  const media = matchMedia('(prefers-color-scheme: dark)');
  let preference;
  try { preference = localStorage.getItem('starvalley.theme'); } catch (_) {}
  function apply(theme) {
    const dark = theme === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    button.setAttribute('aria-pressed', String(dark));
    button.setAttribute('aria-label', dark ? '切換淺色模式' : '切換深色模式');
    document.getElementById('themeIcon').textContent = dark ? '☀' : '☾';
    document.getElementById('themeLabel').textContent = dark ? '淺色' : '深色';
    document.querySelector('meta[name="theme-color"]').content = dark ? '#151e29' : '#f4f6eb';
  }
  apply(preference || (media.matches ? 'dark' : 'light'));
  button.addEventListener('click', () => {
    preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
    apply(preference);
    try { localStorage.setItem('starvalley.theme', preference); } catch (_) {}
  });
  media.addEventListener?.('change', e => { if (!preference) apply(e.matches ? 'dark' : 'light'); });
}

const GROUPS={orders:{title:'星訂單',sub:'每天 3 筆，分開勾選'},farming:{title:'農作物',sub:'收成、播種、澆水分開記錄'},neighbors:{title:'友鄰互動',sub:'設定目前入住人數，對話與送禮各自累加'}};
const STAR_PARTS = ['sky1','sky2','sky3','beach'];
const STAR_LABELS = ['天空第 1 顆','天空第 2 顆','天空第 3 顆','海灘 1 顆'];
const COLORS = {'採集':'#e4efdb','生活':'#fff0d9','雪季':'#e2eff5','社交':'#f8e7e8','街市':'#eae5f6','限時活動':'#f8e7e8'};
const DURATION = {1:'短',2:'中',3:'長'};
const STORAGE_KEY = 'starvalley.daily-journal.v1';
const CDN = 'https://cdn.jsdelivr.net/gh/hfg-gmuend/openmoji/color/svg/';
const $ = id => document.getElementById(id);
const dayMS = 86400000;
// 台灣固定 UTC+8，遊戲日 06:00 開始，相當於 UTC 前一天 22:00。
// 將 UTC 時間加 2 小時後取日期即可正確跨日，不依賴裝置設定的時區。
function gameDay(now = Date.now()) { return new Date(now + 2*3600000).toISOString().slice(0,10); }
function nextReset(now = Date.now()) { return Date.parse(`${gameDay(now)}T06:00:00+08:00`) + dayMS; }
function newProfile(id, name) { return {id, name, day:gameDay(), completed:[], stars:[], counts:{}, neighborTarget:0, snow:false, sort:'route'}; }
function defaultState() { return {version:1, activeId:'default', profiles:[newProfile('default','我的旅人')]}; }
let state = defaultState();
let storageAvailable = true;
let filter = 'all';
let dialogMode = 'add';
function normalize(raw) {
  if (!raw || !Array.isArray(raw.profiles) || !raw.profiles.length) return defaultState();
  const profiles = raw.profiles.filter(p=>p && typeof p.id==='string' && typeof p.name==='string').map(p=>({
    id:p.id, name:p.name.slice(0,24), day:typeof p.day==='string'?p.day:'',
    completed:Array.isArray(p.completed)?[...new Set(p.completed.flatMap(id=>id==='orders'?['order-1','order-2','order-3']:id==='farming'?['harvest','plant']:[id]).filter(id=>ALL_TASKS.some(t=>t.id===id)))]:[],
    counts:Object.fromEntries(ALL_TASKS.filter(t=>t.unit).map(t=>[t.id,Math.max(0,Math.min(999,Math.floor(Number(p.counts?.[t.id] ?? (p.completed?.includes?.(t.id)&&t.target?t.target:0))||0)))])),
    neighborTarget:Math.max(0,Math.min(999,Math.floor(Number(p.neighborTarget)||0))),
    stars:Array.isArray(p.stars)?STAR_PARTS.filter(id=>p.stars.includes(id)):(Array.isArray(p.completed)&&p.completed.includes('stars')?[...STAR_PARTS]:[]),
    snow:p.snow===true, sort:['route','priority','duration'].includes(p.sort)?p.sort:'route'
  }));
  if (!profiles.length) return defaultState();
  for (const p of profiles) {syncStars(p);for(const t of ALL_TASKS.filter(t=>t.unit))syncCount(p,t);}
  return {version:1, activeId:profiles.some(p=>p.id===raw.activeId)?raw.activeId:profiles[0].id, profiles};
}
function load() {
  try { const raw=localStorage.getItem(STORAGE_KEY); if(raw)state=normalize(JSON.parse(raw)); }
  catch(e){storageAvailable=false; console.warn('無法讀取本機儲存',e);}
}
function save() {
  try {localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); storageAvailable=true;}
  catch(e){storageAvailable=false; console.warn('無法寫入本機儲存',e);}
  $('saveStatus').textContent=storageAvailable?'✓ 自動儲存':'⚠ 無法儲存，請勿關閉網頁';
  $('saveStatus').classList.toggle('warning',!storageAvailable);
}
function resetIfNeeded(now=Date.now()) {
  const day=gameDay(now); let changed=false;
  for(const p of state.profiles) if(p.day!==day){p.day=day;p.completed=[];p.stars=[];p.counts={};p.snow=false;changed=true;}
  return changed;
}
function active(){return state.profiles.find(p=>p.id===state.activeId)||state.profiles[0];}
function mutate(fn){
  // 每次操作前讀取最新資料，避免一般的多分頁操作覆蓋彼此的進度。
  if(storageAvailable)load();
  resetIfNeeded();fn();save();render();
}
function element(tag,cls,txt){const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el;}
function addArt(target, code, fallback){
  target.textContent='';const img=new Image();img.alt='';img.decoding='async';
  img.addEventListener('error',()=>{target.textContent=fallback;},{once:true});
  target.append(img);img.src=CDN+code+'.svg';
}
function renderProfiles(){
  const select=$('playerSelect');select.replaceChildren();
  for(const p of state.profiles){const option=element('option','',p.name);option.value=p.id;select.append(option);}
  select.value=state.activeId;
}
function eligible(t,p){return !t.snow || p.snow;}
// Four independent marks, but only one daily task and one completion event.
function syncStars(p) {
  const complete = STAR_PARTS.every(id=>p.stars.includes(id));
  p.completed = p.completed.filter(id=>id!=='stars');
  if (complete) p.completed.push('stars');
  return complete;
}
function toggleStar(p,id) {
  if (!STAR_PARTS.includes(id)) return;
  const before=p.completed.includes('stars');
  p.stars=p.stars.includes(id)?p.stars.filter(x=>x!==id):[...p.stars,id];
  const after=syncStars(p);
  if (before&&!after) track('uncheck','stars');
  if (!before&&after) {
    track('complete','stars');
    if (TASKS.filter(t=>eligible(t,p)).every(t=>p.completed.includes(t.id))) track('all_complete');
  }
}
function renderStars(t,p) {
  const checked=p.completed.includes('stars');
  const card=element('div',`task-card stars-card${checked?' completed':''}`);
  card.setAttribute('role','group');card.setAttribute('aria-label','漂流星收集進度');
  const head=element('div','stars-head');
  const art=element('span','task-icon');art.style.setProperty('--icon-bg',COLORS[t.type]);art.setAttribute('aria-hidden','true');addArt(art,t.art,t.emoji);
  const body=element('div','task-body');body.append(element('span','task-title',t.title),element('span','task-reward','天空 3 顆 · 海灘 1 顆'));
  const tags=element('span','tags');tags.append(element('span','tag','採集'),element('span','tag priority','優先'));body.append(tags);
  const count=element('span','stars-count',`${p.stars.length} / 4`);count.setAttribute('aria-live','polite');
  head.append(art,body,count);
  const controls=element('div','stars-controls');
  for (const [i,id] of STAR_PARTS.entries()) {
    const on=p.stars.includes(id);
    const btn=element('button',`star-part${on?' collected':''}`);btn.type='button';btn.dataset.taskId=`stars-${id}`;
    btn.setAttribute('aria-pressed',String(on));btn.setAttribute('aria-label',`${STAR_LABELS[i]}${on?'，已收集':'，未收集'}`);
    const symbol=element('span','star-symbol',on?'✓':i===3?'🏖':'☆');symbol.setAttribute('aria-hidden','true');
    btn.append(symbol,element('span','star-label',i===3?'海灘':`天空 ${i+1}`));
    btn.addEventListener('click',()=>mutate(()=>toggleStar(active(),id)));controls.append(btn);
  }
  card.append(head,controls);return card;
}


function targetFor(t,p){return t.target||p.neighborTarget;}
function syncCount(p,t){
  const goal=targetFor(t,p), count=p.counts[t.id]||0;
  p.completed=p.completed.filter(id=>id!==t.id);
  if(goal>0&&count>=goal)p.completed.push(t.id);
}
function trackTransition(p,t,before){
  const after=p.completed.includes(t.id);
  if(before&&!after)track('uncheck',t.id);
  if(!before&&after){track('complete',t.id);if(TASKS.filter(x=>eligible(x,p)).every(x=>p.completed.includes(x.id)))track('all_complete');}
}
function changeCount(t,delta){mutate(()=>{
  if(t.id===EVENT_TASK.id&&!eventActive())return;
  const p=active(),before=p.completed.includes(t.id);
  p.counts[t.id]=Math.min(999,Math.max(0,(p.counts[t.id]||0)+delta));syncCount(p,t);
  if(t.id===EVENT_TASK.id){const after=p.completed.includes(t.id);if(before!==after)track(after?'complete':'uncheck',t.id);}
  else trackTransition(p,t,before);
});}
function changeNeighborTarget(value){mutate(()=>{const p=active(),ts=TASKS.filter(t=>t.group==='neighbors'),before=ts.map(t=>p.completed.includes(t.id));p.neighborTarget=Math.min(999,Math.max(0,Math.floor(Number(value)||0)));ts.forEach(t=>syncCount(p,t));ts.forEach((t,i)=>{const after=p.completed.includes(t.id);if(before[i]!==after)track(after?'complete':'uncheck',t.id);});if(ts.some((t,i)=>!before[i]&&p.completed.includes(t.id))&&TASKS.filter(t=>eligible(t,p)).every(t=>p.completed.includes(t.id)))track('all_complete');});}
function cardHead(t,title,sub,count){
  const head=element('div','stars-head');const art=element('span','task-icon');art.style.setProperty('--icon-bg',COLORS[t.type]);art.setAttribute('aria-hidden','true');addArt(art,t.art,t.emoji);
  const body=element('div','task-body');body.append(element('span','task-title',title),element('span','task-reward',sub));
  const tags=element('span','tags');tags.append(element('span','tag',t.type));if(t.priority===1)tags.append(element('span','tag priority','優先'));body.append(tags);
  head.append(art,body);if(count!==undefined)head.append(element('span','stars-count',count));return head;
}
function counterControls(t,p){
  const count=p.counts[t.id]||0,goal=targetFor(t,p);const control=element('div','counter-controls');
  const minus=element('button','counter-button','−');minus.type='button';minus.dataset.taskId=t.id+'-minus';minus.disabled=count===0;minus.setAttribute('aria-label',t.title+'減少 1 '+t.unit);minus.addEventListener('click',()=>changeCount(t,-1));
  const number=element('span','counter-number',`${count} / ${goal||'—'}`);number.setAttribute('aria-live','polite');number.setAttribute('aria-label',`${count} ${t.unit}，目標 ${goal||'未設定'}`);
  const plus=element('button','counter-button counter-plus','＋');plus.type='button';plus.dataset.taskId=t.id+'-plus';plus.disabled=count>=999;plus.setAttribute('aria-label',t.title+'增加 1 '+t.unit);plus.addEventListener('click',()=>changeCount(t,1));
  control.append(minus,number,plus);return control;
}
function renderCounter(t,p){
  const done=p.completed.includes(t.id);const card=element('div',`task-card stars-card counter-card${done?' completed':''}`);card.setAttribute('role','group');card.setAttribute('aria-label',t.title);
  const head=cardHead(t,t.title,t.reward);head.append(counterControls(t,p));card.append(head);
  const bar=element('div','mini-progress');const fill=element('span');fill.style.width=`${Math.min(100,(p.counts[t.id]||0)/t.target*100)}%`;bar.append(fill);card.append(bar);return card;
}
function toggleTask(t){mutate(()=>{const p=active();if(!eligible(t,p))return;const before=p.completed.includes(t.id);if(before)p.completed=p.completed.filter(id=>id!==t.id);else p.completed.push(t.id);trackTransition(p,t,before);});}
function renderGroup(group,tasks,p){
  const all=TASKS.filter(t=>t.group===group),done=all.filter(t=>p.completed.includes(t.id)).length,info=GROUPS[group];
  const card=element('div',`task-card stars-card group-card${done===all.length?' completed':''}`);card.setAttribute('role','group');card.setAttribute('aria-label',info.title);card.append(cardHead(all[0],info.title,info.sub,`${done} / ${all.length}`));
  if(group==='neighbors'){
    const line=element('div','target-line');const label=element('label','','入住友鄰人數');label.htmlFor='neighborTarget';const input=element('input','target-input');input.type='number';input.id='neighborTarget';input.min='0';input.max='999';input.step='1';input.inputMode='numeric';input.placeholder='設定';input.value=p.neighborTarget||'';input.setAttribute('aria-label','目前入住友鄰人數');
    const apply=element('button','target-save','設定');apply.type='button';apply.addEventListener('click',()=>changeNeighborTarget(input.value));input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();changeNeighborTarget(input.value);}});line.append(label,input,apply);card.append(line);
    if(!p.neighborTarget)card.append(element('p','target-hint','先設定人數；也可以先累加，稍後再設定目標。'));
  }
  const rows=element('div','group-rows');
  for(const t of tasks){const checked=p.completed.includes(t.id);if(t.unit){const row=element('div',`group-row${checked?' sub-done':''}`);row.append(element('span','sub-title',t.title),counterControls(t,p));rows.append(row);}else{const b=element('button',`subtask${checked?' sub-done':''}`);b.type='button';b.dataset.taskId=t.id;b.setAttribute('role','checkbox');b.setAttribute('aria-checked',String(checked));b.append(element('span','sub-title',t.title),element('span','sub-check',checked?'✓':''));b.addEventListener('click',()=>toggleTask(t));rows.append(b);}}
  card.append(rows);return card;
}

function renderEvent(p){
  const section=$('eventSection'), list=$('eventList');
  const focused=document.activeElement?.dataset?.taskId;
  section.hidden=!eventActive();
  list.replaceChildren();
  if(section.hidden)return;
  list.append(renderCounter(EVENT_TASK,p));
  if(focused===EVENT_TASK.id+'-plus'||focused===EVENT_TASK.id+'-minus')list.querySelector(`[data-task-id="${focused}"]`)?.focus({preventScroll:true});
}
function render(){
  const p=active();renderEvent(p);renderProfiles();$('snowToggle').checked=p.snow;$('sortSelect').value=p.sort;
  const activeTasks=TASKS.filter(t=>eligible(t,p));const finished=activeTasks.filter(t=>p.completed.includes(t.id)).length;
  const total=activeTasks.length;const left=total-finished;const percent=Math.round(finished/total*100);
  $('percent').textContent=`${percent}%`;$('progressRing').style.setProperty('--progress',`${percent}%`);$('progressRing').setAttribute('aria-valuenow',percent);
  $('progressBar').style.width=`${percent}%`;$('doneCount').textContent=finished;$('leftCount').textContent=left;
  $('progressMessage').textContent=left===0?'今日足跡全部完成！':finished===0?'準備出發！':`已走完 ${finished} / ${total} 項足跡`;
  $('greeting').textContent=left===0?`${p.name}，今天的星光已全部收集完成！`:`${p.name}，慢慢走，把島上的小日子收集起來。`;
  $('allBadge').textContent=TASKS.length;$('pendingBadge').textContent=left;$('doneBadge').textContent=finished;
  $('taskTotal').textContent=`${TASKS.length} 項`;
  document.querySelectorAll('[data-filter]').forEach(b=>{const on=b.dataset.filter===filter;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
  let tasks=TASKS.filter(t=>filter==='all'||(eligible(t,p)&&(filter==='done'?p.completed.includes(t.id):!p.completed.includes(t.id))));
  // Array.sort 是穩定排序；同等級時仍遵循原始足跡順序。
  if(p.sort==='priority')tasks.sort((a,b)=>a.priority-b.priority||a.duration-b.duration);
  if(p.sort==='duration')tasks.sort((a,b)=>a.duration-b.duration||a.priority-b.priority);
  const list=$('taskList');const focused=document.activeElement?.dataset?.taskId;list.replaceChildren();
  const renderedGroups=new Set();
  for(const t of tasks){
    if(t.group){if(!renderedGroups.has(t.group)){renderedGroups.add(t.group);list.append(renderGroup(t.group,tasks.filter(x=>x.group===t.group),p));}continue;}
    if(t.target){list.append(renderCounter(t,p));continue;}
    if(t.id==='stars'){list.append(renderStars(t,p));continue;}
    const enabled=eligible(t,p);const checked=enabled&&p.completed.includes(t.id);
    const card=element('button',`task-card${checked?' completed':''}${enabled?'':' inactive'}`);card.type='button';card.dataset.taskId=t.id;card.disabled=!enabled;card.setAttribute('role','checkbox');card.setAttribute('aria-checked',String(checked));card.setAttribute('aria-label',`${t.title}，${t.reward}${enabled?'':'，今日未啟用下雪任務'}`);
    const art=element('span','task-icon');art.style.setProperty('--icon-bg',COLORS[t.type]);art.setAttribute('aria-hidden','true');addArt(art,t.art,t.emoji);
    const body=element('span','task-body');body.append(element('span','task-title',t.title),element('span','task-reward',t.reward));
    const tags=element('span','tags');tags.append(element('span','tag',t.type),element('span','tag',`耗時：${DURATION[t.duration]}`));if(t.priority===1)tags.append(element('span','tag priority','優先'));if(t.snow)tags.append(element('span','tag snow',enabled?'下雪限定':'下雪時開啟'));body.append(tags);
    const check=element('span','checkmark',enabled?'✓':'–');check.setAttribute('aria-hidden','true');card.append(art,body,check);list.append(card);
    card.addEventListener('click',()=>mutate(()=>{const current=active();if(!eligible(t,current))return;const i=current.completed.indexOf(t.id);if(i>=0){current.completed.splice(i,1);track('uncheck',t.id);}else{current.completed.push(t.id);track('complete',t.id);if(TASKS.filter(x=>eligible(x,current)).every(x=>current.completed.includes(x.id)))track('all_complete');}}));
  }
  if(focused)list.querySelector(`[data-task-id="${focused}"]`)?.focus({preventScroll:true});
  $('emptyState').hidden=tasks.length>0;$('emptyTitle').textContent=filter==='pending'?'今日足跡全部完成！':'還沒有完成的任務';$('emptyText').textContent=filter==='pending'?'享受今天剩下的島嶼時光吧。':'完成任務後，會在這裡看到紀錄。';
  updateClock(false);
}
function updateClock(check=true){
  const now=Date.now();if(check&&resetIfNeeded(now)){save();render();return;}
  const remain=Math.max(0,Math.ceil((nextReset(now)-now)/1000));
  const pad=n=>String(n).padStart(2,'0');$('countdown').textContent=`${pad(Math.floor(remain/3600))}:${pad(Math.floor(remain/60)%60)}:${pad(remain%60)}`;
  const date=gameDay(now);const dt=new Date(date+'T12:00:00+08:00');$('gameDate').textContent=new Intl.DateTimeFormat('zh-TW',{timeZone:'Asia/Taipei',month:'long',day:'numeric',weekday:'short'}).format(dt);
}
function openPlayerDialog(mode){
  dialogMode=mode;$('dialogTitle').textContent=mode==='add'?'新增旅人':'管理旅人';$('dialogText').textContent=mode==='add'?'每位玩家都有獨立的每日進度。':'可以重新命名或刪除這位玩家。';$('playerName').value=mode==='add'?'':active().name;$('dialogError').textContent='';$('deletePlayer').hidden=mode==='add'||state.profiles.length<2;$('playerDialog').showModal();$('playerName').focus();
}
$('playerSelect').addEventListener('change',e=>{const id=e.target.value;filter='all';mutate(()=>{if(state.profiles.some(p=>p.id===id))state.activeId=id;});});
$('addPlayer').addEventListener('click',()=>openPlayerDialog('add'));
$('managePlayer').addEventListener('click',()=>openPlayerDialog('edit'));
$('cancelDialog').addEventListener('click',()=>$('playerDialog').close());
$('playerForm').addEventListener('submit',e=>{
  e.preventDefault();const name=$('playerName').value.trim();if(!name){$('dialogError').textContent='請輸入玩家名稱。';return;}
  if(storageAvailable)load();
  if(state.profiles.some(p=>p.name===name&&(dialogMode==='add'||p.id!==active().id))){$('dialogError').textContent='這個名稱已經存在，請換一個。';return;}
  mutate(()=>{if(dialogMode==='add'){const id=globalThis.crypto?.randomUUID?.()||`p-${Date.now()}-${Math.random().toString(36).slice(2)}`;state.profiles.push(newProfile(id,name));state.activeId=id;filter='all';}else active().name=name;});$('playerDialog').close();
});
$('deletePlayer').addEventListener('click',()=>{const id=active().id;const name=active().name;if(state.profiles.length<2||!confirm(`確定刪除「${name}」及其本機進度？`))return;mutate(()=>{if(state.profiles.length>1){state.profiles=state.profiles.filter(p=>p.id!==id);state.activeId=state.profiles[0].id;filter='all';}});$('playerDialog').close();});
$('snowToggle').addEventListener('change',e=>{const checked=e.target.checked;mutate(()=>{active().snow=checked;});});
$('sortSelect').addEventListener('change',e=>{const value=e.target.value;mutate(()=>{active().sort=value;});});
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;render();}));
window.addEventListener('storage',e=>{if(e.key===STORAGE_KEY||e.key===null){if(e.newValue===null)state=defaultState();else load();if(resetIfNeeded())save();render();}});
function onReturn(){if(storageAvailable)load();if(resetIfNeeded())save();render();}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)onReturn();});window.addEventListener('focus',onReturn);
document.querySelectorAll('[data-art]').forEach(el=>addArt(el,el.dataset.art,el.dataset.fallback));
load();resetIfNeeded();save();render();setInterval(updateClock,1000);

initTheme();
initAnalytics();

// PWA: browsers control installation; iOS uses the system Share sheet.
let installPrompt=null;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function updateInstall(){ $('installApp').hidden=standalone(); }
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;updateInstall();});
window.addEventListener('appinstalled',()=>{installPrompt=null;$('installApp').hidden=true;});
$('installApp').addEventListener('click',async()=>{
  if(standalone())return;
  if(installPrompt){const prompt=installPrompt;installPrompt=null;try{await prompt.prompt();await prompt.userChoice;return;}catch(_){}}
  const ios=/iPad|iPhone|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  $('installHelpText').textContent=ios?'在 Safari 點選「分享」，選擇「加入主畫面」，若有「以網頁 App 開啟」請開啟，再按「加入」。':'請使用 Chrome 或 Edge 的瀏覽器選單，選擇「安裝應用程式」或「加入主畫面」。若沒有此選項，請確認使用 HTTPS，並避免無痕或內建瀏覽器。';
  $('installDialog').showModal();
});
$('closeInstall').addEventListener('click',()=>$('installDialog').close());
updateInstall();
if('serviceWorker' in navigator && (location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('./sw.js').catch(()=>{});

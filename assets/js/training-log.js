/* DK Fitness — confirmed strength sets, stored locally in the existing v1 journal. */
(function(root){
'use strict';
const key='dk.training.sets.v1';
const book=Object.fromEntries(root.FITNHA_DATA.EX.map(e=>[e.id,e]));
// The schedule also includes timed activity. These are journal labels only, not new models.
book.stand={id:'stand',name:'Đi bộ',en:'Walking',kind:'time'};
book.cat_cow_time={id:'cat_cow_time',name:'Mèo – Bò theo thời gian',en:'Timed Cat-Cow',kind:'time'};
const typeFor=id=>book[id].kind==='time'?'time':'reps';
const day=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const today=()=>day(new Date());
const shift=(s,n)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return day(d)};
const monday=s=>{const d=new Date(s+'T12:00:00');return shift(s,-((d.getDay()+6)%7))};
const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&day(new Date(s+'T12:00:00'))===s;
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const linked=id=>/^(session|workout):/.test(id);
function numeric(value){
 if(typeof value==='number')return value;
 if(typeof value!=='string'||!/^\d+(?:[.,]\d+)?$/.test(value.trim()))return NaN;
 return Number(value.trim().replace(',','.'));
}
function validate(x,latest=today()){
 // Original v1 exports have no confirmation field. Explicit drafts must never count.
 if(!x||typeof x.id!=='string'||!x.id.trim()||x.id.length>150||typeof x.exercise!=='string'||!Object.hasOwn(book,x.exercise))return null;
 if((x.confirmed!==undefined&&x.confirmed!==true)||x.draft||x.done===false||!validDate(x.date)||x.date>latest)return null;
 const kind=typeFor(x.exercise), amount=numeric(x.amount);
 if(x.kind!==kind||!Number.isInteger(amount)||amount<1||amount>(kind==='time'?3600:500))return null;
 const kg=x.kg==null||x.kg===''?null:numeric(x.kg);
 if(kg!==null&&(!Number.isFinite(kg)||kg<0||kg>1000))return null;
 return {id:x.id,exercise:x.exercise,date:x.date,kind,amount,kg:kg===null?null:Math.round(kg*100)/100,side:[1,2].includes(x.side)?x.side:null};
}
function clean(rows){
 const m=new Map(),latest=today();
 if(Array.isArray(rows))for(const row of rows){const x=validate(row,latest);if(x)m.set(x.id,x)}
 return [...m.values()];
}
function weekStats(rows,start){return summarize(clean(rows),start)}
function summarize(rows,start){
 const end=shift(start,7),by=new Map(),days=new Set();
 let reps=0,seconds=0,volume=0,sets=0;
 for(const x of rows){
  if(x.date<start||x.date>=end)continue;
  sets++;days.add(x.date);
  const t=by.get(x.exercise)||{id:x.exercise,sets:0,reps:0,seconds:0,volume:0,maxKg:null};
  t.sets++;
  if(x.kind==='reps'){
   reps+=x.amount;t.reps+=x.amount;
   // Integer hundredths prevent fractional weight rounding drift across a week.
   const v=x.amount*Math.round((x.kg??0)*100);volume+=v;t.volume+=v;
  }else{seconds+=x.amount;t.seconds+=x.amount}
  if(x.kg!==null)t.maxKg=t.maxKg===null?x.kg:Math.max(t.maxKg,x.kg);
  by.set(x.exercise,t);
 }
 return {sets,reps,seconds,volume:volume/100,days:days.size,exercises:[...by.values()].map(t=>({...t,volume:t.volume/100}))};
}

// Re-read before each write so an older tab cannot silently erase unrelated history.
// Preserve records from other library versions, including unknown exercises.
function createStore(storage){
 let rows=new Map(),error='',cached=null;
 const fail=message=>{error=message;return false};
 function snapshot(raw,source){
  rows=new Map(clean(raw).map(x=>[x.id,x]));
  cached={source,raw,day:today()};error='';
 }
 const get=id=>rows.has(id)?{...rows.get(id)}:null;
 const all=()=>Array.from(rows.values(),row=>({...row}));
 function range(start,end){
  const result=[];
  for(const row of rows.values())if(row.date>=start&&row.date<=end)result.push({...row});
  return result;
 }
 function lastKg(id){
  let last;
  for(const row of rows.values())if(row.exercise===id&&row.kg!==null&&(!last||last.date<=row.date))last=row;
  return last?.kg??'';
 }
 function read(){
  let source;
  try{source=storage.getItem(key)}catch{return fail('Trình duyệt không cho phép đọc nhật ký.')}
  if(cached&&source===cached.source&&cached.day===today()){error='';return cached.raw}
  try{
   const raw=source===null?[]:JSON.parse(source);
   if(Array.isArray(raw)){snapshot(raw,source);return raw}
  }catch{}
  return fail('Không đọc được nhật ký đã lưu. Dữ liệu cũ được giữ nguyên.');
 }
 function refresh(){
  return !!read();
 }
 function write(raw,apply){
  let source;
  try{source=JSON.stringify(raw);storage.setItem(key,source)}
  catch{return fail('Không lưu được nhật ký. Kiểm tra dung lượng và quyền lưu của trình duyệt.')}
  // Update the index only after the browser accepts the write.
  apply();cached={source,raw,day:today()};error='';return true;
 }
 function upsert(input){
  if(input?.confirmed!==true)return fail('Vui lòng xác nhận kết quả thực tế.');
  const item=validate(input);
  if(!item)return fail('Kiểm tra ngày tập, số kg và số lần hoặc số giây thực tế.');
  const raw=read();if(!raw)return false;
  const old=rows.get(item.id);
  if(old&&linked(item.id)&&(old.date!==item.date||old.exercise!==item.exercise||old.side!==item.side))
   return fail('Bài, bên tập và ngày của hiệp đã xác nhận phải khớp với buổi tập.');
  if(!old&&raw.some(x=>x?.id===item.id))return fail('Mã hiệp trùng với dữ liệu cũ. Nhật ký được giữ nguyên.');
  // Preserve the entry’s original position. Collapse any prior duplicate IDs.
  const updated=[];let replaced=false;
  for(const x of raw){
   if(x?.id!==item.id)updated.push(x);
   else if(!replaced){updated.push(item);replaced=true}
  }
  if(!replaced)updated.push(item);
  return write(updated,()=>rows.set(item.id,item));
 }
 function remove(id){
  if(typeof id!=='string'||!id.trim())return fail('Mã hiệp không hợp lệ.');
  const raw=read();if(!raw)return false;
  if(!rows.has(id))return true;
  return write(raw.filter(x=>x?.id!==id),()=>rows.delete(id));
 }
 function merge(items){
  if(!Array.isArray(items)||items.some(x=>!validate(x)))return fail('Tệp nhật ký không hợp lệ.');
  const raw=read();if(!raw)return false;
  const existing=new Set(raw.map(x=>x?.id));
  const extra=clean(items).filter(x=>!existing.has(x.id));
  if(!extra.length)return 0;
  return write([...raw,...extra],()=>extra.forEach(x=>rows.set(x.id,x)))?extra.length:false;
 }
 refresh();
 return {all,get,range,lastKg,upsert,remove,refresh,merge,error:()=>error};
}
root.DK_TRAIN_LOG_MODEL={validate,clean,weekStats,monday,shift,today,createStore};
if(typeof document==='undefined')return;
const $=s=>document.querySelector(s);
const store=createStore({getItem:k=>root.localStorage.getItem(k),setItem:(k,v)=>root.localStorage.setItem(k,v)});
const status=$('#dkWeeklyStatus');
const setStatus=msg=>{if(status)status.textContent=msg};
let week=monday(today()),editing=null,active=null,manualEdited=false;
const fmt=new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2}).format;
const localDate=new Intl.DateTimeFormat('vi-VN');
const vnDate=s=>localDate.format(new Date(s+'T12:00:00'));
const main=$('#dkWeeklyForm'),ex=$('#dkLogExercise'),amount=$('#dkLogAmount'),kg=$('#dkLogKg'),date=$('#dkLogDate');
const hasLogUI=!!(main&&ex&&amount&&kg&&date);
const historyPanel=hasLogUI?$('#dkTrainingLog details'):null;
function announce(action,id=null,d=null){
 render();
 document.dispatchEvent(new CustomEvent('dk-training-log',{detail:{action,id,date:d}}));
}
function save(item){
 if(!store.upsert(item)){setStatus(store.error());return false}
 week=monday(item.date);
 if(editing===item.id)reset();
 setStatus('Đã lưu hiệp.');
 announce('upsert',item.id,item.date);return true;
}
function remove(id){
 const d=store.get(id)?.date;
 if(!store.remove(id)){setStatus(store.error());return false}
 if(editing===id)reset();
 setStatus('Đã xóa hiệp.');
 announce('remove',id,d);return true;
}
function fields(){
 if(!hasLogUI)return;
 const k=typeFor(ex.value);
 $('#dkLogAmountLabel').textContent=k==='time'?'Số giây thực tế':'Số rep thực tế';
 amount.max=k==='time'?3600:500;
}
function reset(){
 editing=null;
 if(!hasLogUI)return;
 main.reset();date.disabled=ex.disabled=false;date.max=today();date.value=today();
 $('#dkLogSubmit').textContent='Ghi hiệp';$('#dkLogCancel').hidden=true;fields();
}
function editRow(x){
 if(!hasLogUI)return;
 editing=x.id;ex.value=x.exercise;fields();amount.value=x.amount;kg.value=x.kg??'';date.value=x.date;
 date.disabled=ex.disabled=linked(x.id);
 setStatus(linked(x.id)?'Hiệp thuộc buổi tập. Bạn có thể sửa kết quả hoặc xóa hiệp.':'');
 $('#dkLogSubmit').textContent='Lưu sửa';$('#dkLogCancel').hidden=false;
 main.scrollIntoView({block:'center',behavior:'smooth'});amount.focus();
}
const node=(tag,value)=>{const e=document.createElement(tag);if(value!==undefined)e.textContent=value;return e};
const nameFor=id=>root.fitnha?.S?.exLang==='en'?book[id].en:book[id].name;
function render(){
 if(!hasLogUI)return;
 const end=shift(week,6),priorStart=shift(week,-7),rows=store.range(priorStart,end);
 const stat=summarize(rows,week),prior=summarize(rows,priorStart);
 $('#dkWeekRange').textContent=vnDate(week)+' – '+vnDate(end);$('#dkWeekNext').disabled=week>=monday(today());
 $('#dkSummary').replaceChildren();
 for(const [k,v] of [['Ngày tập',stat.days],['Hiệp đã ghi',stat.sets],['Rep thực tế',stat.reps],['Khối lượng tạ (kg × rep)',fmt(stat.volume)],['Giây giữ/tập',stat.seconds]]){
  const el=node('div');el.append(node('b',String(v)),node('span',k));$('#dkSummary').append(el)
 }
 $('#dkWeekCompare').textContent='Tuần trước · '+prior.sets+' hiệp · '+prior.reps+' rep · '+fmt(prior.volume)+' kg × rep.';
 const table=$('#dkExSummary');table.replaceChildren();
 if(!stat.exercises.length)table.append(node('p','Chưa có hiệp nào trong tuần này.'));
 else for(const x of stat.exercises){
  const el=node('div');el.className='dk-log-summary-row';
  el.append(node('b',nameFor(x.id)),node('span',x.sets+' hiệp · '+(x.reps?x.reps+' rep':x.seconds+' giây')+' · '+(x.maxKg===null?'không ghi tạ':'tạ cao nhất '+fmt(x.maxKg)+' kg')+' · '+fmt(x.volume)+' kg × rep'));
  table.append(el);
 }
 if(historyPanel?.open)renderHistory();
}
function renderHistory(){
 if(!hasLogUI)return;
 const hist=$('#dkLogHistory');hist.replaceChildren();
 const chosen=store.range(week,shift(week,6)).reverse().sort((a,b)=>b.date.localeCompare(a.date));
 if(!chosen.length)hist.append(node('li','Ghi một hiệp để xem và chỉnh sửa ở đây.'));
 for(const x of chosen){
  const li=node('li');
  const detail=node('span',vnDate(x.date)+' · '+nameFor(x.exercise)+' · '+x.amount+(x.kind==='time'?' giây':' rep')+(x.kg===null?'':' × '+fmt(x.kg)+' kg')+(x.side?' · bên '+x.side:''));
  const actions=node('div');
  const edit=node('button','Sửa');edit.type='button';edit.onclick=()=>editRow(x);
  const drop=node('button','Xóa');drop.type='button';drop.onclick=()=>{if(confirm('Xóa hiệp đã ghi này?'))remove(x.id)};
  actions.append(edit,drop);li.append(detail,actions);hist.append(li);
 }
}
if(hasLogUI){
 for(const e of Object.values(book)){const o=document.createElement('option');o.value=e.id;o.textContent=e.name+' · '+e.en;ex.append(o)}
 date.value=date.max=today();
 fields();ex.onchange=fields;
 historyPanel?.addEventListener('toggle',()=>{if(historyPanel.open)renderHistory()});
 main.onsubmit=e=>{
  e.preventDefault();
  const old=store.get(editing);
  if(editing&&!old){reset();setStatus('Hiệp đã bị xóa.');return}
  const item={id:editing||uid(),exercise:ex.value,date:date.value,kind:typeFor(ex.value),amount:amount.value,kg:kg.value,side:old?.side??null,confirmed:true};
  if(save(item))reset();
 };
 $('#dkLogCancel').onclick=()=>{reset();setStatus('')};
 $('#dkWeekPrev').onclick=()=>{week=shift(week,-7);render()};
 $('#dkWeekNext').onclick=()=>{week=shift(week,7);render()};
 $('#dkWeekNow').onclick=()=>{week=monday(today());render()};
 $('#dkLogExport').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify({format:'dk-training-log-v1',sets:store.all()},null,2)],{type:'application/json'}));
  const a=node('a');a.href=url;a.download='DK-Fitness-Training-Log-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
 $('#dkLogImport').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
   if(file.size>5000000)throw Error();
   const x=JSON.parse(await file.text());if(x.format!=='dk-training-log-v1')throw Error();
   const count=store.merge(x.sets);
   if(count===false){setStatus(store.error());return}
   setStatus('Đã nhập '+count+' hiệp mới và giữ nguyên các hiệp hiện có.');
   announce('import');
  }catch{setStatus('Tệp nhật ký không hợp lệ.')}
  finally{e.target.value=''}
 };
}
const form=$('#dkSetLog'),a=$('#dkSetAmount'),w=$('#dkSetKg'),logStatus=$('#dkSetStatus');
if(a)a.oninput=()=>{manualEdited=true};
function begin(st,id,sessionDate=today()){
 active=null;manualEdited=false;
 if(!form||!a||!w||!logStatus)return;
 const exercise=st?.id==='cat_cow'&&st.secs&&!st.reps?'cat_cow_time':st?.id;
 form.hidden=st?.ph!=='work'||!Object.hasOwn(book,exercise);
 if(form.hidden)return;
 const k=typeFor(exercise),old=store.get(id);
 active={id,exercise,date:sessionDate,kind:k,side:st.side??null};
 $('#dkSetAmountLabel').textContent=k==='time'?'Giây thực tế':'Rep thực tế';a.max=k==='time'?3600:500;
 a.value=old?.amount??'';manualEdited=!!old;
 w.value=old?old.kg??'':store.lastKg(exercise);
 logStatus.textContent=old?'Hiệp này đã lưu, có thể sửa.':'Chỉ lưu kết quả bạn xác nhận.';
}
function cameraCount(value){
 if(active&&!manualEdited&&value>=1&&Number.isFinite(value)&&a&&logStatus){
  a.value=Math.min(Number(a.max),Math.floor(value));logStatus.textContent='Số đếm Camera AI. Kiểm tra trước khi lưu.';
 }
}
let onNext=()=>{};
if(form)form.onsubmit=e=>{
 e.preventDefault();if(!active)return;
 if(active.date!==today()){
  if(logStatus)logStatus.textContent='Ngày tập đã đổi. Đóng và bắt đầu buổi hôm nay để ghi thêm.';return;
 }
 const item={...active,amount:a.value,kg:w.value,confirmed:true};
 if(!save(item)){if(logStatus)logStatus.textContent=store.error();return}
 active=null;if(logStatus)logStatus.textContent='Đã lưu hiệp.';onNext();
};
root.DK_TRAIN_LOG={
 begin,cameraCount,onNext:fn=>{onNext=fn},newId:uid,
 sessionCount:id=>store.all().filter(x=>x.id.startsWith(id+':')).length,
 upsert:save,remove,get:store.get,all:store.all,error:store.error
};
root.addEventListener('storage',e=>{
 if(e.key!==key&&e.key!==null)return;
 const before=store.get(editing);
 if(!store.refresh()){setStatus(store.error());return}
 if(editing&&JSON.stringify(before)!==JSON.stringify(store.get(editing))){
  reset();setStatus('Hiệp đã thay đổi ở cửa sổ khác. Kiểm tra lại nhật ký.');
 }
 announce('refresh');
});
$('#exLang')?.addEventListener('change',()=>queueMicrotask(render));
function syncDate(){
 if(!hasLogUI)return;
 const d=today(),prior=date.max;
 if(d===prior)return;
 if(week===monday(prior))week=monday(d);
 date.max=d;
 if(!editing&&date.value===prior)date.value=d;
 render();
}
document.addEventListener('visibilitychange',syncDate);
document.addEventListener('kkp:view',syncDate);
document.addEventListener('dk-new-day',syncDate);
// The saved language is initialized by app.js, after this script.
document.addEventListener('DOMContentLoaded',()=>{if(root.fitnha?.S?.exLang==='en')render()});
if(store.error())setStatus(store.error());
render();
})(typeof window==='undefined'?globalThis:window);

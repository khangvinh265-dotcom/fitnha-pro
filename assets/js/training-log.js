/* DK Fitness - local workout set journal. Only explicitly saved results count. */
(function(root){
'use strict';
const key='dk.training.sets.v1';
const book=Object.fromEntries(root.FITNHA_DATA.EX.map(e=>[e.id,e]));
const day=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const today=()=>day(new Date());
const shift=(s,n)=>{const d=new Date(s+'T12:00:00'); d.setDate(d.getDate()+n);return day(d)};
const monday=s=>{const d=new Date(s+'T12:00:00');return shift(s,-((d.getDay()+6)%7))};
const validDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(new Date(s+'T12:00:00').valueOf())&&day(new Date(s+'T12:00:00'))===s;
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
function validate(x){
 if(!x||typeof x.id!=='string'||!x.id||x.id.length>150||!Object.hasOwn(book,x.exercise)||!validDate(x.date)||x.date>today())return null;
 const kind=book[x.exercise].kind==='time'?'time':'reps', amount=Number(x.amount);
 if(x.kind!==kind||!Number.isInteger(amount)||amount<1||amount>(kind==='time'?3600:500))return null;
 if(x.kg!==null&&x.kg!==''&&(!Number.isFinite(Number(x.kg))||Number(x.kg)<0||Number(x.kg)>1000))return null;
 return {id:x.id,exercise:x.exercise,date:x.date,kind,amount,kg:x.kg===null||x.kg===''?null:Math.round(Number(x.kg)*100)/100,side:[1,2].includes(x.side)?x.side:null};
}
function clean(rows){
 const m=new Map(); if(Array.isArray(rows))for(const row of rows){const x=validate(row);if(x)m.set(x.id,x)}return [...m.values()];
}
function weekStats(rows,start){
 const end=shift(start,7), by=new Map(), days=new Set();
 let reps=0,seconds=0,volume=0,sets=0;
 for(const x of clean(rows)){if(x.date<start||x.date>=end)continue;sets++;days.add(x.date);
  const t=by.get(x.exercise)||{id:x.exercise,sets:0,reps:0,seconds:0,volume:0,maxKg:null};
  t.sets++;if(x.kind==='reps'){reps+=x.amount;t.reps+=x.amount;if(x.kg!==null){const v=x.amount*x.kg;volume+=v;t.volume+=v}}else{seconds+=x.amount;t.seconds+=x.amount}
  if(x.kg!==null)t.maxKg=t.maxKg===null?x.kg:Math.max(t.maxKg,x.kg);by.set(x.exercise,t);
 }
 return {sets,reps,seconds,volume,days:days.size,exercises:[...by.values()]};
}
root.DK_TRAIN_LOG_MODEL={validate,clean,weekStats,monday,shift,today};
if(typeof document==='undefined')return;
const $=s=>document.querySelector(s);
let rows=[];try{rows=clean(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
let week=monday(today()), editing=null, active=null, manualEdited=false;
const fmt=n=>Number(n).toLocaleString('vi-VN',{maximumFractionDigits:2});
const vnDate=s=>new Date(s+'T12:00:00').toLocaleDateString('vi-VN');
function persist(updated){try{localStorage.setItem(key,JSON.stringify(updated));rows=updated;render();return true}catch{ $('#dkWeeklyStatus').textContent='Không lưu được trên trình duyệt này.';return false}}
function save(x){const item=validate(x);if(!item)return false;return persist(clean([...rows,item]))}
const main=$('#dkWeeklyForm'), ex=$('#dkLogExercise'), amount=$('#dkLogAmount'), kg=$('#dkLogKg'), date=$('#dkLogDate');
for(const e of Object.values(book)){const o=document.createElement('option');o.value=e.id;o.textContent=e.name+' · '+e.en;ex.append(o)}
date.value=date.max=today();
const typeFor=id=>book[id].kind==='time'?'time':'reps';
function fields(){const k=typeFor(ex.value);$('#dkLogAmountLabel').textContent=k==='time'?'Số giây thực tế':'Số rep thực tế';amount.max=k==='time'?3600:500}
fields();ex.onchange=fields;
function reset(){editing=null;main.reset();date.max=today();date.value=today();$('#dkLogSubmit').textContent='Ghi hiệp';$('#dkLogCancel').hidden=true;fields()}
const node=(tag,value)=>{const e=document.createElement(tag);if(value!==undefined)e.textContent=value;return e};
function render(){
 const end=shift(week,6), stat=weekStats(rows,week), prior=weekStats(rows,shift(week,-7));
 $('#dkWeekRange').textContent=vnDate(week)+' – '+vnDate(end);$('#dkWeekNext').disabled=week>=monday(today());
 $('#dkSummary').replaceChildren();
 for(const [k,v] of [['Ngày tập',stat.days],['Hiệp đã ghi',stat.sets],['Rep thực tế',stat.reps],['Khối lượng tạ (kg × rep)',fmt(stat.volume)],['Giây giữ/tập',stat.seconds]]){
  const el=node('div');el.append(node('b',String(v)),node('span',k));$('#dkSummary').append(el)
 }
 $('#dkWeekCompare').textContent='Tuần trước: '+prior.sets+' hiệp · '+prior.reps+' rep · '+fmt(prior.volume)+' kg × rep.';
 const table=$('#dkExSummary');table.replaceChildren();
 if(!stat.exercises.length)table.append(node('p','Tuần này chưa ghi hiệp nào.'));
 else for(const x of stat.exercises){const el=node('div');el.className='dk-log-summary-row';el.append(node('b',book[x.id].name),node('span',x.sets+' hiệp · '+(x.reps?x.reps+' rep':x.seconds+' giây')+' · '+(x.maxKg===null?'không ghi tạ':'tạ cao nhất '+fmt(x.maxKg)+' kg')+' · '+fmt(x.volume)+' kg × rep'));table.append(el)}
 const hist=$('#dkLogHistory');hist.replaceChildren();
 const chosen=rows.filter(x=>x.date>=week&&x.date<=end).slice().reverse();
 for(const x of chosen){const li=node('li');const detail=node('span',vnDate(x.date)+' · '+book[x.exercise].name+' · '+x.amount+(x.kind==='time'?' giây':' rep')+(x.kg===null?'':' × '+fmt(x.kg)+' kg')+(x.side?' · bên '+x.side:''));const actions=node('div');
  const edit=node('button','Sửa');edit.type='button';edit.onclick=()=>{editing=x.id;ex.value=x.exercise;fields();amount.value=x.amount;kg.value=x.kg??'';date.value=x.date;$('#dkLogSubmit').textContent='Lưu sửa';$('#dkLogCancel').hidden=false;main.scrollIntoView({block:'center',behavior:'smooth'});amount.focus()};
  const remove=node('button','Xóa');remove.type='button';remove.onclick=()=>{if(confirm('Xóa hiệp đã ghi này?')){if(persist(rows.filter(y=>y.id!==x.id))){if(editing===x.id)reset();$('#dkWeeklyStatus').textContent='Đã xóa hiệp.'}}};actions.append(edit,remove);li.append(detail,actions);hist.append(li);
 }
}
main.onsubmit=e=>{e.preventDefault();const old=rows.find(x=>x.id===editing);const item={id:editing||uid(),exercise:ex.value,date:date.value,kind:typeFor(ex.value),amount:amount.value,kg:kg.value,side:old?.side??null};if(save(item)){week=monday(item.date);reset();render();$('#dkWeeklyStatus').textContent='Đã lưu hiệp.'}else $('#dkWeeklyStatus').textContent='Kiểm tra số rep/giây, kg và ngày.'};
$('#dkLogCancel').onclick=reset;$('#dkWeekPrev').onclick=()=>{week=shift(week,-7);render()};$('#dkWeekNext').onclick=()=>{week=shift(week,7);render()};$('#dkWeekNow').onclick=()=>{week=monday(today());render()};
$('#dkLogExport').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({format:'dk-training-log-v1',sets:rows},null,2)],{type:'application/json'}));const a=node('a');a.href=url;a.download='DK-Fitness-Training-Log-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
$('#dkLogImport').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>5000000)throw Error();const x=JSON.parse(await file.text());if(x.format!=='dk-training-log-v1'||!Array.isArray(x.sets)||x.sets.some(s=>!validate(s)))throw Error();const existing=new Set(rows.map(y=>y.id));const add=clean(x.sets).filter(y=>!existing.has(y.id));if(persist([...rows,...add]))$('#dkWeeklyStatus').textContent='Đã nhập '+add.length+' hiệp mới; giữ nguyên hiệp hiện có.'}catch{$('#dkWeeklyStatus').textContent='Tệp nhật ký không hợp lệ.'}finally{e.target.value=''}};
const form=$('#dkSetLog'), a=$('#dkSetAmount'), w=$('#dkSetKg'), logStatus=$('#dkSetStatus');
a.oninput=()=>{manualEdited=true};
function begin(st, id){
 active=null;manualEdited=false;form.hidden=st?.ph!=='work'||!book[st.id];if(form.hidden)return;
 const k=typeFor(st.id), old=rows.find(x=>x.id===id);
 active={id,exercise:st.id,date:today(),kind:k,side:st.side??null};
 $('#dkSetAmountLabel').textContent=k==='time'?'Giây thực tế':'Rep thực tế';a.max=k==='time'?3600:500;
 a.value=old?.amount??'';manualEdited=!!old;w.value=old?.kg??rows.slice().reverse().find(x=>x.exercise===st.id&&x.kg!==null)?.kg??'';
 logStatus.textContent=old?'Hiệp này đã lưu, có thể sửa.':'Chỉ lưu kết quả bạn xác nhận.';
}
function cameraCount(value){if(active&&!manualEdited&&value>0){a.value=Math.min(Number(a.max),Math.floor(value));logStatus.textContent='Số đếm Camera AI; hãy kiểm tra trước khi lưu.'}}
let onNext=()=>{};
form.onsubmit=e=>{e.preventDefault();if(!active)return;const item={...active,amount:a.value,kg:w.value};if(save(item)){logStatus.textContent='Đã lưu hiệp.';onNext()}else logStatus.textContent='Nhập kết quả thực tế hợp lệ.'};
root.DK_TRAIN_LOG={begin,cameraCount,onNext:fn=>{onNext=fn},newId:uid,sessionCount:id=>rows.filter(x=>x.id.startsWith(id+':')).length};
render();
})(typeof window==='undefined'?globalThis:window);

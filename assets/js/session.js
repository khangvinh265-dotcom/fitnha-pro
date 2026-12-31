/* Studio 15. The draft describes targets and inputs, never the source of logged results. */
(function(root){
'use strict';
const log=root.DK_TRAIN_LOG, dates=root.DK_TRAIN_LOG_MODEL;
const book=Object.fromEntries(root.FITNHA_DATA.EX.map(e=>[e.id,e]));
const valid=id=>typeof id==='string'&&(id==='stand'||Object.hasOwn(book,id));
const keyFor=date=>dates.monday(date)+':'+((new Date(date+'T12:00:00').getDay()+6)%7);
const logExercise=item=>item.id==='cat_cow'&&item.kind==='time'?'cat_cow_time':item.id;
const kindOf=id=>id==='stand'||book[id].kind==='time'?'time':'reps';
function addSet(uid,item){
 const newRow=side=>({id:uid+':'+log.newId(),side,kg:'',amount:String(item.target)});
 if(item.side)item.rows.push(newRow(1),newRow(2));
 else item.rows.push(newRow(null));
}
function makeItem(uid,data,lvl){
 const ex=book[data.id],kind=data.kind||kindOf(data.id);
 const target=data.v??Math.min(kind==='time'?35:10,ex?.base?.[lvl]|| (kind==='time'?20:8));
 const item={id:data.id,kind,side:!!(data.side??ex?.side),rest:data.rest??75,target,open:false,rows:[]};
 for(let n=0;n<(data.sets||1);n++)addSet(uid,item);
 return item;
}
function intensity(item){
 return book[item.id]?.met||2.6;
}
function steps(draft){
 const result=[{ph:'warm',id:'step_jack',name:'Khởi động 5 phút',note:'Bắt đầu chậm và tăng nhịp từ từ.',secs:300,met:3}];
 for(const item of draft.items){
  item.rows.forEach((row,i)=>{
   const side=row.side===2;
   const rest=side?10:result.length===1?20:result.at(-1).rest;
   if(rest)result.push({ph:'rest',secs:rest,met:2,note:side?'Đổi bên':''});
   const st={ph:'work',id:item.id,met:intensity(item),rest:item.rest,logId:row.id,side:row.side,
     set:item.side?1+Math.floor(i/2):i+1,of:item.rows.length/(item.side?2:1)};
   if(item.kind==='time')st.secs=item.target;
   else {st.reps=item.target;st.loops=item.target;}
   if(item.id==='stand'){st.name='Đi bộ nhẹ';st.note='Đi bộ ở nhịp thoải mái.'}
   result.push(st);
  });
 }
 result.push({ph:'cool',id:'stand',name:'Thả lỏng 2 phút',note:'Đi chậm dần, thở đều.',secs:120,met:2.3});
 return result;
}
const counts=draft=>{
 const rows=draft.items.flatMap(it=>it.rows),saved=rows.map(r=>log.get(r.id)).filter(Boolean);
 return {total:rows.length,done:saved.length,saved};
};
function adjustRest(timer,delta,now=Date.now()){
 if(!timer||timer.end<=now)return null;
 const end=Math.min(now+900000,timer.end+delta*1000);
 return end>now?{...timer,end}:null;
}
function confirmed(draft,item,row){
 const kg=String(row.kg).trim().replace(',','.');
 if(kg&&!/^\d+(?:\.\d{1,2})?$/.test(kg))return false;
 if(!/^\d+$/.test(row.amount))return false;
 return log.upsert({id:row.id,date:draft.date,exercise:logExercise(item),kind:item.kind,kg:kg||null,amount:row.amount,side:row.side,confirmed:true});
}
root.DK_SESSION_MODEL={makeItem,addSet,steps,counts,confirmed,keyFor,logExercise,adjustRest};
if(typeof document==='undefined')return;
const F=root.fitnha,S=F.S,$=q=>document.querySelector(q);
const box=$('#dkSession'),list=$('#wsCards'),msg=$('#wsMessage');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const displayDate=v=>new Date(v+'T12:00:00').toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric'});
const nameOf=it=>{
 const e=book[it.id];
 if(!e)return S.exLang==='en'?'Easy walk':'Đi bộ nhẹ';
 return S.exLang==='en'?e.en:e.name;
};
const ns='dk.workouts.v13.';
let draft,editing=null,busy=false,scroll=0,alertTimer;
function tell(s){
 msg.textContent=s;
 clearTimeout(alertTimer);
 alertTimer=setTimeout(()=>{msg.textContent=''},4200);
}
// A day may also contain entries from an older or newer version. Keep them intact.
function rawDrafts(date){
 const raw=localStorage.getItem(ns+date);
 const data=raw===null?[]:JSON.parse(raw);
 if(!Array.isArray(data))throw Error('draft format');
 return data;
}
function read(date){
 try{
  return rawDrafts(date).filter(d=>d?.date===date&&typeof d.uid==='string'&&Array.isArray(d.items)&&
   d.items.every(i=>i&&valid(i.id)&&Array.isArray(i.rows)&&i.rows.every(r=>typeof r?.id==='string'&&r.id.startsWith(d.uid+':'))));
 }catch{return []}
}
function store(){
 if(!draft)return false;
 try{
  const entries=rawDrafts(draft.date).filter(d=>d?.uid!==draft.uid);
  localStorage.setItem(ns+draft.date,JSON.stringify([draft,...entries]));
  return true;
 }catch{tell('Không lưu được buổi tập. Hãy kiểm tra dung lượng và quyền lưu của trình duyệt.');return false}
}
// Preserve manual completion marks and previous sessions sharing the same actual day.
function updateDay(date,defer=false){
 const key=keyFor(date),prev=S.done[key];
 const finished=read(date).filter(d=>d.finished);
 const ids=finished.flatMap(d=>d.items.filter(i=>i.rows.some(r=>log.get(r.id))).map(i=>i.id));
 const original=prev?.fromWorkouts?prev.manual:prev;
 if(ids.length){
  const next={date,fromWorkouts:true,manual:original||null,ids:[...new Set([...(original?.ids||[]),...ids])],
    title:finished[0].title,mins:original?.mins||0};
  if(prev?.fromWorkouts&&prev.title===next.title&&JSON.stringify(prev.ids)===JSON.stringify(next.ids))return;
  S.done[key]=next;
 }else if(prev?.fromWorkouts){
  if(original)S.done[key]=original;else delete S.done[key];
 }else return;
 if(!defer){F.save();F.refreshPlan()}
 return true;
}
function summaries(){
 const today=dates.today();
 const html=read(today).map(d=>{
  const n=counts(d);
  if(!d.touched&&!n.done)return '';
  const done=n.done&&d.finished;
  return `<button data-workout="${esc(d.uid)}"><span>${done?'Đã kết thúc':'Đang tập'} · ${esc(d.title)} <small>${n.done}/${n.total} hiệp</small></span>${done?'Xem lại':'Tiếp tục'}  →</button>`;
 }).join('');
 for(const el of document.querySelectorAll('.ws-resume')){
  if(el._workoutHTML===html)continue;
  el.hidden=!html;
  el.innerHTML=html;el._workoutHTML=html;
 }
}
function create(plan,source){
 const uid='session:'+log.newId();
 const items=(plan?.items||[]).map(it=>makeItem(uid,it,S.plan.lvl));
 if(items.length)items[0].open=true;
 return {uid,date:dates.today(),source,items,title:plan?.title||'Buổi tự chọn',rest:null,finished:false,touched:false};
}
function start(plan,source){
 const current=read(dates.today()).find(d=>d.source===source&&!d.finished&&(d.touched||counts(d).done));
 draft=current||create(plan,source);
 scroll=0;editing=null;show();
}
function show(){
 if(!draft||!$('#pl').hidden)return;
 if(!box.open)box.showModal();
 msg.textContent='';
 render();$('#wsScroll').scrollTop=scroll;
}
function leave(){
 scroll=$('#wsScroll').scrollTop;clearTimeout(restTimer);box.close();summaries();
}
function canWrite(){
 if(draft.date===dates.today())return true;
 tell('Đã sang ngày mới. Đóng và bắt đầu buổi hôm nay để ghi thêm.');return false;
}
function touched(){draft.touched=true;return store()}
function extend(){
 const reopen=draft.finished;
 draft.finished=false;
 if(touched()&&reopen)updateDay(draft.date);
 render();
}
function render(index){
 const total=counts(draft);
 $('#wsTitle').textContent=draft.title;
 $('#wsDate').textContent='DK FITNESS   /   '+displayDate(draft.date);
 const other=draft.source!==draft.date;
 $('#wsNote').textContent=other?'Dùng lịch '+displayDate(draft.source)+'. Kết quả ghi ngày '+displayDate(draft.date)+'.':
   'Khởi động 5 phút · Chọn tên bài để xem kỹ thuật.';
 if(draft.items.some(i=>i.side))$('#wsNote').textContent+=' Ghi riêng bên trái (T) và phải (P).';
 $('#wsCount').innerHTML=`<b>${total.done} / ${total.total} hiệp</b><span>Tiến độ ↗</span>`;
 $('#wsProgress').max=Math.max(1,total.total);$('#wsProgress').value=total.done;
 box.querySelector('[data-act=finish]').textContent=draft.finished?'Đã xong':'Hoàn tất';
 box.querySelector('[data-act=finish]').disabled=!total.done;
 box.querySelector('[data-act=guide]').disabled=!draft.items.length;
 if(index>=0&&list.children[index]&&list.children.length===draft.items.length){
  list.children[index].outerHTML=card(draft.items[index],index);
 }else list.innerHTML=draft.items.map(card).join('')||'<div class="ws-empty">Nhấn “Thêm bài” để chọn bài tập đầu tiên.</div>';
 tick();
}
function card(it,index){
 const e=book[it.id],guide=e?.manualOnly,amount=it.rows.length/(it.side?2:1);
 const done=it.rows.filter(r=>log.get(r.id)).length;
 const unit=it.kind==='time'?'giây':'rep';
 const thumb=!e?'<span class="ws-book">Đi bộ</span>':`<img loading="lazy" decoding="async" src="assets/images/thumb/${it.id}.webp" alt="">`;
 const title=esc(nameOf(it)),alt=e?esc(S.exLang==='en'?e.name:e.en):'';
 const media=e?'<button data-act="model">3D</button>'+(guide?'':'<button data-act="camera">Camera AI</button>'):'';
 const blocked=done?'disabled title="Bỏ dấu hiệp đã ghi trước khi đổi hoặc xóa bài"':'';
 const tail=it.rows.slice(it.side?-2:-1);
 return `<article class="ws-item" data-item="${index}" data-ex="${it.id}">
 <div class="ws-line">
 <button class="ws-name" data-act="detail" ${e?'':'disabled'}>${thumb}<span><b>${title}</b><small>${alt}</small>
 <em>${amount} × ${esc(it.target)} ${unit}${it.side?' mỗi bên':''}</em></span></button>
 <button data-act="toggle" aria-expanded="${!!it.open}" aria-label="Hiệp của ${title}">${done}/${it.rows.length} <span>⌄</span></button></div>
 ${it.open?`<section>
 ${done?'':root.DKVariants.buttons(it.id,S.exLang,draft.items.filter(x=>x!==it).map(x=>x.id),'data-act="variant"')}
 <div class="ws-actions">${media}${guide?'<button data-act="detail">Xem hướng dẫn</button>':''}
 <button data-act="replace" ${blocked}>Đổi bài</button>
 <button data-act="delete" ${blocked}>Xóa bài</button></div>
 <div class="ws-cols ws-label"><span>Hiệp</span><span>Kg</span><span>${unit==='rep'?'Rep':'Giây'}</span><span>Ghi</span></div>
 ${it.rows.map((r,j)=>rowHtml(it,r,j,title)).join('')}
 <div class="ws-edit"><button data-act="minus" aria-label="Bớt hiệp cuối" ${amount<=1||tail.some(r=>log.get(r.id))?'disabled':''}>−</button>
 <button data-act="plus" aria-label="Thêm hiệp">＋ Hiệp</button>
 <label>Nghỉ <input type="number" data-rest min="0" max="900" step="1" inputmode="numeric" value="${esc(it.rest)}"> giây</label></div>
 ${done?'<p class="ws-hint">Chạm vào số để sửa. Bỏ dấu ✓ để hủy ghi hiệp.</p>':''}
 </section>`:''}</article>`;
}
function rowHtml(it,r,j,title){
 const saved=log.get(r.id),locked=saved&&editing!==r.id;
 const amount=locked?saved.amount:r.amount,kg=locked?saved.kg:r.kg;
 const number=r.side?`${1+Math.floor(j/2)}·${r.side===1?'T':'P'}`:String(j+1);
 const label='Hiệp '+number+' '+title;
 const action=locked?'undo':'confirm';
 return `<div class="ws-cols ws-set ${locked?'is-logged':''}" data-row="${j}">
 <b>${number}</b>
 <input aria-label="Kg · ${label}" data-input="kg" inputmode="decimal" maxlength="7" placeholder="—" value="${esc(kg)}" ${locked?'readonly':''}>
 <div class="ws-step"><button data-act="down" aria-label="Giảm · ${label}">−</button>
 <input data-input="amount" aria-label="${it.kind==='time'?'Giây':'Rep'} · ${label}" inputmode="numeric" maxlength="4" value="${esc(amount)}" ${locked?'readonly':''}>
 <button data-act="up" aria-label="Tăng · ${label}">+</button></div>
 <button class="ws-check" data-act="${action}" aria-pressed="${!!locked}" aria-label="${locked?'Bỏ ghi':saved?'Lưu sửa':'Ghi'} · ${label}">${saved&&!locked?'Lưu':'✓'}</button></div>`;
}
// Wake at the next displayed second only. A backgrounded tab or a closed sheet does no timer work.
let restTimer;
function tick(){
 clearTimeout(restTimer);
 if(!box.open||!draft||document.hidden)return;
 const timer=draft.rest;
 const ms=timer&&log.get(timer.id)?timer.end-Date.now():0;
 const seconds=Math.ceil(ms/1000);
 if(!(seconds>0)){
  $('#wsRest').hidden=true;
  draft.rest=null;
  return;
 }
 const clock=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
 const label='Nghỉ · '+timer.name;
 if($('#wsClock').textContent!==clock)$('#wsClock').textContent=clock;
 if($('#wsRestName').textContent!==label)$('#wsRestName').textContent=label;
 if($('#wsRest').hidden)$('#wsRest').hidden=false;
 restTimer=setTimeout(tick,ms-(seconds-1)*1000+5);
}
document.addEventListener('visibilitychange',tick);
function locate(target){
 const index=Number(target.closest('[data-item]')?.dataset.item);
 const item=draft.items[index],j=Number(target.closest('[data-row]')?.dataset.row);
 return {item,index,row:item?.rows[j]};
}
function editRow(row){
 const saved=log.get(row.id);
 if(!saved||editing===row.id)return;
 row.amount=String(saved.amount);row.kg=saved.kg??'';editing=row.id;
 tell('Bấm Lưu để cập nhật. Hiệp cũ vẫn được tính đến khi bạn lưu.');
}
function modify(index,variant){
 const item=draft.items[index];
 if(item?.rows.some(r=>log.get(r.id)))return;
 const choose=id=>{
  if(!valid(id)||draft.items.some(i=>i.id===id)||!canWrite())return;
  const next=makeItem(draft.uid,{id,sets:item?item.rows.length/(item.side?2:1):1,rest:item?.rest},S.plan.lvl);
  next.open=true;
  if(item)draft.items[index]=next;
  else draft.items.push(next);
  extend();
  list.querySelector('[data-ex="'+id+'"]').scrollIntoView({block:'nearest'});
 };
 if(variant){if(root.DKVariants.same(item?.id,variant)&&item.id!==variant)choose(variant);return;}
 root.DKPickExercise({items:draft.items.map(i=>i.id),replaceId:item?.id,lang:S.exLang,onPick:choose});
}
function confirmSet(it,row,undo,index){
 const old=log.get(row.id);
 if(!undo&&!canWrite())return;
 if(!undo){
  const timed=it.kind==='time';
  if(!/^\d+$/.test(row.amount)||Number(row.amount)<1||Number(row.amount)>(timed?3600:500)){
   tell(timed?'Nhập số giây từ 1 đến 3.600.':'Nhập số rep từ 1 đến 500.');return;
  }
  const kg=String(row.kg).trim().replace(',','.');
  if(kg&&(!/^\d+(?:\.\d{1,2})?$/.test(kg)||Number(kg)>1000)){
   tell('Nhập từ 0 đến 1.000 kg, tối đa 2 số thập phân. Không dùng tạ thì để trống.');return;
  }
  if(!store())return;
 }
 busy=true;
 const ok=undo?log.remove(row.id):confirmed(draft,it,row);
 busy=false;
 if(!ok){tell(log.error()||'Chưa lưu được hiệp. Hãy kiểm tra lại kết quả.');return}
 if(editing&&editing!==row.id)index=undefined;
 editing=null;
 if(undo){
   if(draft.rest?.id===row.id)draft.rest=null;
   if(old){row.amount=String(old.amount);row.kg=old.kg??''}
   if(!counts(draft).done)draft.finished=false;
 }else if(!old){
   draft.rest=it.rest?{id:row.id,end:Date.now()+it.rest*1000,name:nameOf(it)}:null;
 }
 const stored=touched();updateDay(draft.date);render(index);
 if(!stored)return;
 msg.textContent='';
 if(undo)tell('Đã bỏ ghi hiệp.');
 else if(old)tell('Đã cập nhật hiệp.');
}
function finish(){
 const n=counts(draft);
 if(!n.done)return;
 if(!draft.finished&&n.done<n.total&&!confirm('Kết thúc với '+n.done+'/'+n.total+' hiệp? Chỉ hiệp đã xác nhận được tính.'))return;
 draft.finished=true;draft.rest=null;
 if(!touched())return;
 updateDay(draft.date);leave();
}
box.addEventListener('input',e=>{
 const el=e.target,{item,row}=locate(el);
 if(el.hasAttribute('data-rest')){
  if(el.value===''||!el.validity.valid)return;
  item.rest=Number(el.value);
  tick();touched();
 }else if(el.dataset.input&&row&&!el.readOnly){
  row[el.dataset.input]=el.value;touched();
 }
});
box.addEventListener('change',e=>{
 if(e.target.hasAttribute('data-rest')){
  const item=locate(e.target).item;
  if(!e.target.value||!e.target.validity.valid)tell('Thời gian nghỉ từ 0 đến 900 giây.');
  e.target.value=item.rest;
  if(item.rows.some(r=>r.id===draft.rest?.id)){
   if(!item.rest)draft.rest=null;
   else draft.rest.end=Date.now()+1000*item.rest;
   tick();touched();
  }
 }
});
box.addEventListener('click',e=>{
 const target=e.target.closest('[data-act],input[readonly]');
 if(!target||target.disabled)return;
 const {index,item,row}=locate(target);
 const action=target.dataset.act;
 if(!action&&row){
  const field=target.dataset.input;
  const previous=editing;editRow(row);render(previous&&previous!==row.id?undefined:index);
  const input=list.children[index].querySelector('[data-row="'+item.rows.indexOf(row)+'"] [data-input="'+field+'"]');
  input.focus();input.select();return;
 }
 switch(action){
 case 'close':leave();return;
 case 'stats':leave();location.hash='tong-quan';setTimeout(()=>$('#musqProgress')?.scrollIntoView({behavior:'smooth',block:'start'}),100);return;
 case 'finish':finish();return;
 case 'detail':case 'model':case 'camera':
  if(!touched())return;
  leave();
  F[action==='detail'?'openExercise':action==='model'?'open3d':'openCam'](item.id);
  return;
 case 'guide':
  if(!draft.items.length||!canWrite())return;
  draft.rest=null;
  if(!touched())return;
  leave();F.playWorkout({...draft,steps:steps(draft)});return;
 case 'variant':modify(index,target.dataset.variant);return;
 case 'add':case 'replace':modify(index);return;
 case 'delete':
  if(item.rows.some(r=>log.get(r.id)))return;
  if(!confirm('Xóa '+nameOf(item)+' khỏi riêng buổi này?'))return;
  draft.items.splice(index,1);break;
 case 'toggle':
  item.open=!item.open;touched();render(index);
  list.children[index].querySelector('[data-act=toggle]').focus({preventScroll:true});return;
 case 'plus':
  if(item.rows.length>=(item.side?60:30)){tell('Tối đa 30 hiệp mỗi bài.');return}
  addSet(draft.uid,item);extend();return;
 case 'minus':{
  const k=item.side?2:1;
  if(item.rows.length<=k||item.rows.slice(-k).some(r=>log.get(r.id)))return;
  item.rows.splice(-k);break;
 }
 case 'up':case 'down':{
  const previous=editing;
  editRow(row);
  row.amount=String(Math.min(item.kind==='time'?3600:500,Math.max(1,(parseInt(row.amount,10)||0)+(action==='up'?1:-1))));
  touched();
  if(editing===row.id&&previous!==editing)render(previous?undefined:index);
  else target.closest('.ws-step').querySelector('input').value=row.amount;
  return;
 }
 case 'confirm':case 'undo':confirmSet(item,row,action==='undo',index);return;
 case 'skip':draft.rest=null;touched();tick();return;
 case 'longer':case 'shorter':
  draft.rest=adjustRest(draft.rest,action==='longer'?15:-15);
  touched();tick();return;
 default:return;
 }
 touched();render();
});
box.addEventListener('keydown',e=>e.stopPropagation());
box.addEventListener('cancel',e=>{e.preventDefault();leave()});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-workout]');if(!b)return;
 const record=read(dates.today()).find(d=>d.uid===b.dataset.workout);if(!record)return;
 draft=record;scroll=0;editing=null;
 if(F.AI.isRunning())F.AI.stop(false);
 show();
});
document.addEventListener('dk-training-log',e=>{
 if(busy)return;
 const day=e.detail?.date;
 if(day)updateDay(day);
 else {
  const affected=new Set([dates.today()]);
  for(const v of Object.values(S.done))if(v?.fromWorkouts&&v.date)affected.add(v.date);
  let dirty=false;
  for(const date of affected)if(updateDay(date,true))dirty=true;
  if(dirty){F.save();F.refreshPlan()}
 }
 if(box.open){editing=null;render()}
 summaries();
});
root.DKSession={start,resume:()=>{editing=null;show()}};
document.addEventListener('dk-new-day',()=>{
 summaries();
 if(box.open&&draft?.date!==dates.today())tell('Đã sang ngày mới. Hãy mở buổi hôm nay để ghi thêm hiệp.');
});
summaries();
})(window);

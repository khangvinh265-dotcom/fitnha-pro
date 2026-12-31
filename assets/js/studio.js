/* Studio 14 — daily training overview. Session contents always come from the planner. */
(() => {
'use strict';
const $=s=>document.querySelector(s), F=window.fitnha, {S,planner:P,EX}=F, L=window.DK_EXERCISE_LIBRARY;
const book=Object.fromEntries(EX.map(e=>[e.id,e]));
const groups=[
 ['chest','Ngực','pec_deck'],['back','Lưng','pullup'],['shoulders','Vai','lateral_raise'],
 ['biceps','Tay trước','hammer_curl'],['triceps','Tay sau','tricep_pushdown'],['abs','Bụng','hanging_knee_raise'],
 ['quads','Đùi trước','goblet_squat'],['hams','Đùi sau','rdl'],['glutes','Mông','lunge'],
 ['calves','Bắp chân','calf'],['lowback','Lưng dưới','deadlift'],['obliques','Bụng chéo','side_plank'],['cardio','Cardio','jack']
];
const img=id=>`<img alt="" loading="lazy" decoding="async" src="assets/images/thumb/${id}.webp">`;
const badge=(g,current)=>`<button data-group="${g[0]}" aria-pressed="${current===g[0]}">${img(g[2])}<span>${g[1]}</span></button>`;
$('#aiPlanToggleBtn').removeAttribute('aria-expanded');
$('#aiPlanToggleBtn').setAttribute('aria-controls','dkSheet');
$('#aiPlanToggleBtn').setAttribute('aria-haspopup','dialog');
$('#dkGroups').innerHTML=groups.map(g=>badge(g)).join('');
function rail(){
 const el=$('#dkRail');
 if(!el.children.length)el.innerHTML=[['all','Tất cả','squat'],...groups].map(g=>badge(g,S.filt)).join('');
 for(const b of el.children)b.setAttribute('aria-pressed',b.dataset.group===S.filt);
}
document.addEventListener('dk-region',rail);rail();
const key='dk.studio.daily.v1',localDate=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const today=()=>localDate(new Date()),fmt=n=>n.toLocaleString('vi-VN');
let logs={},storageOK=true,shownDay;
function readDaily(){
 try {
  const raw=localStorage.getItem(key),saved=raw===null?{}:JSON.parse(raw);
  if(!saved||Array.isArray(saved)||typeof saved!=='object')throw Error();
  logs=saved;
  storageOK=true;
 }catch{storageOK=false}
}
readDaily();
const log=()=>{
 const value=logs[today()];
 return {water:Number(value?.water)||0,food:Array.isArray(value?.food)?value.food.filter(id=>Number.isInteger(id)&&F.foods[id]):[]};
};
function totals(){
 const x=log();
 return {water:x.water,kcal:x.food.reduce((a,id)=>a+F.foods[id][3],0),protein:x.food.reduce((a,id)=>a+F.foods[id][4],0)};
}
function record(change){
 readDaily();
 if(!storageOK){alert('Không đọc được nhật ký. Dữ liệu cũ vẫn được giữ nguyên.');return}
 const entry=log(),day=today();
 const raw=logs[day];
 if(raw!==undefined&&(!raw||typeof raw!=='object'||Array.isArray(raw)||
    (raw.food!==undefined&&(!Array.isArray(raw.food)||raw.food.length!==entry.food.length)))){
  alert('Nhật ký hôm nay có mục không đọc được. Dữ liệu vẫn được giữ nguyên.');return;
 }
 change(entry);
 const next={...logs,[day]:{...raw,...entry}};
 try{localStorage.setItem(key,JSON.stringify(next));logs=next}
 catch{alert('Chưa lưu được. Hãy kiểm tra bộ nhớ và quyền lưu dữ liệu của trình duyệt.')}
 quick();
 document.dispatchEvent(new Event('dk-daily-change'));
}
function quick(){
 const t=totals(),focus=$('#dkLog').contains(document.activeElement);
 shownDay=today();
 $('#dkLog').innerHTML=`<button class="daily-open" data-journal aria-label="Mở nhật ký ăn uống"><b>Ăn uống</b><span aria-hidden="true">＋</span></button>
 <div class="dk-pair"><button data-journal aria-label="Đã ghi ${fmt(t.kcal)} kcal, thêm món ăn">${fmt(t.kcal)} <small>kcal</small></button>
 <button data-water="250" aria-label="Đã uống ${fmt(t.water)} ml, thêm 250 ml nước" title="Thêm 250 ml nước">${fmt(t.water)} <small>ml</small> <span>+250</span></button></div>`;
 if(focus)$('#dkLog [data-water]').focus({preventScroll:true});
}
let chosen=F.weekInfo().dow,shownWeek,slots=[];
const label=i=>['Thứ hai','Thứ ba','Thứ tư','Thứ năm','Thứ sáu','Thứ bảy','Chủ nhật'][i];
const images={U:'pullup',L:'chung-chan',A:'cuon-ta',B:'day-vai',R:'chung-chan',P:'hit-dat',Q:'barbell_row',G:'barbell_squat'};
const section={U:'Thân trên',L:'Thân dưới',P:'Buổi đẩy',Q:'Buổi kéo',G:'Chân và mông'};
const shortFocus={U:'Trên',L:'Dưới',P:'Đẩy',Q:'Kéo',G:'Chân',A:'Full',B:'Full',R:'Nhẹ'};
const marked=(d)=>!!S.done[shownWeek+':'+d];
function preview(){
 const {dow,week}=F.weekInfo(),days=S.plan.days,active=slots[chosen];
 const next=days.find(d=>d>chosen)??days[0],wraps=next<=chosen;
 const workout=active||(wraps?P.session(S.plan,days.indexOf(next),(week+1)%4):slots[next]);
 const title=active?(section[active.type]||active.title):'Ngày nghỉ';
 const tag=chosen===dow?(active?.location||(active?.type==='R'?'Tập nhẹ':active?S.plan.mode==='gym'?'Phòng gym':'Tại nhà':'Phục hồi')):label(chosen);
 const focus=active?.title.split(' · ')[1];
 const description=active?`${focus?focus+'<br>':''}${active.items.length} bài · ${active.mins} phút${chosen===dow?'':' · '+(active.location||(active.type==='R'?'Tập nhẹ':S.plan.mode==='gym'?'Phòng gym':'Tại nhà'))}`:`Buổi tới · ${label(next)}${wraps?' tuần sau':''}<br>${section[workout.type]||workout.title} · ${workout.mins} phút`;
 const src='assets/images/studio/'+(images[active?.type]||'pullup')+'.webp';
 if($('#dkFigure').getAttribute('src')!==src)$('#dkFigure').src=src;
 $('#dkMain').innerHTML=`<div class="dk-kicker">${tag} <i></i> Tuần ${week+1}/4</div><h2>${title}</h2><p>${description}</p><div class="dk-actions">${active?`<button data-start="${chosen}"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path d="M3 1.8Q3 1 4 1.5L14 7.4Q15 8 14 8.6L4 14.5Q3 15 3 14.2Z" fill="currentColor"/></svg>${marked(chosen)?'Tập lại':'Bắt đầu'}</button>`:`<button ${wraps?'data-upcoming':`data-day="${next}"`}>Xem buổi tới →</button>`}<a href="#lich-trinh">Lịch tập ↗</a></div>`;
}
function overview(){
 const {dow,week,WKEY,get}=F.weekInfo(),days=S.plan.days;
 if(shownWeek!==WKEY||shownDay!==today())chosen=dow;
 shownWeek=WKEY;
 const count=days.filter(marked).length;
 const dateAt=i=>{const d=new Date(WKEY+'T12:00:00');d.setDate(d.getDate()+i);return d};
 slots=P.dayNames.map((_,d)=>days.includes(d)?get(d):null);
 $('#dkDate').textContent=label(dow)+' · '+dateAt(dow).toLocaleDateString('vi-VN',{day:'numeric',month:'long'});
 $('#dkWeek').innerHTML=P.dayNames.map((v,d)=>`<button data-day="${d}" aria-label="${label(d)}, ${dateAt(d).toLocaleDateString('vi-VN')}, ${marked(d)?'đã tập':slots[d]?.title||'nghỉ'}" aria-pressed="${chosen===d}" ${d===dow?'aria-current="date" class="is-now"':''}><span>${v}</span><b>${dateAt(d).getDate()}</b><i>${marked(d)?'✓':slots[d]?(shortFocus[slots[d].type]||'Tập'):'Nghỉ'}</i></button>`).join('');
 preview();
 $('#dkStats').innerHTML=`<div class="dk-meter" style="--turn:${360*count/days.length}deg"><b>${count}/${days.length}</b></div><div><b>Tiến độ tuần</b><small>${count===days.length?'Hoàn thành':`Còn ${days.length-count} buổi`}</small></div><span aria-hidden="true">↗</span>`;
 const date=today();
 const recent=Object.values(S.done).filter(x=>Array.isArray(x?.ids)&&typeof x.date==='string'&&x.date<=date).sort((a,b)=>b.date.localeCompare(a.date));
 $('#dkHistory').innerHTML=recent.length?`<h2>Nhóm cơ vừa tập</h2>`+recent.slice(0,3).map(s=>{
 const mus=[...new Set(s.ids.flatMap(id=>book[id]?.pri||[]))].map(k=>window.FITNHA_DATA.MUS[k]).filter(Boolean);
 return `<p><b>${new Date(s.date+'T12:00:00').toLocaleDateString('vi-VN')}</b>  ${mus.join(' · ')||'Vận động nhẹ'}</p>`
 }).join(''):'';
 document.dispatchEvent(new CustomEvent('dk-overview',{detail:{chosen,week,WKEY,slots}}));
}
overview();quick();
document.addEventListener('dk-new-day',()=>{chosen=F.weekInfo().dow;overview();quick();if(sheet.open&&$('#dkFood'))journal()});
document.addEventListener('dk-plan',()=>{if(document.body.dataset.view==='tong-quan')overview()});
document.addEventListener('kkp:view',e=>{if(e.detail==='tong-quan'){chosen=F.weekInfo().dow;overview();quick()}});
window.addEventListener('storage',e=>{if(e.key===key||e.key===null){readDaily();quick();if(sheet.open&&$('#dkFood'))journal()}});
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&shownDay!==today()){overview();quick();if(sheet.open&&$('#dkFood'))journal()}
});
const sheet=$('#dkSheet'), body=$('#dkBody'), foot=$('#dkFoot');
function panel(step,title,content,actions){
 $('#dkStep').textContent=step;
 body.innerHTML=`<h2 id="dkTitle">${title}</h2>`+content;
 foot.innerHTML=actions;
 if(!sheet.open)sheet.showModal();
 body.scrollTop=0;
}
function journal(){
 const selected=$('#dkFood')?.value;
 const {water,kcal,protein}=totals();
 panel('Hôm nay','Nhật ký ăn uống',`<div class="dk-between"><b>${fmt(water)} ml nước</b><div><button aria-label="Bớt 250 ml nước" data-water="-250" ${!water?'disabled':''}>−</button> <button data-water="250">+250 ml</button></div></div>
 <h3>${fmt(kcal)} kcal · ${fmt(protein)} g đạm</h3>
 ${log().food.map((id,i)=>`<div class="dk-between">${F.foods[id][1]} · ${F.foods[id][2]}<button aria-label="Xóa khẩu phần" data-remove="${i}">×</button></div>`).join('')}
 <label>Thêm một khẩu phần<select id="dkFood">${F.foods.map((f,i)=>`<option value="${i}">${f[1]} · ${f[2]} · ${f[3]} kcal</option>`).join('')}</select></label>
 <p>Năng lượng và đạm được ước tính theo khẩu phần. Nhật ký lưu trong trình duyệt này.</p>`,'<button data-add>+ Thêm món</button><button data-close>Xong</button>');
 if(selected)$('#dkFood').value=selected;
}
let step=0,draft;
const choices=(field,opts)=>`<div class="dk-options">${opts.map(([v,n,id])=>`<button data-field="${field}" data-value="${v}" aria-pressed="${draft[field]===v}">${id?img(id):''}${n}</button>`).join('')}</div>`;
const questions=[
 ['Bạn muốn tập để làm gì?',()=>choices('goal',[['mus','Tăng cơ'],['fat','Giảm mỡ'],['end','Sức bền']])+'<h3>Trình độ hiện tại</h3>'+choices('lvl',[[0,'Mới tập'],[1,'Trung bình'],[2,'Nâng cao']])],
 ['Bạn tập ở đâu?',()=>choices('mode',[['calisthenics','Tại nhà','pushup'],['gym','Phòng gym','leg_press'],['hybrid','Kết hợp','hammer_curl']])+(draft.mode==='gym'?'<p>Lịch gym sử dụng máy tập, tạ và ghế. Bạn có thể đổi bài sau khi áp dụng.</p>':'<h3>Dụng cụ tại nhà</h3>'+choices('gear',[['basic','Tường và sàn','wall_pushup'],['bar','Xà thấp','inverted_row'],['full','Xà thấp và cao','pullup'],['db','Đôi tạ đơn','bicep_curl']]))],
 ['Bạn rảnh ngày nào?',()=>`<div class="dk-days">${P.dayNames.map((v,d)=>`<button data-free="${d}" aria-pressed="${draft.days.includes(d)}" ${draft.days.includes(d)?draft.days.length===1?'disabled':'':draft.days.length===6?'disabled':''}>${v}</button>`).join('')}</div><p>${draft.days.length} buổi · ${P.structure(draft)}</p><h3>Tối đa mỗi buổi</h3>`+choices('mins',[20,30,45,60,75,90].map(v=>[v,v+' phút']))],
 ['Lịch tập của bạn',()=>F.generatePlanAI(draft).html+'<button data-other>Tạo phương án khác</button><p>Áp dụng sẽ bắt đầu lại ở tuần 1 và thay các bài đã đổi.</p>']
];
function setup(){
 const [title,content]=questions[step];
 panel('TỰ XẾP LỊCH   /   0'+(step+1)+' — 04',title,content(),(step?'<button data-prev>Quay lại</button>':'')+'<button data-next>'+(step===3?'Áp dụng lịch':'Tiếp tục →')+'</button>');
}
window.dkSetup=()=>{step=0;draft={...P.normalize(S.plan),swaps:{},increase:false,variant:0};setup()};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if('group' in d){
   const fromHome=!!b.closest('#dkGroups');
   if(fromHome)location.hash='luyen-tap';
   F.filterRegion(d.group);
   $('#cards').scrollTop=0;
   $('#dkRail').scrollLeft=$('#dkRail [data-group="'+d.group+'"]').offsetLeft-$('#dkRail').offsetLeft-6;
   if(fromHome)setTimeout(()=>$('#dkRail').scrollIntoView({block:'start'}),100);
 }else if('setup' in d)window.dkSetup();
 else if('day' in d){
   chosen=+d.day;
   for(const item of $('#dkWeek').children)item.setAttribute('aria-pressed',Number(item.dataset.day)===chosen);
   preview();
 }
 else if('upcoming' in d){
   const {week}=F.weekInfo();
   if(week===3){
     const s=P.session(S.plan,0,0);
     panel('Tuần 1 · Chu kỳ tiếp theo',s.title,`<p>${P.dayNames[S.plan.days[0]]} · ${s.mins} phút</p>`+s.items.map(i=>`<div class="dk-between">${i.name||book[i.id].name}<b>${i.sets} × ${i.v} ${i.kind==='time'?'giây':'lần'}${i.side?' mỗi bên':''}</b></div>`).join(''),'<button data-close>Đóng</button>');
   }else{
     location.hash='lich-trinh';
     $('#ws [data-w="'+(week+1)+'"]').click();
     setTimeout(()=>$('#rows .dr:not(.rest)').scrollIntoView(),150);
   }
 }
 else if('start' in d)F.startDay(+d.start);
 else if('journal' in d){if(window.DKMusq?.openQuickLog)window.DKMusq.openQuickLog('food');else journal();}
 else if('water' in d){record(x=>x.water=Math.max(0,x.water+Number(d.water)));if(sheet.open)journal()}
 else if(!b.closest('#dkSheet'))return;
 else if('add' in d){record(x=>x.food.push(+$('#dkFood').value));journal()}
 else if('remove' in d){record(x=>x.food.splice(+d.remove,1));journal()}
 else if('close' in d)sheet.close();
 else if('field' in d){draft[d.field]=['lvl','mins'].includes(d.field)?+d.value:d.value;setup()}
 else if('free' in d){const day=+d.free;draft.days=draft.days.includes(day)?draft.days.filter(v=>v!==day):[...draft.days,day].sort();setup()}
 else if('other' in d){draft.variant=1-draft.variant;setup()}
 else if('prev' in d){step--;setup()}
 else if('next' in d){
   if(step<3){step++;setup()}
   else {sheet.close();F.applyPlan(draft);location.hash='lich-trinh';$('#lich-trinh').scrollIntoView()}
 }
});


sheet.addEventListener('keydown',e=>e.stopPropagation());
document.addEventListener('kkp:view',e=>{
 if(e.detail!=='luyen-tap'){
   if(!$('#panelCam').hidden)$('#closeCamBtn').click();
   if(!$('#panel3d').hidden)$('#close3dBtn').click();
 }
});
})();

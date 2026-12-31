/* Studio 17.5. Explicit requirements for the demonstrated version, independent of the planner. */
(()=>{
 const {EX}=window.FITNHA_DATA;
 const inventory={
  'Ở nhà & ngoài trời':{wall:'Tường',seat:'Ghế / điểm tựa chắc',step:'Bục thấp',slide:'Đĩa trượt',band:'Dây kháng lực',ball:'Bóng tạ',partner:'Bạn tập',bar:'Xà đơn',neutral:'Xà tay song song',low:'Xà thấp',dip:'Xà kép',mini:'Thanh chống thấp',belt:'Đai treo tạ'},
  'Tạ & ghế':{db:'Tạ đơn',kb:'Tạ ấm',bb:'Tạ đòn & bánh tạ',rack:'Giá có chốt an toàn',flat:'Ghế phẳng',inc:'Ghế dốc lên',dec:'Ghế dốc xuống',box:'Hộp squat',ssb:'Đòn SSB',land:'Đế landmine',v:'Tay cầm chữ V'},
  'Cáp & máy thân trên':{cable:'Máy cáp đơn',dual:'Máy cáp đôi',smith:'Máy Smith',lat:'Máy kéo xô',row:'Máy kéo cáp ngồi',tbar:'Máy T-bar tựa ngực',chest:'Máy đẩy ngực',up:'Máy đẩy ngực trên',down:'Máy đẩy ngực dưới',ohp:'Máy đẩy vai',pec:'Máy ép ngực',reverse:'Máy ép vai sau',pullover:'Máy Pullover',assist:'Máy nhún trợ lực'},
  'Máy thân dưới':{press:'Máy đạp đùi',curl:'Máy gập gối',ext:'Máy duỗi gối',hack:'Máy hack đứng',squat:'Máy belt squat'}
 };
 const labels=Object.assign({},...Object.values(inventory)),all=Object.keys(labels);
 const needs=new Map();
 function requireGear(keys,ids){for(const id of ids.split(' '))needs.set(id,keys?keys.split(' '):[])}
 requireGear('','squat pushup diamond_pushup pike_pushup lunge plank side_plank bridge crunch superman birddog calf jack climber knees knee_pushup reverse_lunge knee_plank dead_bug cat_cow step_jack staggered_pushup archer_pushup prone_y_raise prone_t_raise scapular_pushup hollow_hold reverse_crunch single_leg_bridge cossack_squat burpee wide_grip_pushup plyometric_pushup walking_lunge forward_lunge curtsy_lunge lateral_lunge standing_hip_abduction lying_leg_raise flutter_kick');
 requireGear('bar','pullup chinup hanging_leg_raise scapular_pullup hanging_knee_raise');
 requireGear('bar band','band_assisted_pullup');requireGear('bar step','negative_pullup');requireGear('neutral','neutral_grip_pullup');
 requireGear('low','inverted_row high_inverted_row');requireGear('mini','tuck_l_sit');
 requireGear('dip','dips');requireGear('dip band','chest_dip_assisted');requireGear('dip belt bb','weighted_chest_dip');
 requireGear('seat','bulgarian_split dip incline_pushup assisted_pistol');requireGear('wall','wall_pushup wall_sit single_leg_calf_raise');
 requireGear('step','feet_elevated_pushup incline_pike_pushup bodyweight_stepup front_foot_elevated_split_squat');
 requireGear('slide','sliding_leg_curl');requireGear('ball','medicine_ball_pushup');requireGear('ball partner','medicine_ball_chest_pass');
 requireGear('db','rear_delt_fly ohp lateral_raise bicep_curl hammer_curl goblet_squat overhead_tricep_ext db_floor_press dumbbell_sumo_squat db_bent_row db_front_raise alternating_hammer_curl db_rdl farmer_march');
 requireGear('db flat','db_bench_press db_row dumbbell_fly single_arm_db_bench_press alternating_db_bench_press neutral_grip_db_press dumbbell_squeeze_press dumbbell_pullover');
 requireGear('db inc','incline_db_press incline_bicep_curl incline_db_y_raise incline_dumbbell_fly');
 requireGear('kb','kettlebell_goblet_squat');
 requireGear('db dec','decline_db_press');requireGear('bb rack inc','incline_barbell_press');
 requireGear('bb','deadlift rdl barbell_row barbell_curl overhead_squat');
 requireGear('bb flat','hip_thrust');requireGear('bb rack','barbell_squat barbell_floor_press front_squat barbell_sumo_squat pause_squat zercher_squat');
 requireGear('bb rack flat','bench_press close_grip_bench pause_bench_press larsen_press reverse_grip_bench_press');
 requireGear('bb rack dec','decline_press');requireGear('bb rack step','barbell_bulgarian_split_squat');
 requireGear('bb rack box','box_squat');requireGear('ssb bb rack','safety_bar_squat');
 requireGear('land bb','single_arm_landmine_press landmine_chest_press landmine_squat');requireGear('land bb rack','landmine_hack_squat');requireGear('land bb v','t_bar_row');
 requireGear('smith','smith_reverse_lunge');requireGear('smith step','smith_bulgarian_split_squat');
 for(const [key,ids] of Object.entries({flat:'smith_bench_press',inc:'smith_incline_press',dec:'smith_decline_press'}))requireGear('smith '+key,ids);
 requireGear('cable','tricep_pushdown cable_overhead_triceps single_arm_cable_chest_press single_arm_cable_fly cable_internal_rotation');requireGear('cable seat','iliac_lat_pulldown');
 requireGear('dual','cable_crossover cable_fly low_to_high_cable_fly cable_crossover_horizontal');
 requireGear('dual inc','incline_cable_press incline_cable_fly');requireGear('dual dec','decline_cable_press decline_cable_fly');
 for(const [key,ids] of Object.entries({lat:'lat_pulldown',row:'seated_cable_row',tbar:'chest_supported_tbar_row',chest:'chest_press_machine',up:'incline_chest_press_machine',down:'decline_chest_press_machine',ohp:'shoulder_press_machine',pec:'pec_deck',reverse:'reverse_pec_deck',pullover:'machine_pullover',assist:'machine_assisted_dip',press:'leg_press calf_press',curl:'leg_curl',ext:'leg_extension',hack:'vertical_hack_squat',squat:'belt_squat'}))requireGear(key,ids);
 requireGear('lat v','close_grip_lat_pulldown');
 const presets={'Đầy đủ':all,'Gym nhỏ':'wall seat step band bar dip db kb bb rack flat inc cable lat row press'.split(' '),'Ở nhà':'wall seat step db band'.split(' '),'Không dụng cụ':[]};
 const key='dk.equipment.v1';
 let selected=new Set(all),hide=false;
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(Array.isArray(saved?.ids)){selected=new Set(saved.ids.filter(x=>all.includes(x)));hide=saved.hide===true}
 }catch{}
 function missing(e,set=selected){
  return (needs.get(e.id)||['unknown']).filter(k=>!set.has(k)&&!(k==='cable'&&set.has('dual'))&&!(k==='seat'&&set.has('flat'))).map(k=>labels[k]||'Chưa rõ dụng cụ');
 }
 function apply(list){
  const ok=[],rest=[];
  for(const e of list)(missing(e).length?rest:ok).push(e);
  return hide?ok:ok.concat(rest);
 }
 const summary=()=>Object.keys(presets).find(k=>presets[k].length===selected.size&&presets[k].every(x=>selected.has(x)))||(selected.size===1?labels[[...selected][0]]:selected.size+' mục');
 function update(){
  let saved=true;
  try{localStorage.setItem(key,JSON.stringify({ids:[...selected],hide}))}catch{saved=false}
  window.dispatchEvent(new Event('dk-gear'));
  if(!saved)window.fitnha?.toast?.('Chỉ áp dụng cho lần mở này.');
 }
 function open(){
  if(document.querySelector('#gearSheet'))return;
  let draft=new Set(selected);
  const dlg=document.createElement('dialog');dlg.id='gearSheet';dlg.setAttribute('aria-labelledby','gearTitle');
  dlg.innerHTML='<header><div><h2 id="gearTitle">Dụng cụ của bạn</h2><small>Chọn nơi tập rồi chỉnh từng món bạn có.</small></div><button aria-label="Đóng" data-close>×</button></header>'+
   '<section><div class="gearPresets">'+Object.keys(presets).map(k=>'<button data-preset="'+k+'">'+k+'</button>').join('')+'</div>'+
   '<label class="gearHide"><input id="gearHide" type="checkbox">Ẩn bài thiếu dụng cụ</label><small>Nếu bỏ chọn, bài thiếu dụng cụ sẽ nằm cuối danh sách. Thảm là tùy chọn.</small>'+
   Object.entries(inventory).map(([title,entries])=>'<h3>'+title+'</h3><div class="gearItems">'+Object.entries(entries).map(([k,label])=>'<button data-kit="'+k+'">'+label+'</button>').join('')+'</div>').join('')+
   '</section><footer><span aria-live="polite"></span><button data-save>Áp dụng</button></footer>';
  document.body.append(dlg);dlg.querySelector('#gearHide').checked=hide;
  function refresh(){
   for(const b of dlg.querySelectorAll('[data-kit]'))b.setAttribute('aria-pressed',draft.has(b.dataset.kit));
   for(const b of dlg.querySelectorAll('[data-preset]')){
    const v=presets[b.dataset.preset];b.setAttribute('aria-pressed',draft.size===v.length&&v.every(x=>draft.has(x)));
   }
   dlg.querySelector('footer span').textContent=EX.filter(e=>!missing(e,draft).length).length+' / '+EX.length+' bài phù hợp';
  }
  dlg.onclose=()=>dlg.remove();dlg.onkeydown=e=>e.stopPropagation();
  dlg.onclick=ev=>{
   ev.stopPropagation();
   const b=ev.target.closest('button');if(!b)return;
   const {preset,kit,save,close}=b.dataset;
   if(close!==undefined)return dlg.close();
   if(save!==undefined){selected=draft;hide=dlg.querySelector('#gearHide').checked;dlg.close();update();return}
   if(preset)draft=new Set(presets[preset]);
   if(kit)draft.has(kit)?draft.delete(kit):draft.add(kit);
   refresh();
  };
  refresh();dlg.showModal();
 }
 window.DKGear={needs,labels,summary,missing,apply,open,reset(){selected=new Set(all);hide=false;update()}};
})();

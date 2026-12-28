/* Bộ xếp lịch DK Fitness. Chạy cục bộ và không phụ thuộc giao diện. */
(function (root) {
  'use strict';
  const presets = [[],[2],[0,3],[0,2,4],[0,1,3,4],[0,1,2,3,4],[0,1,2,3,4,5]];
  const titles = {A:'Toàn thân A', B:'Toàn thân B', U:'Thân trên (Upper)', L:'Thân dưới (Lower)', P:'Push · Ngực, vai, tay sau', Q:'Pull · Lưng, vai sau, tay trước', G:'Leg · Chân, mông', R:'Vận động nhẹ'};
  const dayNames = ['T2','T3','T4','T5','T6','T7','CN'];
  const pick = (v, values) => values.includes(v) ? v : values[0];
  function normalize(cfg={}) {
    const raw = Array.isArray(cfg.days) ? cfg.days : presets[Number(cfg.days)];
    const days = [...new Set((raw || []).map(Number).filter(n=>Number.isInteger(n)&&n>=0&&n<7))].sort((a,b)=>a-b).slice(0,6);
    return {mode:pick(cfg.mode,['calisthenics','gym','hybrid']), goal:pick(cfg.goal,['mus','fat','end']),
      lvl:pick(Number(cfg.lvl),[0,1,2]), mins:pick(Number(cfg.mins),[30,20,45,60,75,90]),
      days:days.length?days:[0,2,4], gear:pick(cfg.gear,['basic','bar','full','db']),
      variant:cfg.variant===1?1:0, increase:cfg.increase===true, swaps:cfg.swaps && typeof cfg.swaps==='object'?cfg.swaps:{}};
  }
  // Respect the requested training split for every level.
  function split(cfg) {
    const {days}=normalize(cfg), n=days.length;
    if(n===1) return ['A'];
    if(n===2) return [1,6].includes(days[1]-days[0])?['U','L']:['A','B'];
    if(n===3) return ['A','B','A'];
    if(n===4) return ['U','L','U','L'];
    if(n===5) return ['P','Q','G','U','L'];
    return ['P','Q','G','P','Q','G'];
  }
  const structure=p=>split(p).map(t=>titles[t]).join(' · ');
  const slots={
    A:['squat','push','pull','hip','core','calf'],
    B:['hip','pull','push','squat','core','calf'],
    U:['push','pull','upperChest','upperBack','shoulderPress','arms'],
    P:['flatChest','upperChest','chestFly','shoulderPress','lateral','triceps','overheadTriceps','lowerChest'],
    Q:['verticalPull','closeGripPull','tbarRow','horizontalPull','rearShoulder','inclineCurl','lowerTrap','upperBack','biceps'],
    G:['squat','hip','glute','leg','calf','core'],
    L:['squat','hip','calf','core','leg'],
  };
  const home={
    squat:['squat','wall_sit'],hip:['bridge','single_leg_bridge'],leg:['reverse_lunge','wall_sit','squat'],
    push:['wall_pushup','knee_pushup','pushup'],pull:['prone_t_raise','prone_y_raise'],
    upperBack:['prone_y_raise','prone_t_raise'],shoulder:['scapular_pushup','wall_pushup'],
    flatChest:['pushup','incline_pushup','knee_pushup','wall_pushup'],
    upperChest:[],chestFly:[],lowerChest:[],
    shoulderPress:['pike_pushup','scapular_pushup'],lateral:[],
    triceps:['diamond_pushup','knee_pushup'],overheadTriceps:[],
    verticalPull:[],lowerTrap:[],closeGripPull:[],tbarRow:[],inclineCurl:[],glute:['single_leg_bridge','bridge'],horizontalPull:['prone_t_raise','prone_y_raise'],
    rearShoulder:['prone_y_raise','prone_t_raise'],biceps:[],
    arms:[],core:['dead_bug','knee_plank','plank','birddog'],
    calf:['calf','single_leg_calf_raise']
  };
  const gym={
    squat:['leg_press','goblet_squat','barbell_squat'],hip:['leg_curl','hip_thrust','rdl'],
    leg:['leg_extension','leg_press'],push:['chest_press_machine','db_bench_press','bench_press'],
    pull:['seated_cable_row','lat_pulldown','db_row'],upperBack:['lat_pulldown','seated_cable_row','rear_delt_fly'],
    shoulder:['lateral_raise','ohp'],arms:['hammer_curl','tricep_pushdown','bicep_curl'],
    flatChest:['chest_press_machine','db_bench_press','bench_press'],
    upperChest:['incline_chest_press_machine','incline_db_press'],
    chestFly:['pec_deck'],lowerChest:['cable_crossover','decline_chest_press_machine','decline_press'],
    shoulderPress:['shoulder_press_machine','ohp'],lateral:['lateral_raise'],
    triceps:['tricep_pushdown'],overheadTriceps:['cable_overhead_triceps','overhead_tricep_ext'],
    verticalPull:['lat_pulldown','iliac_lat_pulldown'],closeGripPull:['close_grip_lat_pulldown'],lowerTrap:['incline_db_y_raise','prone_y_raise'],tbarRow:['t_bar_row','chest_supported_tbar_row'],inclineCurl:['incline_bicep_curl','bicep_curl','hammer_curl'],glute:['hip_thrust','bridge','rdl'],horizontalPull:['seated_cable_row','db_row','t_bar_row'],
    rearShoulder:['rear_delt_fly','reverse_pec_deck'],biceps:['hammer_curl','bicep_curl','incline_bicep_curl'],
    core:['dead_bug','plank','birddog'],calf:['calf_press','calf']
  };
  const paired=new Set(['birddog','dead_bug']);
  const warm={ph:'warm',id:'step_jack',name:'Khởi động 5 phút',note:'Đi bộ tại chỗ hoặc bước sang ngang. Bắt đầu chậm, tăng nhịp từ từ.',secs:300,met:3};
  function make(exercises) {
    const book=Object.fromEntries(exercises.map(e=>[e.id,e]));
    function pool(p,slot,type){
      const useGym=p.inGym;
      const hasBar=['bar','full'].includes(p.gear);
      let ids=(useGym?gym[slot]:home[slot])||[];
      if(!useGym && slot==='verticalPull' && p.gear==='full') ids=['chinup','pullup'];
      if(!useGym && slot==='horizontalPull' && hasBar) ids=['inverted_row','high_inverted_row',...ids];
      if(!useGym && slot==='upperBack' && type==='Q') ids=[...ids,'superman'];
      if(!useGym && p.gear==='db'){
        const weights={squat:['goblet_squat'],pull:['rear_delt_fly'],horizontalPull:['rear_delt_fly'],rearShoulder:['rear_delt_fly'],shoulder:['lateral_raise','ohp'],shoulderPress:['ohp'],lateral:['lateral_raise'],arms:['hammer_curl','bicep_curl'],biceps:['hammer_curl','bicep_curl']};
        ids=[...(weights[slot]||[]),...ids];
      }
      if(!useGym && slot==='pull' && hasBar) ids=['inverted_row',...ids];
      if(!useGym && slot==='pull' && p.gear==='full') ids=['chinup','pullup',...ids];
      ids=ids.filter(id=>book[id]&&(book[id].plannerReady!==false)&&book[id].lvl<=p.lvl+1);
      if(!ids.length)return [];
      // Keep one dumbbell exercise in both proposed plans, with bodyweight swaps still available.
      if(!useGym && p.gear==='db' && slot==='squat' && type!=='B')return ids;
      if(type==='Q' && useGym && ['verticalPull','closeGripPull','tbarRow','horizontalPull','rearShoulder','inclineCurl','lowerTrap'].includes(slot)) return p.variant&&ids.length>1?[...ids.slice(1),ids[0]]:ids;
      if(type==='G' && useGym && ['squat','hip','glute','leg','calf','core'].includes(slot))return p.variant&&ids.length>1?[...ids.slice(1),ids[0]]:ids;
      if(type==='P' && useGym && ['flatChest','upperChest','chestFly','shoulderPress','lateral','triceps','overheadTriceps','lowerChest'].includes(slot)){
        return p.variant&&ids.length>1?[...ids.slice(1),ids[0]]:ids;
      }
      if(!useGym && slot==='flatChest' && p.lvl===0)ids=ids.filter(id=>id!=='pushup');
      if(!ids.length)return [];
      const start=(p.variant+(type==='B' || (p.visit>=2 && type!=='A')?1:0)+(p.lvl>0 && !useGym && slot==='push'?2:0))%ids.length;
      return ids.slice(start).concat(ids.slice(0,start));
    }
    function selected(p,type,j) {
      const used=new Set(), items=[];
      for(const slot of slots[type]){
        if(type==='Q' && p.inGym && ['upperBack','biceps'].includes(slot))continue;
        if(slot==='lowerTrap' && p.mins<45)continue;
        if(slot==='lowerChest' && (p.mins<75||p.lvl===0||p.goal!=='mus'))continue;
        const ids=pool(p,slot,type).filter(id=>!used.has(id));
        if(!ids.length) continue;
        const k=j+'.'+items.length, choice=p.swaps[k];
        const specific=choice&&!used.has(choice)&&ids.some(id=>root.DKVariants?.same(id,choice));
        const id=ids.includes(choice)||specific?choice:ids[0];
        used.add(id);items.push({slot,id});
      }
      return items;
    }
    const seconds=id=>{
      if(paired.has(id)) return 6;
      const values=String(book[id]?.tempo).split('-').map(Number);
      return values.length===4 && values.every(Number.isFinite)?values.reduce((a,b)=>a+b):6;
    };
    function stepsFor(items){
      const steps=[{...warm},{ph:'rest',secs:20,met:2,note:'Chuẩn bị bài đầu'}];
      for(const it of items){
        for(let k=1;k<=it.sets;k++){
          if(steps.at(-1).ph==='work') steps.push({ph:'rest',secs:it.rest,met:2});
          const step={ph:'work',id:it.id,set:k,of:it.sets,met:book[it.id]?.met||2.6};
          if(it.name) Object.assign(step,{name:it.name,note:it.note});
          if(it.kind==='time') step.secs=it.v;
          else {step.reps=it.v;step.loops=it.v*(paired.has(it.id)?2:1);}
          if(it.side&&!paired.has(it.id)) steps.push({...step,side:1},{ph:'rest',secs:10,met:2,note:'Đổi bên'},{...step,side:2});
          else steps.push(step);
        }
      }
      steps.push({ph:'cool',id:'stand',name:'Thả lỏng 2 phút',note:'Đi chậm dần và thở đều. Nghỉ thêm nếu bạn cần.',secs:120,met:2.3});
      return steps;
    }
    const length=st=>st.secs||st.loops*seconds(st.id);
    const duration=items=>stepsFor(items).reduce((v,x)=>v+length(x),0);
    function dayPlan(cfg,j) {
      const p=normalize(cfg),types=split(p);
      p.visit=types.slice(0,j).filter(t=>t!=='R').length;
      p.inGym=p.mode==='gym'||(p.mode==='hybrid'&&p.visit%2===0);
      p.type=types[j];
      const today=p.days[j], adjacent=p.days.some(d=>[1,6].includes(Math.abs(d-today)));
      p.denseFull=p.days.length===3&&adjacent;
      p.frequentBeginner=p.lvl===0&&p.days.length>=5;
      return p;
    }
    function session(cfg,j,week=0,easy=false){
      const p=dayPlan(cfg,j), type=p.type, lightDay=type==='R', w=pick(week,[0,1,2,3]);
      const gentle=easy||w===3, add=p.increase&&!gentle?w:0;
      const budget=p.mins*60;
      const rest=lightDay?30:p.goal==='mus'?[75,90,105][p.lvl]:60;
      const cap=gentle||p.denseFull||p.frequentBeginner?1:p.lvl===0?2:3;
      const intensity=lightDay?3:gentle||p.denseFull?4:p.frequentBeginner?5:Math.min(8,5+p.lvl+Math.min(1,add));
      const items=[];
      if(lightDay){
        const walk=gentle?180:Math.min(900,budget-650);
        items.push({id:'step_jack',kind:'time',sets:1,v:90,rest},
          {id:'cat_cow',kind:'time',sets:1,v:60,rest},
          {id:'stand',name:'Đi bộ thư thả',note:'Đi bộ ở nhịp vẫn nói chuyện được. Có thể nghỉ sớm.',kind:'time',sets:1,v:walk,rest});
      } else {
        const count=type==='P'?8:type==='Q'?7:type==='G'?6:p.lvl===0?5:6;
        const selection=selected(p,type,j).slice(0,count);
        const optional=selection.find(e=>e.slot==='lowerChest');
        for(const entry of selection.filter(e=>e!==optional)){
          const e=book[entry.id], hold=e.kind==='time';
          const base=hold?Math.min(35,e.base[p.lvl]):Math.min(e.base[p.lvl],e.side?6:p.goal==='mus'?10:12);
          const item={...entry,kind:e.kind,side:!!e.side,v:base,sets:1,rest};
          if(duration([...items,item])<=budget) items.push(item);
        }
        // Cover the main movement patterns before adding any second or third sets.
        const reserve=p.goal==='mus'?0:rest+(p.goal==='end'?120:60);
        for(let n=2;n<=cap;n++) for(const item of items){
          if(item.sets!==n-1) continue;
          if(type==='Q' && n>2)continue;
          if(type==='P' && ['shoulderPress','lateral','triceps','overheadTriceps','lowerChest'].includes(item.slot)&&n>2)continue;
          item.sets++;
          if(duration(items)+reserve>budget) item.sets--;
        }
        if(optional){
          const e=book[optional.id], it={...optional,kind:e.kind,side:!!e.side,v:Math.min(e.base[p.lvl],12),sets:1,rest};
          if(duration([...items,it])+reserve<=budget)items.push(it);
          if(cap>=2 && items.includes(it)){it.sets=2;if(duration(items)+reserve>budget)it.sets=1;}
        }
        if(gentle){
          for(const it of items)it.v=Math.max(1,Math.floor(it.v*.75));
        }
        if(p.goal!=='mus'&&!gentle){
          const remain=budget-duration(items)-rest;
          if(remain>=60) items.push({id:'step_jack',kind:'time',sets:1,v:Math.min(p.goal==='end'?420:240,remain),rest});
        }
        if(p.mins>60 && !gentle){
          const minutes=Math.min(p.mins-60,Math.floor((budget-duration(items)-rest)/60));
          if(minutes>0) items.push({id:'stand',name:'Đi bộ nhẹ (tùy chọn)',note:'Có thể bỏ qua để chuyển sang thả lỏng.',kind:'time',sets:1,v:minutes*60,rest});
        }
        // Increase only within unused time, preserving week one's exercises and sets.
        for(let n=0;n<add;n++) for(const it of items){
          if(!it.slot)continue;
          const increment=it.kind==='time'?5:1;
          it.v+=increment;
          if(duration(items)>budget)it.v-=increment;
        }
      }
      const steps=stepsFor(items),secs=duration(items);
      return {type,title:titles[type],location:lightDay?'':p.mode==='hybrid'?(p.inGym?'Phòng gym':'Tại nhà'):'',
        style:'sets',items,steps,secs,mins:Math.ceil(secs/60),rpe:intensity,
        metSeconds:steps.reduce((a,x)=>a+x.met*length(x),0)};
    }
    function alternative(cfg,j,i,w){
      const p=dayPlan(cfg,j),s=session(p,j,w),item=s.items[i];
      if(!item?.slot)return null;
      for(const id of pool(p,item.slot,s.type)){
        if(s.items.some(it=>it.id===id)) continue;
        const proposed={...p,swaps:{...p.swaps,[j+'.'+i]:id}};
        const ok=[0,1,2,3].every(week=>{
          const prev=session(p,j,week).items,next=session(proposed,j,week).items;
          return next[i]?.id===id && prev.every((it,k)=>k===i||next[k]?.id===it.id);
        });
        if(ok)return id;
      }
      return null;
    }
    return {session,alternative,normalize,split,structure,presets,dayNames};
  }
  root.createDKPlanner=make;
})(typeof window==='undefined'?globalThis:window);

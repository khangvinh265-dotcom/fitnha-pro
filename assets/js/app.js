/* KKP Fitness — Điều phối Thư viện 3D, Bản đồ cơ, BMI, Lịch tập 4 tuần, Trình chạy buổi tập & Hệ thống Luxe v5 */
(() => {
  const { MUS, MUS_INFO, EX } = window.FITNHA_DATA;
  const Library = window.DK_EXERCISE_LIBRARY;
  const EXM = Object.fromEntries(EX.map(e => [e.id, e]));
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const nf = (v, d = 0) => Number(v).toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d });
  const LV = ['Mới bắt đầu', 'Trung bình', 'Nâng cao'];
  const DIFF = ['', 'Dễ', 'Vừa', 'Khó'];

  const KEY = 'fitnha.pro.v1';
  const S = {
    prof: { sex: 'm', age: 22, h: 168, w: 62, waist: '', act: 1.375, std: 'asia', own: false },
    plan: { mode: 'calisthenics', goal: 'mus', lvl: 0, days: [0, 2, 4], mins: 30, start: '', swaps: {} },
    done: {}, aiHist: [], ex: 'squat', libMode: 'all', filt: 'all', search: '', exLang: 'vi', selMuscle: 'chest', snd: true, theme: ''
  };
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || localStorage.getItem('fitnha.v2') || 'null');
    if (o && typeof o === 'object') {
      for (const k of ['prof', 'plan', 'done']) if (o[k] && typeof o[k] === 'object') Object.assign(S[k], o[k]);
      if (Array.isArray(o.aiHist)) S.aiHist = o.aiHist.slice(0, 8);
      if (EXM[o.ex]) S.ex = o.ex;
      if (['all', 'beginner', 'calisthenics', 'gym'].includes(o.libMode)) S.libMode = o.libMode;
      if (typeof o.filt === 'string') S.filt = o.filt;
      if (o.exLang === 'en') S.exLang = 'en';
      if (MUS[o.selMuscle]) S.selMuscle = o.selMuscle;
      if (typeof o.snd === 'boolean') S.snd = o.snd;
      if (typeof o.theme === 'string') S.theme = o.theme;
    }
  } catch (e) {}
  if (!Array.isArray(S.plan.days) || !S.plan.days.length) S.plan.days = [0, 2, 4];
  S.plan.days = [...new Set(S.plan.days.map(Number).filter(d => d >= 0 && d < 7))].slice(0, 6);
  if (!['calisthenics', 'gym', 'hybrid'].includes(S.plan.mode)) S.plan.mode = 'calisthenics';
  if (!S.plan.swaps || typeof S.plan.swaps !== 'object') S.plan.swaps = {};
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch { toast('Chưa lưu được thay đổi. Hãy kiểm tra quyền lưu và dung lượng trình duyệt.'); }
  };

  if (S.theme) document.documentElement.setAttribute('data-theme', S.theme);
  $('#themeBtn').onclick = () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next); S.theme = next; save();
  };

  let tT = 0;
  function toast(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(tT); tT = setTimeout(() => { t.hidden = true; }, 3200); }

  // Keep one stable API for the coach, the library and the workout player.
  const E = {ok:false,stage:$('#stage'),ready:ensureEngine};
  const scripts=new Map();
  function loadScript(src) {
    if(!scripts.has(src)) scripts.set(src,new Promise((resolve,reject)=>{
      const el=document.createElement('script');
      el.onload=resolve;
      el.onerror=()=>{scripts.delete(src);el.remove();reject(new Error('Failed to load '+src))};
      el.src=src;
      document.head.append(el);
    }));
    return scripts.get(src);
  }
  let starting;
  function ensureEngine(){
    if(E.ok)return Promise.resolve(true);
    if(starting)return starting;
    const status=$('#load');
    status.hidden=false;status.textContent='Đang tải mô hình 3D…';
    E.stage.setAttribute('aria-busy','true');
    starting=Promise.all([
      'assets/vendor/three.min.js','assets/js/dk-stations.js?v=18',
      'assets/js/dk-anatomy.js?v=18','assets/js/mannequin3d-pro.js?v=18'
    ].map(loadScript)).then(()=>{
      const engine=window.createMannequin3D({MUS,EXM});
      if(!engine.ok)return false;
      Object.assign(engine,{onView:E.onView,onMuscleClick:E.onMuscleClick,onProgress:E.onProgress});
      Object.assign(E,engine);
      E.suspend(true);
      $('#motionSeek').hidden=false;
      status.hidden=true;
      return true;
    }).catch(()=>{
      status.hidden=false;
      status.textContent='Chưa tải được mô hình 3D. Kiểm tra kết nối rồi thử lại.';
      return false;
    }).finally(()=>{
      E.stage.removeAttribute('aria-busy');starting=null;
    }).then(ok=>{
      if(!ok){
        const retry=document.createElement('button');
        retry.textContent='Thử lại';retry.type='button';retry.className='pri';
        retry.onclick=()=>PL.on?mountPlayer():showModel();
        status.append(retry);
      }
      return ok;
    });
    return starting;
  }
  async function showModel(){
    if(!await ensureEngine()||!is3dOpen||PL.on||EXM[S.ex].guideOnly)return;
    E.resize();E.setEx(S.ex,{snap:true});
    E.speed(libSpd);E.play(libPlay);
    E.labels($('#lab').getAttribute('aria-pressed')==='true');
    E.suspend(AI.isRunning()||$('#dkSession').open);
    setViewBtns('def');
  }
  function playerModel(st){
    const nextId=st.ph==='rest'?(PL.st[PL.i+1]?.id||'stand'):st.id;
    const textOnly=!!EXM[nextId]?.guideOnly;
    $('#plSt').style.visibility=textOnly?'hidden':'';
    $('#pl').classList.toggle('text-only',textOnly);
    $('#plCamBtn').hidden=!!EXM[nextId]?.manualOnly&&!camPref;
    if(!E.ok||E.stage.parentNode!==$('#plSt'))return;
    E.suspend(textOnly);
    if(textOnly)return;
    if(E.cur()!==nextId||st.ph==='work')E.setEx(nextId);
    E.speed(st.ph==='rest'?0.6:1);E.play(!PL.pz);
  }
  async function mountPlayer(){
    const session=PL.logSession;
    if(!E.ok)$('#plSt').append(E.stage);
    if(!await ensureEngine()||!PL.on||session!==PL.logSession)return;
    E.mount($('#plSt'));
    E.labels($('#lab').getAttribute('aria-pressed')==='true');
    if(PL.fin){E.setEx('stand');E.speed(1);E.play(true);E.suspend(false)}
    else playerModel(PL.st[PL.i]);
  }

  const AI = window.createAICoach({ EX: EX.filter(e => !e.manualOnly), EXM, S, save, E, toast });
  window.fitnha = { E, AI, S, EX };

  const setViewBtns = v => $$('#vw [data-v]').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === v));
  E.onView = setViewBtns;
  E.onMuscleClick = k => {
    setMuscleFilter(k);
  };

  /* Bật / tắt theo yêu cầu: Mô hình 3D & Camera AI (ẩn mặc định) */
  let is3dOpen = false, isCamOpen = false;
  function syncPreviewCard() {
    const card = $('#exPreviewCard');
    if (!card) return;
    const e = EXM[S.ex];
    card.hidden = !e || !!e.guideOnly || is3dOpen || isCamOpen;
  }
  function set3dOpen(open) {
    if (open && EXM[S.ex].guideOnly) return;
    is3dOpen = !!open;
    const panel = $('#panel3d'), btn = $('#toggle3dBtn');
    if (panel) panel.hidden = !is3dOpen;
    syncPreviewCard();
    if (btn) {
      btn.setAttribute('aria-expanded', is3dOpen);
      btn.textContent = is3dOpen ? 'Thu gọn mô hình 3D' : 'Xem mô hình 3D mẫu';
    }
    if(!PL.on){
      if(is3dOpen){
        showModel();
        $('#stageHome').scrollIntoView({behavior:'smooth',block:'center'});
      }else if(E.ok)E.suspend(true);
    }
  }
  document.addEventListener('kkp:view',e=>{
    if(e.detail==='luyen-tap'){activateLibrary();return}
    if(!PL.on){
      if(isCamOpen)setCamOpen(false);
      if(is3dOpen)set3dOpen(false);
    }
  });
  new MutationObserver(()=>{
    if(E.ok&&is3dOpen&&!PL.on)E.suspend($('#dkSession').open||AI.isRunning());
  }).observe($('#dkSession'),{attributes:true,attributeFilter:['open']});
  function setCamOpen(open) {
    if (open && EXM[S.ex].manualOnly) return;
    isCamOpen = !!open;
    const panel = $('#panelCam'), btn = $('#toggleCamBtn');
    if (panel) panel.hidden = !isCamOpen;
    syncPreviewCard();
    if (btn) {
      btn.setAttribute('aria-expanded', isCamOpen);
      btn.textContent = isCamOpen ? 'Đóng camera chỉnh form' : 'Kiểm tra tư thế với camera';
    }
    if (isCamOpen) {
      AI.setEx(S.ex);
      panel && panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else if (AI.isRunning()) {
      AI.stop(false);
    }
  }
  if ($('#toggle3dBtn')) $('#toggle3dBtn').onclick = () => set3dOpen(!is3dOpen);
  if ($('#close3dBtn')) $('#close3dBtn').onclick = () => set3dOpen(false);
  if ($('#toggleCamBtn')) $('#toggleCamBtn').onclick = () => setCamOpen(!isCamOpen);
  if ($('#closeCamBtn')) $('#closeCamBtn').onclick = () => setCamOpen(false);
  const previewMedia = document.querySelector('.ex-preview-media');
  if (previewMedia) {
    previewMedia.addEventListener('click', () => set3dOpen(true));
    previewMedia.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set3dOpen(true); }
    });
  }
  if ($('#exPreviewPlayBtn')) {
    $('#exPreviewPlayBtn').onclick = e => { e.stopPropagation(); set3dOpen(true); };
  }

  /* Export hành động nhanh cho Chatbot PT AI */
  Object.assign(window.fitnha, {
    openExercise(id) {
      if (!EXM[id]) return;
      recent=false;gearLabel();
      location.hash = 'luyen-tap';
      S.libMode = 'all'; S.filt = 'all'; S.search = '';
      $('#exSearch').value = '';
      renderLibMode(); renderFilters(); pick(id, true);
    },
    open3d(id) {
      if (EXM[id]) window.fitnha.openExercise(id);
      else $('#bai-tap').scrollIntoView({ behavior: 'smooth' });
      set3dOpen(true);
    },
    openCam(id) {
      if (EXM[id]) window.fitnha.openExercise(id);
      else $('#bai-tap').scrollIntoView({ behavior: 'smooth' });
      setCamOpen(true);
    },
    filterMode(m) {
      recent=false;gearLabel();
      location.hash = 'luyen-tap';
      S.libMode = m; S.filt = 'all'; S.search = ''; $('#exSearch').value = '';
      save(); renderLibMode(); renderFilters(); setSearchOpen(true); syncResults();
    },
    filterMuscle(mk) {
      recent=false;gearLabel();
      location.hash = 'luyen-tap';
      S.libMode = 'all'; S.search = ''; $('#exSearch').value = '';
      renderLibMode(); setMuscleFilter(mk);
    }
  });

  /* Nút đổi phong cách nhân vật 3D */
  const SKIN_ORDER = [['anatomy', 'Kiểu: Giải phẫu'], ['athlete', 'Kiểu: VĐV'], ['porcelain', 'Kiểu: Sứ Titan'], ['bronze', 'Kiểu: Đồng KKP'], ['carbon', 'Kiểu: Carbon']];
  const skinBtn = $('#skinBtn');
  if (skinBtn) {
    skinBtn.onclick = () => {
      const skinIx = (SKIN_ORDER.findIndex(([key]) => key === E.getSkin?.()) + 1) % SKIN_ORDER.length;
      const [k, lbl] = SKIN_ORDER[skinIx];
      E.setSkin && E.setSkin(k);
      skinBtn.textContent = lbl;
    };
  }

  const used = new Set(EX.flatMap(Library.primary));
  const splitKeys = Object.keys(Library.regions);
  const FILT = ['all','cardio', ...splitKeys, ...Object.keys(MUS).filter(k => used.has(k) && !Library.groups[k])];
  if (!FILT.includes(S.filt) && !Library.groups[S.filt]) S.filt = 'all';
  $('#cntAll').textContent = EX.length;
  for (const c of $$('[data-ex-count]')) c.textContent = EX.length;
  if ($('#cntBeg')) $('#cntBeg').textContent = EX.filter(e => e.lvl === 1).length;
  $('#cntCali').textContent = EX.filter(e => e.mode === 'calisthenics').length;
  $('#cntGym').textContent = EX.filter(e => e.mode === 'gym').length;

  const gear=window.DKGear;
  let recent=false;
  const exList=()=>gear.apply(Library.list(S.libMode,S.filt,S.search).filter(e=>!recent||e.studio175||e.id==="incline_barbell_press"||e.id==="decline_db_press"));
  function gearLabel(){
    $('#gearBtn').textContent='Dụng cụ · '+gear.summary();
    $('#gearNew').setAttribute('aria-pressed',String(recent));
  }
  gearLabel();
  $('#gearBtn').onclick=gear.open;
  $('#gearNew').onclick=()=>{recent=!recent;gearLabel();syncResults()};
  window.addEventListener('dk-gear',()=>{
    gearLabel();cardCache.clear();previousList=[];renderInfo();
    if(!document.querySelector('#dkPicker')&&document.body.dataset.view==='luyen-tap')syncResults();
    else if(document.querySelector('#dkPicker'))renderCards();
  });
  const exName = e => S.exLang === 'en' ? e.en : e.name;
  const esc = text => String(text ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function renderLibMode() { $$('#libModeSeg [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === S.libMode)); }
  function renderFilters() {
    const chips = keys => keys.map(k => `<button type="button" class="chip" data-f="${k}" aria-pressed="${S.filt === k}">${k === 'all' ? 'Tất cả' : k === 'cardio' ? 'Cardio' : Library.label(k)}</button>`).join('');
    $('#fl').innerHTML = [
      ['', ['all','cardio']], ['Ngực', splitKeys.slice(0,3)], ['Lưng', splitKeys.slice(3)],
      ['Nhóm khác', FILT.filter(k => !['all','cardio',...splitKeys].includes(k))]
    ].map(([title,keys]) => `<div class="ex-filter-group">${title ? `<span>${title}</span>` : ''}<div>${chips(keys)}</div></div>`).join('');
    document.dispatchEvent(new Event('dk-region'));
    const current = $('#exActiveFilter');
    current.hidden = !Library.groups[S.filt];
    current.textContent = current.hidden ? '' : `Đang xem toàn bộ vùng ${Library.label(S.filt)}. Chọn một vùng ở trên để lọc cụ thể.`;
  }
  // Create each card once. Switching exercises only changes the selected state.
  const cardCache=new Map();
  let previousList=[],cardLanguage,selectedCard;
  function renderCards(list = exList()) {
    const activeBar = $('#activeFilterBar');
    if (activeBar) {
      const modeLbl = { beginner: 'Người mới', calisthenics: 'Calisthenics', gym: 'Gym' };
      const activeTags = [];
      if (S.libMode !== 'all') activeTags.push(modeLbl[S.libMode] || S.libMode);
      if (S.filt !== 'all') activeTags.push(S.filt === 'cardio' ? 'Cardio' : Library.label(S.filt));
      if (recent) activeTags.push('10 bài mới');
      if (gear.summary() !== 'Đầy đủ') activeTags.push('Dụng cụ: ' + gear.summary());
      if (S.search.trim()) activeTags.push('Từ khóa: “' + S.search.trim() + '”');
      activeBar.hidden = !activeTags.length;
      if (activeTags.length) {
        activeBar.innerHTML = '<span>Đang lọc: <b>' + activeTags.map(esc).join(' · ') + '</b></span><button type="button" data-reset-all>Xóa hết bộ lọc</button>';
      } else {
        activeBar.replaceChildren();
      }
    }
    const box=$('#cards');
    const excluded=S.search.trim()?Library.list('all','all',S.search).filter(e=>!list.includes(e)):[];
    const hint=$('#filterMatch');
    hint.hidden=!excluded.length;
    hint.replaceChildren();
    if(excluded.length){
      const top=excluded[0],need=gear.missing(top);
      const btn=document.createElement('button');
      btn.type='button';
      btn.textContent=exName(top)+' ↗';
      btn.onclick=()=>window.fitnha.openExercise(top.id);
      hint.append('Ngoài bộ lọc'+(need.length?' · Thiếu '+need.join(', '):''),btn);
    }
    if (cardLanguage!==S.exLang){
      cardCache.clear();previousList=[];cardLanguage=S.exLang;
    }
    if (!list.length) {
      box.innerHTML='<div class="ex-empty"><p>Không tìm thấy bài phù hợp.</p><button type="button" class="chip" data-clear-filter>Bỏ lọc tên và nhóm cơ</button></div>';
      $('#cardsCount').textContent='Không có kết quả';
      previousList=[];
      return;
    }
    if(previousList.length!==list.length||list.some((e,i)=>e!==previousList[i])){
      $('#cardsCount').textContent=list.length===EX.length?EX.length+' bài tập':list.length+' / '+EX.length+' bài tập';
      const fragment=document.createDocumentFragment();
      for(const e of list){
        if(!cardCache.has(e.id)){
          const tpl=document.createElement('template');
          const missing=gear.missing(e);
          tpl.innerHTML=`<button type="button" class="card${missing.length?' gearMissing':''}" data-id="${e.id}" aria-pressed="${e.id === S.ex}">${e.guideOnly?'<span class="dk-mini">Hướng dẫn</span>':'<img loading="lazy" class="dk-mini" alt="" src="assets/images/thumb/'+e.id+'.webp">'}<div class="tag-row"><span class="m-pill ${e.mode}">${e.mode === 'gym' ? 'Gym' : 'Cali'}</span>${e.lvl === 1 ? '<span class="m-pill beg">Dễ</span>' : ''}</div><b lang="${S.exLang}">${esc(exName(e))}</b><span>${esc(Library.category(e))} · ${DIFF[e.lvl]}</span><i>${missing.length?'Thiếu '+missing.join(' · '):Library.primary(e).map(Library.label).join(', ')}</i></button>`;
          cardCache.set(e.id,tpl.content.firstElementChild);
        }
        fragment.appendChild(cardCache.get(e.id));
      }
      box.replaceChildren(fragment);previousList=list;
    }
    if(selectedCard)selectedCard.setAttribute('aria-pressed','false');
    selectedCard=cardCache.get(S.ex);
    if(selectedCard)selectedCard.setAttribute('aria-pressed','true');
  }
  function activateLibrary(){
    if(!previousList.length)syncResults();
  }
  function syncResults() {
    const list = exList();
    const detail = $('#exDetail');
    $('#cards').scrollTop=0;
    detail.hidden = !list.length;
    if (list.length && !list.some(x => x.id === S.ex)) pick(list[0].id,false,list);
    else {
      if (!list.length) { if (is3dOpen) set3dOpen(false); if (isCamOpen) setCamOpen(false); }
      renderCards(list);
    }
  }
  function setMuscleFilter(k) {
    S.filt = k; save(); renderFilters(); setSearchOpen(true); syncResults();
  }
  const cardsLayoutBtn = $('#cardsLayoutBtn');
  if (cardsLayoutBtn) {
    cardsLayoutBtn.onclick = () => {
      const grid = $('#cards').classList.toggle('grid-mode');
      cardsLayoutBtn.setAttribute('aria-pressed', grid);
      cardsLayoutBtn.textContent = grid ? 'Xem cuộn ngang' : 'Xem dạng lưới';
    };
  }
  function explainTempo(t) {
    const parts = String(t || '').trim().split('-');
    if (parts.length === 4 && parts.every(p => /^\d+(\.\d+)?$/.test(p))) {
      return `Hạ xuống ${parts[0]}s · Giữ đáy ${parts[1]}s · Đẩy/kéo lên ${parts[2]}s · Nghỉ đỉnh ${parts[3]}s`;
    }
    return `Giữ tư thế ổn định (${t || 'nhịp đều'})`;
  }
  function renderInfo() {
    const e = EXM[S.ex];
    $('#pressCompare').hidden=!window.DKPressAngles.some(row=>row.includes(e.id));
    $('#iModePill').textContent = e.mode === 'gym' ? 'GYM' : 'CALISTHENICS';
    $('#iModePill').className = 'm-pill ' + e.mode;
    if ($('#iBegPill')) $('#iBegPill').hidden = e.lvl !== 1;
    $('#iMeta').textContent = `${Library.category(e)} · ${DIFF[e.lvl]} · ${e.equip}`;
    const missing=gear.missing(e);
    if(missing.length)$('#iMeta').textContent+=' · Thiếu '+missing.join(', ');
    const tInfo = explainTempo(e.tempo);
    $('#iTempo').textContent = `Tempo: ${e.tempo}`;
    $('#iTempo').title = tInfo;
    if ($('#tempoExplain')) {
      $('#tempoExplain').innerHTML = `<b>Nhịp động tác (${esc(e.tempo)}):</b> <span>${esc(tInfo)}</span>`;
    }
    if ($('#exPreviewImg') && !e.guideOnly) {
      $('#exPreviewImg').src = 'assets/images/thumb/' + e.id + '.webp';
      $('#exPreviewImg').alt = exName(e);
    }
    syncPreviewCard();
    $('#iName').textContent = exName(e); $('#iName').lang = S.exLang;
    $('#iEn').textContent = S.exLang === 'en' ? e.name : e.en;
    $('#iEn').lang = S.exLang === 'en' ? 'vi' : 'en';
    if ($('#p3dTitle')) $('#p3dTitle').textContent = exName(e);
    if ($('#pCamTitle')) { const cameraExercise = EXM[$('#aiExSelect')?.value] || e; $('#pCamTitle').textContent = exName(isCamOpen ? cameraExercise : e); }
    $('#toggle3dBtn').hidden = false;
    $('#toggleCamBtn').hidden = !!e.manualOnly;
    const choices=DKVariants.buttons(e.id,S.exLang);
    $('#variantNav').innerHTML=choices?'<img alt="" width="56" height="56" loading="lazy" decoding="async" src="assets/images/thumb/'+e.id+'.webp">'+choices:'';
    $('#exMediaNote').hidden = !e.manualOnly;
    $('#iMus').innerHTML = Library.primary(e).map(k => `<button type="button" class="mc p" data-mk="${k}">${Library.label(k)}<small>chính</small></button>`).join('') + Library.secondary(e).map(k => `<span class="mc">${Library.label(k)}<small>phụ</small></span>`).join('');
    $('#iChecks').innerHTML = [['Đầu & Cổ', e.checks.head], ['Vai & Lưng', e.checks.torso], ['Hông & Core', e.checks.hip], ['Tay / Chân trụ', e.checks.base]].map(([t, v]) => `<div class="check-item"><b>${t}</b><span>${v}</span></div>`).join('');
    $('#iSteps').innerHTML = e.steps.map(s => `<li>${s}</li>`).join('');
    $('#iErr').innerHTML = e.err.map(o => `<div class="err-card"><div class="err-bad"><em>Lỗi hay gặp</em><b>${esc(o.e)}</b></div><div class="err-fix"><em>Cách sửa</em><span>${esc(o.f)}</span></div></div>`).join('');
    $('#iBr').textContent = e.breath;
    $('#iDose').innerHTML = LV.map((l, i) => `<div><span>${l}</span><b>${e.dose[i]}</b></div>`).join('');
    $('#iEasy').textContent = e.easy; $('#iHard').textContent = e.hard;
  }
  $('#variantNav').onclick=ev=>{
    const id=ev.target.closest('[data-variant]')?.dataset.variant;
    if(!id||id===S.ex)return;
    if(exList().some(e=>e.id===id))pick(id,false);
    else window.fitnha.openExercise(id);
  };
  function pick(id, scroll,list) {
    if (!EXM[id]) return;
    if (EXM[id].manualOnly && isCamOpen) setCamOpen(false);
    $('#exDetail').hidden = false;
    S.ex = id; save(); renderCards(list); renderInfo();
    if (E.ok && !PL.on && is3dOpen) { E.setEx(id); setViewBtns('def'); }
    if (isCamOpen && !PL.on) AI.setEx(id);
    if (scroll) setTimeout(()=>{
      if(document.body.dataset.view==='luyen-tap')$(is3dOpen?'#stageHome':isCamOpen?'#panelCam':'#exDetail').scrollIntoView({behavior:'smooth',block:is3dOpen?'center':'start'});
    },150);
    if(list)return;
    const c = $(`#cards [data-id="${id}"]`);
    if (c) { const box = $('#cards'); box.scrollTo({ left: c.offsetLeft - box.offsetLeft - 8, behavior: 'smooth' }); }
  }

  /* Bật/tắt khung tìm kiếm, bộ lọc nhóm cơ & danh sách bài tập trên PC */
  const ltHead = $('#ltHead'), ltFilterBtn = $('#ltFilterBtn'), ltCloseDrawer = $('#ltCloseDrawer');
  function setSearchOpen(open) {
    if (!ltHead) return;
    ltHead.classList.toggle('search-open', !!open);
    if (ltFilterBtn) ltFilterBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (ltFilterBtn) ltFilterBtn.onclick = () => {
    const next = !ltHead.classList.contains('search-open');
    setSearchOpen(next);
    if (next && $('#exSearch')) $('#exSearch').focus();
  };
  if (ltCloseDrawer) ltCloseDrawer.onclick = () => setSearchOpen(false);
  if ($('#exSearch')) {
    $('#exSearch').addEventListener('focus', () => setSearchOpen(true));
  }
  document.addEventListener('click', e => {
    if (!ltHead || !ltHead.classList.contains('search-open')) return;
    if (!e.composedPath().includes(ltHead) && !($('#exSearch').value || '').trim()) {
      setSearchOpen(false);
    }
  });

  $('#libModeSeg').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; S.libMode = b.dataset.m; save(); renderLibMode(); syncResults(); });
  if ($('#activeFilterBar')) {
    $('#activeFilterBar').addEventListener('click', e => {
      if (!e.target.closest('[data-reset-all]')) return;
      recent = false; S.libMode = 'all'; S.filt = 'all'; S.search = '';
      $('#exSearch').value = ''; save();
      gear.reset();
      gearLabel(); renderLibMode(); renderFilters(); syncResults();
    });
  }
  const exLang = $('#exLang');
  exLang.value = S.exLang;
  exLang.addEventListener('change', () => { S.exLang = exLang.value; save(); renderCards(); renderInfo(); renderPlan(); });
  $('#exSearch').addEventListener('input', e => { S.search = e.target.value; setSearchOpen(true); syncResults(); });
  $('#fl').addEventListener('click', e => {
    const b = e.target.closest('[data-f]'); if (!b) return;
    setMuscleFilter(b.dataset.f);
    $(`#fl [data-f="${b.dataset.f}"]`)?.focus({preventScroll:true});
  });
  $('#cards').addEventListener('click', e => {
    if(e.target.closest('[data-clear-filter]')){
      recent=false;window.fitnha.filterMode('all');$('#exSearch').focus();return;
    }
    const b = e.target.closest('[data-id]');
    if (!b) return;
    pick(b.dataset.id,false,previousList);
    $('#exDetail').scrollIntoView({block:'start',behavior:'smooth'});
    if (document.documentElement.dataset.device !== 'mobile' && window.innerWidth >= 1024) {
      setSearchOpen(false);
    }
  });
  $('#iMus').addEventListener('click', e => {
    const b = e.target.closest('[data-mk]'); if (!b) return;
    setMuscleFilter(b.dataset.mk);
  });
  $('#vw').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; E.view && E.view(b.dataset.v); setViewBtns(b.dataset.v); });
  $('#zin').onclick = () => E.zoom && E.zoom(0.85);
  $('#zout').onclick = () => E.zoom && E.zoom(1.18);
  let libPlay = true, libSpd = 1;
  {
    const seek = $('#motionPhase'), readout = $('#motionTime');
    const seconds = v => v.toFixed(1).replace('.',',');

    E.onProgress = (fraction,duration) => {
      if (!is3dOpen || PL.on) return;
      seek.value = Math.round(fraction*1000);
      const time = seconds(fraction*duration)+' / '+seconds(duration)+' s';
      if (readout.textContent !== time) {
        readout.textContent = time;
        seek.setAttribute('aria-valuetext',time);
      }
    };
    seek.oninput = () => {
      if (libPlay) $('#play').click();
      E.seek(Number(seek.value)/1000);
    };
  }
  $('#play').onclick = () => { libPlay = !libPlay; E.play && E.play(libPlay); $('#play').textContent = libPlay ? 'Tạm dừng' : 'Phát'; };
  $('#spd').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; libSpd = +b.dataset.s; E.speed && E.speed(libSpd); $$('#spd [data-s]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#lab').onclick = () => { const on = $('#lab').getAttribute('aria-pressed') !== 'true'; $('#lab').setAttribute('aria-pressed', on); E.labels && E.labels(on); };

  const CUT = { asia: [[18.5, 'Thiếu cân', 'var(--g2)'], [23, 'Bình thường', 'var(--ink)'], [25, 'Thừa cân', 'var(--g3)'], [30, 'Béo phì độ I', 'var(--g4)'], [99, 'Béo phì độ II', 'var(--g5)']], who: [[18.5, 'Thiếu cân', 'var(--g2)'], [25, 'Bình thường', 'var(--ink)'], [30, 'Thừa cân', 'var(--g3)'], [35, 'Béo phì độ I', 'var(--g4)'], [99, 'Béo phì độ II trở lên', 'var(--g5)']] };
  const kg = () => { const w = +S.prof.w; return w >= 30 && w <= 250 ? w : 60; };
  function fillProf() { const p = S.prof; $('#age').value = p.age; $('#hgt').value = p.h; $('#wgt').value = p.w; $('#waist').value = p.waist; $('#act').value = String(p.act); $$('#sex [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === p.sex)); $$('#std [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === p.std)); $('#smp').hidden = !!p.own; }
  let bmiGoal = null;
  function renderBMI() {
    const p = S.prof, ok = p.h >= 120 && p.h <= 230 && p.w >= 30 && p.w <= 250 && p.age >= 13 && p.age <= 90;
    if (!ok) { $('#bVal').textContent = '—'; $('#bCat').textContent = 'Kiểm tra lại số đo'; $('#kf').innerHTML = ''; $('#adv').textContent = 'Tuổi 13–90, chiều cao 120–230 cm, cân nặng 30–250 kg.'; $('#gm').hidden = true; $('#useGoal').hidden = true; return; }
    const h = p.h / 100, bmi = p.w / (h * h), C = CUT[p.std] || CUT.asia, ix = C.findIndex(c => bmi < c[0]), c = C[ix];
    $('#bVal').textContent = nf(bmi, 1); $('#bCat').textContent = c[1]; $('#bCat').style.setProperty('--cc', c[2]);
    const lo = 14, hi = 36, pct = v => (clamp(v, lo, hi) - lo) / (hi - lo) * 100; let prev = lo;
    $('#gb').innerHTML = C.map(x => { const w = pct(Math.min(x[0], hi)) - pct(prev); prev = x[0]; return `<i style="width:${w}%;background:${x[2]}" title="${x[1]}"></i>`; }).join('');
    $('#gt').innerHTML = C.slice(0, 4).map(x => `<span style="left:${pct(x[0])}%">${nf(x[0], x[0] % 1 ? 1 : 0)}</span>`).join('');
    $('#gm').hidden = false; $('#gm').style.left = pct(bmi) + '%';
    const up = p.std === 'asia' ? 22.9 : 24.9, wl = 18.5 * h * h, wh = up * h * h, bmr = 10 * p.w + 6.25 * p.h - 5 * p.age + (p.sex === 'm' ? 5 : -161), tdee = bmr * p.act;
    const r10 = v => Math.round(v / 10) * 10, cut = Math.max(r10(tdee * 0.85), r10(bmr)), gain = r10(tdee * 1.1);
    $('#kf').innerHTML = [[`${nf(wl, 1)}–${nf(wh, 1)}`, 'kg', 'Cân nặng hợp lý'], [nf(r10(bmr)), 'kcal', 'BMR (calo tự đốt khi nghỉ)'], [nf(r10(tdee)), 'kcal', 'TDEE (tổng calo mỗi ngày)'], [nf(cut), 'kcal', 'Ăn để giảm mỡ'], [nf(gain), 'kcal', 'Ăn để tăng cơ'], [`${nf(p.w * 1.4)}–${nf(p.w * 1.8)}`, 'g', 'Đạm (Protein) mỗi ngày'], [`${nf(p.w * 0.035, 1)}`, 'lít', 'Nước mỗi ngày']].map(x => `<div><b>${x[0]}<small>${x[1]}</small></b><span>${x[2]}</span></div>`).join('');
    let adv;
    if (ix === 0) { adv = 'Ưu tiên tăng cơ: chọn mục tiêu “Tăng cơ, săn chắc”, ăn dư khoảng 10% năng lượng và đủ đạm.'; bmiGoal = 'mus'; }
    else if (ix === 1) { adv = 'Cân nặng đang trong khoảng hợp lý. Duy trì 3–5 buổi tập chuẩn form mỗi tuần.'; bmiGoal = null; }
    else { adv = 'Giảm mỡ bền vững 0,25–0,5 kg/tuần: ăn thấp hơn TDEE 15% và ưu tiên tập giữ cơ chuẩn kỹ thuật.'; bmiGoal = 'fat'; }
    const ws = +p.waist; if (ws >= 40) { const lim = p.sex === 'm' ? 90 : 80; adv += ws >= lim ? ` Vòng eo ${nf(ws)} cm vượt ngưỡng nguy cơ châu Á (${lim} cm).` : ` Vòng eo ${nf(ws)} cm trong ngưỡng an toàn.`; }
    $('#adv').textContent = adv; $('#useGoal').hidden = !bmiGoal; if (bmiGoal) $('#useGoal').textContent = `Áp dụng mục tiêu “${GOAL[bmiGoal].n}” cho lịch tập`;
  }
  const onProf = () => { const p = S.prof; p.age = +$('#age').value; p.h = +$('#hgt').value; p.w = +$('#wgt').value; p.waist = $('#waist').value; p.act = +$('#act').value || 1.375; p.own = true; $('#smp').hidden = true; save(); renderBMI(); renderPlan(); };
  ['age', 'hgt', 'wgt', 'waist'].forEach(id => $('#' + id).addEventListener('input', onProf));
  $('#act').addEventListener('change', onProf); $('#bmiF').addEventListener('submit', e => e.preventDefault());
  $('#sex').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; S.prof.sex = b.dataset.v; fillProf(); onProf(); });
  $('#std').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; S.prof.std = b.dataset.v; fillProf(); renderBMI(); save(); });
  $('#useGoal').onclick = () => { if (!bmiGoal) return; S.plan.goal = bmiGoal; S.plan.swaps = {}; UNDO.length = 0; save(); renderPlan(); toast(`Lịch tập đã chuyển sang mục tiêu “${GOAL[bmiGoal].n}”.`); };

  let now = new Date(), dow = (now.getDay() + 6) % 7, mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dow);
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  let WKEY = ymd(mon); if (!/^\d{4}-\d\d-\d\d$/.test(S.plan.start || '')) S.plan.start = WKEY;
  const pw = () => { const [y, m, d] = S.plan.start.split('-').map(Number); return ((Math.round((mon - new Date(y, m - 1, d)) / 864e5 / 7) % 4) + 4) % 4; };
  let viewW = pw();
  const DS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  const planner=window.createDKPlanner(EX);
  Object.assign(S.plan,planner.normalize(S.plan));
  const GOAL={fat:{n:'Giảm mỡ'},mus:{n:'Tăng cơ'},end:{n:'Sức bền'}};
  const COOL=['Nếu vừa bỏ qua bước thả lỏng, hãy đi chậm dần và thở đều.','Nếu còn hụt hơi, hãy nghỉ thêm trước khi kết thúc.'];
  const UNDO=[];
  const sortedDays=()=>planner.normalize(S.plan).days;
  const rpeOf=w=>Math.max(...sortedDays().map((_,j)=>planner.session(S.plan,j,w).rpe));
  const doseStr=it=>it.sets+' × '+(it.kind==='time' && it.v>=120 && it.v%60===0 ? it.v/60+' phút' : it.v+(it.kind==='time'?' giây':' lần'))+(it.side?' mỗi bên':'');
  const pendingLight=new Set();
  let midnight;
  function refreshDate(){
    const current=new Date();
    if(ymd(current)!==ymd(now)){
      now=current;dow=(now.getDay()+6)%7;
      mon=new Date(now.getFullYear(),now.getMonth(),now.getDate()-dow);
      WKEY=ymd(mon);viewW=pw();pendingLight.clear();UNDO.length=0;
      renderPlan();document.dispatchEvent(new Event('dk-new-day'));
    }
    clearTimeout(midnight);
    midnight=setTimeout(refreshDate,new Date(current.getFullYear(),current.getMonth(),current.getDate()+1)-current+100);
  }
  refreshDate();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDate()});
  window.addEventListener('pageshow',refreshDate);
  function sessFor(day,week=viewW){
    const j=sortedDays().indexOf(day);
    if(j<0)return null;
    const s=planner.session(S.plan,j,week,pendingLight.has(week+'.'+day));
    s.kcal=Math.round(s.metSeconds*kg()/3600);
    return s;
  }
  function planWarning(p){
    const types=planner.split(p),light=types.filter(t=>t==='R').length;
    const notes=[];
    if(p.days.length===3 && p.days.some(d=>p.days.includes((d+1)%7)))notes.push('Ba buổi toàn thân sát nhau sẽ giảm tải; nên chọn ngày cách nhau nếu được.');
    if(p.lvl===0 && p.days.length>=5)notes.push('Người mới: buổi ngắn, mỗi bài một hiệp làm quen; nghỉ thêm khi cần.');
    if(p.mode==='gym' && p.days.length>=5)notes.push('Buổi Push ưu tiên đẩy ngực ngang, ngực trên, ép ngực máy rồi đến vai và tay sau. Khi thiếu thời gian, bỏ bài phụ, không rút ngắn nghỉ. Buổi Pull có hai bài kéo xô, hai bài row, vai sau và tay trước; buổi Leg ưu tiên đủ nhóm cơ chân.');

    if(light)notes.push('Có '+light+' buổi nhẹ để xen giữa các buổi tập sức mạnh.');
    if(p.days.length===1)notes.push('Một buổi là bước khởi đầu. Nếu thuận tiện, thêm một ngày cách buổi này ít nhất một ngày nghỉ.');
    if(p.days.length===2 && types.includes('U'))notes.push('Hai ngày liền nhau nên tập thân trên và thân dưới riêng. Chọn hai ngày cách nhau để tập toàn thân cả hai buổi.');
    if(p.mode!=='gym' && p.gear==='basic')notes.push('Ở nhà chỉ cần tường và sàn. Bài nâng tay tập lưng trên nhẹ, chưa thay thế hoàn toàn động tác kéo có tải.');
    if(p.gear==='db' && p.mode!=='gym')notes.push('Dùng tạ đơn vừa sức. Các bài còn lại chỉ cần tường và sàn.');
    if(['bar','full'].includes(p.gear) && p.mode!=='gym')notes.push('Chỉ dùng xà cố định, chắc chắn, phù hợp với bài tập.');
    return notes.join(' ');
  }
  function previewPlan(input){
    const p=planner.normalize(input);
    const list=p.days.map((d,j)=>{
      const s=planner.session(p,j,0);
      return '<li><b>'+DS[d]+' · '+s.title+(s.location?' · '+s.location:'')+' · '+s.mins+' phút</b><div>'+
        s.items.map(it=>(it.name||exName(EXM[it.id]))+' '+doseStr(it)).join(' · ')+'</div></li>';
    });
    const html='<b>Tuần đầu · '+p.days.length+' buổi</b><ol class="dk-preview">'+list.join('')+'</ol><p>'+planWarning(p)+'</p>'+
      '<p>Đã tính 5 phút khởi động, các khoảng nghỉ và 2 phút thả lỏng. Dừng nếu thấy đau. Nếu đang chấn thương, hãy hỏi chuyên gia trước khi tập.</p>';
    return {html,source:'local',text:html.replace(/<[^>]*>/g,' ').trim()};
  }
  Object.assign(window.fitnha,{
    planner,generatePlanAI:previewPlan,
    applyPlan(input) {
      const p=planner.normalize(input);
      Object.assign(S.plan,p,{swaps:{},start:WKEY});
      viewW=0;pendingLight.clear();UNDO.length=0;save();renderPlan();
    }
  });
  const SWAP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function renderPlan() {
    const P = S.plan, days = sortedDays(), cw = pw();
    $$('#planMode [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === P.mode));
    $$('#goal [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === P.goal));
    $$('#lvl [data-v]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === P.lvl));
    $$('#mins [data-v]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === P.mins));
    $$('#days [data-v]').forEach(b => b.setAttribute('aria-pressed', days.includes(+b.dataset.v)));
    $('#splitLabel').textContent=planner.structure(P);
    if ($('#planSummaryText')) {
      $('#planSummaryText').textContent = `${P.mode==='gym'?'Phòng gym':P.mode==='hybrid'?'Kết hợp Gym & Tại nhà':'Tại nhà (Calisthenics)'} · ${GOAL[P.goal]?.n||''} · ${LV[P.lvl]||''} · ${days.length} buổi/tuần · ${P.mins} phút/buổi`;
    }
    $('#planWhy').textContent=planWarning(P);
    $('#homeGear').hidden=P.mode==='gym';
    $('#planGear').value=P.gear;
    $('#planIncrease').checked=P.increase;
    const WK=[['Tuần 1','Làm quen'],['Tuần 2',P.increase?'Tăng nhẹ':'Giữ nhịp'],['Tuần 3',P.increase?'Thêm một chút':'Củng cố'],['Tuần 4','Giảm tải']];
    $$('#splitPresets [data-n]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === days.length));
    const ss = days.map(d => ({ d, s: sessFor(d) })), dn = days.filter(d => S.done[WKEY + ':' + d]).length;
    $('#stDone').textContent = `${dn}/${days.length}`; $('#stBar').style.width = (days.length ? dn / days.length * 100 : 0) + '%';
    $('#stK').textContent = '~' + nf(Math.round(ss.reduce((a, x) => a + x.s.kcal, 0) / 10) * 10);
    $('#stM').textContent = nf(ss.reduce((a, x) => a + x.s.mins, 0));
    $('#ws').innerHTML = WK.map((x, i) => { const r = rpeOf(i); return `<button data-w="${i}" aria-pressed="${i === viewW}"><span>${x[0]}${i === cw ? ' · tuần này' : ''}</span><b>${x[1]}</b><i><u style="width:${r * 10}%"></u></i><small>Độ mệt ${r}/10</small></button>`; }).join('');
    $('#rows').innerHTML = DS.map((dl, d) => {
      const dt = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + d + 7*(viewW-cw)), dd = `${dt.getDate()}/${dt.getMonth() + 1}`, x = ss.find(y => y.d === d), td = d === dow && viewW===cw;
      const dh = `<div class="dh"><b class="dn">${dl}</b><span class="dd">${dd}</span>${td ? '<span class="tg">Hôm nay</span>' : ''}</div>`;
      if (!x) return `<div class="dr rest${td ? ' today' : ''}">${dh}<p>Nghỉ phục hồi. Có thể đi bộ nhẹ nếu thấy thoải mái.</p></div>`;
      const s=x.s, j=days.indexOf(d), ok=!!S.done[ymd(new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()+7*(viewW-cw)))+':'+d];
      const light=pendingLight.has(viewW+'.'+d);
      const head=s.type==='R'?'Giữ nhịp dễ chịu, có thể nói chuyện.':'Nghỉ '+s.items[0].rest+' giây giữa hiệp hoặc lâu hơn nếu cần.';
      const cards=s.items.map((it,i)=>{
        const name=it.name||exName(EXM[it.id]);
        const dose=(EXM[it.id]&&!EXM[it.id].guideOnly?'<img class="dk-set" alt="" loading="lazy" src="assets/images/thumb/'+it.id+'.webp">':'')+'<b>'+name+'</b><span>'+doseStr(it)+'</span>';
        const more=it.slot && planner.alternative(P,j,i,viewW);
        return '<span class="xi">'+(it.name?'<span class="xn">'+dose+'</span>':'<button class="xn" data-id="'+it.id+'">'+dose+'</button>')+
          (it.slot&&DKVariants.get(it.id)?'<details class="dk-choices" data-index="'+j+'.'+i+'"><summary>'+(S.exLang==='en'?'Variants':'Biến thể')+'</summary></details>':'')+
          (more?'<button class="sw" data-k="'+j+'.'+i+'" aria-label="Đổi '+name+'" title="Đổi sang '+EXM[more].name+'">'+SWAP+'</button>':'')+'</span>';
      }).join('');
      return `<div class="dr${td?' today':''}${ok?' done':''}">${dh}<div class="db"><h3>${s.title}${s.location?' · '+s.location:''}</h3><p class="dm">Khoảng ${s.mins} phút · Mức gắng sức ${s.rpe}/10 · ~${nf(s.kcal)} kcal</p><div class="ib"><i style="width:${s.rpe*10}%"></i></div><p class="dm">${head}</p><div class="xs">${cards}</div></div><div class="ac"><button class="go" data-go="${d}">Bắt đầu</button>
      ${viewW!==3?'<button class="ok" data-easy="'+d+'" aria-pressed="'+light+'">'+(light?'Về buổi thường':'Giảm tải buổi này')+'</button>':''}
      ${viewW===cw&&d<=dow?(S.done[WKEY+':'+d]?.fromWorkouts?'<a class="ok" href="#dkTrainingLog">Đã tập · Nhật ký ↗</a>':'<button class="ok" data-ok="'+d+'" aria-pressed="'+ok+'">'+(ok?'Đã tập':'Đánh dấu đã tập')+'</button>'):''}</div></div>`;
    }).join('');
    $('#undo').disabled = !UNDO.length; document.dispatchEvent(new Event('dk-plan'));
  }

  $('#planGear').onchange=e=>planSet('gear',e.target.value);
  $('#planIncrease').onchange=e=>{S.plan.increase=e.target.checked;save();renderPlan();};
  const planSet = (k, v) => { pendingLight.clear(); S.plan[k] = k==='days'?planner.normalize({days:v}).days:v; S.plan.swaps = {}; UNDO.length = 0; save(); renderPlan(); };
  $('#planMode').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) planSet('mode', b.dataset.v); });
  $('#goal').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) planSet('goal', b.dataset.v); });
  $('#lvl').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) planSet('lvl', +b.dataset.v); });
  $('#mins').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) planSet('mins', +b.dataset.v); });
  const SPLIT_DAYS=planner.presets;
  if ($('#splitPresets')) {
    $('#splitPresets').addEventListener('click', e => {
      const b = e.target.closest('[data-n]'); if (!b) return;
      const n = +b.dataset.n;
      planSet('days', SPLIT_DAYS[n] || [0, 2, 4]);
      toast(`Đã áp dụng lịch ${n} buổi/tuần: ${planner.structure(S.plan)}`);
    });
  }
  $('#days').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; const d = +b.dataset.v, ds = S.plan.days; if (ds.includes(d)) { if (ds.length === 1) { toast('Cần ít nhất 1 ngày tập mỗi tuần.'); return; } planSet('days', ds.filter(x => x !== d)); } else { if (ds.length >= 6) { toast('Tối đa 6 buổi/tuần.'); return; } planSet('days', [...ds, d]); } });
  $('#ws').addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (!b) return; viewW = +b.dataset.w; renderPlan(); });
  // Build equipment buttons only for opened rows, including keyboard activation.
  $('#rows').addEventListener('toggle',ev=>{
    const panel=ev.target;
    if(!panel.open||!panel.matches('.dk-choices')||panel.querySelector('.dk-variants'))return;
    const id=panel.parentElement.querySelector('.xn').dataset.id;
    const used=Array.from(panel.closest('.xs').querySelectorAll('.xn[data-id]'),x=>x.dataset.id).filter(x=>x!==id);
    panel.insertAdjacentHTML('beforeend',DKVariants.buttons(id,S.exLang,used,'data-slot="'+panel.dataset.index+'"'));
  },true);
  $('#rows').addEventListener('click', e => {
    const easy=e.target.closest('[data-easy]');
    if(easy){const k=viewW+'.'+easy.dataset.easy; if(pendingLight.has(k)) pendingLight.delete(k);else pendingLight.add(k);renderPlan();return;}
    const go = e.target.closest('[data-go]'); if (go) { startWorkout(+go.dataset.go); return; }
    const ok = e.target.closest('[data-ok]'); if (ok && +ok.dataset.ok<=dow && viewW===pw()) { const k = WKEY + ':' + ok.dataset.ok; if (S.done[k]) delete S.done[k]; else S.done[k] = {...completed(sessFor(+ok.dataset.ok)),date:ymd(new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()+Number(ok.dataset.ok)))}; save(); renderPlan(); return; }
    const variant=e.target.closest('[data-slot]');
    if(variant){
      const k=variant.dataset.slot,id=variant.dataset.variant;
      if(variant.getAttribute('aria-pressed')==='true')return;
      const [j,i]=k.split('.').map(Number);
      const proposed={...S.plan,swaps:{...S.plan.swaps,[k]:id}};
      if(planner.session(proposed,j,viewW).items[i]?.id!==id){
        toast('Bài này không vừa lịch hiện tại. Bạn có thể đổi trong buổi tập.');return;
      }
      swap(k,id);return;
    }
    const sw = e.target.closest('[data-k]'); if (sw) { swap(sw.dataset.k); return; }
    const xn = e.target.closest('.xn'); if (xn) window.fitnha.openExercise(xn.dataset.id);
  });
  function swap(k,requested) {
    const [j,i]=k.split('.').map(Number);
    const nx=requested||planner.alternative(S.plan,j,i,viewW);
    if(!nx){toast('Chưa có bài khác phù hợp.');return;}
    UNDO.push({k,prev:S.plan.swaps[k]});S.plan.swaps[k]=nx;
    save();renderPlan();toast('Đã đổi sang '+exName(EXM[nx])+'.');
  }
  $('#undo').onclick = () => { const u = UNDO.pop(); if (!u) return; if (u.prev) S.plan.swaps[u.k] = u.prev; else delete S.plan.swaps[u.k]; save(); renderPlan(); toast('Đã hoàn tác.'); };
  $('#restart').onclick = () => { S.plan.start = WKEY; S.plan.increase=false; pendingLight.clear(); viewW = 0; save(); renderPlan(); toast('Chu kỳ bắt đầu lại từ tuần 1.'); };

  const PL = { on: false, st: [], i: 0, left: 0, cnt: 0, pz: false, day: -1, el: 0, kc: 0, last: 0, sess: null, fin: false, cam: true, camReady: false, camDrive: false, camOpening: false };
  function completed(s) {
    return {date:ymd(new Date()),title:s.title,ids:s.items.map(x=>x.id),mins:s.mins};
  }
  let AC = null, camPref = false;
  function beep(f, d) { if (!S.snd || !AC) return; try { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.16, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + d); o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + d); } catch (e) {} }
  const mmss = s => { const v = Math.max(0, Math.ceil(s)); return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`; };
  const nameOf = st => st.name || (EXM[st.id] ? EXM[st.id].name : 'Thả lỏng');
  const plSurf = () => ({ vid: $('#plVid'), cv: $('#plCv'), box: $('#plCam') });
  function updateCamBtn() { const b = $('#plCamBtn'); b.setAttribute('aria-pressed', camPref); b.textContent = camPref ? 'Đếm bằng camera: Bật' : 'Đếm bằng camera: Tắt'; }
  let cameraRequest = 0;
  function setupStepCam(st) {
    const mode = st?.ph === 'work' && EXM[st.id] && !EXM[st.id].manualOnly && PL.camReady ? AI.camSupport(st.id) : null;
    PL.camDrive = mode === (st?.reps ? 'reps' : 'hold');
    if (PL.camDrive) {
      PL.repOffset = PL.cnt;
      PL.timeOffset = PL.left;
      AI.beginSet(st.id);
      AI.setFrozen(PL.pz);
    } else AI.endSet();
  }
  async function openCam() {
    if (!camPref) { PL.cam = false; renderCam(PL.st[PL.i]); return; }
    PL.cam = true; PL.camReady = false; PL.camOpening = true; renderCam(PL.st[PL.i]);
    const request = ++cameraRequest;
    const ok = await AI.openPlayerCam(plSurf());
    if (request !== cameraRequest || !PL.on || PL.fin || !camPref) return;
    PL.camOpening = false; PL.camReady = ok;
    if (!ok) { camPref = false; PL.cam = false; updateCamBtn(); toast('Không mở được camera. Nhập kết quả thực tế để ghi hiệp.'); }
    setupStepCam(PL.st[PL.i]); renderCam(PL.st[PL.i]);
  }
  function camMsg() { const cs = AI.state(); return cs.gate === 'active' ? (cs.feedback || 'Đang theo dõi chuyển động') : (cs.gateMsg || 'Đứng vào khung hình để bắt đầu đếm.'); }
  function renderCam(st) {
    const box = $('#plCam'), gate = $('#plGate'); box.hidden = !PL.cam; if (!PL.cam) return;
    let cls = 'idle', n = '', txt;
    if (PL.camOpening) txt = 'Đang mở camera và tải mô hình AI…';
    else if (!PL.camReady) txt = 'Camera chưa sẵn sàng. Nhập kết quả thực tế để ghi hiệp.';
    else if (!st || st.ph === 'rest') txt = 'Nghỉ — camera tạm nghỉ, sẽ bật lại ở hiệp tiếp theo.';
    else if (EXM[st.id]?.manualOnly) txt = 'Tự đếm số lần · chưa hỗ trợ Camera AI.';
    else if (st.name) txt = 'Theo dõi thời gian trên đồng hồ.';
    else if (!PL.camDrive) txt = '3D minh họa; nhập số rep thực tế.';
    else { const cs = AI.state(); cls = cs.gate === 'active' ? 'ok' : 'warn'; if (cs.gate === 'countdown') { n = String(cs.gateN); txt = 'Giữ nguyên tư thế, bắt đầu sau…'; } else txt = cs.feedback || cs.gateMsg || 'Đứng vào khung hình…'; }
    gate.className = 'pl-gate ' + cls; $('#plGateN').textContent = n; $('#plGateTxt').textContent = txt;
  }
  function startWorkout(d){
    if(isCamOpen)setCamOpen(false);
    if(is3dOpen)set3dOpen(false);
    const date=ymd(new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()+d+7*(viewW-pw())));
    window.DKSession.start(sessFor(d),date);
  }
  function plOpen(s) {
    if (AI.isRunning()) AI.stop(false);
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.resume) AC.resume(); } catch (e) { AC = null; }
    Object.assign(PL, { logSession: s.uid, on: true, st: s.steps, sess: s, day: dow, i: 0, el: 0, kc: 0, pz: false, fin: false, last: performance.now(), ret: document.activeElement });
    $('#pl').hidden = false; $('#ps').hidden = false; $('#plDn').hidden = true; document.body.style.overflow = 'hidden';
    $('#plSnd').setAttribute('aria-pressed', S.snd);
    mountPlayer();
    PL.cam = camPref; updateCamBtn(); go(0); $('#plNext').focus(); openCam();
  }
  function go(i) {
    PL.i = i; PL.uiStamp=''; $('#ps').scrollTop=0; const st = PL.st[i]; if (!st) { finish(); return; }
    PL.cnt = 0; PL.left = st.secs || 0; setupStepCam(st); window.DK_TRAIN_LOG.begin(st,st.logId || PL.logSession+':'+i,PL.sess.date);
    playerModel(st);
    if (st.ph !== 'rest') beep(880, 0.15); ui();
  }
  function ui() {
    const st = PL.st[PL.i]; if (!st) return;
    // Avoid replacing static instructions five times each second while a set is open.
    const stamp=[PL.i,Math.floor(PL.el),Math.ceil(PL.left),PL.cnt,PL.pz,PL.cam,PL.camReady].join('/');
    if(!PL.camDrive&&stamp===PL.uiStamp)return;
    PL.uiStamp=stamp;
    $('#plPr').style.width = (PL.i / PL.st.length * 100) + '%'; $('#plEl').textContent = mmss(PL.el);
    const nx = PL.st.slice(PL.i + 1).find(x => x.ph !== 'rest');
    if (st.ph === 'rest') {
      const n = PL.st[PL.i + 1]; $('#plPh').textContent = st.note || 'Nghỉ'; $('#plT').textContent = 'Nghỉ';
      $('#plSet').textContent = n ? `Tiếp theo: ${nameOf(n)}${n.set ? ` · hiệp ${n.set}/${n.of}` : ''}` : '';
      $('#plBig').textContent = mmss(PL.left); $('#plSub').textContent = 'Hít thở sâu, uống một ngụm nước.'; $('#plNext').textContent = 'Bỏ qua nghỉ'; $('#plAiBtn').hidden = true;
    } else {
      const e = EXM[st.id]; $('#plPh').textContent = st.ph === 'cool' ? 'Thả lỏng' : st.ph === 'warm' ? 'Khởi động' : st.round ? `Bài chính · vòng ${st.round}/${st.of}` : 'Bài chính';
      $('#plT').textContent = nameOf(st); $('#plAiBtn').hidden = !e || !!e.manualOnly;
      if (st.reps) { $('#plSet').textContent = `Hiệp ${st.set}/${st.of} · ${st.reps} lần${st.side ? ' · Bên ' + st.side + '/2' : e?.side ? ' mỗi bên' : ''}`; $('#plBig').textContent = e?.guideOnly ? `${st.reps} lần` : PL.camDrive ? `${PL.cnt}/${st.loops}` : `${st.reps} rep mục tiêu`; $('#plSub').textContent = e ? `Tempo ${e.tempo} · ${e.breath}` : 'Tập chậm chuẩn form.'; if(e?.guideOnly)$('#plSub').textContent=e.steps.join(' '); $('#plNext').textContent = 'Tiếp (không ghi)'; }
      else { $('#plSet').textContent = st.ph === 'warm' || st.ph === 'cool' ? `${st.secs} giây` : `Làm liên tục ${st.secs} giây${st.side ? ' · Bên ' + st.side + '/2' : ''}`; $('#plBig').textContent = mmss(PL.left); $('#plSub').textContent = st.note || (e ? e.breath : ''); $('#plNext').textContent = st.ph==='work'?'Tiếp (không ghi)':'Bỏ qua'; }
    }
    $('#plNx').textContent = nx ? `Sau đó: ${nameOf(nx)}` : 'Thở đều và nghỉ khi cần.';
    $('#plPause').textContent = PL.pz ? 'Tiếp tục' : 'Tạm dừng';
    renderCam(st); if (PL.camDrive) $('#plSub').textContent = camMsg();
  }
  function finish() {
    $('#pl').classList.remove('text-only');$('#plSt').style.visibility='';if(E.ok)E.suspend(false);
    PL.fin = true; PL.camDrive = false; PL.camReady = false; AI.closePlayerCam(); $('#plCam').hidden = true;
    $('#ps').hidden = true; $('#plDn').hidden = false; if (E.ok) { E.setEx('stand'); E.speed(1); E.play(true); }
    const works = window.DK_TRAIN_LOG.sessionCount(PL.logSession);
    $('#plDk').innerHTML = `<div><b>${mmss(PL.el)}</b><span>thời gian</span></div><div><b>~${nf(Math.round(PL.kc))}</b><span>kcal ước tính</span></div><div><b>${works}</b><span>hiệp đã lưu</span></div>`;
    $('#plCool').innerHTML = COOL.map(x => `<li>${x}</li>`).join(''); $('#plSave').textContent='Về bảng hiệp'; $('#plSave').focus();
  }
  function plClose(resume=true) {
    PL.on = false; PL.camDrive = false; PL.camReady = false; PL.camOpening = false; AI.closePlayerCam(); $('#plCam').hidden = true;
    $('#pl').hidden = true; document.body.style.overflow = '';
    if(!E.ok)$('#stageHome').prepend(E.stage);
    if (E.ok) { E.suspend(true); E.mount($('#stageHome')); if(is3dOpen)E.setEx(EXM[S.ex].guideOnly ? 'stand' : S.ex); E.speed(libSpd); E.play(libPlay); setViewBtns('def'); E.suspend(!is3dOpen); }
    if(resume) window.DKSession.resume();
  }
  setInterval(() => {
    if(!PL.on||PL.fin)return;
    const t = performance.now(), dt = (t - PL.last) / 1000; PL.last = t;
    if (PL.pz) return; const st = PL.st[PL.i]; if (!st) return;
    PL.el += dt; PL.kc += st.met * kg() * dt / 3600;
    if (PL.camReady && !AI.isRunning()) {
        PL.camDrive = PL.camReady = PL.cam = false;
        camPref = false;
        updateCamBtn();
        ui();
        return;
    }
    if (PL.camDrive) {
      const cs = AI.state();
      if (st.reps) { if (cs.reps + PL.repOffset > PL.cnt) { PL.cnt = cs.reps + PL.repOffset; beep(520, 0.05); window.DK_TRAIN_LOG.cameraCount(PL.cnt); } }
      else { PL.left = Math.max(0, PL.timeOffset - cs.holdSec); window.DK_TRAIN_LOG.cameraCount(cs.holdSec); if(PL.left<=0 && st.ph!=='work'){go(PL.i+1);return;} }
      ui(); return;
    }
    if (st.secs) { const b = Math.ceil(PL.left); PL.left -= dt; const a = Math.ceil(PL.left); if (a !== b && a <= 3 && a > 0) beep(660, 0.1); if (PL.left <= 0) { PL.left=0; if(st.ph!=='work'){go(PL.i+1);return;} } }
    ui();
  }, 200);
  // Only camera measurements feed PL.cnt, including when enabled halfway through a set.
  window.DK_TRAIN_LOG.onNext(()=>go(PL.i+1));
  $('#plNext').onclick = () => go(PL.i + 1);
  $('#plPrev').onclick = () => { let i = PL.i - 1; while (i > 0 && PL.st[i].ph === 'rest') i--; go(Math.max(0, i)); };
  $('#plPause').onclick = () => { PL.pz = !PL.pz; AI.setFrozen(PL.pz); E.ok && E.play(!PL.pz); ui(); };
  $('#plCamBtn').onclick = async () => { camPref = !camPref; PL.cam = camPref; updateCamBtn(); if (!PL.on) return; if (camPref) await openCam(); else { cameraRequest++; AI.closePlayerCam(); PL.camReady = false; PL.camDrive = false; PL.camOpening = false; AI.endSet(); renderCam(PL.st[PL.i]); } };
  $('#plAiBtn').onclick = () => { const st = PL.st[PL.i]; if (!st || !EXM[st.id]) return; plClose(false); window.fitnha.openCam(st.id); };
  $('#plX').onclick = plClose; $('#plClose').onclick = plClose;
  $('#plSave').onclick = () => plClose();
  $('#plSnd').onclick = () => { S.snd = !S.snd; save(); $('#plSnd').setAttribute('aria-pressed', S.snd); };
  document.addEventListener('keydown', e => { if (!PL.on || (e.target.matches('input,select,textarea') && e.key!=='Escape')) return; if (e.key === 'Escape') { e.preventDefault(); plClose(); } else if (e.key === 'ArrowRight' && !PL.fin) go(PL.i + 1); });
  $('#today').onclick = () => {if(viewW!==pw()){viewW=pw();renderPlan()}startWorkout(dow);};

  renderLibMode(); renderFilters(); renderInfo();

  fillProf(); renderBMI(); renderPlan();

  /* Cho khối giao diện bên dưới dùng: áp dụng lịch AI và đóng khung tìm kiếm */
  Object.assign(window.fitnha, {
    filterRegion(key) {
      S.libMode='all'; S.search=''; $('#exSearch').value='';renderLibMode();setMuscleFilter(key);
    },
    weekInfo:()=>({dow,WKEY,week:pw(),get:d=>sessFor(d,pw())}),
    startDay(d){if(viewW!==pw()){viewW=pw();renderPlan()}startWorkout(d);},
    playWorkout:plOpen,refreshPlan:renderPlan,
    foods:[],save,
    closeSearch() { if (!$('#ltHead').classList.contains('search-open')) return false; setSearchOpen(false); return true; }
  });
})();

/* ==================== KKP LUXE V5 (Navigation, Points, Timer, Bronze Statue, Nutrition, Motivation) ==================== */
(() => {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const nf = (v, d = 0) => Number(v).toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d });
  const FIT = window.fitnha || {}, S = FIT.S || { prof: {}, plan: {} };
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = () => ymd(new Date());
  const shift = (k, n) => { const [y, m, d] = k.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)); };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let toastT = 0;
  function toast(m) { const t = $('#toast'); if (!t) return; t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 3600); }
  function speak(msg) { try { if (!('speechSynthesis' in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(msg); u.lang = 'vi-VN'; u.rate = 1.02; speechSynthesis.speak(u); } catch (e) {} }
  const shuffle = a => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

  const VIEWS = $$('.view');
  function showView(id) {
    const v = document.getElementById(id); if (!v || !v.classList.contains('view')) return false;
    const changed = !v.classList.contains('on');
    VIEWS.forEach(x => x.classList.toggle('on', x === v));
    document.body.dataset.view = id;
    $$('.nl a, .mob-tabbar a').forEach(a => {
      const active = a.getAttribute('href') === '#' + id;
      a.classList.toggle('on', active);
      if (active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    const cw = $('#kkpChatWin');
    if (changed && cw && !cw.hidden && (window.innerWidth <= 820 || document.documentElement.dataset.device === 'mobile')) {
      cw.hidden = true;
      const fab = $('#kkpChatFab');
      if (fab) fab.setAttribute('aria-expanded', 'false');
    }
    if (changed) {
      document.dispatchEvent(new CustomEvent('kkp:view', { detail: id }));
    }
    return changed;
  }
  const nativeSIV = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function (o) { const v = this.closest && this.closest('.view'); if (v && !v.classList.contains('on')) showView(v.id); return nativeSIV.call(this, o); };
  function go(hash, push = true) {
    const id = (hash || '').replace(/^#/, '') || 'tong-quan';
    let el = document.getElementById(id); if (!el || !(el.classList.contains('view') || el.closest('.view'))) el = $('#tong-quan');
    const v = el.classList.contains('view') ? el : el.closest('.view'); showView(v.id);
    if (push && location.hash !== '#' + el.id) { try { history.pushState(null, '', '#' + el.id); } catch (e) {} }
    if (el === v) window.scrollTo({ top: 0, behavior: 'auto' }); else requestAnimationFrame(() => nativeSIV.call(el, { behavior: 'smooth', block: 'start' }));
  }
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return; const h = a.getAttribute('href'); if (h.length < 2 || !document.getElementById(h.slice(1))) return; e.preventDefault(); go(h); });
  window.addEventListener('popstate', () => go(location.hash, false));

  const PKEY = 'kkp.points.v1', MAX = 10000, DAY_CAP = 1500, BONUS10 = 1200, PER_MIN = 12;
  const STAGES = [
    { at: 0, n: 'Khởi đầu', d: 'Ghi buổi đầu tiên để bắt đầu tích điểm.' },
    { at: 1000, n: 'Làm quen', d: 'Bạn đã vượt mốc 1.000 điểm.' },
    { at: 2500, n: 'Săn chắc', d: 'Bạn đã đạt một phần tư chặng đường.' },
    { at: 4500, n: 'Định hình', d: 'Bạn đã vượt mốc 4.500 điểm.' },
    { at: 7000, n: 'Rõ cơ', d: 'Bạn đã vượt mốc 7.000 điểm.' },
    { at: 10000, n: 'Sáu múi', d: 'Bạn đã đạt điểm tối đa của mùa này.' }
  ];
  const INT = { light: { n: 'Nhẹ', x: 'Đi bộ, giãn cơ, yoga', f: 1 }, mod: { n: 'Vừa', x: 'Calisthenics, Gym theo lịch', f: 1.25 }, hard: { n: 'Cao', x: 'HIIT, tạ nặng, chạy nhanh', f: 1.5 } };
  let P = { total: 0, train: {}, mins: 0, log: [], bonus: {}, bonus10: false, aiDay: {}, timer: null };
  try { const o = JSON.parse(localStorage.getItem(PKEY) || 'null'); if (o && typeof o === 'object') P = Object.assign(P, o); } catch (e) {}
  if (!P.train || typeof P.train !== 'object') P.train = {}; if (!Array.isArray(P.log)) P.log = []; if (!P.bonus || typeof P.bonus !== 'object') P.bonus = {}; if (!P.aiDay || typeof P.aiDay !== 'object') P.aiDay = {};
  P.total = clamp(+P.total || 0, 0, MAX); P.mins = +P.mins || 0;
  const saveP = () => { try { localStorage.setItem(PKEY, JSON.stringify(P)); } catch (e) {} };
  const stageIx = t => { let i = 0; STAGES.forEach((s, k) => { if (t >= s.at) i = k; }); return i; };
  const streakEnd = k => { let n = 0; while (P.train[k]) { n++; k = shift(k, -1); } return n; };
  const streak = () => { const t = today(); return P.train[t] ? streakEnd(t) : streakEnd(shift(t, -1)); };
  function sessionPts(min, f) {
    const t = today(), first = !P.train[t], st = first ? streakEnd(shift(t, -1)) + 1 : streakEnd(t);
    const base = Math.round(min * PER_MIN * f), milestone = min >= 20 ? 50 : 0, sb = first ? Math.min(st, 7) * 10 : 0;
    const room = Math.max(0, DAY_CAP - (P.train[t] || 0)), raw = min >= 1 ? base + milestone + sb : 0;
    return { pts: Math.min(raw, room), base, milestone, sb, st, capped: raw > room };
  }
  function addTotal(pts, reason, kind = 'bonus', meta = {}) {
    const before = P.total; P.total = Math.min(MAX, before + Math.max(0, pts)); const got = P.total - before;
    P.log.unshift({ ts: Date.now(), pts: got, reason, kind, ...meta }); P.log = P.log.slice(0, 80); saveP();
    const s0 = stageIx(before), s1 = stageIx(P.total); renderAll();
    if (got > 0) floatGain(got); if (s1 > s0) setTimeout(() => levelUp(s1), 900); return got;
  }
  function recordTraining(min, f, label) {
    min = Math.floor(min); if (min < 1) { toast('Buổi tập cần ít nhất 1 phút để được tính điểm.'); return -1; }
    const r = sessionPts(min, f), t = today(); P.train[t] = (P.train[t] || 0) + r.pts || P.train[t] || 1; P.mins += min;
    const got = addTotal(r.pts, label || 'Buổi tập', 'train', { min });
    toast(`+${nf(got)} điểm cho ${min} phút tập.`);
    if (!P.bonus10 && streakEnd(t) >= 10) { P.bonus10 = true; setTimeout(() => { addTotal(BONUS10, 'Thưởng chuỗi 10 ngày liên tiếp', 'bonus'); toast('Chuỗi 10 ngày liên tiếp! Thưởng thêm 1.200 điểm.'); }, 1900); }
    return got;
  }
  function dailyBonus(key, pts, reason) { const t = today(); if (P.bonus[key] === t) return 0; P.bonus[key] = t; return addTotal(pts, reason, 'bonus'); }
  window.KKP = { recordTraining, dailyBonus, get points() { return P.total; } };

  let UID = 0;
  const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => '#' + hx(a).map((v, i) => Math.round(v + (hx(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
  function avatarSVG(p, attrs = '') {
    p = clamp(p, 0, 1); const u = 'kav' + (++UID), f = v => v.toFixed(1), X = v => (100 + v).toFixed(1), op = v => clamp(v, 0, 1).toFixed(2);
    const n = 7 + 2 * p, S = 38 + 12 * p, C = 37 + 7 * p, W = 38 - 9 * p, B = 7 * (1 - p), Hh = 35 - 4 * p, dR = 10 + 5 * p, ua = 7.5 + 4.5 * p, fa = 6.5 + 2 * p, th = 15 + 4 * p;
    const sh = [100 + S - 1, 90], sh2 = [100 + S + 1, 98], el = [100 + S + 9 + 2 * p, 150], wr = [100 + S + 12 + 2 * p, 206], thx = 100 + Math.max(Hh * 0.5 + 2, th + 1.5), ink = '#101010';
    const seg = (a, b, r, ex) => { const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, len = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = -Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / Math.PI; return `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(r)}" ry="${f(len / 2 + ex)}" transform="rotate(${f(ang)} ${f(cx)} ${f(cy)})"/>`; };
    const bi = [sh2[0] + (el[0] - sh2[0]) * .45 - ua * .25, sh2[1] + (el[1] - sh2[1]) * .45];
    const half = `<ellipse cx="${f(thx)}" cy="276" rx="${f(th)}" ry="56" fill="url(#${u}s)"/><path d="M99.3,60 L${X(n)},60 C${X(n + 2)},70 ${X(S - 16)},71 ${X(S - 5)},77 C${X(S + 1)},80 ${X(S + 1)},98 ${X(C + 2)},116 C${X(C + B * .5)},132 ${X(W + B)},146 ${X(W + B * .85)},163 C${X(W + B * .6)},177 ${X(Hh + 1)},183 ${X(Hh)},197 L${X(Hh)},212 L99.3,212 Z" fill="url(#${u}s)"/><path d="M99.3,${f(118 + 3 * (1 - p))} C${X(11)},130 ${X(C - 8)},127 ${X(C - 1)},110" fill="none" stroke="${ink}" stroke-width="1.3" stroke-linecap="round" opacity="${op(.16 + .6 * p)}"/>${[0, 1, 2].map(i => `<rect x="101.7" y="${126 + i * 17}" width="${f(10.5 + 1.6 * p)}" height="14" rx="4.6" fill="#fff" fill-opacity=".2" stroke="${ink}" stroke-width=".9" opacity="${op(ss(.36 + i * .17, .78 + i * .08, p))}"/>`).join('')}<path d="M99.3,188 L${X(Hh + 1.5)},186 C${X(Hh + 3)},208 ${X(Hh + 4.5)},230 ${X(Hh + 5)},252 L${X(6)},256 L99.3,238 Z" fill="url(#${u}k)"/><path d="M99.3,186.6 L${X(Hh + 1.5)},184.6 L${X(Hh + 1.9)},190.4 L99.3,192.4 Z" fill="url(#${u}g)"/><g fill="url(#${u}s)">${seg(el, wr, fa, 8)}<circle cx="${f(el[0])}" cy="${f(el[1])}" r="${f(fa + .7)}"/>${seg(sh2, el, ua, 7)}<ellipse cx="${f(wr[0] + 1)}" cy="${f(wr[1] + 12)}" rx="5.6" ry="8.6"/><ellipse cx="${f(sh[0])}" cy="${f(sh[1])}" rx="${f(dR)}" ry="${f(dR + 3)}"/></g><ellipse cx="${f(bi[0])}" cy="${f(bi[1])}" rx="${f(ua * .5)}" ry="13" fill="#fff" opacity="${op(.06 + .2 * p)}"/>`;
    const rays = p >= .999 ? `<g class="av-rays" opacity=".55">${Array.from({ length: 18 }, (_, i) => { const a = i / 18 * Math.PI * 2; return `<line x1="${f(100 + Math.cos(a) * 72)}" y1="${f(150 + Math.sin(a) * 72)}" x2="${f(100 + Math.cos(a) * 124)}" y2="${f(150 + Math.sin(a) * 124)}" stroke="#C8102E" stroke-width="${i % 2 ? .6 : 1.2}"/>`; }).join('')}</g>` : '';
    const s0 = mix('#d2d2d2', '#ffffff', p), s1 = mix('#858585', '#a8a8a8', p), s2 = mix('#333333', '#2a2a2a', p);
    return `<svg viewBox="0 0 200 322" ${attrs} xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${u}s" gradientUnits="userSpaceOnUse" x1="45" y1="30" x2="150" y2="320"><stop offset="0" stop-color="${s0}"/><stop offset=".42" stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></linearGradient><linearGradient id="${u}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A3A3A"/><stop offset="1" stop-color="#1C1C1C"/></linearGradient><linearGradient id="${u}g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F4F4F4"/><stop offset="1" stop-color="#9A9A9A"/></linearGradient><radialGradient id="${u}a"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="150" r="118" fill="url(#${u}a)" opacity="${op(.12 + .88 * ss(.88, 1, p))}"/>${rays}<path d="M${f(100 - n)},47 L${f(100 + n)},47 L${f(100 + n + 1)},64 L${f(100 - n - 1)},64 Z" fill="url(#${u}s)"/><g>${half}</g><g transform="matrix(-1 0 0 1 200 0)">${half}</g><ellipse cx="100" cy="34" rx="15.5" ry="19" fill="url(#${u}s)"/><path d="M84.4,33 C84.6,17 94,12.5 100,12.5 C106,12.5 115.4,17 115.6,33 C112.5,25 107,22 100,22 C93,22 87.5,25 84.4,33 Z" fill="#161616"/></svg>`;
  }
  function medalSVG(p) {
    p = clamp(p, 0, 1); const si = stageIx(p * MAX);
    return window.DKPattern.profilePlate({ p, top: 'DK FITNESS', bot: `CẤP ${si + 1}, ${STAGES[si].n.toUpperCase()}`, core: avatarSVG(p, 'x="-128" y="-204" width="256" height="412"') });
  }
  function ringMini(p) { const L = 2 * Math.PI * 15; return `<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" stroke-opacity=".3" stroke-width="2"/><circle cx="18" cy="18" r="15" fill="none" stroke="#C8102E" stroke-width="3" stroke-dasharray="${L.toFixed(1)}" stroke-dashoffset="${(L * (1 - p)).toFixed(1)}" transform="rotate(-90 18 18)"/></svg>`; }

  function renderAll() {
    const t = P.total, p = t / MAX, si = stageIx(t), st = STAGES[si], nx = STAGES[si + 1], td = P.train[today()] || 0, sk = streak();
    if ($('#navPts')) { $('#navPts').textContent = nf(t); $('#navRing').innerHTML = ringMini(p); }
    $('#homeMedal').innerHTML = medalSVG(p); $('#homeStage').textContent = st.n; $('#homePts').textContent = nf(t); $('#homeToday').textContent = nf(td); $('#homeStreak').textContent = sk; $('#homeNext').textContent = nx ? nf(nx.at - t) : '0';
    if(document.body.dataset.view==='thanh-tich')$('#prMedal').innerHTML=medalSVG(p); $('#prStage').textContent = st.n; $('#prSub').textContent = nx ? `${st.d} Còn ${nf(nx.at - t)} điểm nữa để lên cấp “${nx.n}”.` : st.d;
    $('#prFill').style.width = (p * 100) + '%'; $('#prTrack').querySelectorAll('u').forEach(x => x.remove());
    STAGES.slice(1, -1).forEach(s => { const u = document.createElement('u'); u.style.left = (s.at / MAX * 100) + '%'; $('#prTrack').appendChild(u); });
    $('#prTicks').innerHTML = STAGES.map((s, i) => `<span class="${t >= s.at ? 'got' : ''}" style="left:${s.at / MAX * 100}%">${i ? '<em>' + s.n + '</em>' + nf(s.at) : '0'}</span>`).join('');
    $('#prTotal').textContent = nf(t); $('#prToday').textContent = nf(td); $('#prStreak').textContent = sk; $('#prMins').textContent = nf(P.mins);
    const tk = today();
    $('#prDays').innerHTML = Array.from({ length: 10 }, (_, i) => { const k = shift(tk, i - 9), v = P.train[k] || 0, [, m, d] = k.split('-'); return `<div class="d10${v ? ' on' : ''}${k === tk ? ' today' : ''}">${+d}/${+m}<b>${v ? nf(v) : '–'}</b></div>`; }).join('');
    $('#prLog').innerHTML = P.log.length ? P.log.slice(0, 30).map(l => { const d = new Date(l.ts); return `<li><span>${esc(l.reason)}${l.min ? ` · ${l.min} phút` : ''}</span><small>${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}, ${d.getDate()}/${d.getMonth() + 1}</small><b>+${nf(l.pts)}</b></li>`; }).join('') : '<li><span class="empty">Chưa có điểm nào.</span></li>';
    if(document.body.dataset.view==='thanh-tich')$('#prStages').innerHTML = STAGES.map((s, i) => `<div class="stg${t >= s.at ? ' got' : ''}${i === si ? ' cur' : ''}"><div class="av">${avatarSVG(s.at / MAX)}</div><b>${s.n}</b><small>${i === si ? 'Bạn đang ở đây' : nf(s.at) + ' điểm'}</small></div>`).join('');
    renderTimer();
  }
  function floatGain(n) { const g = $('#gain'); if (!g) return; g.hidden = true; void g.offsetWidth; g.textContent = '+' + nf(n); g.hidden = false; clearTimeout(floatGain.t); floatGain.t = setTimeout(() => { g.hidden = true; }, 1750); }
  let lvlRet = null;
  function levelUp(i) { const s = STAGES[i]; $('#lvUpAv').innerHTML = medalSVG(s.at / MAX); $('#lvUpName').textContent = s.n; $('#lvUpSub').textContent = s.d; lvlRet = document.activeElement; $('#lvUp').hidden = false; $('#lvUpOk').focus(); }
  const closeLvl = () => { $('#lvUp').hidden = true; if (lvlRet && lvlRet.focus) lvlRet.focus(); };
  $('#lvUpOk').onclick = closeLvl; $('#lvUp').addEventListener('click', e => { if (e.target.id === 'lvUp') closeLvl(); });
  let seasonArm = 0;
  $('#prSeason').onclick = () => { if (Date.now() - seasonArm > 4000) { seasonArm = Date.now(); $('#prSeason').textContent = 'Bấm lần nữa để xác nhận'; setTimeout(() => { $('#prSeason').textContent = 'Bắt đầu mùa mới'; }, 4000); return; } seasonArm = 0; P = { total: 0, train: {}, mins: 0, log: [], bonus: {}, bonus10: false, aiDay: {}, timer: P.timer }; saveP(); renderAll(); $('#prSeason').textContent = 'Bắt đầu mùa mới'; toast('Mùa mới đã bắt đầu.'); };

  const T = Object.assign({ mode: 'up', target: 30, int: 'mod', run: false, start: 0, acc: 0, cheer: 0, half: false }, P.timer || {});
  if (!INT[T.int]) T.int = 'mod';
  const saveT = () => { P.timer = { ...T }; saveP(); }, elapsed = () => T.acc + (T.run ? Date.now() - T.start : 0);
  const fmt = ms => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(x).padStart(2, '0'); };
  (function buildDial() {
    const f = v => v.toFixed(1), L = 2 * Math.PI * 156;
    let s = `<circle cx="160" cy="160" r="156" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1"/><circle id="tmArc" cx="160" cy="160" r="156" fill="none" stroke="#C8102E" stroke-width="3" stroke-dasharray="${f(L)}" stroke-dashoffset="${f(L)}" transform="rotate(-90 160 160)"/>`;
    for (let i = 0; i < 240; i++) { if (i % 4 === 0) continue; const a = i / 240 * Math.PI * 2 - Math.PI / 2; s += `<line x1="${f(160 + Math.cos(a) * 146)}" y1="${f(160 + Math.sin(a) * 146)}" x2="${f(160 + Math.cos(a) * 149)}" y2="${f(160 + Math.sin(a) * 149)}" stroke="#fff" stroke-opacity=".28" stroke-width=".5"/>`; }
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2 - Math.PI / 2, major = i % 5 === 0; s += `<line class="tk" x1="${f(160 + Math.cos(a) * (major ? 136 : 143))}" y1="${f(160 + Math.sin(a) * (major ? 136 : 143))}" x2="${f(160 + Math.cos(a) * 149)}" y2="${f(160 + Math.sin(a) * 149)}" stroke="rgba(255,255,255,.55)" stroke-width="${major ? 1.8 : .8}"/>`; if (major) s += `<text x="${f(160 + Math.cos(a) * 122)}" y="${f(160 + Math.sin(a) * 122 + 4.4)}" text-anchor="middle" font-size="12.5" font-family="DK Tieu De, serif" font-weight="400" fill="#fff" fill-opacity=".82">${i === 0 ? 60 : i}</text>`; }
    s += `<g id="tmHand"><line x1="160" y1="2" x2="160" y2="30" stroke="#C8102E" stroke-width="2"/><circle cx="160" cy="4" r="3" fill="#C8102E"/></g>`; $('#tmDial').innerHTML = s;
  })();
  const tkEls = $$('#tmDial .tk'), arcLen = 2 * Math.PI * 156; let lastLit = -1;
  function renderTimer() {
    const ms = elapsed(), min = Math.floor(ms / 60000), total = T.target * 60000, down = T.mode === 'down', shown = down ? Math.max(0, total - ms) : ms;
    $('#tmTime').textContent = fmt(down && T.run ? shown + 999 : shown); $('#tmLbl').textContent = down ? `Hẹn giờ ${T.target} phút` : 'Thời gian tập';
    $('#tmPts').textContent = `+${nf(sessionPts(min, INT[T.int].f).pts)} điểm`; $('#tmState').textContent = T.run ? `Đang tập · ${INT[T.int].n}` : ms > 0 ? 'Tạm dừng' : 'Sẵn sàng';
    const frac = down ? clamp(ms / total, 0, 1) : (ms % 3600000) / 3600000; $('#tmArc').setAttribute('stroke-dashoffset', (arcLen * (1 - frac)).toFixed(1));
    const lit = Math.floor(frac * 60); if (lit !== lastLit) { lastLit = lit; tkEls.forEach((el, i) => el.setAttribute('stroke', i < lit ? '#C8102E' : 'rgba(255,255,255,.55)')); }
    $('#tmHand').setAttribute('transform', `rotate(${((ms % 60000) / 60000 * 360).toFixed(1)} 160 160)`);
    $('#tmStart').textContent = T.run ? 'Tạm dừng' : ms > 0 ? 'Tiếp tục' : 'Bắt đầu'; $('#tmFinish').disabled = ms < 1000; $('#tmReset').disabled = !T.run && !ms;
    $$('#tmMode [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === T.mode));
    $$('#tmPre [data-v]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === T.target));
    $$('#tmInt [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === T.int));
    $('#tmPreBox').hidden = !down;
  }
  $('#tmInt').innerHTML = Object.entries(INT).map(([k, v]) => `<button type="button" data-v="${k}"><b>${v.n}</b><span>${v.x}</span><em>× ${nf(v.f, 2)}</em></button>`).join('');
  const locked = () => { if (elapsed() > 0) { toast('Hãy kết thúc hoặc hủy buổi đang chạy trước.'); return true; } return false; };
  $('#tmMode').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b || locked()) return; T.mode = b.dataset.v; saveT(); renderTimer(); });
  $('#tmPre').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b || locked()) return; T.target = +b.dataset.v; saveT(); renderTimer(); });
  $('#tmInt').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; T.int = b.dataset.v; saveT(); renderTimer(); });
  $('#tmStart').onclick = () => { if (T.run) { T.acc += Date.now() - T.start; T.run = false; } else { T.start = Date.now(); T.run = true; } saveT(); renderTimer(); };
  function finishTimer() { const min = Math.floor(elapsed() / 60000); if (min < 1) { toast('Cần tập ít nhất 1 phút để nhận điểm.'); return; } T.run = false; T.acc = 0; saveT(); recordTraining(min, INT[T.int].f, `Bấm giờ, cường độ ${INT[T.int].n.toLowerCase()}`); renderTimer(); }
  $('#tmFinish').onclick = finishTimer;
  $('#tmReset').onclick = () => { T.run = false; T.acc = 0; saveT(); renderTimer(); };
  $('#tmLow').onclick = () => { const msg = 'Hạ cường độ xuống một nấc nhưng đừng dừng đồng hồ. Hít thở sâu 5 lần rồi tiếp tục nhé!'; $('#tmCheerTxt').textContent = msg; speak(msg); };
  setInterval(() => { if (!T.run) return; if (T.mode === 'down' && elapsed() >= T.target * 60000) { T.acc = T.target * 60000; T.run = false; finishTimer(); return; } if(!document.hidden&&document.body.dataset.view==='thanh-tich')renderTimer(); }, 250);

  const EN = [
    { n: 'Cạn kiệt', s: 'gần hết pin', msg: 'Hôm nay hãy ưu tiên phục hồi.', note: 'Nghỉ ngơi đúng cách cũng là một phần của tập luyện.', min: 10, int: 'light', plan: '10 phút giãn cơ và đi bộ nhẹ', pd: 'Xoay khớp, giãn cơ, đi bộ chậm.' },
    { n: 'Mệt', s: 'uể oải', msg: 'Phiên bản 15 phút vẫn tốt hơn 0 phút.', note: 'Thử 5 phút đầu rồi hẵng quyết định.', min: 15, int: 'light', plan: '15 phút toàn thân nhẹ', pd: 'Squat, hít đất chống gối, Plank, Bird Dog.' },
    { n: 'Bình thường', s: 'ổn định', msg: 'Ngày bình thường là ngày tốt nhất để làm đúng lịch.', note: 'Kỷ luật được xây từ chính những ngày như hôm nay.', min: 30, int: 'mod', plan: '30 phút theo lịch', pd: 'Khởi động 5 phút rồi làm theo lịch hôm nay. Nếu là ngày nghỉ, có thể đi bộ nhẹ.' },
    { n: 'Khá', s: 'sung sức', msg: 'Năng lượng tốt! Thêm một hiệp hoặc tăng nhẹ mức tạ.', note: 'Tăng tải từ từ 5–10% mỗi tuần.', min: 45, int: 'mod', plan: '45 phút, thêm một hiệp', pd: 'Làm đúng lịch và thêm 1 hiệp cho bài chính.' },
    { n: 'Bùng nổ', s: 'đầy năng lượng', msg: 'Tận dụng ngày sung sức với buổi cường độ cao!', note: 'Giữ form chuẩn ở từng lần lặp.', min: 45, int: 'hard', plan: '45 phút cường độ cao', pd: 'HIIT kết hợp bài tạ chính.' }
  ];
  const battery = i => { const H = [16, 22, 28, 34, 40], half = d => { let o = ''; for (let k = 0; k <= i; k++) { const h = H[i - k], x = 60 + d * (17 + k * 7.6); o += `<rect x="${(x - 2.2).toFixed(1)}" y="${24 - h / 2}" width="4.4" height="${h}" fill="currentColor"/>`; } const e = 60 + d * (17 + i * 7.6 + 6); return o + `<path d="M${60 + d * (17 + i * 7.6)} 24H${e}" stroke="currentColor" stroke-width="2"/>`; }; return `<svg viewBox="0 0 120 48" aria-hidden="true"><path d="M43 24H77" stroke="currentColor" stroke-width="2"/>${half(-1)}${half(1)}</svg>`; };
  const enBtns = i => EN.map((e, k) => `<button type="button" class="en-btn" data-en="${k}" aria-pressed="${k === i}">${battery(k)}<span>${e.n}<small>${e.s}</small></span></button>`).join('');
  let enSel = -1;
  function renderEnergy() { $('#enLevels').innerHTML = enBtns(enSel); $('#homeEnergy').innerHTML = enBtns(enSel); if (enSel < 0) { $('#enResult').hidden = true; return; } const e = EN[enSel]; $('#enResult').hidden = false; $('#enMsg').textContent = e.msg; $('#enNote').textContent = e.note; $('#enPlanH').textContent = e.plan; $('#enPlanP').textContent = e.pd; $('#enGo').textContent = `Hẹn giờ ${e.min} phút`; }
  function pickEnergy(i) { enSel = i; renderEnergy(); if (dailyBonus('energy', 10, 'Điểm danh năng lượng')) toast('+10 điểm chuyên cần.'); }
  $('#enLevels').addEventListener('click', e => { const b = e.target.closest('[data-en]'); if (b) pickEnergy(+b.dataset.en); });
  $('#homeEnergy').addEventListener('click', e => { const b = e.target.closest('[data-en]'); if (!b) return; pickEnergy(+b.dataset.en); go('#nang-luong'); });
  $('#enGo').onclick = () => { const e = EN[enSel]; if (!e) return; Object.assign(T, { mode: 'down', target: e.min, int: e.int }); saveT(); renderTimer(); go('#bam-gio'); };
  let brT = 0;
  $('#brBtn').onclick = () => { const orb = $('#brOrb'), txt = $('#brTxt'); if (brT) { clearInterval(brT); brT = 0; orb.classList.remove('big'); txt.textContent = 'Sẵn sàng'; $('#brBtn').textContent = 'Bắt đầu thở'; return; } const PH = [['Hít vào', true], ['Giữ hơi', true], ['Thở ra', false], ['Giữ', false]]; let sec = 0; $('#brBtn').textContent = 'Dừng'; const step = () => { if (sec >= 64) { clearInterval(brT); brT = 0; orb.classList.remove('big'); txt.textContent = 'Xong.'; $('#brBtn').textContent = 'Thở lại'; return; } const ph = PH[Math.floor(sec / 4) % 4]; orb.classList.toggle('big', ph[1]); txt.textContent = `${ph[0]} ${4 - sec % 4}`; sec++; }; step(); brT = setInterval(step, 1000); };

  const CARDS = [
    ['Khi bạn mệt', 'Hôm nay không cần xuất sắc. Chỉ cần có mặt.', 'Bấm giờ 10 phút, hết giờ mới quyết định có tập tiếp hay không.'],
    ['Khi bạn mệt', 'Năng lượng thường đến sau khi bắt đầu, hiếm khi đến trước.', 'Làm 20 lần Jumping Jack rồi xem cảm giác thay đổi thế nào.'],
    ['Khi bạn mệt', 'Một buổi tập ngắn vẫn giữ được chuỗi ngày. Chuỗi ngày mới là thứ làm nên vóc dáng.', 'Hẹn giờ 15 phút cường độ nhẹ ngay bây giờ.'],
    ['Khi bạn mệt', 'Mệt là tín hiệu để giảm tải, không phải lý do để bỏ cuộc.', 'Chọn biến thể dễ hơn cho mọi bài hôm nay.'],
    ['Khi bạn mệt', 'Cơ thể bạn đã làm việc cả ngày. Hãy đối xử với nó như một người đồng đội.', 'Uống một ly nước đầy rồi giãn cơ 5 phút.'],
    ['Khi bạn mệt', 'Bạn không cần thêm động lực. Bạn cần năm phút đầu tiên.', 'Thay đồ tập ngay, trước khi kịp nghĩ thêm.'],
    ['Khi bạn mệt', 'Ngày bạn tập dù không muốn là ngày tinh thần bạn mạnh lên nhiều nhất.', 'Viết ra một câu về lý do bạn bắt đầu tập.'],
    ['Khi bạn mệt', 'Chậm lại cũng là tiến về phía trước.', 'Tập mọi bài với nhịp hạ chậm 3 giây.'],
    ['Kỷ luật', 'Kỷ luật là lời hứa nhỏ bạn giữ với chính mình mỗi ngày.', 'Chọn sẵn giờ tập của ngày mai và đặt báo thức.'],
    ['Kỷ luật', 'Thói quen không cần hoàn hảo, chỉ cần không đứt quá hai ngày.', 'Kiểm tra chuỗi ngày trong hồ sơ điểm của bạn.'],
    ['Kỷ luật', 'Lịch tập đã chuẩn bị sẵn. Việc của bạn chỉ là bấm Bắt đầu.', 'Mở lịch tập và làm buổi của hôm nay.'],
    ['Kỷ luật', 'Đừng đợi thứ Hai. Hôm nay cũng có thể là ngày đầu tiên.', 'Tập một bài bất kỳ trong 10 phút.'],
    ['Kỷ luật', 'Một lần lặp đúng form đáng giá hơn mười lần làm vội.', 'Soi form một bài bằng camera AI hôm nay.'],
    ['Kỷ luật', 'Người kiên trì không mạnh hơn bạn. Họ chỉ không dừng lại.', 'Làm thêm một hiệp so với buổi trước.'],
    ['Kỷ luật', 'Điện thoại có thể đợi 30 phút. Cơ thể bạn thì đã đợi đủ lâu rồi.', 'Bật chế độ không làm phiền trong lúc tập.'],
    ['Kỷ luật', 'Giấc ngủ, bữa ăn và buổi tập: ba việc nhỏ làm nên một thay đổi lớn.', 'Đi ngủ trước 23 giờ tối nay.'],
    ['Tiến bộ', 'Hôm nay bạn đã khỏe hơn phiên bản của chính mình tuần trước.', 'So số lần lặp hôm nay với tuần trước.'],
    ['Tiến bộ', 'Cơ bụng được tạo ra trong phòng tập và được lộ ra trong căn bếp.', 'Thêm một phần rau xanh vào bữa tối.'],
    ['Tiến bộ', 'Mỗi trăm điểm là một bước gần hơn tới sáu múi.', 'Xem bức tượng của bạn đang ở cấp nào.'],
    ['Tiến bộ', 'Thay đổi nhỏ mỗi ngày, cộng dồn vài tháng, thành khác biệt ai cũng thấy.', 'Ghi lại cân nặng và vòng eo hôm nay.'],
    ['Tiến bộ', 'Không ai thấy những buổi tập lúc 6 giờ sáng, nhưng ai cũng thấy kết quả.', 'Thử tập buổi sáng một lần trong tuần này.'],
    ['Tiến bộ', 'Cái mỏi hôm nay là sức mạnh của ngày mai đang được xây.', 'Giãn cơ 3 phút sau buổi tập.'],
    ['Tiến bộ', 'Đừng so với người khác. Hãy so với vạch xuất phát của bạn.', 'Chụp một tấm ảnh tiến trình để so sau 4 tuần.'],
    ['Tiến bộ', 'Mỡ không đến trong một tuần, nên cũng không cần biến mất trong một tuần.', 'Giữ mức ăn thâm hụt nhẹ, không nhịn bữa.'],
    ['Tự tin', 'Bạn tập vì quý cơ thể mình, không phải vì ghét nó.', 'Kể ra một việc cơ thể đã giúp bạn làm được hôm nay.'],
    ['Tự tin', 'Mỗi giọt mồ hôi là một lần bạn chọn chính mình.', 'Tự khen bản thân một câu sau buổi tập.'],
    ['Tự tin', 'Sức mạnh thật sự là quay lại sau một tuần bỏ tập.', 'Chọn buổi ngắn nhất trong lịch và làm ngay.'],
    ['Tự tin', 'Bạn đã đi xa hơn bạn nghĩ.', 'Mở lịch sử tích điểm và nhìn lại chặng đường.'],
    ['Tự tin', 'Lưng thẳng, vai mở: bạn tự tin hơn ngay cả trước khi có sáu múi.', 'Đứng thẳng trước gương 30 giây, thở sâu.'],
    ['Tự tin', 'Hãy là người truyền cảm hứng mà bạn từng mong gặp.', 'Rủ một người bạn cùng tập trong tuần này.'],
    ['Tự tin', 'Không có buổi tập tệ, chỉ có buổi tập chưa diễn ra.', 'Bấm giờ ngay, dù chỉ 10 phút.'],
    ['Tự tin', 'Cơ thể khỏe là món quà bạn tặng chính mình của mười năm sau.', 'Đi bộ 15 phút sau bữa tối.']
  ];
  let pool = shuffle(CARDS.map((_, i) => i)), opened = 0;
  function deal() {
    if (pool.length < 3) pool = shuffle(CARDS.map((_, i) => i));
    const ids = pool.splice(0, 3);
    $('#deck').innerHTML = ids.map((id, k) => {
      const [c, q, ch] = CARDS[id];
      return `<button type="button" class="fcard" data-k="${k}" aria-label="Lá bài ${k + 1}, chạm để lật"><span class="fc-face fc-back">${window.DKPattern.card()}<small>Chạm để lật</small></span><span class="fc-face fc-front"><span><span class="cat">${c}</span></span><q>${q}</q><span class="ch"><b>Thử thách nhỏ</b>${ch}<br><span class="fc-say" role="button" tabindex="0" data-say="${esc(q)}">Nghe lời nhắn</span></span></span></button>`;
    }).join('');
    $('#ftCount').textContent = `Đã lật 0/3 lá · tổng ${opened} lá`;
  }
  $('#deck').addEventListener('click', e => {
    const say = e.target.closest('[data-say]'); if (say) { e.stopPropagation(); speak(say.dataset.say); return; }
    const c = e.target.closest('.fcard'); if (!c) return;
    const on = !c.classList.contains('flip'); c.classList.toggle('flip', on);
    if (on) { opened++; if (dailyBonus('flip', 10, 'Lật thẻ động viên')) toast('+10 điểm chuyên cần cho lá bài đầu tiên hôm nay.'); }
    $('#ftCount').textContent = `Đã lật ${$$('#deck .fcard.flip').length}/3 lá · tổng ${opened} lá`;
  });
  $('#ftShuffle').onclick = () => { $$('#deck .fcard.flip').forEach(c => c.classList.remove('flip')); setTimeout(deal, 300); };

  const NG = { lose: 'giảm cân', keep: 'giữ dáng, tăng cơ', gain: 'tăng cân' };
  const TIPS = {
    lose: ['Ăn thấp hơn mức tiêu hao khoảng 15–20%, không nhịn bữa và không ăn dưới mức chuyển hóa cơ bản.', 'Bữa nào cũng có đạm (25–40 g): trứng, ức gà, cá, đậu phụ giúp no lâu và giữ cơ khi giảm cân.', 'Nửa đĩa là rau xanh: nhiều chất xơ, ít năng lượng, giúp no mà không dư calo.', 'Đổi cơm trắng một phần sang gạo lứt, khoai lang; không cần cắt bỏ hẳn tinh bột.', 'Cắt nước ngọt, trà sữa và đồ chiên trước tiên: đây là nguồn calo thừa lớn nhất.', 'Ngủ 7–9 tiếng và đi bộ 7.000–10.000 bước mỗi ngày để giảm mỡ đều đặn.'],
    keep: ['Ăn ngang mức tiêu hao, tập sức mạnh 3–5 buổi mỗi tuần để dần đổi mỡ thành cơ.', 'Đạm khoảng 1,6 g mỗi kg cân nặng, chia đều 4 bữa.', 'Ăn tinh bột tốt quanh buổi tập (trước 1–2 giờ và sau tập) để có sức và phục hồi.', 'Chất béo tốt từ cá, hạt, quả bơ, dầu ô liu, khoảng 25–30% năng lượng.', 'Theo dõi vòng eo mỗi 2 tuần thay vì chỉ nhìn cân nặng.'],
    gain: ['Ăn dư khoảng 10–15% so với mức tiêu hao, tăng 0,25–0,5 kg mỗi tuần là tốc độ lành mạnh.', 'Ăn 5 bữa (3 bữa chính, 2 bữa phụ) thay vì cố nhồi nhiều trong một bữa.', 'Chọn thực phẩm giàu năng lượng mà vẫn lành mạnh: sữa, chuối, yến mạch, các loại hạt, quả bơ, bơ đậu phộng.', 'Sinh tố tự làm (sữa, chuối, yến mạch, bơ đậu phộng) dễ thêm 500–600 kcal mà không ngán.', 'Bắt buộc tập tạ hoặc Calisthenics để năng lượng dư thành cơ, không thành mỡ bụng.', 'Tránh tăng cân bằng bánh kẹo, nước ngọt, đồ chiên: tăng nhanh nhưng chủ yếu là mỡ.']
  };
  const MEALS = {
    lose: [['Bữa sáng', .25, 'Yến mạch nấu sữa tươi không đường, 1 quả trứng luộc, vài lát chuối.'], ['Bữa trưa', .35, '1 chén cơm gạo lứt, 150 g ức gà áp chảo, rau luộc và canh rau.'], ['Bữa phụ', .1, 'Sữa chua Hy Lạp không đường với 1 quả ổi.'], ['Bữa tối', .3, 'Cá hấp gừng, đậu phụ sốt cà chua, đĩa rau lớn, nửa chén cơm.']],
    keep: [['Bữa sáng', .25, 'Bánh mì nguyên cám, 2 trứng ốp ít dầu, 1 hộp sữa tươi không đường.'], ['Bữa trưa', .35, '1 chén cơm, bò xào bông cải xanh, canh rau ngót.'], ['Bữa phụ', .1, 'Chuối và một nắm nhỏ hạt điều.'], ['Bữa tối', .3, 'Cá hồi áp chảo, khoai lang luộc, salad trộn dầu ô liu.']],
    gain: [['Bữa sáng', .22, 'Phở bò tô vừa thêm 1 quả trứng, hoặc xôi đậu xanh với sữa đậu nành.'], ['Phụ sáng', .13, 'Sinh tố chuối, sữa tươi, 40 g yến mạch và 1 muỗng bơ đậu phộng.'], ['Bữa trưa', .3, '1,5 chén cơm, cá kho hoặc thịt nạc, đậu phụ, rau xào dầu ô liu.'], ['Sau tập', .12, 'Sữa chua, chuối và một nắm hạt điều.'], ['Bữa tối', .23, 'Cơm, cá hồi hoặc thịt bò, khoai lang và rau xanh.']]
  };
  const PLATE = { lose: [['Rau xanh', .5, 'var(--ink)'], ['Đạm nạc', .25, '#C8102E'], ['Tinh bột tốt', .25, '#A8A8A8']], keep: [['Rau xanh', .4, 'var(--ink)'], ['Đạm nạc', .3, '#C8102E'], ['Tinh bột tốt', .3, '#A8A8A8']], gain: [['Rau xanh', .3, 'var(--ink)'], ['Đạm', .3, '#C8102E'], ['Tinh bột', .4, '#A8A8A8']] };
  const FOODS = [
    ['pro', 'Ức gà bỏ da', '100 g đã nấu', 165, 31, 'Đạm nạc cao, rất ít mỡ. Áp chảo, luộc hoặc nướng thay vì chiên.', ['lose', 'keep', 'gain']],
    ['pro', 'Trứng gà', '1 quả lớn', 72, 6, 'Đạm hoàn chỉnh, rẻ, dễ chế biến. Lòng đỏ có choline và vitamin D.', ['lose', 'keep', 'gain']],
    ['pro', 'Cá lóc, cá rô phi', '100 g', 100, 19, 'Ít năng lượng, nhiều đạm, hợp món hấp, nấu canh chua.', ['lose', 'keep']],
    ['pro', 'Cá hồi', '100 g', 208, 20, 'Giàu omega-3 tốt cho tim và giảm viêm sau tập.', ['keep', 'gain']],
    ['pro', 'Thịt bò nạc', '100 g đã nấu', 165, 25, 'Nhiều sắt, kẽm và creatine tự nhiên, hỗ trợ tăng sức mạnh.', ['keep', 'gain']],
    ['pro', 'Tôm', '100 g đã nấu', 99, 24, 'Đạm cao, rất ít béo, lựa chọn tốt khi giảm cân.', ['lose', 'keep']],
    ['pro', 'Đậu phụ', '100 g', 80, 8, 'Đạm thực vật rẻ và dễ ăn, thay thịt vài bữa mỗi tuần.', ['lose', 'keep']],
    ['pro', 'Sữa chua Hy Lạp không đường', '100 g', 59, 10, 'Đạm cao, có lợi khuẩn, làm bữa phụ rất tiện.', ['lose', 'keep', 'gain']],
    ['pro', 'Sữa tươi không đường', '200 ml', 120, 6.5, 'Thêm năng lượng và canxi dễ dàng, hợp bữa phụ khi tăng cân.', ['keep', 'gain']],
    ['carb', 'Gạo lứt', '1 chén cơm, 150 g', 170, 4, 'Nhiều chất xơ hơn gạo trắng, no lâu, đường huyết lên chậm.', ['lose', 'keep']],
    ['carb', 'Khoai lang luộc', '150 g', 130, 2, 'Ngọt tự nhiên, nhiều chất xơ và vitamin A. Thay cơm một phần khi giảm cân.', ['lose', 'keep', 'gain']],
    ['carb', 'Yến mạch', '50 g khô', 190, 6.5, 'Chất xơ hòa tan beta-glucan, năng lượng bền cho buổi sáng.', ['lose', 'keep', 'gain']],
    ['carb', 'Bánh mì nguyên cám', '2 lát, 60 g', 150, 7, 'Thay bánh mì trắng để thêm chất xơ và vi chất.', ['keep', 'gain']],
    ['carb', 'Cơm trắng', '1 chén, 150 g', 195, 4, 'Nguồn năng lượng chính, dễ tăng khẩu phần khi cần tăng cân.', ['gain']],
    ['carb', 'Chuối', '1 quả vừa', 105, 1.3, 'Năng lượng nhanh trước tập, nhiều kali chống chuột rút.', ['keep', 'gain']],
    ['fat', 'Quả bơ', 'nửa quả, 100 g', 160, 2, 'Chất béo không bão hòa tốt cho tim, nhiều năng lượng.', ['keep', 'gain']],
    ['fat', 'Đậu phộng', '30 g', 170, 7.5, 'Năng lượng đậm đặc, rẻ, có đạm. Ăn một nắm nhỏ khi giảm cân.', ['gain']],
    ['fat', 'Hạt điều', '30 g', 165, 5.5, 'Bữa phụ tiện mang theo, nhiều magie.', ['keep', 'gain']],
    ['fat', 'Dầu ô liu', '1 muỗng canh', 119, 0, 'Dùng trộn salad hoặc xào nhẹ thay mỡ động vật.', ['keep', 'gain']],
    ['fat', 'Hạt chia', '15 g', 73, 2.5, 'Nhiều chất xơ và omega-3 thực vật, ngâm với sữa chua.', ['lose', 'keep']],
    ['veg', 'Bông cải xanh', '100 g', 34, 2.8, 'Rất ít năng lượng, nhiều chất xơ và vitamin C.', ['lose', 'keep', 'gain']],
    ['veg', 'Rau muống', '100 g', 20, 2.6, 'Rau quen thuộc, ít calo, luộc hoặc xào tỏi ít dầu.', ['lose', 'keep', 'gain']],
    ['veg', 'Cải bó xôi', '100 g', 23, 2.9, 'Giàu sắt, folate và magie cho phục hồi cơ.', ['lose', 'keep', 'gain']],
    ['veg', 'Ổi', '1 quả, 100 g', 68, 2.6, 'Vitamin C cao gấp nhiều lần cam, nhiều chất xơ.', ['lose', 'keep']],
    ['veg', 'Bưởi', '100 g', 38, 0.8, 'Mọng nước, ít năng lượng, ăn tráng miệng thay bánh ngọt.', ['lose', 'keep']],
    ['veg', 'Dưa leo, cà chua', '100 g', 17, 0.8, 'Gần như không calo, giúp đĩa ăn đầy đặn hơn.', ['lose']],
    ['limit', 'Trà sữa trân châu', '1 ly 500 ml', 400, 3, 'Thường 350–500 kcal và rất nhiều đường. Uống thì chọn size nhỏ, ít đường.', []],
    ['limit', 'Nước ngọt có ga', '1 lon 330 ml', 140, 0, 'Khoảng 35 g đường, không no, dễ dư calo. Thay bằng nước lọc hoặc trà không đường.', []],
    ['limit', 'Gà rán, đồ chiên', '1 miếng', 320, 18, 'Nhiều dầu chiên đi chiên lại. Đổi sang nướng hoặc áp chảo.', []],
    ['limit', 'Bánh ngọt, bánh quy', '100 g', 470, 6, 'Đường và chất béo cao, rất dễ ăn quá đà.', []],
    ['limit', 'Mì gói', '1 gói 75 g', 350, 7, 'Nhiều muối và chất béo, ít đạm. Nếu ăn, thêm trứng và rau.', []],
    ['limit', 'Bia', '1 lon 330 ml', 150, 1, 'Calo rỗng, làm chậm phục hồi cơ và dễ tích mỡ bụng.', []]
  ];
  const CATS = [['all', 'Tất cả'], ['pro', 'Đạm'], ['carb', 'Tinh bột tốt'], ['fat', 'Chất béo tốt'], ['veg', 'Rau và trái cây'], ['limit', 'Nên hạn chế']];
  let nuGoal = null, nuCat = 'all';
  function prof() { return (FIT.S && FIT.S.prof) || { sex: 'm', age: 22, h: 168, w: 62, act: 1.375, std: 'asia' }; }
  function nutri(goal) {
    const p = prof(), w = clamp(+p.w || 60, 30, 250), h = clamp(+p.h || 165, 120, 230), a = clamp(+p.age || 25, 13, 90);
    const bmr = 10 * w + 6.25 * h - 5 * a + (p.sex === 'm' ? 5 : -161), tdee = bmr * (+p.act || 1.375), floor = p.sex === 'm' ? 1500 : 1200;
    let kcal = goal === 'lose' ? Math.max(tdee * 0.82, bmr, floor) : goal === 'gain' ? tdee * 1.12 : tdee;
    kcal = Math.round(kcal / 10) * 10;
    const pro = Math.round(w * (goal === 'lose' ? 1.8 : 1.65)), fat = Math.round(kcal * 0.26 / 9), carb = Math.max(0, Math.round((kcal - pro * 4 - fat * 9) / 4));
    return { w, h, bmr, tdee, kcal, pro, fat, carb, fiber: Math.round(kcal / 1000 * 14), water: w * 0.035, bmi: w / ((h / 100) ** 2), std: p.std };
  }
  function autoGoal() { const r = nutri('keep'); return r.bmi < 18.5 ? 'gain' : r.bmi >= (r.std === 'who' ? 25 : 23) ? 'lose' : 'keep'; }
  function arc(cx, cy, r, a0, a1) { const p0 = [cx + r * Math.cos(a0), cy + r * Math.sin(a0)], p1 = [cx + r * Math.cos(a1), cy + r * Math.sin(a1)]; return `M${p0[0].toFixed(2)},${p0[1].toFixed(2)} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p1[0].toFixed(2)},${p1[1].toFixed(2)}`; }
  function renderNutri() {
    const g = nuGoal || autoGoal(), r = nutri(g);
    $$('#nuGoal [data-g]').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === g));
    $('#nuKcal').textContent = nf(r.kcal); $('#nuRate').textContent = `Mục tiêu ${NG[g]} — TDEE ước tính ${nf(Math.round(r.tdee / 10) * 10)} kcal/ngày.`;
    const M = [['Đạm', r.pro, 4, '#C8102E'], ['Tinh bột', r.carb, 4, '#FFFFFF'], ['Chất béo', r.fat, 9, '#7A7A7A']], tot = M.reduce((s, m) => s + m[1] * m[2], 0) || 1;
    let a = -Math.PI / 2, svg = ''; M.forEach(m => { const da = m[1] * m[2] / tot * Math.PI * 2; svg += `<path d="${arc(60, 60, 46, a + .03, a + da - .03)}" fill="none" stroke="${m[3]}" stroke-width="10"/>`; a += da; });
    $('#nuDonut').innerHTML = svg; $('#nuMacro').innerHTML = M.map(m => `<li><i style="background:${m[3]}"></i><span>${m[0]}</span><b>${nf(m[1])} g</b></li>`).join('');
    $('#nuFacts').innerHTML = [['Đạm mỗi bữa', nf(Math.round(r.pro / 4)), 'g'], ['Chất xơ', nf(r.fiber), 'g'], ['Nước', nf(r.water, 1), 'lít'], ['TDEE', nf(Math.round(r.tdee / 10) * 10), 'kcal']].map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}<small>${x[2]}</small></dd></div>`).join('');
    let pa = -Math.PI / 2, ps = '<circle cx="120" cy="120" r="112" fill="var(--card)" stroke="var(--line)"/>';
    PLATE[g].forEach(s => { const da = s[1] * Math.PI * 2, a1 = pa + da, p0 = [120 + 90 * Math.cos(pa), 120 + 90 * Math.sin(pa)], p1 = [120 + 90 * Math.cos(a1), 120 + 90 * Math.sin(a1)]; ps += `<path d="M120,120 L${p0[0].toFixed(1)},${p0[1].toFixed(1)} A90,90 0 ${da > Math.PI ? 1 : 0} 1 ${p1[0].toFixed(1)},${p1[1].toFixed(1)} Z" fill="${s[2]}" stroke="var(--bg)" stroke-width="3"/>`; pa = a1; });
    $('#nuPlate').innerHTML = ps; $('#nuPlateLeg').innerHTML = PLATE[g].map(s => `<li><i style="background:${s[2]}"></i><span>${s[0]}</span><b>${Math.round(s[1] * 100)}%</b></li>`).join('');
    $('#nuTipsH').textContent = `Nguyên tắc ${NG[g]}`; $('#nuTips').innerHTML = TIPS[g].map(t => `<li>${t}</li>`).join('');
    $('#nuMeals').innerHTML = MEALS[g].map(m => `<div class="meal"><div class="mt"><span>${m[0]}</span><em>${nf(Math.round(r.kcal * m[1] / 10) * 10)}<small>kcal</small></em></div><p>${m[2]}</p></div>`).join('');
    $('#nuCats').innerHTML = CATS.map(c => `<button type="button" class="chip" data-c="${c[0]}" aria-pressed="${c[0] === nuCat}">${c[1]}</button>`).join('');
    $('#nuFoods').innerHTML = FOODS.filter(x => nuCat === 'all' || x[0] === nuCat).map(x => `<div class="food${x[6].includes(g) ? ' fit' : ''}${x[0] === 'limit' ? ' limit' : ''}"><span class="tag">${x[0] === 'limit' ? 'Nên hạn chế' : 'Nên ưu tiên'}</span><h4>${x[1]}</h4><span class="por">${x[2]}</span><div class="nums"><span><b>${nf(x[3])}</b>kcal</span><span><b>${nf(x[4])}</b>g đạm</span></div><p>${x[5]}</p></div>`).join('');
  }
  $('#nuGoal').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; nuGoal = b.dataset.g; renderNutri(); });
  $('#nuCats').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; nuCat = b.dataset.c; renderNutri(); });

  /* ===== Trợ lí DK · Tạo lịch tập cá nhân hóa trong mục Luyện tập ===== */
  const aiPlanBtn = $('#aiPlanToggleBtn'), aiPlanDrawer = $('#aiPlanDrawer'), aiPlanClose = $('#aiPlanCloseBtn');
  const aiPlanGenBtn = $('#aiPlanGenBtn'), aiPlanRegenBtn = $('#aiPlanRegenBtn'), aiPlanApplyBtn = $('#aiPlanApplyBtn');
  const aiPlanResult = $('#aiPlanResult'), aiPlanOutput = $('#aiPlanOutput');
  let lastAiPlanCfg=null;
  const autoDays=()=>[...aiPlanDrawer.querySelectorAll('[data-avail][aria-pressed="true"]')].map(b=>Number(b.dataset.avail));
  function showDays(days){
    aiPlanDrawer.querySelectorAll('[data-avail]').forEach(b=>b.setAttribute('aria-pressed',days.includes(+b.dataset.avail)));
    $('#apDays').value=String(days.length);
  }
  function requestedPlan(variant=0){
    return {mode:$('#apMode').value,goal:$('#apGoal').value,lvl:+$('#apLvl').value,
      mins:+$('#apMins').value,days:autoDays(),gear:$('#apGear').value,variant,increase:false};
  }
  function updateAiPlanMeta(){
    const p=requestedPlan();
    $('#apGear').closest('label').hidden=p.mode==='gym';
    $('#aiPlanPreview').textContent=p.days.map(i=>FIT.planner.dayNames[i]).join(' · ')+' — '+FIT.planner.structure(p);
    aiPlanResult.hidden=true;lastAiPlanCfg=null;
  }
  function setAiPlanOpen(open){
    aiPlanDrawer.hidden=!open;
    aiPlanBtn.setAttribute('aria-expanded',String(open));
    if(open){
      const p=FIT.planner.normalize(S.plan);
      for(const k of ['mode','goal','lvl','mins','gear']) $('#ap'+k[0].toUpperCase()+k.slice(1)).value=String(p[k]);
      showDays(p.days); updateAiPlanMeta();
    }
  }
  aiPlanBtn.onclick=()=>window.dkSetup?window.dkSetup():setAiPlanOpen(aiPlanDrawer.hidden);
  aiPlanClose.onclick=()=>setAiPlanOpen(false);
  aiPlanDrawer.addEventListener('change',ev=>{
    if(ev.target.id==='apDays') showDays(FIT.planner.presets[+ev.target.value]);
    if(ev.target.matches('select')) updateAiPlanMeta();
  });
  $('#apAvail').onclick=ev=>{
    const btn=ev.target.closest('[data-avail]');if(!btn)return;
    const d=+btn.dataset.avail, days=autoDays(), next=days.includes(d)?days.filter(v=>v!==d):[...days,d];
    if(!next.length||next.length>6){toast('Chọn từ 1 đến 6 ngày tập.');return;}
    showDays(next);updateAiPlanMeta();
  };
  function generate(variant){
    lastAiPlanCfg=requestedPlan(variant);
    aiPlanOutput.innerHTML=FIT.generatePlanAI(lastAiPlanCfg).html;
    aiPlanResult.hidden=false;
    aiPlanResult.scrollIntoView({block:'nearest',behavior:'smooth'});
  }
  aiPlanGenBtn.onclick=()=>generate(0);
  aiPlanRegenBtn.onclick=()=>generate(lastAiPlanCfg?.variant?0:1);
  aiPlanApplyBtn.onclick=()=>{
    if(!lastAiPlanCfg)return;
    FIT.applyPlan(lastAiPlanCfg);
    setAiPlanOpen(false);go('#lich-trinh',true);
    toast('Đã áp dụng đúng lịch vừa xem. Bắt đầu từ tuần 1.');
  };
  FIT.foods=FOODS;
  renderAll(); renderEnergy(); renderNutri();
  document.addEventListener('dk-new-day',()=>{renderAll();renderEnergy();renderNutri()});
  document.addEventListener('kkp:view',e=>{
    if(e.detail==='thanh-tich')renderAll();
    if(e.detail==='dong-luc'&&!$('#deck').childElementCount)deal();
  });

  /* ===== Chọn thiết bị (Máy tính / Điện thoại) khi vào web ===== */
  const DEV_KEY = 'dk_device_mode';
  const devGate = $('#deviceGate'), devBtn = $('#deviceSwitchBtn');
  function applyDevice(mode, save = true) {
    const m = mode === 'mobile' ? 'mobile' : 'desktop';
    document.documentElement.dataset.device = m;
    if (save) try { localStorage.setItem(DEV_KEY, m); } catch (e) {}
    if (devBtn) devBtn.innerHTML = m === 'mobile' ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/></svg><span class="dev-txt">Điện thoại</span>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="13" rx="1"/><path d="M7 21h10M12 17v4"/></svg><span class="dev-txt">Máy tính</span>';
    if (devGate) devGate.hidden = true;
    try { window.dispatchEvent(new Event('resize')); } catch (e) {}
  }
  const savedDev = (() => { try { return localStorage.getItem(DEV_KEY); } catch (e) { return null; } })();
  if (savedDev === 'desktop' || savedDev === 'mobile') {
    applyDevice(savedDev, false);
  } else if (devGate) {
    const isLikelyMobile = window.innerWidth < 768;
    const dOpt = $('#pickDesktopBtn'), mOpt = $('#pickMobileBtn');
    if (dOpt && mOpt) {
      dOpt.classList.toggle('rec', !isLikelyMobile);
      mOpt.classList.toggle('rec', isLikelyMobile);
    }
    applyDevice(isLikelyMobile?'mobile':'desktop',false);
  }
  if ($('#pickDesktopBtn')) $('#pickDesktopBtn').onclick = () => { applyDevice('desktop', true); toast('Đã bật giao diện Máy tính (PC).'); };
  if ($('#pickMobileBtn')) $('#pickMobileBtn').onclick = () => { applyDevice('mobile', true); toast('Đã bật giao diện Điện thoại.'); };
  if (devBtn) devBtn.onclick = () => { if (devGate) devGate.hidden = false; };
  if (devGate) devGate.addEventListener('click', e => { if (e.target === devGate) devGate.hidden = true; });

  /* ===== Liên kết đăng nhập Google (Google OAuth + Gmail nhanh) ===== */
  const GG_USER_KEY = 'dk_google_user', GG_CID_KEY = 'dk_google_client_id';
  const ggModal = $('#ggModal'), ggAuthBtn = $('#ggAuthBtn'), ggProfBtn = $('#ggProfBtn');
  function loadGgUser() {
    try {
      const u=JSON.parse(localStorage.getItem(GG_USER_KEY)||'null');
      return typeof u?.email==='string'&&u.email.trim()&&(!u.name||typeof u.name==='string')?u:null;
    }catch{return null}
  }
  function saveGgUser(u) { try { if (u) localStorage.setItem(GG_USER_KEY, JSON.stringify(u)); else localStorage.removeItem(GG_USER_KEY); } catch (e) {} }
  function decodeJwt(tok) {
    try {
      const b = tok.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const json = decodeURIComponent(atob(b).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
      return JSON.parse(json);
    } catch (e) { return null; }
  }
  function renderGgUI() {
    const u = loadGgUser();
    if (ggAuthBtn) {
      if (u) {
        const init = esc((u.name || u.email || 'U').trim().charAt(0).toUpperCase());
        const pic = (u.picture && /^https:\/\//i.test(u.picture)) ? esc(u.picture) : '';
        ggAuthBtn.innerHTML = (pic ? `<img src="${pic}" alt="">` : `<span class="gg-av-init">${init}</span>`) +
          `<span id="ggAuthLabel">${esc((u.name || u.email.split('@')[0]).slice(0, 16))}</span>`;
      } else {
        ggAuthBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20.5c1.2-4 4.2-6 8-6s6.8 2 8 6"/></svg><span id="ggAuthLabel">Đăng nhập</span>';
      }
    }
    if ($('#ggProfTitle')) $('#ggProfTitle').textContent = u ? (u.oauth?'Google · ':'Hồ sơ trên máy · ')+(u.name || u.email) : 'Hồ sơ trên máy';
    if ($('#ggProfSub')) $('#ggProfSub').textContent = u ? u.email : 'Dữ liệu tập luyện chỉ lưu trên trình duyệt này.';
    if (ggProfBtn) ggProfBtn.textContent = u ? 'Quản lý hồ sơ' : 'Tạo hồ sơ';
    if ($('#ggLoggedInBox')) $('#ggLoggedInBox').hidden = !u;
    if ($('#ggSignInBox')) $('#ggSignInBox').hidden = !!u;
    if (u) {
      if ($('#ggCurName')) $('#ggCurName').textContent = u.name || u.email;
      if ($('#ggCurEmail')) $('#ggCurEmail').textContent = u.email;
    }
  }
  let googleScript;
  async function initGoogleOAuth(cid) {
    const wrap = $('#ggOAuthWrap'), slot = $('#ggBtnSlot');
    if (!wrap || !slot) return;
    wrap.hidden=true;
    if(!cid)return;
    if(!window.google?.accounts?.id){
      wrap.hidden=false;slot.textContent='Đang tải nút đăng nhập…';
      try{
        await (googleScript ||= new Promise((resolve,reject)=>{
          const tag=document.createElement('script');
          tag.onload=resolve;tag.onerror=()=>{tag.remove();reject()};
          tag.src='https://accounts.google.com/gsi/client';document.head.append(tag);
        }));
      }catch{
        googleScript=null;
        slot.textContent='Chưa tải được Google. Bạn vẫn có thể dùng hồ sơ trên máy.';
        return;
      }
    }
    if($('#ggClientIdIn').value.trim()!==cid)return;
    try {
      google.accounts.id.initialize({
        client_id: cid,
        callback: res => {
          const p = decodeJwt(res.credential);
          if (!p) return;
          saveGgUser({ name: p.name || p.email, email: p.email, picture: p.picture || '', oauth: true });
          renderGgUI();
          if (ggModal) ggModal.hidden = true;
          toast(`Xin chào ${p.name || p.email}!`);
        }
      });
      slot.innerHTML = '';
      google.accounts.id.renderButton(slot, { theme: 'outline', size: 'large', width: Math.min(320,slot.clientWidth||260), text: 'signin_with', locale: 'vi' });
      wrap.hidden = false;
    } catch (e) { wrap.hidden = true; }
  }
  function openGgModal() {
    if (!ggModal) return;
    renderGgUI();
    const cid = (() => { try { return localStorage.getItem(GG_CID_KEY) || ''; } catch (e) { return ''; } })();
    if ($('#ggClientIdIn')) $('#ggClientIdIn').value = cid;
    if (cid) initGoogleOAuth(cid);
    ggModal.hidden = false;
  }
  if (ggAuthBtn) ggAuthBtn.onclick = openGgModal;
  if (ggProfBtn) ggProfBtn.onclick = openGgModal;
  if ($('#ggCloseBtn')) $('#ggCloseBtn').onclick = () => { if (ggModal) ggModal.hidden = true; };
  if (ggModal) ggModal.addEventListener('click', e => { if (e.target === ggModal) ggModal.hidden = true; });
  if ($('#ggQuickForm')) {
    $('#ggQuickForm').addEventListener('submit', e => {
      e.preventDefault();
      const email = ($('#ggEmailIn').value || '').trim();
      const name = ($('#ggNameIn').value || '').trim() || email.split('@')[0];
      if (!email || !email.includes('@')) return;
      saveGgUser({ name, email, picture: '', oauth: false });
      renderGgUI();
      ggModal.hidden = true;
      toast('Đã lưu hồ sơ trên trình duyệt này.');
    });
  }
  if ($('#ggSaveClientBtn')) {
    $('#ggSaveClientBtn').onclick = () => {
      const cid = ($('#ggClientIdIn').value || '').trim();
      try { if (cid) localStorage.setItem(GG_CID_KEY, cid); else localStorage.removeItem(GG_CID_KEY); } catch (e) {}
      initGoogleOAuth(cid);
      toast(cid ? 'Đã lưu Google Client ID!' : 'Đã xóa Google Client ID.');
    };
  }
  if ($('#ggSignOutBtn')) {
    $('#ggSignOutBtn').onclick = () => {
      saveGgUser(null);
      renderGgUI();
      toast('Đã đóng hồ sơ trên trình duyệt này.');
    };
  }
  renderGgUI();

  /* Phím tắt tiện dụng trên máy tính (PC): / tìm bài, Space dừng/chạy 3D, Esc đóng khung */
  window.addEventListener('keydown', e => {
    const tag = (e.target && e.target.tagName || '').toLowerCase();
    const typing = tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable);
    if (e.key === '/' && !typing) {
      e.preventDefault();
      if (location.hash !== '#luyen-tap') go('#luyen-tap', false);
      const s = $('#exSearch');
      if (s) { s.focus(); s.select(); }
    } else if (e.key === ' ' && !typing) {
      const p3 = $('#panel3d');
      if (p3 && !p3.hidden) {
        e.preventDefault();
        const pb = $('#play');
        if (pb) pb.click();
      }
    } else if (e.key === 'Escape') {
      if (FIT.closeSearch && FIT.closeSearch()) return;
      if (ggModal && !ggModal.hidden) { ggModal.hidden = true; return; }
      const cw = $('#kkpChatWin');
      if (cw && !cw.hidden) { cw.hidden = true; return; }
      const p3 = $('#panel3d');
      if (p3 && !p3.hidden) { const b = $('#close3dBtn'); if (b) b.click(); }
      const pc = $('#panelCam');
      if (pc && !pc.hidden) { const b = $('#closeCamBtn'); if (b) b.click(); }
    }
  });

  try { history.scrollRestoration = 'manual'; } catch (e) {}
  // Resolve local 3D links against the active exercise library.
  const requested = location.hash === '#pullup' ? 'pullup' : location.hash.match(/^#3d-([a-z0-9_]+)$/)?.[1];
  const preview = requested && FIT.EX?.some(ex => ex.id === requested && !ex.guideOnly);
  go(preview ? '#luyen-tap' : location.hash || '#tong-quan', false);
  window.addEventListener('load', () => {
    if (preview) FIT.open3d(requested);
    else go(location.hash || '#tong-quan', false);
  });
})();

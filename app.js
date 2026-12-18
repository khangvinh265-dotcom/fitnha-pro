/* KKP Fitness — Điều phối Thư viện 3D, Bản đồ cơ, BMI, Lịch tập 4 tuần, Trình chạy buổi tập & Hệ thống Luxe v5 */
(() => {
  const { MUS, MUS_INFO, EX, AI_PATTERNS } = window.FITNHA_DATA;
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
    done: {}, aiHist: [], ex: 'squat', libMode: 'all', filt: 'all', search: '', selMuscle: 'chest', snd: true, theme: ''
  };
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || localStorage.getItem('fitnha.v2') || 'null');
    if (o && typeof o === 'object') {
      for (const k of ['prof', 'plan', 'done']) if (o[k] && typeof o[k] === 'object') Object.assign(S[k], o[k]);
      if (Array.isArray(o.aiHist)) S.aiHist = o.aiHist.slice(0, 8);
      if (EXM[o.ex]) S.ex = o.ex;
      if (['all', 'beginner', 'calisthenics', 'gym'].includes(o.libMode)) S.libMode = o.libMode;
      if (typeof o.filt === 'string') S.filt = o.filt;
      if (MUS[o.selMuscle]) S.selMuscle = o.selMuscle;
      if (typeof o.snd === 'boolean') S.snd = o.snd;
      if (typeof o.theme === 'string') S.theme = o.theme;
    }
  } catch (e) {}
  if (!Array.isArray(S.plan.days) || !S.plan.days.length) S.plan.days = [0, 2, 4];
  S.plan.days = [...new Set(S.plan.days.map(Number).filter(d => d >= 0 && d < 7))].slice(0, 6);
  if (!['calisthenics', 'gym', 'hybrid'].includes(S.plan.mode)) S.plan.mode = 'calisthenics';
  if (!S.plan.swaps || typeof S.plan.swaps !== 'object') S.plan.swaps = {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  if (S.theme) document.documentElement.setAttribute('data-theme', S.theme);
  $('#themeBtn').onclick = () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next); S.theme = next; save();
  };

  let tT = 0;
  function toast(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(tT); tT = setTimeout(() => { t.hidden = true; }, 3200); }

  const E = window.createMannequin3D({ MUS, EXM });
  const AI = window.createAICoach({ EX, EXM, AI_PATTERNS, S, save, E, toast });
  window.fitnha = { E, AI, S, EX };

  const setViewBtns = v => $$('#vw [data-v]').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === v));
  E.onView = setViewBtns;
  E.onMuscleClick = k => {
    S.filt = k; save(); renderFilters(); renderCards();
    const l = exList(); if (l.length && !l.some(x => x.id === S.ex)) pick(l[0].id);
    toast(`Đã lọc các bài tập cho nhóm cơ ${MUS[k]}.`);
  };

  /* Bật / tắt theo yêu cầu: Mô hình 3D & Camera AI (ẩn mặc định) */
  let is3dOpen = false, isCamOpen = false;
  function set3dOpen(open) {
    is3dOpen = !!open;
    const panel = $('#panel3d'), btn = $('#toggle3dBtn');
    if (panel) panel.hidden = !is3dOpen;
    if (btn) {
      btn.setAttribute('aria-expanded', is3dOpen);
      btn.textContent = is3dOpen ? 'Thu gọn mô hình 3D' : 'Xem mô hình 3D mẫu';
    }
    if (E.ok && !PL.on) {
      E.suspend(!is3dOpen);
      if (is3dOpen) {
        requestAnimationFrame(() => {
          E.resize && E.resize();
          E.setEx(S.ex, { snap: true });
          setViewBtns('def');
        });
        panel && panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }
  function setCamOpen(open) {
    isCamOpen = !!open;
    const panel = $('#panelCam'), btn = $('#toggleCamBtn');
    if (panel) panel.hidden = !isCamOpen;
    if (btn) {
      btn.setAttribute('aria-expanded', isCamOpen);
      btn.textContent = isCamOpen ? 'Đóng camera chỉnh form' : 'Quét camera chỉnh form';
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

  /* Export hành động nhanh cho Chatbot PT AI */
  Object.assign(window.fitnha, {
    open3d(id) {
      if (id && EXM[id]) { S.libMode = 'all'; S.filt = 'all'; renderLibMode(); renderFilters(); pick(id, true); }
      else $('#bai-tap').scrollIntoView({ behavior: 'smooth' });
      set3dOpen(true);
    },
    openCam(id) {
      if (id && EXM[id]) { S.libMode = 'all'; S.filt = 'all'; renderLibMode(); renderFilters(); pick(id, true); }
      else $('#bai-tap').scrollIntoView({ behavior: 'smooth' });
      setCamOpen(true);
    },
    filterMode(m) {
      S.libMode = m; S.filt = 'all'; save(); renderLibMode(); renderFilters(); renderCards();
      const l = exList(); if (l.length) pick(l[0].id, true);
    },
    filterMuscle(mk) {
      S.libMode = 'all'; S.filt = mk; save(); renderLibMode(); renderFilters(); renderCards();
      const l = exList(); if (l.length) pick(l[0].id, true);
    }
  });

  /* Nút đổi chất liệu 3D (Sứ Titan / Đồng KKP / Carbon) */
  const SKIN_ORDER = [['porcelain', 'Sứ Titan'], ['bronze', 'Đồng KKP'], ['carbon', 'Carbon']];
  let skinIx = 0;
  const skinBtn = $('#skinBtn');
  if (skinBtn) {
    skinBtn.onclick = () => {
      skinIx = (skinIx + 1) % SKIN_ORDER.length;
      const [k, lbl] = SKIN_ORDER[skinIx];
      E.setSkin && E.setSkin(k);
      skinBtn.textContent = lbl;
    };
  }

  const used = new Set(EX.flatMap(e => [...e.pri, ...e.sec]));
  const FILT = [['all', 'Tất cả'], ['cardio', 'Cardio'], ...Object.keys(MUS).filter(k => used.has(k)).map(k => [k, MUS[k]])];
  if (!FILT.some(f => f[0] === S.filt)) S.filt = 'all';
  $('#cntAll').textContent = EX.length;
  if ($('#cntBeg')) $('#cntBeg').textContent = EX.filter(e => e.lvl === 1).length;
  $('#cntCali').textContent = EX.filter(e => e.mode === 'calisthenics').length;
  $('#cntGym').textContent = EX.filter(e => e.mode === 'gym').length;

  function exList() {
    let list = EX;
    if (S.libMode === 'beginner') list = list.filter(e => e.lvl === 1);
    else if (S.libMode !== 'all') list = list.filter(e => e.mode === S.libMode);
    if (S.filt === 'cardio') list = list.filter(e => e.cat.startsWith('Cardio'));
    else if (S.filt !== 'all') list = list.filter(e => e.pri.includes(S.filt) || e.sec.includes(S.filt)).sort((a, b) => b.pri.includes(S.filt) - a.pri.includes(S.filt));
    if (S.search.trim()) {
      const q = S.search.trim().toLowerCase();
      list = list.filter(e => e.name.toLowerCase().includes(q) || e.en.toLowerCase().includes(q) || e.cat.toLowerCase().includes(q) || e.equip.toLowerCase().includes(q) || e.pri.some(k => MUS[k].toLowerCase().includes(q)));
    }
    return list;
  }
  function renderLibMode() { $$('#libModeSeg [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === S.libMode)); }
  function renderFilters() { $('#fl').innerHTML = FILT.map(([k, n]) => `<button class="chip" data-f="${k}" aria-pressed="${S.filt === k}">${n}</button>`).join(''); }
  function renderCards() {
    const list = exList();
    if ($('#cardsCount')) $('#cardsCount').textContent = `Hiển thị ${list.length} / ${EX.length} bài tập`;
    if (!list.length) { $('#cards').innerHTML = '<p style="margin:8px 0;color:var(--mut);font-size:14px">Không tìm thấy bài tập khớp bộ lọc.</p>'; return; }
    $('#cards').innerHTML = list.map(e => `<button class="card" data-id="${e.id}" aria-pressed="${e.id === S.ex}"><div class="tag-row"><span class="m-pill ${e.mode}">${e.mode === 'gym' ? 'Gym' : 'Cali'}</span>${e.lvl === 1 ? '<span class="m-pill beg">Dễ</span>' : ''}</div><b>${e.name}</b><span>${e.cat} · ${DIFF[e.lvl]}</span><i>${e.pri.map(k => MUS[k]).join(', ')}</i></button>`).join('');
  }
  const cardsLayoutBtn = $('#cardsLayoutBtn');
  if (cardsLayoutBtn) {
    cardsLayoutBtn.onclick = () => {
      const grid = $('#cards').classList.toggle('grid-mode');
      cardsLayoutBtn.setAttribute('aria-pressed', grid);
      cardsLayoutBtn.textContent = grid ? 'Xem cuộn ngang' : 'Xem dạng lưới';
    };
  }
  function renderInfo() {
    const e = EXM[S.ex];
    $('#iModePill').textContent = e.mode === 'gym' ? 'GYM' : 'CALISTHENICS';
    $('#iModePill').className = 'm-pill ' + e.mode;
    if ($('#iBegPill')) $('#iBegPill').hidden = e.lvl !== 1;
    $('#iMeta').textContent = `${e.cat} · ${DIFF[e.lvl]} · ${e.equip}`;
    $('#iTempo').textContent = `Tempo: ${e.tempo}`;
    $('#iName').textContent = e.name; $('#iEn').textContent = e.en;
    if ($('#p3dTitle')) $('#p3dTitle').textContent = e.name;
    if ($('#pCamTitle')) $('#pCamTitle').textContent = e.name;
    $('#iMus').innerHTML = e.pri.map(k => `<button type="button" class="mc p" data-mk="${k}">${MUS[k]}<small>chính</small></button>`).join('') + e.sec.map(k => `<button type="button" class="mc" data-mk="${k}">${MUS[k]}<small>phụ</small></button>`).join('');
    $('#iChecks').innerHTML = [['Đầu & Cổ', e.checks.head], ['Vai & Lưng', e.checks.torso], ['Hông & Core', e.checks.hip], ['Tay / Chân trụ', e.checks.base]].map(([t, v]) => `<div class="check-item"><b>${t}</b><span>${v}</span></div>`).join('');
    $('#iSteps').innerHTML = e.steps.map(s => `<li>${s}</li>`).join('');
    $('#iErr').innerHTML = e.err.map(o => `<div class="err-card"><b>✕ ${o.e}</b><span>→ <b>Cách sửa:</b> ${o.f}</span></div>`).join('');
    $('#iBr').textContent = e.breath;
    $('#iDose').innerHTML = LV.map((l, i) => `<div><span>${l}</span><b>${e.dose[i]}</b></div>`).join('');
    $('#iEasy').textContent = e.easy; $('#iHard').textContent = e.hard;
  }
  function pick(id, scroll) {
    if (!EXM[id]) return;
    S.ex = id; save(); renderCards(); renderInfo();
    if (E.ok && !PL.on && is3dOpen) { E.setEx(id); setViewBtns('def'); }
    if (isCamOpen && !AI.isRunning()) AI.setEx(id);
    if (scroll) $('#bai-tap').scrollIntoView({ behavior: 'smooth' });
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
    if (!ltHead.contains(e.target) && !($('#exSearch').value || '').trim()) {
      setSearchOpen(false);
    }
  });

  $('#libModeSeg').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; S.libMode = b.dataset.m; save(); renderLibMode(); renderCards(); const l = exList(); if (l.length && !l.some(x => x.id === S.ex)) pick(l[0].id); });
  $('#exSearch').addEventListener('input', e => { S.search = e.target.value; renderCards(); setSearchOpen(true); });
  $('#fl').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; S.filt = b.dataset.f; save(); renderFilters(); renderCards(); const l = exList(); if (l.length && !l.some(x => x.id === S.ex)) pick(l[0].id); });
  $('#cards').addEventListener('click', e => {
    const b = e.target.closest('[data-id]');
    if (!b) return;
    pick(b.dataset.id);
    if (document.documentElement.dataset.device !== 'mobile' && window.innerWidth >= 1024) {
      setSearchOpen(false);
    }
  });
  $('#iMus').addEventListener('click', e => {
    const b = e.target.closest('[data-mk]'); if (!b) return;
    S.filt = b.dataset.mk; save(); renderFilters(); renderCards();
    toast(`Đã lọc các bài tập cho ${MUS[b.dataset.mk]}.`);
  });
  $('#vw').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; E.view && E.view(b.dataset.v); setViewBtns(b.dataset.v); });
  $('#zin').onclick = () => E.zoom && E.zoom(0.85);
  $('#zout').onclick = () => E.zoom && E.zoom(1.18);
  let libPlay = true, libSpd = 1;
  $('#play').onclick = () => { libPlay = !libPlay; E.play && E.play(libPlay); $('#play').textContent = libPlay ? 'Tạm dừng' : 'Phát'; };
  $('#spd').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; libSpd = +b.dataset.s; E.speed && E.speed(libSpd); $$('#spd [data-s]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#lab').onclick = () => { const on = $('#lab').getAttribute('aria-pressed') !== 'true'; $('#lab').setAttribute('aria-pressed', on); E.labels && E.labels(on); };

  const CUT = { asia: [[18.5, 'Thiếu cân', '#8FAFC0'], [23, 'Bình thường', '#2F7A62'], [25, 'Thừa cân', '#C8A45D'], [30, 'Béo phì độ I', '#C2763F'], [99, 'Béo phì độ II', '#963A2C']], who: [[18.5, 'Thiếu cân', '#8FAFC0'], [25, 'Bình thường', '#2F7A62'], [30, 'Thừa cân', '#C8A45D'], [35, 'Béo phì độ I', '#C2763F'], [99, 'Béo phì độ II trở lên', '#963A2C']] };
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
    $('#kf').innerHTML = [[`${nf(wl, 1)}–${nf(wh, 1)}`, 'kg', 'Cân nặng hợp lý'], [nf(r10(bmr)), 'kcal', 'BMR lúc nghỉ'], [nf(r10(tdee)), 'kcal', 'TDEE mỗi ngày'], [nf(cut), 'kcal', 'Ăn để giảm mỡ'], [nf(gain), 'kcal', 'Ăn để tăng cơ'], [`${nf(p.w * 1.4)}–${nf(p.w * 1.8)}`, 'g', 'Đạm mỗi ngày'], [`${nf(p.w * 0.035, 1)}`, 'lít', 'Nước mỗi ngày']].map(x => `<div><b>${x[0]}<small>${x[1]}</small></b><span>${x[2]}</span></div>`).join('');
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

  const now = new Date(), dow = (now.getDay() + 6) % 7, mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dow);
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const WKEY = ymd(mon); if (!/^\d{4}-\d\d-\d\d$/.test(S.plan.start || '')) S.plan.start = WKEY;
  const pw = () => { const [y, m, d] = S.plan.start.split('-').map(Number); return ((Math.round((mon - new Date(y, m - 1, d)) / 864e5 / 7) % 4) + 4) % 4; };
  let viewW = pw();
  const DS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  const SPLITS = {
    calisthenics: {
      FA: ['Full Body Calisthenics A', ['squat', 'pushup', 'pullup', 'bridge', 'plank', 'jack']],
      FB: ['Full Body Calisthenics B', ['lunge', 'pike_pushup', 'chinup', 'superman', 'side_plank', 'climber']],
      CORE: ['Bụng & Cardio (Core)', ['plank', 'side_plank', 'crunch', 'dead_bug', 'climber', 'jack']],
      UPPER: ['Upper Body (Thân trên)', ['pushup', 'pullup', 'pike_pushup', 'chinup', 'dips', 'plank']],
      LOWER: ['Lower Body (Thân dưới)', ['squat', 'bulgarian_split', 'lunge', 'bridge', 'calf', 'knees']],
      PUSH: ['Push (Ngực · Vai · Tay sau)', ['pushup', 'dips', 'pike_pushup', 'diamond_pushup', 'dip', 'plank']],
      PULL: ['Pull (Lưng · Tay trước · Core)', ['pullup', 'chinup', 'superman', 'birddog', 'hanging_leg_raise', 'crunch']],
      LEGS: ['Legs (Thân dưới & Bùng nổ)', ['squat', 'bulgarian_split', 'lunge', 'bridge', 'calf', 'knees']]
    },
    gym: {
      FA: ['Full Body Gym A', ['barbell_squat', 'bench_press', 'lat_pulldown', 'ohp', 'rdl', 'plank']],
      FB: ['Full Body Gym B', ['deadlift', 'incline_db_press', 'barbell_row', 'lateral_raise', 'bicep_curl', 'tricep_pushdown']],
      CORE: ['Bụng & Cardio (Core)', ['hanging_leg_raise', 'plank', 'side_plank', 'crunch', 'climber', 'step_jack']],
      UPPER: ['Upper Body (Thân trên)', ['bench_press', 'lat_pulldown', 'incline_db_press', 'barbell_row', 'lateral_raise', 'bicep_curl']],
      LOWER: ['Lower Body (Thân dưới)', ['barbell_squat', 'rdl', 'leg_press', 'hip_thrust', 'leg_curl', 'calf_press']],
      PUSH: ['Push (Ngực · Vai · Tay sau)', ['bench_press', 'incline_db_press', 'ohp', 'lateral_raise', 'tricep_pushdown', 'plank']],
      PULL: ['Pull (Lưng · Tay trước)', ['deadlift', 'lat_pulldown', 'barbell_row', 'bicep_curl', 'hammer_curl', 'crunch']],
      LEGS: ['Legs (Đùi · Mông · Bắp chân)', ['barbell_squat', 'rdl', 'leg_press', 'hip_thrust', 'leg_extension', 'calf_press']]
    },
    hybrid: {
      FA: ['Hybrid Full Body A', ['barbell_squat', 'pushup', 'pullup', 'ohp', 'rdl', 'plank']],
      FB: ['Hybrid Full Body B', ['deadlift', 'bench_press', 'chinup', 'bulgarian_split', 'bicep_curl', 'hanging_leg_raise']],
      CORE: ['Bụng & Cardio (Core)', ['hanging_leg_raise', 'plank', 'side_plank', 'dead_bug', 'climber', 'jack']],
      UPPER: ['Hybrid Upper (Thân trên)', ['bench_press', 'pullup', 'ohp', 'barbell_row', 'dips', 'lateral_raise']],
      LOWER: ['Hybrid Lower (Thân dưới)', ['barbell_squat', 'rdl', 'hip_thrust', 'lunge', 'leg_curl', 'calf']],
      PUSH: ['Hybrid Push', ['bench_press', 'dips', 'ohp', 'lateral_raise', 'diamond_pushup', 'tricep_pushdown']],
      PULL: ['Hybrid Pull', ['pullup', 'barbell_row', 'lat_pulldown', 'bicep_curl', 'superman', 'hanging_leg_raise']],
      LEGS: ['Hybrid Legs', ['barbell_squat', 'rdl', 'hip_thrust', 'lunge', 'calf', 'side_plank']]
    }
  };
  const ORD = {
    1: ['FA'],
    2: ['FA', 'FB'],
    3: ['FA', 'CORE', 'FB'],
    4: ['UPPER', 'LOWER', 'UPPER', 'LOWER'],
    5: ['PUSH', 'PULL', 'LEGS', 'UPPER', 'LOWER'],
    6: ['PUSH', 'PULL', 'LEGS', 'PUSH', 'PULL', 'LEGS']
  };
  const SPLIT_GUIDE = {
    1: 'Full Body',
    2: 'Full Body · Full Body',
    3: 'Full Body · Bụng, Cardio · Full Body',
    4: 'Upper · Lower · Upper · Lower',
    5: 'Push · Pull · Legs · Upper · Lower',
    6: 'Push · Pull · Legs · Rest · Push · Pull · Legs'
  };
  window.fitnha = window.fitnha || {};
  window.fitnha.SPLIT_GUIDE = SPLIT_GUIDE;
  const GOAL = { fat: { n: 'Giảm mỡ', style: 'circ', rpe: [7, 8, 8, 6], rest: [20, 15, 15] }, mus: { n: 'Tăng cơ, chuẩn form', style: 'sets', rpe: [7, 8, 9, 6] }, end: { n: 'Sức bền', style: 'circ', rpe: [6, 7, 7, 5], rest: [30, 20, 20] } };
  const WK = [['Tuần 1', 'Học form & làm quen'], ['Tuần 2', 'Tăng dần tải'], ['Tuần 3', 'Cao điểm'], ['Tuần 4', 'Giảm tải phục hồi']];
  const WARM = [['stand', 50, 'Xoay khớp toàn thân', 'Xoay cổ, vai, khuỷu, hông, gối, cổ chân 5–8 vòng mỗi khớp.'], ['jack', 40, 'Làm nóng nhịp tim', 'Jumping jack nhẹ (hoặc bước sang ngang không nhảy).'], ['squat', 40, 'Squat không tạ khởi động', 'Hạ chậm biên độ vừa phải để mở khớp hông – gối.'], ['birddog', 40, 'Kích hoạt Core & Lưng', 'Bird dog chậm, siết nhẹ cơ bụng bảo vệ cột sống.']];
  const COOL = ['Giãn cơ ngực ở khung cửa: 30 giây mỗi bên.', 'Giãn đùi trước đứng vịn tường: 30 giây mỗi chân.', 'Giãn đùi sau ngồi gập người: 30 giây.', 'Tư thế em bé (Child Pose) giãn lưng xô: 45 giây.', 'Giãn bắp chân chống tường: 30 giây mỗi chân.'];
  const UNDO = [];
  const rpeOf = i => Math.max(4, GOAL[S.plan.goal].rpe[i] - (S.plan.lvl === 0 ? 1 : 0));
  const sortedDays = () => [...S.plan.days].sort((a, b) => a - b);

  function sessIds(type, j) { const P = S.plan, sp = SPLITS[P.mode] || SPLITS.calisthenics; return [...(sp[type] || sp.FA)[1]].map((id, i) => EXM[P.swaps[`${j}.${i}`]] ? P.swaps[`${j}.${i}`] : id); }
  function makeSess(type, j, w) {
    const P = S.plan, g = GOAL[P.goal], L = P.lvl, sp = SPLITS[P.mode] || SPLITS.calisthenics, ids = sessIds(type, j);
    const cool = P.mins <= 20 ? 2 : 3, warmN = P.mins <= 20 ? 3 : 4, warmS = WARM.slice(0, warmN).reduce((a, x) => a + x[1] + 10, 0), main = P.mins * 60 - cool * 60 - warmS;
    const s = { type, title: (sp[type] || sp.FA)[0], style: P.mode === 'gym' ? 'sets' : g.style, rpe: rpeOf(w), cool };
    if (s.style === 'sets') {
      const sets0 = [3, 3, 4][L] - (w === 3 ? 1 : 0), f = [1, 1.12, 1.25, 0.8][w], rest = [60, 75, 90][L];
      const mk = id => { const e = EXM[id], st = e.kind === 'time' ? 5 : 1; return { id, kind: e.kind, side: !!e.side, v: Math.max(st, Math.round(e.base[L] * f / st) * st) }; };
      const dur = (it, n) => n * ((it.kind === 'time' ? it.v : it.v * 3.5) * (it.side ? 2 : 1) + rest) + 20;
      let k = Math.min(ids.length, 6), n = sets0;
      while (ids.slice(0, k).map(mk).reduce((a, it) => a + dur(it, n), 0) > main && (k > 3 || n > 2)) { if (k > 4) k--; else if (n > 2) n--; else k--; }
      s.items = ids.slice(0, k).map(id => ({ ...mk(id), sets: n, rest }));
    } else {
      const W = [30, 40, 45][L] + [0, 5, 10, 0][w], Rr = (g.rest || [20, 15, 15])[L], RR = 60; let k = Math.min(ids.length, 6);
      const rnd = () => Math.floor((main + RR) / (k * (W + Rr) - Rr + RR));
      let rounds = rnd(); while (rounds < 2 && k > 4) { k--; rounds = rnd(); }
      rounds = Math.max(1, Math.min(5, rounds) - (w === 3 ? 1 : 0));
      s.items = ids.slice(0, k).map(id => ({ id, kind: 'time', v: W })); s.meta = { rounds, W, R: Rr, RR };
    }
    s.steps = buildSteps(s, warmN);
    const secs = s.steps.reduce((a, x) => a + (x.secs || x.reps * 3.5 * (EXM[x.id] && EXM[x.id].side ? 2 : 1)), 0);
    s.mins = Math.round(secs / 60 + cool);
    s.kcal = Math.round((s.steps.reduce((a, x) => a + x.met * (x.secs || x.reps * 3.5 * (EXM[x.id] && EXM[x.id].side ? 2 : 1)), 0) + 2.3 * cool * 60) * kg() / 3600);
    return s;
  }
  function buildSteps(s, warmN) {
    const st = [];
    WARM.slice(0, warmN).forEach((x, i) => { st.push({ ph: 'warm', id: x[0], secs: x[1], name: x[2], note: x[3], met: 4 }); st.push({ ph: 'rest', secs: i < warmN - 1 ? 10 : 20, met: 2, note: i < warmN - 1 ? 'Nghỉ ngắn' : 'Chuẩn bị vào bài chính' }); });
    if (s.style === 'sets') {
      s.items.forEach((it, i) => { for (let k = 1; k <= it.sets; k++) { const e = EXM[it.id]; st.push(it.kind === 'time' ? { ph: 'work', id: it.id, secs: it.v, set: k, of: it.sets, met: e.met } : { ph: 'work', id: it.id, reps: it.v, loops: it.v * (it.side ? 2 : 1), set: k, of: it.sets, met: e.met }); if (!(i === s.items.length - 1 && k === it.sets)) st.push({ ph: 'rest', secs: it.rest, met: 2 }); } });
    } else {
      const m = s.meta; for (let r = 1; r <= m.rounds; r++) { s.items.forEach((it, i) => { st.push({ ph: 'work', id: it.id, secs: m.W, round: r, of: m.rounds, met: EXM[it.id].met * 1.15 }); if (i < s.items.length - 1) st.push({ ph: 'rest', secs: m.R, met: 2 }); }); if (r < m.rounds) st.push({ ph: 'rest', secs: m.RR, met: 2, note: 'Nghỉ giữa vòng' }); }
    }
    return st;
  }
  function sessFor(d, w = viewW) { const days = sortedDays(), j = days.indexOf(d); return j < 0 ? null : makeSess(ORD[days.length][j], j, w); }
  const doseStr = (it, s) => s.style === 'sets' ? `${it.sets} × ${it.v}${it.kind === 'time' ? ' giây' : ''}${it.side ? ' mỗi bên' : ''}` : `${s.meta.W} giây`;
  const SWAP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function renderPlan() {
    const P = S.plan, days = sortedDays(), cw = pw();
    $$('#planMode [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === P.mode));
    $$('#goal [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === P.goal));
    $$('#lvl [data-v]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === P.lvl));
    $$('#mins [data-v]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === P.mins));
    $$('#days [data-v]').forEach(b => b.setAttribute('aria-pressed', days.includes(+b.dataset.v)));
    if ($('#splitLabel')) $('#splitLabel').textContent = `${days.length} buổi/tuần: ${SPLIT_GUIDE[days.length] || SPLIT_GUIDE[3]}`;
    $$('#splitPresets [data-n]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === days.length));
    const ss = days.map(d => ({ d, s: sessFor(d) })), dn = days.filter(d => S.done[WKEY + ':' + d]).length;
    $('#stDone').textContent = `${dn}/${days.length}`; $('#stBar').style.width = (days.length ? dn / days.length * 100 : 0) + '%';
    $('#stK').textContent = '~' + nf(Math.round(ss.reduce((a, x) => a + x.s.kcal, 0) / 10) * 10);
    $('#stM').textContent = nf(ss.reduce((a, x) => a + x.s.mins, 0));
    $('#ws').innerHTML = WK.map((x, i) => { const r = rpeOf(i); return `<button data-w="${i}" aria-pressed="${i === viewW}"><span>${x[0]}${i === cw ? ' · tuần này' : ''}</span><b>${x[1]}</b><i><u style="width:${r * 10}%"></u></i><small>RPE ${r}/10</small></button>`; }).join('');
    $('#rows').innerHTML = DS.map((dl, d) => {
      const dt = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + d), dd = `${dt.getDate()}/${dt.getMonth() + 1}`, x = ss.find(y => y.d === d), td = d === dow;
      const dh = `<div class="dh"><b class="dn">${dl}</b><span class="dd">${dd}</span>${td ? '<span class="tg">Hôm nay</span>' : ''}</div>`;
      if (!x) return `<div class="dr rest${td ? ' today' : ''}">${dh}<p>Nghỉ phục hồi: đi bộ 20–30 phút hoặc giãn cơ mở khớp.</p></div>`;
      const s = x.s, j = days.indexOf(d), ok = !!S.done[WKEY + ':' + d], head = s.style === 'sets' ? `Tập theo hiệp chuẩn form · nghỉ ${s.items[0].rest}s giữa hiệp` : `${s.meta.rounds} vòng: làm ${s.meta.W}s, nghỉ ${s.meta.R}s`;
      return `<div class="dr${td ? ' today' : ''}${ok ? ' done' : ''}">${dh}<div class="db"><h3>${s.title}</h3><p class="dm">Khoảng ${s.mins} phút · RPE ${s.rpe}/10 · ~${nf(s.kcal)} kcal</p><div class="ib"><i style="width:${s.rpe * 10}%"></i></div><p class="dm">${head}</p><div class="xs">${s.items.map((it, i) => `<span class="xi"><button class="xn" data-id="${it.id}"><b>${EXM[it.id].name}</b><span>${doseStr(it, s)}</span></button><button class="sw" data-k="${j}.${i}" title="Đổi sang bài tương tự">${SWAP}</button></span>`).join('')}</div></div><div class="ac"><button class="go" data-go="${d}">Bắt đầu</button><button class="ok" data-ok="${d}" aria-pressed="${ok}">${ok ? 'Đã tập' : 'Đánh dấu đã tập'}</button></div></div>`;
    }).join('');
    $('#undo').disabled = !UNDO.length;
  }

  const planSet = (k, v) => { S.plan[k] = v; S.plan.swaps = {}; UNDO.length = 0; save(); renderPlan(); };
  $('#planMode').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) planSet('mode', b.dataset.v); });
  $('#goal').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) planSet('goal', b.dataset.v); });
  $('#lvl').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) planSet('lvl', +b.dataset.v); });
  $('#mins').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) planSet('mins', +b.dataset.v); });
  const SPLIT_DAYS = { 1: [2], 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 4, 5, 6] };
  if ($('#splitPresets')) {
    $('#splitPresets').addEventListener('click', e => {
      const b = e.target.closest('[data-n]'); if (!b) return;
      const n = +b.dataset.n;
      planSet('days', SPLIT_DAYS[n] || [0, 2, 4]);
      toast(`Đã áp dụng lịch ${n} buổi/tuần: ${SPLIT_GUIDE[n]}`);
    });
  }
  $('#days').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; const d = +b.dataset.v, ds = S.plan.days; if (ds.includes(d)) { if (ds.length === 1) { toast('Cần ít nhất 1 ngày tập mỗi tuần.'); return; } planSet('days', ds.filter(x => x !== d)); } else { if (ds.length >= 6) { toast('Tối đa 6 buổi/tuần.'); return; } planSet('days', [...ds, d]); } });
  $('#ws').addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (!b) return; viewW = +b.dataset.w; renderPlan(); });
  $('#rows').addEventListener('click', e => {
    const go = e.target.closest('[data-go]'); if (go) { plOpen(+go.dataset.go); return; }
    const ok = e.target.closest('[data-ok]'); if (ok) { const k = WKEY + ':' + ok.dataset.ok; if (S.done[k]) delete S.done[k]; else S.done[k] = true; save(); renderPlan(); return; }
    const sw = e.target.closest('[data-k]'); if (sw) { swap(sw.dataset.k); return; }
    const xn = e.target.closest('.xn'); if (xn) { S.libMode = 'all'; S.filt = 'all'; renderLibMode(); renderFilters(); pick(xn.dataset.id, true); }
  });
  function swap(k) {
    const [j, i] = k.split('.').map(Number), days = sortedDays(), ids = sessIds(ORD[days.length][j], j), curId = ids[i], curE = EXM[curId];
    const pool = EX.filter(x => x.id !== curId && x.pat === curE.pat && (S.plan.mode === 'hybrid' || x.mode === S.plan.mode)).map(x => x.id);
    if (!pool.length) { toast('Chưa có bài thay thế cùng nhóm chuyển động.'); return; }
    const nx = pool.find(x => !ids.includes(x)) || pool[0]; UNDO.push({ k, prev: S.plan.swaps[k] }); S.plan.swaps[k] = nx; save(); renderPlan(); toast(`Đã đổi ${curE.name} sang ${EXM[nx].name}.`);
  }
  $('#undo').onclick = () => { const u = UNDO.pop(); if (!u) return; if (u.prev) S.plan.swaps[u.k] = u.prev; else delete S.plan.swaps[u.k]; save(); renderPlan(); toast('Đã hoàn tác.'); };
  $('#restart').onclick = () => { S.plan.start = WKEY; viewW = 0; save(); renderPlan(); toast('Chu kỳ bắt đầu lại từ tuần 1.'); };

  const PL = { on: false, st: [], i: 0, left: 0, cnt: 0, pz: false, day: -1, el: 0, kc: 0, last: 0, sess: null, fin: false, cam: true, camReady: false, camDrive: false, camOpening: false };
  let AC = null, camPref = true;
  function beep(f, d) { if (!S.snd || !AC) return; try { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.16, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + d); o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + d); } catch (e) {} }
  const mmss = s => { const v = Math.max(0, Math.ceil(s)); return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`; };
  const nameOf = st => st.name || (EXM[st.id] ? EXM[st.id].name : 'Thả lỏng');
  const plSurf = () => ({ vid: $('#plVid'), cv: $('#plCv'), box: $('#plCam') });
  function updateCamBtn() { const b = $('#plCamBtn'); b.setAttribute('aria-pressed', camPref); b.textContent = camPref ? 'Đếm bằng camera: Bật' : 'Đếm bằng camera: Tắt'; }
  function setupStepCam(st) { const sup = st && st.ph === 'work' && PL.camReady ? AI.camSupport(st.id) : null, on = !!sup && (st.reps ? sup === 'reps' : sup === 'hold'); if (on && !PL.camDrive) PL.cnt = 0; PL.camDrive = on; if (on) AI.beginSet(st.id); else AI.endSet(); }
  async function openCam() {
    if (!camPref) { PL.cam = false; renderCam(PL.st[PL.i]); return; }
    PL.cam = true; PL.camReady = false; PL.camOpening = true; renderCam(PL.st[PL.i]);
    const ok = await AI.openPlayerCam(plSurf()); if (!PL.on) return;
    PL.camOpening = false; PL.camReady = ok;
    if (!ok) { camPref = false; PL.cam = false; updateCamBtn(); toast('Không mở được camera — hiệp này sẽ đếm theo nhịp 3D.'); }
    setupStepCam(PL.st[PL.i]); renderCam(PL.st[PL.i]);
  }
  function camMsg() { const cs = AI.state(); return cs.gate === 'active' ? 'Đang đếm bằng camera — mỗi rep được tính khi bạn hoàn thành chuyển động.' : (cs.gateMsg || 'Đứng vào khung hình để bắt đầu đếm.'); }
  function renderCam(st) {
    const box = $('#plCam'), gate = $('#plGate'); box.hidden = !PL.cam; if (!PL.cam) return;
    let cls = 'idle', n = '', txt;
    if (PL.camOpening) txt = 'Đang mở camera và tải mô hình AI…';
    else if (!PL.camReady) txt = 'Camera chưa sẵn sàng — đếm theo nhịp 3D.';
    else if (!st || st.ph === 'rest') txt = 'Nghỉ — camera tạm nghỉ, sẽ bật lại ở hiệp tiếp theo.';
    else if (!PL.camDrive) txt = 'Bài này đếm theo nhịp 3D.';
    else { const cs = AI.state(); cls = cs.gate === 'active' ? 'ok' : 'warn'; if (cs.gate === 'countdown') { n = String(cs.gateN); txt = 'Giữ nguyên tư thế, bắt đầu sau…'; } else txt = cs.gateMsg || 'Đứng vào khung hình…'; }
    gate.className = 'pl-gate ' + cls; $('#plGateN').textContent = n; $('#plGateTxt').textContent = txt;
  }
  function plOpen(d) {
    const s = sessFor(d); if (!s) { toast('Hôm nay là ngày nghỉ trong lịch của bạn.'); return; }
    if (AI.isRunning()) AI.stop(false);
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.resume) AC.resume(); } catch (e) { AC = null; }
    Object.assign(PL, { on: true, st: s.steps, sess: s, day: d, i: 0, el: 0, kc: 0, pz: false, fin: false, last: performance.now(), ret: document.activeElement });
    $('#pl').hidden = false; $('#ps').hidden = false; $('#plDn').hidden = true; document.body.style.overflow = 'hidden';
    $('#plSnd').setAttribute('aria-pressed', S.snd);
    if (E.ok) { E.suspend(false); E.mount($('#plSt')); E.labels($('#lab').getAttribute('aria-pressed') === 'true'); }
    PL.cam = camPref; updateCamBtn(); go(0); $('#plNext').focus(); openCam();
  }
  function go(i) {
    PL.i = i; const st = PL.st[i]; if (!st) { finish(); return; }
    PL.cnt = 0; PL.left = st.secs || 0; setupStepCam(st);
    if (E.ok) { const id = st.ph === 'rest' ? (PL.st[i + 1] ? PL.st[i + 1].id : 'stand') : st.id; if (E.cur() !== id) E.setEx(id); E.speed(st.ph === 'rest' ? 0.6 : 1); E.play(!PL.pz); }
    if (st.ph !== 'rest') beep(880, 0.15); ui();
  }
  function ui() {
    const st = PL.st[PL.i]; if (!st) return;
    $('#plPr').style.width = (PL.i / PL.st.length * 100) + '%'; $('#plEl').textContent = mmss(PL.el);
    const nx = PL.st.slice(PL.i + 1).find(x => x.ph !== 'rest');
    if (st.ph === 'rest') {
      const n = PL.st[PL.i + 1]; $('#plPh').textContent = st.note || 'Nghỉ'; $('#plT').textContent = 'Nghỉ';
      $('#plSet').textContent = n ? `Tiếp theo: ${nameOf(n)}${n.set ? ` · hiệp ${n.set}/${n.of}` : ''}` : '';
      $('#plBig').textContent = mmss(PL.left); $('#plSub').textContent = 'Hít thở sâu, uống một ngụm nước.'; $('#plNext').textContent = 'Bỏ qua nghỉ'; $('#plAiBtn').hidden = true;
    } else {
      const e = EXM[st.id]; $('#plPh').textContent = st.ph === 'warm' ? 'Khởi động' : st.round ? `Bài chính · vòng ${st.round}/${st.of}` : 'Bài chính';
      $('#plT').textContent = nameOf(st); $('#plAiBtn').hidden = !e;
      if (st.reps) { $('#plSet').textContent = `Hiệp ${st.set}/${st.of} · ${st.reps} lần${e && e.side ? ' mỗi bên' : ''}`; $('#plBig').textContent = `${PL.cnt}/${st.loops}`; $('#plSub').textContent = e ? `Tempo ${e.tempo} · ${e.breath}` : 'Tập chậm chuẩn form.'; $('#plNext').textContent = 'Xong hiệp'; }
      else { $('#plSet').textContent = st.ph === 'warm' ? `${st.secs} giây` : `Làm liên tục ${st.secs} giây`; $('#plBig').textContent = mmss(PL.left); $('#plSub').textContent = st.ph === 'warm' ? st.note : (e ? e.breath : ''); $('#plNext').textContent = 'Bỏ qua'; }
    }
    $('#plNx').textContent = nx ? `Sau đó: ${nameOf(nx)}` : 'Bài cuối cùng, giữ chuẩn form!';
    $('#plPause').textContent = PL.pz ? 'Tiếp tục' : 'Tạm dừng';
    renderCam(st); if (PL.camDrive) $('#plSub').textContent = camMsg();
  }
  function finish() {
    PL.fin = true; PL.camDrive = false; PL.camReady = false; AI.closePlayerCam(); $('#plCam').hidden = true;
    $('#ps').hidden = true; $('#plDn').hidden = false; if (E.ok) { E.setEx('stand'); E.speed(1); E.play(true); }
    const works = PL.st.filter((x, i) => i < PL.i && x.ph === 'work').length;
    $('#plDk').innerHTML = `<div><b>${mmss(PL.el)}</b><span>thời gian</span></div><div><b>~${nf(Math.round(PL.kc + 2.3 * kg() * PL.sess.cool / 60))}</b><span>kcal ước tính</span></div><div><b>${works}</b><span>hiệp đã làm</span></div>`;
    $('#plCool').innerHTML = COOL.map(x => `<li>${x}</li>`).join(''); $('#plSave').focus();
  }
  function plClose() {
    PL.on = false; PL.camDrive = false; PL.camReady = false; PL.camOpening = false; AI.closePlayerCam(); $('#plCam').hidden = true;
    $('#pl').hidden = true; document.body.style.overflow = '';
    if (E.ok) { E.mount($('#stageHome')); E.setEx(S.ex); E.speed(libSpd); E.play(libPlay); setViewBtns('def'); E.suspend(!is3dOpen); }
    if (PL.ret && PL.ret.focus) PL.ret.focus();
  }
  setInterval(() => {
    const t = performance.now(), dt = (t - PL.last) / 1000; PL.last = t;
    if (!PL.on || PL.pz || PL.fin) return; const st = PL.st[PL.i]; if (!st) return;
    PL.el += dt; PL.kc += st.met * kg() * dt / 3600;
    if (PL.camDrive) {
      const cs = AI.state();
      if (st.reps) { if (cs.reps > PL.cnt) { PL.cnt = cs.reps; beep(520, 0.05); if (PL.cnt >= st.loops) { beep(990, 0.2); go(PL.i + 1); return; } } }
      else { PL.left = Math.max(0, st.secs - cs.holdSec); if (PL.left <= 0) { beep(990, 0.2); go(PL.i + 1); return; } }
      ui(); return;
    }
    if (st.secs) { const b = Math.ceil(PL.left); PL.left -= dt; const a = Math.ceil(PL.left); if (a !== b && a <= 3 && a > 0) beep(660, 0.1); if (PL.left <= 0) { go(PL.i + 1); return; } }
    ui();
  }, 200);
  E.onLoop = () => { if (!PL.on || PL.pz || PL.fin || PL.camDrive) return; const st = PL.st[PL.i]; if (st && st.reps) { PL.cnt++; if (PL.cnt >= st.loops) { beep(990, 0.2); go(PL.i + 1); } else { beep(520, 0.05); ui(); } } };
  $('#plNext').onclick = () => go(PL.i + 1);
  $('#plPrev').onclick = () => { let i = PL.i - 1; while (i > 0 && PL.st[i].ph === 'rest') i--; go(Math.max(0, i)); };
  $('#plPause').onclick = () => { PL.pz = !PL.pz; AI.setFrozen(PL.pz); E.ok && E.play(!PL.pz); ui(); };
  $('#plCamBtn').onclick = async () => { camPref = !camPref; PL.cam = camPref; updateCamBtn(); if (!PL.on) return; if (camPref) await openCam(); else { AI.closePlayerCam(); PL.camReady = false; PL.camDrive = false; PL.camOpening = false; AI.endSet(); renderCam(PL.st[PL.i]); } };
  $('#plAiBtn').onclick = () => { const st = PL.st[PL.i]; if (!st || !EXM[st.id]) return; plClose(); pick(st.id, true); setCamOpen(true); };
  $('#plX').onclick = plClose; $('#plClose').onclick = plClose;
  $('#plSave').onclick = () => { S.done[WKEY + ':' + PL.day] = true; save(); renderPlan(); plClose(); toast('Đã lưu buổi tập hôm nay!'); };
  $('#plSnd').onclick = () => { S.snd = !S.snd; save(); $('#plSnd').setAttribute('aria-pressed', S.snd); };
  document.addEventListener('keydown', e => { if (!PL.on) return; if (e.key === 'Escape') plClose(); else if (e.key === 'ArrowRight' && !PL.fin) go(PL.i + 1); });
  $('#today').onclick = () => { if (S.plan.days.includes(dow)) plOpen(dow); else { $('#lich').scrollIntoView({ behavior: 'smooth' }); toast('Hôm nay là ngày nghỉ trong lịch của bạn.'); } };

  renderLibMode(); renderFilters(); renderCards(); renderInfo();
  if (E.ok) { E.setEx(S.ex, { snap: true }); E.suspend(true); }
  fillProf(); renderBMI(); renderPlan();
})();

/* ==================== KKP LUXE V5 (Navigation, Points, Timer, Bronze Statue, Nutrition, Motivation, 10-Day Sim) ==================== */
(() => {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const nf = (v, d = 0) => Number(v).toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d });
  const FIT = window.fitnha || {};
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = () => ymd(new Date());
  const shift = (k, n) => { const [y, m, d] = k.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)); };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let toastT = 0;
  function toast(m) { const t = $('#toast'); if (!t) return; t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 3600); }
  function speak(msg) { try { if (!('speechSynthesis' in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(msg); u.lang = 'vi-VN'; u.rate = 1.02; speechSynthesis.speak(u); } catch (e) {} }
  const shuffle = a => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

  const VIEWS = $$('.view'); let kicked3D = false;
  function showView(id) {
    const v = document.getElementById(id); if (!v || !v.classList.contains('view')) return false;
    const changed = !v.classList.contains('on');
    VIEWS.forEach(x => x.classList.toggle('on', x === v));
    $$('.nl a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + id));
    if (changed) {
      if (id === 'luyen-tap' && FIT.E && FIT.E.ok && !kicked3D) {
        kicked3D = true;
        requestAnimationFrame(() => { try { if (FIT.E.cur()) FIT.E.setEx(FIT.E.cur(), { snap: true }); } catch (e) {} });
      }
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
    { at: 0, n: 'Khởi đầu', d: 'Bụng còn mỡ, cơ chưa lộ rõ. Mọi hành trình đều bắt đầu từ đây.' },
    { at: 1000, n: 'Làm quen', d: 'Thể lực khá lên, vai bắt đầu có khối, vòng bụng gọn đi một chút.' },
    { at: 2500, n: 'Săn chắc', d: 'Vòng eo gọn lại, ngực và cánh tay rõ đường nét hơn.' },
    { at: 4500, n: 'Định hình', d: 'Dáng chữ V xuất hiện, đường giữa bụng bắt đầu lộ ra.' },
    { at: 7000, n: 'Rõ cơ', d: 'Bốn múi trên đã hiện, đường cơ chéo hông rõ dần.' },
    { at: 10000, n: 'Sáu múi', d: 'Đủ sáu múi, cơ bắp rõ nét từ vai tới đùi. Bạn đã chạm điểm tối đa.' }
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
    const sh = [100 + S - 1, 90], sh2 = [100 + S + 1, 98], el = [100 + S + 9 + 2 * p, 150], wr = [100 + S + 12 + 2 * p, 206], thx = 100 + Math.max(Hh * 0.5 + 2, th + 1.5), ink = '#4a2c12';
    const seg = (a, b, r, ex) => { const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, len = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = -Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / Math.PI; return `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(r)}" ry="${f(len / 2 + ex)}" transform="rotate(${f(ang)} ${f(cx)} ${f(cy)})"/>`; };
    const bi = [sh2[0] + (el[0] - sh2[0]) * .45 - ua * .25, sh2[1] + (el[1] - sh2[1]) * .45];
    const half = `<ellipse cx="${f(thx)}" cy="276" rx="${f(th)}" ry="56" fill="url(#${u}s)"/><path d="M99.3,60 L${X(n)},60 C${X(n + 2)},70 ${X(S - 16)},71 ${X(S - 5)},77 C${X(S + 1)},80 ${X(S + 1)},98 ${X(C + 2)},116 C${X(C + B * .5)},132 ${X(W + B)},146 ${X(W + B * .85)},163 C${X(W + B * .6)},177 ${X(Hh + 1)},183 ${X(Hh)},197 L${X(Hh)},212 L99.3,212 Z" fill="url(#${u}s)"/><path d="M99.3,${f(118 + 3 * (1 - p))} C${X(11)},130 ${X(C - 8)},127 ${X(C - 1)},110" fill="none" stroke="${ink}" stroke-width="1.3" stroke-linecap="round" opacity="${op(.16 + .6 * p)}"/>${[0, 1, 2].map(i => `<rect x="101.7" y="${126 + i * 17}" width="${f(10.5 + 1.6 * p)}" height="14" rx="4.6" fill="#fff" fill-opacity=".2" stroke="${ink}" stroke-width=".9" opacity="${op(ss(.36 + i * .17, .78 + i * .08, p))}"/>`).join('')}<path d="M99.3,188 L${X(Hh + 1.5)},186 C${X(Hh + 3)},208 ${X(Hh + 4.5)},230 ${X(Hh + 5)},252 L${X(6)},256 L99.3,238 Z" fill="url(#${u}k)"/><path d="M99.3,186.6 L${X(Hh + 1.5)},184.6 L${X(Hh + 1.9)},190.4 L99.3,192.4 Z" fill="url(#${u}g)"/><g fill="url(#${u}s)">${seg(el, wr, fa, 8)}<circle cx="${f(el[0])}" cy="${f(el[1])}" r="${f(fa + .7)}"/>${seg(sh2, el, ua, 7)}<ellipse cx="${f(wr[0] + 1)}" cy="${f(wr[1] + 12)}" rx="5.6" ry="8.6"/><ellipse cx="${f(sh[0])}" cy="${f(sh[1])}" rx="${f(dR)}" ry="${f(dR + 3)}"/></g><ellipse cx="${f(bi[0])}" cy="${f(bi[1])}" rx="${f(ua * .5)}" ry="13" fill="#fff" opacity="${op(.06 + .2 * p)}"/>`;
    const rays = p >= .999 ? `<g class="av-rays" opacity=".55">${Array.from({ length: 18 }, (_, i) => { const a = i / 18 * Math.PI * 2; return `<line x1="${f(100 + Math.cos(a) * 72)}" y1="${f(150 + Math.sin(a) * 72)}" x2="${f(100 + Math.cos(a) * 124)}" y2="${f(150 + Math.sin(a) * 124)}" stroke="#E8D3A0" stroke-width="${i % 2 ? .6 : 1.2}"/>`; }).join('')}</g>` : '';
    const s0 = mix('#d8c6a6', '#f6dea8', p), s1 = mix('#9c7b58', '#c98f4c', p), s2 = mix('#5b4632', '#74431a', p);
    return `<svg viewBox="0 0 200 322" ${attrs} xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${u}s" gradientUnits="userSpaceOnUse" x1="45" y1="30" x2="150" y2="320"><stop offset="0" stop-color="${s0}"/><stop offset=".42" stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></linearGradient><linearGradient id="${u}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2a25"/><stop offset="1" stop-color="#0a120f"/></linearGradient><linearGradient id="${u}g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E8D3A0"/><stop offset="1" stop-color="#9C7A35"/></linearGradient><radialGradient id="${u}a"><stop offset="0" stop-color="#E8D3A0" stop-opacity=".7"/><stop offset="1" stop-color="#C8A45D" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="150" r="118" fill="url(#${u}a)" opacity="${op(.12 + .88 * ss(.88, 1, p))}"/>${rays}<path d="M${f(100 - n)},47 L${f(100 + n)},47 L${f(100 + n + 1)},64 L${f(100 - n - 1)},64 Z" fill="url(#${u}s)"/><g>${half}</g><g transform="matrix(-1 0 0 1 200 0)">${half}</g><ellipse cx="100" cy="34" rx="15.5" ry="19" fill="url(#${u}s)"/><path d="M84.4,33 C84.6,17 94,12.5 100,12.5 C106,12.5 115.4,17 115.6,33 C112.5,25 107,22 100,22 C93,22 87.5,25 84.4,33 Z" fill="#241a10"/></svg>`;
  }
  function medalSVG(p) {
    p = clamp(p, 0, 1); const u = 'kmd' + (++UID), R = 148, CIRC = 2 * Math.PI * R, f = v => v.toFixed(1);
    let ticks = ''; for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2 - Math.PI / 2, major = i % 5 === 0, r1 = major ? 127 : 132, r2 = 139; ticks += `<line x1="${f(160 + Math.cos(a) * r1)}" y1="${f(160 + Math.sin(a) * r1)}" x2="${f(160 + Math.cos(a) * r2)}" y2="${f(160 + Math.sin(a) * r2)}" stroke="${i / 60 < p ? '#E8D3A0' : 'rgba(238,240,234,.26)'}" stroke-width="${major ? 1.8 : .9}"/>`; }
    const av = avatarSVG(p, 'x="82" y="44" width="156" height="252"');
    return `<svg viewBox="0 0 320 320" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><radialGradient id="${u}d" cx=".5" cy=".38" r=".62"><stop offset="0" stop-color="#235C4F"/><stop offset="1" stop-color="#091C17"/></radialGradient><linearGradient id="${u}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8D3A0"/><stop offset=".5" stop-color="#C8A45D"/><stop offset="1" stop-color="#9C7A35"/></linearGradient><clipPath id="${u}c"><circle cx="160" cy="160" r="122"/></clipPath></defs><circle cx="160" cy="160" r="157" fill="none" stroke="#9C7A35" stroke-width="1"/><circle cx="160" cy="160" r="${R}" fill="none" stroke="rgba(238,240,234,.12)" stroke-width="4"/><circle cx="160" cy="160" r="${R}" fill="none" stroke="url(#${u}r)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${f(CIRC)}" stroke-dashoffset="${f(CIRC * (1 - p))}" transform="rotate(-90 160 160)"/>${ticks}<circle cx="160" cy="160" r="122" fill="url(#${u}d)"/><g clip-path="url(#${u}c)">${av}</g><circle cx="160" cy="160" r="122" fill="none" stroke="rgba(200,164,93,.5)" stroke-width="1"/></svg>`;
  }
  function ringMini(p) { const C = 2 * Math.PI * 14; return `<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="17" fill="#12352E"/><circle cx="18" cy="18" r="14" fill="none" stroke="rgba(238,240,234,.18)" stroke-width="3"/><circle cx="18" cy="18" r="14" fill="none" stroke="#C8A45D" stroke-width="3" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - p)).toFixed(1)}" transform="rotate(-90 18 18)"/><circle cx="18" cy="18" r="3" fill="#E8D3A0"/></svg>`; }

  function renderAll() {
    const t = P.total, p = t / MAX, si = stageIx(t), st = STAGES[si], nx = STAGES[si + 1], td = P.train[today()] || 0, sk = streak();
    if ($('#navPts')) { $('#navPts').textContent = nf(t); $('#navRing').innerHTML = ringMini(p); }
    $('#homeMedal').innerHTML = medalSVG(p); $('#homeStage').textContent = `Cấp ${si + 1} · ${st.n}`; $('#homePts').textContent = nf(t); $('#homeToday').textContent = nf(td); $('#homeStreak').textContent = sk; $('#homeNext').textContent = nx ? nf(nx.at - t) : '0';
    $('#prMedal').innerHTML = medalSVG(p); $('#prStage').textContent = st.n; $('#prSub').textContent = nx ? `${st.d} Còn ${nf(nx.at - t)} điểm nữa để lên cấp “${nx.n}”.` : st.d;
    $('#prFill').style.width = (p * 100) + '%'; $('#prTrack').querySelectorAll('u').forEach(x => x.remove());
    STAGES.slice(1, -1).forEach(s => { const u = document.createElement('u'); u.style.left = (s.at / MAX * 100) + '%'; $('#prTrack').appendChild(u); });
    $('#prTicks').innerHTML = STAGES.map((s, i) => `<span class="${t >= s.at ? 'got' : ''}" style="left:${s.at / MAX * 100}%">${i ? '<em>' + s.n + '</em>' + nf(s.at) : '0'}</span>`).join('');
    $('#prTotal').textContent = nf(t); $('#prToday').textContent = nf(td); $('#prStreak').textContent = sk; $('#prMins').textContent = nf(P.mins);
    const tk = today();
    $('#prDays').innerHTML = Array.from({ length: 10 }, (_, i) => { const k = shift(tk, i - 9), v = P.train[k] || 0, [, m, d] = k.split('-'); return `<div class="d10${v ? ' on' : ''}${k === tk ? ' today' : ''}">${+d}/${+m}<b>${v ? nf(v) : '–'}</b></div>`; }).join('');
    $('#prLog').innerHTML = P.log.length ? P.log.slice(0, 30).map(l => { const d = new Date(l.ts); return `<li><span>${esc(l.reason)}${l.min ? ` · ${l.min} phút` : ''}</span><small>${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}, ${d.getDate()}/${d.getMonth() + 1}</small><b>+${nf(l.pts)}</b></li>`; }).join('') : '<li><span class="empty">Chưa có điểm nào.</span></li>';
    $('#prStages').innerHTML = STAGES.map((s, i) => `<div class="stg${t >= s.at ? ' got' : ''}${i === si ? ' cur' : ''}"><div class="av">${avatarSVG(s.at / MAX)}</div><b>${s.n}</b><small>${i === si ? 'Bạn đang ở đây' : nf(s.at) + ' điểm'}</small></div>`).join('');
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
    const f = v => v.toFixed(1);
    let s = `<defs><linearGradient id="tmG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8D3A0"/><stop offset="1" stop-color="#9C7A35"/></linearGradient></defs><circle cx="160" cy="160" r="153" fill="none" stroke="rgba(238,240,234,.1)" stroke-width="3"/><circle id="tmArc" cx="160" cy="160" r="153" fill="none" stroke="url(#tmG)" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="${f(2 * Math.PI * 153)}" stroke-dashoffset="${f(2 * Math.PI * 153)}" transform="rotate(-90 160 160)"/>`;
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2 - Math.PI / 2, major = i % 5 === 0, r1 = major ? 128 : 134, r2 = 142; s += `<line class="tk" x1="${f(160 + Math.cos(a) * r1)}" y1="${f(160 + Math.sin(a) * r1)}" x2="${f(160 + Math.cos(a) * r2)}" y2="${f(160 + Math.sin(a) * r2)}" stroke="rgba(238,240,234,.28)" stroke-width="${major ? 2 : 1}"/>`; if (major) s += `<text x="${f(160 + Math.cos(a) * 114)}" y="${f(160 + Math.sin(a) * 114 + 4)}" text-anchor="middle" font-size="11" font-family="Barlow Condensed, sans-serif" font-weight="600" fill="rgba(238,240,234,.45)">${i === 0 ? 60 : i}</text>`; }
    s += `<g id="tmHand"><circle cx="160" cy="7" r="5" fill="#E8D3A0"/></g>`; $('#tmDial').innerHTML = s;
  })();
  const tkEls = $$('#tmDial .tk'), arcLen = 2 * Math.PI * 153; let lastLit = -1;
  function renderTimer() {
    const ms = elapsed(), min = Math.floor(ms / 60000), total = T.target * 60000, down = T.mode === 'down', shown = down ? Math.max(0, total - ms) : ms;
    $('#tmTime').textContent = fmt(down && T.run ? shown + 999 : shown); $('#tmLbl').textContent = down ? `Hẹn giờ ${T.target} phút` : 'Thời gian tập';
    $('#tmPts').textContent = `+${nf(sessionPts(min, INT[T.int].f).pts)} điểm`; $('#tmState').textContent = T.run ? `Đang tập · ${INT[T.int].n}` : ms > 0 ? 'Tạm dừng' : 'Sẵn sàng';
    const frac = down ? clamp(ms / total, 0, 1) : (ms % 3600000) / 3600000; $('#tmArc').setAttribute('stroke-dashoffset', (arcLen * (1 - frac)).toFixed(1));
    const lit = Math.floor(frac * 60); if (lit !== lastLit) { lastLit = lit; tkEls.forEach((el, i) => el.setAttribute('stroke', i < lit ? '#E8D3A0' : 'rgba(238,240,234,.28)')); }
    $('#tmHand').setAttribute('transform', `rotate(${((ms % 60000) / 60000 * 360).toFixed(1)} 160 160)`);
    $('#tmStart').textContent = T.run ? 'Tạm dừng' : ms > 0 ? 'Tiếp tục' : 'Bắt đầu'; $('#tmFinish').disabled = ms < 1000; $('#tmReset').disabled = ms < 1000;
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
  setInterval(() => { if (!T.run) return; if (T.mode === 'down' && elapsed() >= T.target * 60000) { T.acc = T.target * 60000; T.run = false; finishTimer(); return; } renderTimer(); }, 250);

  const EN = [
    { n: 'Cạn kiệt', s: 'gần hết pin', msg: 'Hôm nay hãy ưu tiên phục hồi.', note: 'Nghỉ ngơi đúng cách cũng là một phần của tập luyện.', min: 10, int: 'light', plan: '10 phút giãn cơ và đi bộ nhẹ', pd: 'Xoay khớp, giãn cơ, đi bộ chậm.' },
    { n: 'Mệt', s: 'uể oải', msg: 'Phiên bản 15 phút vẫn tốt hơn 0 phút.', note: 'Thử 5 phút đầu rồi hẵng quyết định.', min: 15, int: 'light', plan: '15 phút toàn thân nhẹ', pd: 'Squat, hít đất chống gối, Plank, Bird Dog.' },
    { n: 'Bình thường', s: 'ổn định', msg: 'Ngày bình thường là ngày tốt nhất để làm đúng lịch.', note: 'Kỷ luật được xây từ chính những ngày như hôm nay.', min: 30, int: 'mod', plan: '30 phút theo lịch', pd: 'Khởi động 4 phút, bài chính theo lịch Push/Pull/Legs.' },
    { n: 'Khá', s: 'sung sức', msg: 'Năng lượng tốt! Thêm một hiệp hoặc tăng nhẹ mức tạ.', note: 'Tăng tải từ từ 5–10% mỗi tuần.', min: 45, int: 'mod', plan: '45 phút, thêm một hiệp', pd: 'Làm đúng lịch và thêm 1 hiệp cho bài chính.' },
    { n: 'Bùng nổ', s: 'đầy năng lượng', msg: 'Tận dụng ngày sung sức với buổi cường độ cao!', note: 'Giữ form chuẩn ở từng lần lặp.', min: 45, int: 'hard', plan: '45 phút cường độ cao', pd: 'HIIT kết hợp bài tạ chính.' }
  ];
  const battery = i => `<svg viewBox="0 0 40 20" aria-hidden="true"><rect x="1" y="2" width="34" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="36" y="7" width="3" height="6" rx="1" fill="currentColor"/><rect x="4" y="5" width="${(28 * (i + 1) / 5).toFixed(1)}" height="10" rx="1.5" fill="${i === 0 ? '#C2593F' : i === 1 ? '#D49A3A' : '#C8A45D'}"/></svg>`;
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
    ['Tiến bộ', 'Mỗi trăm điểm là một bước gần hơn tới sáu múi.', 'Xem tượng đồng của bạn đang ở cấp nào.'],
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
      return `<button type="button" class="fcard" data-k="${k}" aria-label="Lá bài ${k + 1}, chạm để lật"><span class="fc-face fc-back"><span class="mono">K</span><small>Chạm để lật</small></span><span class="fc-face fc-front"><span><span class="cat">${c}</span></span><q>${q}</q><span class="ch"><b>Thử thách nhỏ</b>${ch}<br><span class="fc-say" role="button" tabindex="0" data-say="${esc(q)}">Nghe lời nhắn</span></span></span></button>`;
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
  const PLATE = { lose: [['Rau xanh', .5, '#6F9A84'], ['Đạm nạc', .25, '#C8A45D'], ['Tinh bột tốt', .25, '#E3D3AE']], keep: [['Rau xanh', .4, '#6F9A84'], ['Đạm nạc', .3, '#C8A45D'], ['Tinh bột tốt', .3, '#E3D3AE']], gain: [['Rau xanh', .3, '#6F9A84'], ['Đạm', .3, '#C8A45D'], ['Tinh bột', .4, '#E3D3AE']] };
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
    const M = [['Đạm', r.pro, 4, '#E8D3A0'], ['Tinh bột', r.carb, 4, '#8FB3A1'], ['Chất béo', r.fat, 9, '#C8A45D']], tot = M.reduce((s, m) => s + m[1] * m[2], 0) || 1;
    let a = -Math.PI / 2, svg = ''; M.forEach(m => { const da = m[1] * m[2] / tot * Math.PI * 2; svg += `<path d="${arc(60, 60, 46, a + .03, a + da - .03)}" fill="none" stroke="${m[3]}" stroke-width="16"/>`; a += da; });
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

  const SIM = [[30, 'mod', 'Calisthenics toàn thân A', 'Ngày đầu hơi ngại, anh Nam chọn bài cơ bản: squat, hít đất chống gối, plank.'], [35, 'mod', 'Đi bộ nhanh, squat và plank', 'Đùi còn mỏi từ hôm qua nhưng anh vẫn bấm giờ, giữ chuỗi ngày.'], [40, 'mod', 'Buổi đẩy: hít đất, chống đẩy ghế', 'Anh bắt đầu soi form bằng camera và sửa lỗi võng lưng.'], [40, 'hard', 'HIIT 20 giây làm, 10 giây nghỉ', 'Lần đầu thử cường độ cao. Thấy đuối, anh bấm nút cổ vũ và trụ được tới cuối.'], [45, 'mod', 'Buổi kéo: kéo xà, superman', 'Ngày mệt, anh hẹn giờ 45 phút cường độ vừa thay vì bỏ tập.'], [45, 'hard', 'Thân dưới: squat, lunge, bật nhảy', 'Vượt mốc 4.500 điểm: dáng chữ V bắt đầu xuất hiện.'], [50, 'hard', 'Toàn thân B kết hợp cardio', 'Chuỗi 7 ngày giúp mỗi buổi có thêm 70 điểm thưởng.'], [55, 'hard', 'Buổi đẩy nặng và core', 'Anh tăng thêm một hiệp mỗi bài, ăn đủ đạm theo phần tư vấn dinh dưỡng.'], [60, 'hard', 'Buổi kéo và chạy bộ', 'Lên cấp Rõ cơ: bốn múi trên đã lộ.'], [60, 'hard', 'Thử thách tổng hợp ngày 10', 'Hoàn thành chuỗi 10 ngày, nhận thêm 1.200 điểm và chạm mức tối đa: sáu múi.']];
  const simRows = (() => { let cum = 0; return SIM.map((d, i) => { const [min, it] = d, f = INT[it].f, st = i + 1, base = Math.round(min * PER_MIN * f), ms = min >= 20 ? 50 : 0, sb = Math.min(st, 7) * 10, bonus = st === 10 ? BONUS10 : 0, pts = base + ms + sb + bonus; cum = Math.min(MAX, cum + pts); return { min, f, base, ms, sb, bonus, pts, cum, title: d[2], story: d[3] }; }); })();
  const cumAt = d => d === 0 ? 0 : simRows[d - 1].cum, met = p => ({ fat: 24 - 13 * p, mus: 31 + 3.5 * p, waist: 86 - 10 * p, kg: 72 - 2.5 * p });
  let simDay = 0, simP = 0, simAnim = 0, simTimer = 0, simPlaying = false;
  function drawSimAv(p) { simP = p; $('#simAv').innerHTML = avatarSVG(p); }
  function tweenSim(to, dur = 650) {
    cancelAnimationFrame(simAnim); const from = simP, t0 = performance.now();
    const st = now => { const k = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 3); drawSimAv(from + (to - from) * e); if (k < 1) simAnim = requestAnimationFrame(st); };
    simAnim = requestAnimationFrame(st);
  }
  function renderSimChart(d) {
    const W = 560, H = 230, L = 44, R = 44, T0 = 14, Bt = 34, iw = W - L - R, ih = H - T0 - Bt;
    const xs = i => L + iw * i / 10, yp = v => T0 + ih * (1 - v / MAX), yf = v => T0 + ih * (1 - (v - 10) / 16);
    const pts = Array.from({ length: 11 }, (_, i) => [xs(i), yp(cumAt(i))]);
    const fats = Array.from({ length: 11 }, (_, i) => [xs(i), yf(met(cumAt(i) / MAX).fat)]);
    const line = a => a.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');
    let s = '';
    [0, 5000, 10000].forEach(v => { s += `<line x1="${L}" x2="${W - R}" y1="${yp(v).toFixed(1)}" y2="${yp(v).toFixed(1)}" stroke="var(--line)"/><text x="${L - 8}" y="${(yp(v) + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="var(--mut)">${v ? nf(v / 1000) + 'k' : '0'}</text>`; });
    [24, 18, 12].forEach(v => { s += `<text x="${W - R + 8}" y="${(yf(v) + 4).toFixed(1)}" font-size="11" fill="var(--cali)">${v}%</text>`; });
    for (let i = 0; i <= 10; i++) s += `<text x="${xs(i).toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="11" fill="${i === d ? 'var(--ink)' : 'var(--mut)'}" font-weight="${i === d ? 700 : 400}">N${i}</text>`;
    s += `<path d="${line(pts)}" fill="none" stroke="var(--gold)" stroke-width="1.5" stroke-dasharray="3 4" opacity=".45"/><path d="${line(fats)}" fill="none" stroke="var(--cali)" stroke-width="1.5" stroke-dasharray="3 4" opacity=".45"/>`;
    const sp = pts.slice(0, d + 1), sf = fats.slice(0, d + 1);
    if (d > 0) s += `<path d="${line(sp)} L${sp[sp.length - 1][0].toFixed(1)},${yp(0).toFixed(1)} L${L},${yp(0).toFixed(1)} Z" fill="var(--gold)" opacity=".16"/><path d="${line(sp)}" fill="none" stroke="var(--gold)" stroke-width="3" stroke-linejoin="round"/><path d="${line(sf)}" fill="none" stroke="var(--cali)" stroke-width="2.4" stroke-linejoin="round"/>`;
    const q = sp[sp.length - 1]; s += `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="5" fill="var(--gold)" stroke="var(--bg)" stroke-width="2"/>`;
    $('#simChart').innerHTML = s;
  }
  function renderSim(d, animate = true) {
    simDay = d; $('#simRange').value = d;
    $('#simDays').innerHTML = Array.from({ length: 11 }, (_, i) => `<button type="button" data-d="${i}" class="${i < d ? 'done' : ''}" aria-pressed="${i === d}">${i === 0 ? 'N0' : 'N' + i}</button>`).join('');
    const cum = cumAt(d), p = cum / MAX, m = met(p), m0 = met(0), si = stageIx(cum);
    if (d === 0) $('#simCard').innerHTML = '<h3>Ngày 0: vạch xuất phát</h3><p>Anh Nam chưa tập buổi nào. Bấm “Phát mô phỏng” để xem 10 ngày bấm giờ của anh.</p>';
    else { const r = simRows[d - 1]; $('#simCard').innerHTML = `<h3>Ngày ${d}: ${r.title}</h3><p>${r.story}</p><p class="calc">${r.min} phút × 12 × ${nf(r.f, 2)} = ${nf(r.base)} · mốc 20p +${r.ms} · chuỗi +${r.sb}${r.bonus ? ` · thưởng 10 ngày +${nf(r.bonus)}` : ''} = <b>+${nf(r.pts)} điểm</b></p><p>Tổng: <b style="color:var(--ink)">${nf(cum)} / 10.000</b> · cấp ${si + 1}, ${STAGES[si].n}</p>`; }
    const dlt = (a, b, u, dp) => { const v = a - b; return d ? `<em>${v > 0 ? '+' : ''}${nf(v, dp)} ${u}</em>` : ''; };
    $('#simMetrics').innerHTML = [['Mỡ cơ thể', nf(m.fat, 1), '%', dlt(m.fat, m0.fat, '%', 1)], ['Khối cơ', nf(m.mus, 1), 'kg', dlt(m.mus, m0.mus, 'kg', 1)], ['Vòng eo', nf(m.waist), 'cm', dlt(m.waist, m0.waist, 'cm', 0)], ['Cân nặng', nf(m.kg, 1), 'kg', dlt(m.kg, m0.kg, 'kg', 1)]].map(x => `<div><dt>${x[0]} (minh họa)</dt><dd>${x[1]}<small>${x[2]}</small>${x[3]}</dd></div>`).join('');
    $('#simDayN').textContent = d; if (!simPlaying) $('#simClock').textContent = d ? fmt(simRows[d - 1].min * 60000) : '00:00';
    renderSimChart(d); if (animate) tweenSim(p); else drawSimAv(p);
  }
  function simStep() {
    if (simDay >= 10) { stopSim(); return; }
    const d = simDay + 1, r = simRows[d - 1], t0 = performance.now(), dur = 900;
    $('#simDayN').textContent = d;
    const run = now => { if (!simPlaying) return; const k = clamp((now - t0) / dur, 0, 1); $('#simClock').textContent = fmt(r.min * 60000 * k); if (k < 1) requestAnimationFrame(run); else { renderSim(d); if (d === 10) setTimeout(stopSim, 800); else simTimer = setTimeout(simStep, 900); } };
    requestAnimationFrame(run);
  }
  function stopSim() { simPlaying = false; clearTimeout(simTimer); $('#simPlay').textContent = simDay >= 10 ? 'Phát lại' : 'Phát tiếp'; }
  $('#simPlay').onclick = () => { if (simPlaying) { stopSim(); return; } if (simDay >= 10) renderSim(0, false); simPlaying = true; $('#simPlay').textContent = 'Tạm dừng'; simStep(); };
  $('#simReset').onclick = () => { stopSim(); renderSim(0); $('#simPlay').textContent = 'Phát mô phỏng'; };
  $('#simDays').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) { stopSim(); renderSim(+b.dataset.d); } });
  $('#simRange').addEventListener('input', e => { stopSim(); renderSim(+e.target.value); });

  /* ===== Trợ lí DK · Tạo lịch tập cá nhân hóa trong mục Luyện tập ===== */
  const aiPlanBtn = $('#aiPlanToggleBtn'), aiPlanDrawer = $('#aiPlanDrawer'), aiPlanClose = $('#aiPlanCloseBtn');
  const aiPlanGenBtn = $('#aiPlanGenBtn'), aiPlanRegenBtn = $('#aiPlanRegenBtn'), aiPlanApplyBtn = $('#aiPlanApplyBtn');
  const aiPlanResult = $('#aiPlanResult'), aiPlanOutput = $('#aiPlanOutput');
  let lastAiPlanCfg = null;

  function updateAiPlanMeta() {
    const p = S.prof || {};
    const h = (+p.h || 168) / 100, w = +p.w || 62, age = +p.age || 22;
    const bmi = w / (h * h);
    const bmr = 10 * w + 6.25 * (+p.h || 168) - 5 * age + (p.sex === 'm' ? 5 : -161);
    const tdee = Math.round((bmr * (+p.act || 1.375)) / 10) * 10;
    if ($('#aiPlanProfileTxt')) {
      $('#aiPlanProfileTxt').innerHTML = `Thể trạng hiện tại: <b>${w} kg</b> · <b>${+p.h || 168} cm</b> · <b>${age} tuổi</b> · BMI <b>${nf(bmi, 1)}</b> · TDEE <b>~${nf(tdee)} kcal/ngày</b>`;
    }
    const n = +($('#apDays') && $('#apDays').value) || 3;
    if ($('#aiPlanPreview')) {
      $('#aiPlanPreview').innerHTML = `Cấu trúc chuẩn <b>${n} buổi/tuần</b>: <b>${SPLIT_GUIDE[n] || SPLIT_GUIDE[3]}</b>`;
    }
  }
  function syncAiPlanDefaults() {
    if ($('#apMode')) $('#apMode').value = S.plan.mode || 'calisthenics';
    if ($('#apGoal')) $('#apGoal').value = S.plan.goal || 'mus';
    if ($('#apLvl')) $('#apLvl').value = String(S.plan.lvl ?? 0);
    if ($('#apMins')) $('#apMins').value = String(S.plan.mins || 30);
    if ($('#apDays')) $('#apDays').value = String((S.plan.days || []).length || 3);
    updateAiPlanMeta();
  }
  function setAiPlanOpen(open) {
    if (!aiPlanDrawer) return;
    aiPlanDrawer.hidden = !open;
    if (aiPlanBtn) aiPlanBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      if (ltHead && ltHead.classList.contains('search-open')) setSearchOpen(false);
      syncAiPlanDefaults();
    }
  }
  if (aiPlanBtn) aiPlanBtn.onclick = () => setAiPlanOpen(aiPlanDrawer.hidden);
  if (aiPlanClose) aiPlanClose.onclick = () => setAiPlanOpen(false);
  if ($('#apDays')) $('#apDays').addEventListener('change', updateAiPlanMeta);

  async function runAiPlanGen() {
    const cfg = {
      mode: $('#apMode').value,
      goal: $('#apGoal').value,
      lvl: +$('#apLvl').value,
      days: +$('#apDays').value,
      mins: +$('#apMins').value,
      note: ($('#apNote').value || '').trim()
    };
    lastAiPlanCfg = cfg;
    aiPlanResult.hidden = false;
    aiPlanOutput.innerHTML = '<em>Trợ lí DK đang suy nghĩ và thiết kế lịch tập phù hợp thể trạng của bạn...</em>';
    aiPlanGenBtn.disabled = true;
    if (aiPlanRegenBtn) aiPlanRegenBtn.disabled = true;
    try {
      if (window.fitnha && typeof window.fitnha.generatePlanAI === 'function') {
        const res = await window.fitnha.generatePlanAI(cfg);
        aiPlanOutput.innerHTML = res.html;
      } else {
        aiPlanOutput.innerHTML = `<b>Cấu trúc ${cfg.days} buổi/tuần:</b> ${SPLIT_GUIDE[cfg.days]}`;
      }
    } finally {
      aiPlanGenBtn.disabled = false;
      if (aiPlanRegenBtn) aiPlanRegenBtn.disabled = false;
    }
  }
  if (aiPlanGenBtn) aiPlanGenBtn.onclick = runAiPlanGen;
  if (aiPlanRegenBtn) aiPlanRegenBtn.onclick = runAiPlanGen;
  if (aiPlanApplyBtn) {
    aiPlanApplyBtn.onclick = () => {
      const cfg = lastAiPlanCfg || {
        mode: $('#apMode').value,
        goal: $('#apGoal').value,
        lvl: +$('#apLvl').value,
        days: +$('#apDays').value,
        mins: +$('#apMins').value
      };
      S.plan.mode = cfg.mode;
      S.plan.goal = cfg.goal;
      S.plan.lvl = cfg.lvl;
      S.plan.mins = cfg.mins;
      S.plan.days = SPLIT_DAYS[cfg.days] || [0, 2, 4];
      S.plan.swaps = {};
      UNDO.length = 0;
      save();
      renderPlan();
      setAiPlanOpen(false);
      go('#lich-trinh', true);
      toast(`Đã áp dụng lịch ${cfg.days} buổi/tuần: ${SPLIT_GUIDE[cfg.days]}`);
    };
  }

  renderAll(); renderEnergy(); deal(); renderNutri(); renderSim(0, false);

  /* ===== Chọn thiết bị (Máy tính / Điện thoại) khi vào web ===== */
  const DEV_KEY = 'dk_device_mode';
  const devGate = $('#deviceGate'), devBtn = $('#deviceSwitchBtn');
  function applyDevice(mode, save = true) {
    const m = mode === 'mobile' ? 'mobile' : 'desktop';
    document.documentElement.dataset.device = m;
    if (save) try { localStorage.setItem(DEV_KEY, m); } catch (e) {}
    if (devBtn) devBtn.textContent = m === 'mobile' ? '📱 Điện thoại' : '💻 Máy tính';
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
    devGate.hidden = false;
  }
  if ($('#pickDesktopBtn')) $('#pickDesktopBtn').onclick = () => { applyDevice('desktop', true); toast('Đã bật giao diện Máy tính (PC).'); };
  if ($('#pickMobileBtn')) $('#pickMobileBtn').onclick = () => { applyDevice('mobile', true); toast('Đã bật giao diện Điện thoại.'); };
  if (devBtn) devBtn.onclick = () => { if (devGate) devGate.hidden = false; };

  /* ===== Liên kết đăng nhập Google (Google OAuth + Gmail nhanh) ===== */
  const GG_USER_KEY = 'dk_google_user', GG_CID_KEY = 'dk_google_client_id';
  const ggModal = $('#ggModal'), ggAuthBtn = $('#ggAuthBtn'), ggProfBtn = $('#ggProfBtn');
  function loadGgUser() { try { return JSON.parse(localStorage.getItem(GG_USER_KEY) || 'null'); } catch (e) { return null; } }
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
        ggAuthBtn.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.7-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-3l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.9-2.1-6.8-5H1.2v3.1C3.2 21.3 7.3 24 12 24z"/><path fill="#FBBC05" d="M5.2 14.2c-.2-.7-.4-1.5-.4-2.2s.1-1.5.4-2.2V6.7H1.2C.4 8.3 0 10.1 0 12s.4 3.7 1.2 5.3l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C18 1.2 15.2 0 12 0 7.3 0 3.2 2.7 1.2 6.7l4 3.1c.9-2.9 3.6-5 6.8-5z"/></svg><span id="ggAuthLabel">Đăng nhập Google</span>`;
      }
    }
    if ($('#ggProfTitle')) $('#ggProfTitle').textContent = u ? `Đã liên kết Google: ${u.name || u.email}` : 'Chưa liên kết tài khoản Google';
    if ($('#ggProfSub')) $('#ggProfSub').textContent = u ? u.email : 'Đăng nhập Google để gắn hồ sơ Gmail với tiến trình tập luyện của bạn.';
    if (ggProfBtn) ggProfBtn.textContent = u ? 'Quản lý tài khoản' : 'Liên kết Google';
    if ($('#ggLoggedInBox')) $('#ggLoggedInBox').hidden = !u;
    if ($('#ggSignInBox')) $('#ggSignInBox').hidden = !!u;
    if (u) {
      if ($('#ggCurName')) $('#ggCurName').textContent = u.name || u.email;
      if ($('#ggCurEmail')) $('#ggCurEmail').textContent = u.email;
    }
  }
  function initGoogleOAuth(cid) {
    const wrap = $('#ggOAuthWrap'), slot = $('#ggBtnSlot');
    if (!wrap || !slot) return;
    if (!cid || !window.google || !google.accounts || !google.accounts.id) { wrap.hidden = true; return; }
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
      google.accounts.id.renderButton(slot, { theme: 'outline', size: 'large', width: 320, text: 'signin_with', locale: 'vi' });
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
      toast(`Đã liên kết Gmail: ${email}`);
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
      toast('Đã đăng xuất tài khoản Google.');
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
      if (ltHead && ltHead.classList.contains('search-open')) { setSearchOpen(false); return; }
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
  go(location.hash || '#luyen-tap', false);
  window.addEventListener('load', () => go(location.hash || '#luyen-tap', false));
})();

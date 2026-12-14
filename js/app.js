/* FitNhà Pro — Điều phối Thư viện Calisthenics/Gym, Bản đồ cơ 2D/3D, BMI, Lịch tập 4 tuần & Trình chạy buổi tập */
(() => {
  const { MUS, MUS_INFO, EX, AI_PATTERNS } = window.FITNHA_DATA;
  const EXM = Object.fromEntries(EX.map(e => [e.id, e]));
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const nf = (v, d = 0) => Number(v).toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d });
  const LV = ['Mới bắt đầu', 'Trung bình', 'Nâng cao'];
  const DIFF = ['', 'Dễ', 'Vừa', 'Khó'];

  /* ---------- Lưu trạng thái ---------- */
  const KEY = 'fitnha.pro.v1';
  const S = {
    prof: { sex: 'm', age: 22, h: 168, w: 62, waist: '', act: 1.375, std: 'asia', own: false },
    plan: { mode: 'calisthenics', goal: 'mus', lvl: 0, days: [0, 2, 4], mins: 30, start: '', swaps: {} },
    done: {},
    aiHist: [],
    ex: 'squat',
    libMode: 'all', // all | calisthenics | gym
    filt: 'all',
    search: '',
    selMuscle: 'chest',
    snd: true,
    theme: ''
  };
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || localStorage.getItem('fitnha.v2') || 'null');
    if (o && typeof o === 'object') {
      for (const k of ['prof', 'plan', 'done']) if (o[k] && typeof o[k] === 'object') Object.assign(S[k], o[k]);
      if (Array.isArray(o.aiHist)) S.aiHist = o.aiHist.slice(0, 8);
      if (EXM[o.ex]) S.ex = o.ex;
      if (['all', 'calisthenics', 'gym'].includes(o.libMode)) S.libMode = o.libMode;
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
    const cur = document.documentElement.getAttribute('data-theme');
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    S.theme = next; save();
  };

  let tT = 0;
  function toast(m) {
    const t = $('#toast');
    t.textContent = m; t.hidden = false;
    clearTimeout(tT);
    tT = setTimeout(() => { t.hidden = true; }, 3200);
  }

  /* ---------- Khởi tạo 3D AI Mannequin & AI Camera ---------- */
  const E = window.createMannequin3D({ MUS, EXM });
  const AI = window.createAICoach({ EX, EXM, AI_PATTERNS, S, save, E, toast });
  window.fitnha = { E, AI, S, EX };

  const setViewBtns = v => $$('#vw [data-v]').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === v));
  E.onView = setViewBtns;
  E.onMuscleClick = k => {
    selectMuscle(k, true);
    toast(`Đã chọn nhóm cơ ${MUS[k]} — xem gợi ý bài tập bên dưới!`);
  };

  /* ---------- Thư viện 35 bài Calisthenics & Gym ---------- */
  const used = new Set(EX.flatMap(e => [...e.pri, ...e.sec]));
  const FILT = [['all', 'Tất cả'], ['cardio', 'Cardio'], ...Object.keys(MUS).filter(k => used.has(k)).map(k => [k, MUS[k]])];
  if (!FILT.some(f => f[0] === S.filt)) S.filt = 'all';

  const caliCount = EX.filter(e => e.mode === 'calisthenics').length;
  const gymCount = EX.filter(e => e.mode === 'gym').length;
  $('#cntAll').textContent = EX.length;
  $('#cntCali').textContent = caliCount;
  $('#cntGym').textContent = gymCount;

  function exList() {
    let list = EX;
    if (S.libMode !== 'all') list = list.filter(e => e.mode === S.libMode);
    if (S.filt === 'cardio') list = list.filter(e => e.cat.startsWith('Cardio'));
    else if (S.filt !== 'all') list = list.filter(e => e.pri.includes(S.filt) || e.sec.includes(S.filt)).sort((a, b) => b.pri.includes(S.filt) - a.pri.includes(S.filt));
    if (S.search.trim()) {
      const q = S.search.trim().toLowerCase();
      list = list.filter(e =>
        e.name.toLowerCase().includes(q) ||
        e.en.toLowerCase().includes(q) ||
        e.cat.toLowerCase().includes(q) ||
        e.equip.toLowerCase().includes(q) ||
        e.pri.some(k => MUS[k].toLowerCase().includes(q))
      );
    }
    return list;
  }

  function renderLibMode() {
    $$('#libModeSeg [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === S.libMode));
  }
  function renderFilters() {
    $('#fl').innerHTML = FILT.map(([k, n]) => `<button class="chip" data-f="${k}" aria-pressed="${S.filt === k}">${n}</button>`).join('');
  }
  function renderCards() {
    const list = exList();
    if (!list.length) {
      $('#cards').innerHTML = '<p style="margin:8px 0;color:var(--mut);font-size:14px">Không tìm thấy bài tập khớp bộ lọc. Hãy thử đổi từ khóa hoặc chọn "Tất cả".</p>';
      return;
    }
    $('#cards').innerHTML = list.map(e => `
      <button class="card" data-id="${e.id}" aria-pressed="${e.id === S.ex}">
        <div class="tag-row"><span class="m-pill ${e.mode}">${e.mode === 'gym' ? 'Gym' : 'Cali'}</span></div>
        <b>${e.name}</b>
        <span>${e.cat} · ${DIFF[e.lvl]}</span>
        <i>${e.pri.map(k => MUS[k]).join(', ')}</i>
      </button>
    `).join('');
  }
  function renderInfo() {
    const e = EXM[S.ex];
    $('#iModePill').textContent = e.mode === 'gym' ? 'GYM' : 'CALISTHENICS';
    $('#iModePill').className = 'm-pill ' + e.mode;
    $('#iMeta').textContent = `${e.cat} · ${DIFF[e.lvl]} · ${e.equip}`;
    $('#iTempo').textContent = `Tempo: ${e.tempo}`;
    $('#iName').textContent = e.name;
    $('#iEn').textContent = e.en;
    $('#tryAiBtn').textContent = `Soi form ${e.name} bằng Camera AI`;
    $('#iMus').innerHTML =
      e.pri.map(k => `<button type="button" class="mc p" data-mk="${k}" title="Bấm để xem bài tập cho ${MUS[k]}">${MUS[k]}<small>chính</small></button>`).join('') +
      e.sec.map(k => `<button type="button" class="mc" data-mk="${k}" title="Bấm để xem bài tập cho ${MUS[k]}">${MUS[k]}<small>phụ</small></button>`).join('');
    $('#iChecks').innerHTML = [
      ['Đầu & Cổ', e.checks.head],
      ['Vai & Lưng', e.checks.torso],
      ['Hông & Core', e.checks.hip],
      ['Tay / Chân trụ', e.checks.base]
    ].map(([t, v]) => `<div class="check-item"><b>${t}</b><span>${v}</span></div>`).join('');
    $('#iSteps').innerHTML = e.steps.map(s => `<li>${s}</li>`).join('');
    $('#iErr').innerHTML = e.err.map(o => `<div class="err-card"><b>✕ ${o.e}</b><span>→ <b>Cách sửa:</b> ${o.f}</span></div>`).join('');
    $('#iBr').textContent = e.breath;
    $('#iDose').innerHTML = LV.map((l, i) => `<div><span>${l}</span><b>${e.dose[i]}</b></div>`).join('');
    $('#iEasy').textContent = e.easy;
    $('#iHard').textContent = e.hard;
  }

  function pick(id, scroll) {
    if (!EXM[id]) return;
    S.ex = id; save();
    renderCards(); renderInfo();
    if (E.ok && !PL.on) { E.setEx(id); setViewBtns('def'); }
    if (scroll) $('#bai-tap').scrollIntoView({ behavior: 'smooth' });
    const c = $(`#cards [data-id="${id}"]`);
    if (c) { const box = $('#cards'); box.scrollTo({ left: c.offsetLeft - box.offsetLeft - 8, behavior: 'smooth' }); }
  }

  $('#libModeSeg').addEventListener('click', e => {
    const b = e.target.closest('[data-m]'); if (!b) return;
    S.libMode = b.dataset.m; save(); renderLibMode(); renderCards();
    const l = exList();
    if (l.length && !l.some(x => x.id === S.ex)) pick(l[0].id);
  });
  $('#exSearch').addEventListener('input', e => { S.search = e.target.value; renderCards(); });
  $('#fl').addEventListener('click', e => {
    const b = e.target.closest('[data-f]'); if (!b) return;
    S.filt = b.dataset.f; save(); renderFilters(); renderCards();
    const l = exList();
    if (l.length && !l.some(x => x.id === S.ex)) pick(l[0].id);
  });
  $('#cards').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) pick(b.dataset.id); });
  $('#iMus').addEventListener('click', e => { const b = e.target.closest('[data-mk]'); if (b) selectMuscle(b.dataset.mk, true); });
  $('#tryAiBtn').onclick = () => {
    AI.setEx(S.ex);
    $('#ai-camera').scrollIntoView({ behavior: 'smooth' });
  };
  $('#vw').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; E.view && E.view(b.dataset.v); setViewBtns(b.dataset.v); });
  $('#zin').onclick = () => E.zoom && E.zoom(0.85);
  $('#zout').onclick = () => E.zoom && E.zoom(1.18);
  let libPlay = true, libSpd = 1;
  $('#play').onclick = () => { libPlay = !libPlay; E.play && E.play(libPlay); $('#play').textContent = libPlay ? 'Tạm dừng' : 'Phát'; };
  $('#spd').addEventListener('click', e => {
    const b = e.target.closest('[data-s]'); if (!b) return;
    libSpd = +b.dataset.s; E.speed && E.speed(libSpd);
    $$('#spd [data-s]').forEach(x => x.setAttribute('aria-pressed', x === b));
  });
  $('#lab').onclick = () => {
    const on = $('#lab').getAttribute('aria-pressed') !== 'true';
    $('#lab').setAttribute('aria-pressed', on);
    E.labels && E.labels(on);
  };

  /* ---------- Bản đồ cơ 2D/3D Tương tác & Gợi ý bài tập ---------- */
  function renderMusclePills() {
    $('#musclePills').innerHTML = Object.entries(MUS).map(([k, n]) =>
      `<button type="button" data-mk="${k}" aria-pressed="${S.selMuscle === k}">${n}</button>`
    ).join('');
  }

  function selectMuscle(k, scrollToRec = false, focus3d = true) {
    if (!MUS[k]) return;
    S.selMuscle = k; save();
    renderMusclePills();
    $$('.body-svg .mz').forEach(el => el.classList.toggle('active', el.dataset.mk === k));
    if (focus3d && E.ok && !PL.on) E.focusMuscle(k);

    const info = MUS_INFO[k];
    const caliEx = EX.filter(e => e.mode === 'calisthenics' && (e.pri.includes(k) || e.sec.includes(k)))
      .sort((a, b) => b.pri.includes(k) - a.pri.includes(k)).slice(0, 4);
    const gymEx = EX.filter(e => e.mode === 'gym' && (e.pri.includes(k) || e.sec.includes(k)))
      .sort((a, b) => b.pri.includes(k) - a.pri.includes(k)).slice(0, 4);

    $('#recTitle').textContent = `Nhóm cơ: ${MUS[k]}`;
    $('#recRole').textContent = info.role;
    $('#recGold').textContent = info.goldenRule;

    const cardHtml = arr => arr.length
      ? arr.map(e => `
          <div class="rec-item">
            <div><b>${e.name}</b> <small style="color:var(--mut)">(${e.pri.includes(k) ? 'Cơ chính' : 'Cơ phụ'})</small></div>
            <span>${e.equip} · ${DIFF[e.lvl]} · Tempo ${e.tempo}</span>
            <div class="rec-btns">
              <button type="button" class="pri" data-view3d="${e.id}">Xem 3D & Form</button>
              <button type="button" data-goai="${e.id}">Soi AI</button>
            </div>
          </div>
        `).join('')
      : '<p style="margin:0;font-size:13px;color:var(--mut)">Chưa có bài riêng trong chế độ này.</p>';

    $('#recCali').innerHTML = cardHtml(caliEx);
    $('#recGym').innerHTML = cardHtml(gymEx);
    $('#recFilterBtn').textContent = `Lọc toàn bộ bài ${MUS[k]} trên Thư viện 3D`;

    if (scrollToRec) $('#ban-do-co').scrollIntoView({ behavior: 'smooth' });
  }

  $('#musclePills').addEventListener('click', e => { const b = e.target.closest('[data-mk]'); if (b) selectMuscle(b.dataset.mk, false); });
  $$('.body-svg').forEach(svg => {
    svg.addEventListener('click', e => {
      const z = e.target.closest('.mz');
      if (z && z.dataset.mk) selectMuscle(z.dataset.mk, false);
    });
  });
  $('#ban-do-co').addEventListener('click', e => {
    const v3 = e.target.closest('[data-view3d]');
    if (v3) {
      const ex = EXM[v3.dataset.view3d];
      S.libMode = 'all'; S.filt = 'all'; S.search = ''; $('#exSearch').value = '';
      renderLibMode(); renderFilters();
      pick(ex.id, true);
      return;
    }
    const ai = e.target.closest('[data-goai]');
    if (ai) {
      AI.setEx(ai.dataset.goai);
      $('#ai-camera').scrollIntoView({ behavior: 'smooth' });
    }
  });
  $('#recFilterBtn').onclick = () => {
    S.libMode = 'all'; S.filt = S.selMuscle; S.search = ''; $('#exSearch').value = '';
    save(); renderLibMode(); renderFilters(); renderCards();
    const l = exList();
    if (l.length) pick(l[0].id, true);
  };

  /* ---------- BMI & Dinh dưỡng ---------- */
  const CUT = {
    asia: [[18.5, 'Thiếu cân', '#7f9bff'], [23, 'Bình thường', '#2340e6'], [25, 'Thừa cân', '#ffb21a'], [30, 'Béo phì độ I', '#ff7a3d'], [99, 'Béo phì độ II', '#ff4a2a']],
    who: [[18.5, 'Thiếu cân', '#7f9bff'], [25, 'Bình thường', '#2340e6'], [30, 'Thừa cân', '#ffb21a'], [35, 'Béo phì độ I', '#ff7a3d'], [99, 'Béo phì độ II trở lên', '#ff4a2a']]
  };
  const kg = () => { const w = +S.prof.w; return w >= 30 && w <= 250 ? w : 60; };
  function fillProf() {
    const p = S.prof;
    $('#age').value = p.age; $('#hgt').value = p.h; $('#wgt').value = p.w; $('#waist').value = p.waist; $('#act').value = String(p.act);
    $$('#sex [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === p.sex));
    $$('#std [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === p.std));
    $('#smp').hidden = !!p.own;
  }
  let bmiGoal = null;
  function renderBMI() {
    const p = S.prof, ok = p.h >= 120 && p.h <= 230 && p.w >= 30 && p.w <= 250 && p.age >= 13 && p.age <= 90;
    if (!ok) {
      $('#bVal').textContent = '—'; $('#bCat').textContent = 'Kiểm tra lại số đo'; $('#kf').innerHTML = '';
      $('#adv').textContent = 'Tuổi 13–90, chiều cao 120–230 cm, cân nặng 30–250 kg.';
      $('#gm').hidden = true; $('#useGoal').hidden = true; return;
    }
    const h = p.h / 100, bmi = p.w / (h * h), C = CUT[p.std] || CUT.asia, ix = C.findIndex(c => bmi < c[0]), c = C[ix];
    $('#bVal').textContent = nf(bmi, 1); $('#bCat').textContent = c[1]; $('#bCat').style.setProperty('--cc', c[2]);
    const lo = 14, hi = 36, pct = v => (clamp(v, lo, hi) - lo) / (hi - lo) * 100; let prev = lo;
    $('#gb').innerHTML = C.map(x => { const w = pct(Math.min(x[0], hi)) - pct(prev); prev = x[0]; return `<i style="width:${w}%;background:${x[2]}" title="${x[1]}"></i>`; }).join('');
    $('#gt').innerHTML = C.slice(0, 4).map(x => `<span style="left:${pct(x[0])}%">${nf(x[0], x[0] % 1 ? 1 : 0)}</span>`).join('');
    $('#gm').hidden = false; $('#gm').style.left = pct(bmi) + '%';
    const up = p.std === 'asia' ? 22.9 : 24.9, wl = 18.5 * h * h, wh = up * h * h;
    const bmr = 10 * p.w + 6.25 * p.h - 5 * p.age + (p.sex === 'm' ? 5 : -161), tdee = bmr * p.act;
    const r10 = v => Math.round(v / 10) * 10, cut = Math.max(r10(tdee * 0.85), r10(bmr)), gain = r10(tdee * 1.1);
    const F = [
      [`${nf(wl, 1)}–${nf(wh, 1)}`, 'kg', 'Cân nặng hợp lý'],
      [nf(r10(bmr)), 'kcal', 'BMR lúc nghỉ'],
      [nf(r10(tdee)), 'kcal', 'TDEE mỗi ngày'],
      [nf(cut), 'kcal', 'Ăn để giảm mỡ'],
      [nf(gain), 'kcal', 'Ăn để tăng cơ'],
      [`${nf(p.w * 1.4)}–${nf(p.w * 1.8)}`, 'g', 'Đạm mỗi ngày'],
      [`${nf(p.w * 0.035, 1)}`, 'lít', 'Nước mỗi ngày']
    ];
    $('#kf').innerHTML = F.map(x => `<div><b>${x[0]}<small>${x[1]}</small></b><span>${x[2]}</span></div>`).join('');
    let adv;
    if (ix === 0) { adv = 'Ưu tiên tăng cơ: chọn mục tiêu “Tăng cơ, săn chắc”, ăn dư khoảng 10% năng lượng và đủ đạm.'; bmiGoal = 'mus'; }
    else if (ix === 1) { adv = 'Cân nặng đang trong khoảng hợp lý. Duy trì 3–5 buổi tập chuẩn form mỗi tuần.'; bmiGoal = null; }
    else { adv = 'Giảm mỡ bền vững 0,25–0,5 kg/tuần: ăn thấp hơn TDEE 15% và ưu tiên tập giữ cơ chuẩn kỹ thuật.'; bmiGoal = 'fat'; }
    const ws = +p.waist;
    if (ws >= 40) { const lim = p.sex === 'm' ? 90 : 80; adv += ws >= lim ? ` Vòng eo ${nf(ws)} cm vượt ngưỡng nguy cơ châu Á (${lim} cm).` : ` Vòng eo ${nf(ws)} cm trong ngưỡng an toàn.`; }
    $('#adv').textContent = adv;
    $('#useGoal').hidden = !bmiGoal;
    if (bmiGoal) $('#useGoal').textContent = `Áp dụng mục tiêu “${GOAL[bmiGoal].n}” cho lịch tập`;
  }
  const onProf = () => {
    const p = S.prof; p.age = +$('#age').value; p.h = +$('#hgt').value; p.w = +$('#wgt').value; p.waist = $('#waist').value; p.act = +$('#act').value || 1.375; p.own = true;
    $('#smp').hidden = true; save(); renderBMI(); renderPlan();
  };
  ['age', 'hgt', 'wgt', 'waist'].forEach(id => $('#' + id).addEventListener('input', onProf));
  $('#act').addEventListener('change', onProf);
  $('#bmiF').addEventListener('submit', e => e.preventDefault());
  $('#sex').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; S.prof.sex = b.dataset.v; fillProf(); onProf(); });
  $('#std').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; S.prof.std = b.dataset.v; fillProf(); renderBMI(); save(); });
  $('#useGoal').onclick = () => { if (!bmiGoal) return; S.plan.goal = bmiGoal; S.plan.swaps = {}; UNDO.length = 0; save(); renderPlan(); toast(`Lịch tập đã chuyển sang mục tiêu “${GOAL[bmiGoal].n}”.`); };

  /* ---------- Lịch tập 4 tuần: Calisthenics / Gym / Kết hợp ---------- */
  const now = new Date(), dow = (now.getDay() + 6) % 7;
  const mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dow);
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const WKEY = ymd(mon);
  if (!/^\d{4}-\d\d-\d\d$/.test(S.plan.start || '')) S.plan.start = WKEY;
  const pw = () => { const [y, m, d] = S.plan.start.split('-').map(Number); const n = Math.round((mon - new Date(y, m - 1, d)) / 864e5 / 7); return ((n % 4) + 4) % 4; };
  let viewW = pw();

  const DS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  const SPLITS = {
    calisthenics: {
      FA: ['Toàn thân Calisthenics A', ['squat', 'pushup', 'pullup', 'bridge', 'plank', 'jack']],
      FB: ['Toàn thân Calisthenics B', ['lunge', 'pike_pushup', 'chinup', 'superman', 'side_plank', 'climber']],
      PUSH: ['Đẩy (Ngực · Vai · Tay sau)', ['pushup', 'dips', 'pike_pushup', 'diamond_pushup', 'dip', 'plank']],
      PULL: ['Kéo (Lưng · Tay trước · Core)', ['pullup', 'chinup', 'superman', 'birddog', 'hanging_leg_raise', 'crunch']],
      LEGS: ['Thân dưới & Bùng nổ', ['squat', 'bulgarian_split', 'lunge', 'bridge', 'calf', 'knees']]
    },
    gym: {
      FA: ['Toàn thân Gym A', ['barbell_squat', 'bench_press', 'lat_pulldown', 'ohp', 'rdl', 'plank']],
      FB: ['Toàn thân Gym B', ['deadlift', 'incline_db_press', 'barbell_row', 'lateral_raise', 'bicep_curl', 'tricep_pushdown']],
      PUSH: ['Gym Push (Ngực · Vai · Tay sau)', ['bench_press', 'incline_db_press', 'ohp', 'lateral_raise', 'tricep_pushdown', 'plank']],
      PULL: ['Gym Pull (Lưng · Tay trước)', ['deadlift', 'lat_pulldown', 'barbell_row', 'bicep_curl', 'hammer_curl', 'crunch']],
      LEGS: ['Gym Legs (Đùi · Mông · Bắp chân)', ['barbell_squat', 'rdl', 'leg_press', 'hip_thrust', 'bulgarian_split', 'calf']]
    },
    hybrid: {
      FA: ['Hybrid Toàn thân A', ['barbell_squat', 'pushup', 'pullup', 'ohp', 'rdl', 'plank']],
      FB: ['Hybrid Toàn thân B', ['deadlift', 'bench_press', 'chinup', 'bulgarian_split', 'bicep_curl', 'hanging_leg_raise']],
      PUSH: ['Hybrid Push', ['bench_press', 'dips', 'ohp', 'lateral_raise', 'diamond_pushup', 'tricep_pushdown']],
      PULL: ['Hybrid Pull', ['pullup', 'barbell_row', 'lat_pulldown', 'bicep_curl', 'superman', 'hanging_leg_raise']],
      LEGS: ['Hybrid Legs', ['barbell_squat', 'rdl', 'hip_thrust', 'lunge', 'calf', 'side_plank']]
    }
  };
  const ORD = { 1: ['FA'], 2: ['FA', 'FB'], 3: ['PUSH', 'PULL', 'LEGS'], 4: ['PUSH', 'PULL', 'LEGS', 'FA'], 5: ['PUSH', 'PULL', 'LEGS', 'PUSH', 'PULL'], 6: ['PUSH', 'PULL', 'LEGS', 'PUSH', 'PULL', 'LEGS'] };
  const GOAL = { fat: { n: 'Giảm mỡ', style: 'circ', rpe: [7, 8, 8, 6], rest: [20, 15, 15] }, mus: { n: 'Tăng cơ, chuẩn form', style: 'sets', rpe: [7, 8, 9, 6] }, end: { n: 'Sức bền', style: 'circ', rpe: [6, 7, 7, 5], rest: [30, 20, 20] } };
  const WK = [['Tuần 1', 'Học form & làm quen'], ['Tuần 2', 'Tăng dần tải'], ['Tuần 3', 'Cao điểm'], ['Tuần 4', 'Giảm tải phục hồi']];
  const WARM = [['stand', 50, 'Xoay khớp toàn thân', 'Xoay cổ, vai, khuỷu, hông, gối, cổ chân 5–8 vòng mỗi khớp.'], ['jack', 40, 'Làm nóng nhịp tim', 'Jumping jack nhẹ (hoặc bước sang ngang không nhảy).'], ['squat', 40, 'Squat không tạ khởi động', 'Hạ chậm biên độ vừa phải để mở khớp hông – gối.'], ['birddog', 40, 'Kích hoạt Core & Lưng', 'Bird dog chậm, siết nhẹ cơ bụng bảo vệ cột sống.']];
  const COOL = ['Giãn cơ ngực ở khung cửa: 30 giây mỗi bên.', 'Giãn đùi trước đứng vịn tường: 30 giây mỗi chân.', 'Giãn đùi sau ngồi gập người: 30 giây.', 'Tư thế em bé (Child Pose) giãn lưng xô: 45 giây.', 'Giãn bắp chân chống tường: 30 giây mỗi chân.'];
  const UNDO = [];
  const rpeOf = i => Math.max(4, GOAL[S.plan.goal].rpe[i] - (S.plan.lvl === 0 ? 1 : 0));
  const sortedDays = () => [...S.plan.days].sort((a, b) => a - b);

  function sessIds(type, j) {
    const P = S.plan, sp = SPLITS[P.mode] || SPLITS.calisthenics;
    const base = [...(sp[type] || sp.FA)[1]];
    return base.map((id, i) => {
      const s = P.swaps[`${j}.${i}`];
      return EXM[s] ? s : id;
    });
  }
  function makeSess(type, j, w) {
    const P = S.plan, g = GOAL[P.goal], L = P.lvl, sp = SPLITS[P.mode] || SPLITS.calisthenics;
    const ids = sessIds(type, j);
    const cool = P.mins <= 20 ? 2 : 3, warmN = P.mins <= 20 ? 3 : 4;
    const warmS = WARM.slice(0, warmN).reduce((a, x) => a + x[1] + 10, 0), main = P.mins * 60 - cool * 60 - warmS;
    const s = { type, title: (sp[type] || sp.FA)[0], style: P.mode === 'gym' ? 'sets' : g.style, rpe: rpeOf(w), cool };
    if (s.style === 'sets') {
      const sets0 = [3, 3, 4][L] - (w === 3 ? 1 : 0), f = [1, 1.12, 1.25, 0.8][w], rest = [60, 75, 90][L];
      const mk = id => { const e = EXM[id], st = e.kind === 'time' ? 5 : 1; return { id, kind: e.kind, side: !!e.side, v: Math.max(st, Math.round(e.base[L] * f / st) * st) }; };
      const dur = (it, n) => n * ((it.kind === 'time' ? it.v : it.v * 3.5) * (it.side ? 2 : 1) + rest) + 20;
      let k = Math.min(ids.length, 6), n = sets0;
      const tot = () => ids.slice(0, k).map(mk).reduce((a, it) => a + dur(it, n), 0);
      while (tot() > main && (k > 3 || n > 2)) { if (k > 4) k--; else if (n > 2) n--; else k--; }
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
    WARM.slice(0, warmN).forEach((x, i) => {
      st.push({ ph: 'warm', id: x[0], secs: x[1], name: x[2], note: x[3], met: 4 });
      st.push({ ph: 'rest', secs: i < warmN - 1 ? 10 : 20, met: 2, note: i < warmN - 1 ? 'Nghỉ ngắn' : 'Chuẩn bị vào bài chính' });
    });
    if (s.style === 'sets') {
      s.items.forEach((it, i) => {
        for (let k = 1; k <= it.sets; k++) {
          const e = EXM[it.id];
          st.push(it.kind === 'time' ? { ph: 'work', id: it.id, secs: it.v, set: k, of: it.sets, met: e.met } : { ph: 'work', id: it.id, reps: it.v, loops: it.v * (it.side ? 2 : 1), set: k, of: it.sets, met: e.met });
          if (!(i === s.items.length - 1 && k === it.sets)) st.push({ ph: 'rest', secs: it.rest, met: 2 });
        }
      });
    } else {
      const m = s.meta;
      for (let r = 1; r <= m.rounds; r++) {
        s.items.forEach((it, i) => {
          st.push({ ph: 'work', id: it.id, secs: m.W, round: r, of: m.rounds, met: EXM[it.id].met * 1.15 });
          if (i < s.items.length - 1) st.push({ ph: 'rest', secs: m.R, met: 2 });
        });
        if (r < m.rounds) st.push({ ph: 'rest', secs: m.RR, met: 2, note: 'Nghỉ giữa vòng' });
      }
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
    const ss = days.map(d => ({ d, s: sessFor(d) }));
    const dn = days.filter(d => S.done[WKEY + ':' + d]).length;
    $('#stDone').textContent = `${dn}/${days.length}`;
    $('#stBar').style.width = (days.length ? dn / days.length * 100 : 0) + '%';
    $('#stK').textContent = '~' + nf(Math.round(ss.reduce((a, x) => a + x.s.kcal, 0) / 10) * 10);
    $('#stM').textContent = nf(ss.reduce((a, x) => a + x.s.mins, 0));
    $('#ws').innerHTML = WK.map((x, i) => {
      const r = rpeOf(i);
      return `<button data-w="${i}" aria-pressed="${i === viewW}"><span>${x[0]}${i === cw ? ' · tuần này' : ''}</span><b>${x[1]}</b><i><u style="width:${r * 10}%"></u></i><small>RPE ${r}/10</small></button>`;
    }).join('');
    $('#rows').innerHTML = DS.map((dl, d) => {
      const dt = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + d), dd = `${dt.getDate()}/${dt.getMonth() + 1}`, x = ss.find(y => y.d === d), td = d === dow;
      const dh = `<div class="dh"><b class="dn">${dl}</b><span class="dd">${dd}</span>${td ? '<span class="tg">Hôm nay</span>' : ''}</div>`;
      if (!x) return `<div class="dr rest${td ? ' today' : ''}">${dh}<p>Nghỉ phục hồi: đi bộ 20–30 phút hoặc giãn cơ mở khớp.</p></div>`;
      const s = x.s, j = days.indexOf(d), ok = !!S.done[WKEY + ':' + d];
      const head = s.style === 'sets' ? `Tập theo hiệp chuẩn form · nghỉ ${s.items[0].rest}s giữa hiệp` : `${s.meta.rounds} vòng: làm ${s.meta.W}s, nghỉ ${s.meta.R}s`;
      return `<div class="dr${td ? ' today' : ''}${ok ? ' done' : ''}">${dh}<div class="db"><h3>${s.title}</h3><p class="dm">Khoảng ${s.mins} phút · RPE ${s.rpe}/10 · ~${nf(s.kcal)} kcal</p><div class="ib"><i style="width:${s.rpe * 10}%"></i></div><p class="dm">${head}</p>
      <div class="xs">${s.items.map((it, i) => `<span class="xi"><button class="xn" data-id="${it.id}"><b>${EXM[it.id].name}</b><span>${doseStr(it, s)}</span></button><button class="sw" data-k="${j}.${i}" aria-label="Đổi ${EXM[it.id].name}" title="Đổi sang bài tương tự">${SWAP}</button></span>`).join('')}</div></div>
      <div class="ac"><button class="go" data-go="${d}">Bắt đầu</button><button class="ok" data-ok="${d}" aria-pressed="${ok}">${ok ? 'Đã tập' : 'Đánh dấu đã tập'}</button></div></div>`;
    }).join('');
    $('#undo').disabled = !UNDO.length;
  }

  const planSet = (k, v) => { S.plan[k] = v; S.plan.swaps = {}; UNDO.length = 0; save(); renderPlan(); };
  $('#planMode').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) planSet('mode', b.dataset.v); });
  $('#goal').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) planSet('goal', b.dataset.v); });
  $('#lvl').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) planSet('lvl', +b.dataset.v); });
  $('#mins').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) planSet('mins', +b.dataset.v); });
  $('#days').addEventListener('click', e => {
    const b = e.target.closest('[data-v]'); if (!b) return;
    const d = +b.dataset.v, ds = S.plan.days;
    if (ds.includes(d)) { if (ds.length === 1) { toast('Cần ít nhất 1 ngày tập mỗi tuần.'); return; } planSet('days', ds.filter(x => x !== d)); }
    else { if (ds.length >= 6) { toast('Tối đa 6 buổi/tuần; cơ thể cần ít nhất 1 ngày nghỉ.'); return; } planSet('days', [...ds, d]); }
  });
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
    const nx = pool.find(x => !ids.includes(x)) || pool[0];
    UNDO.push({ k, prev: S.plan.swaps[k] }); S.plan.swaps[k] = nx; save(); renderPlan();
    toast(`Đã đổi ${curE.name} sang ${EXM[nx].name}.`);
  }
  $('#undo').onclick = () => { const u = UNDO.pop(); if (!u) return; if (u.prev) S.plan.swaps[u.k] = u.prev; else delete S.plan.swaps[u.k]; save(); renderPlan(); toast('Đã hoàn tác.'); };
  $('#restart').onclick = () => { S.plan.start = WKEY; viewW = 0; save(); renderPlan(); toast('Chu kỳ bắt đầu lại từ tuần 1.'); };

  /* ---------- Trình chạy buổi tập ---------- */
  const PL = { on: false, st: [], i: 0, left: 0, cnt: 0, pz: false, day: -1, el: 0, kc: 0, last: 0, sess: null, fin: false };
  let AC = null;
  function beep(f, d) {
    if (!S.snd || !AC) return;
    try { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.16, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + d); o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + d); } catch (e) {}
  }
  const mmss = s => { const v = Math.max(0, Math.ceil(s)); return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`; };
  const nameOf = st => st.name || (EXM[st.id] ? EXM[st.id].name : 'Thả lỏng');

  function plOpen(d) {
    const s = sessFor(d); if (!s) { toast('Hôm nay là ngày nghỉ trong lịch của bạn.'); return; }
    if (AI.isRunning()) AI.stop(false);
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.resume) AC.resume(); } catch (e) { AC = null; }
    Object.assign(PL, { on: true, st: s.steps, sess: s, day: d, i: 0, el: 0, kc: 0, pz: false, fin: false, last: performance.now(), ret: document.activeElement });
    $('#pl').hidden = false; $('#ps').hidden = false; $('#plDn').hidden = true; document.body.style.overflow = 'hidden';
    $('#plSnd').setAttribute('aria-pressed', S.snd);
    if (E.ok) { E.mount($('#plSt')); E.labels($('#lab').getAttribute('aria-pressed') === 'true'); }
    go(0); $('#plNext').focus();
  }
  function go(i) {
    PL.i = i; const st = PL.st[i]; if (!st) { finish(); return; }
    PL.cnt = 0; PL.left = st.secs || 0;
    if (E.ok) {
      const id = st.ph === 'rest' ? (PL.st[i + 1] ? PL.st[i + 1].id : 'stand') : st.id;
      if (E.cur() !== id) E.setEx(id);
      E.speed(st.ph === 'rest' ? 0.6 : 1); E.play(!PL.pz);
    }
    if (st.ph !== 'rest') beep(880, 0.15);
    ui();
  }
  function ui() {
    const st = PL.st[PL.i]; if (!st) return;
    $('#plPr').style.width = (PL.i / PL.st.length * 100) + '%'; $('#plEl').textContent = mmss(PL.el);
    const nx = PL.st.slice(PL.i + 1).find(x => x.ph !== 'rest');
    if (st.ph === 'rest') {
      const n = PL.st[PL.i + 1];
      $('#plPh').textContent = st.note || 'Nghỉ'; $('#plT').textContent = 'Nghỉ';
      $('#plSet').textContent = n ? `Tiếp theo: ${nameOf(n)}${n.set ? ` · hiệp ${n.set}/${n.of}` : ''}` : '';
      $('#plBig').textContent = mmss(PL.left); $('#plSub').textContent = 'Hít thở sâu, uống một ngụm nước.'; $('#plNext').textContent = 'Bỏ qua nghỉ';
      $('#plAiBtn').hidden = true;
    } else {
      const e = EXM[st.id];
      $('#plPh').textContent = st.ph === 'warm' ? 'Khởi động' : st.round ? `Bài chính · vòng ${st.round}/${st.of}` : 'Bài chính';
      $('#plT').textContent = nameOf(st);
      $('#plAiBtn').hidden = !e;
      if (st.reps) {
        $('#plSet').textContent = `Hiệp ${st.set}/${st.of} · ${st.reps} lần${e && e.side ? ' mỗi bên' : ''}`;
        $('#plBig').textContent = `${PL.cnt}/${st.loops}`;
        $('#plSub').textContent = e ? `Tempo ${e.tempo} · ${e.breath}` : 'Tập chậm chuẩn form theo mô hình.';
        $('#plNext').textContent = 'Xong hiệp';
      } else {
        $('#plSet').textContent = st.ph === 'warm' ? `${st.secs} giây` : `Làm liên tục ${st.secs} giây`;
        $('#plBig').textContent = mmss(PL.left); $('#plSub').textContent = st.ph === 'warm' ? st.note : (e ? e.breath : ''); $('#plNext').textContent = 'Bỏ qua';
      }
    }
    $('#plNx').textContent = nx ? `Sau đó: ${nameOf(nx)}` : 'Bài cuối cùng, giữ chuẩn form!';
    $('#plPause').textContent = PL.pz ? 'Tiếp tục' : 'Tạm dừng';
  }
  function finish() {
    PL.fin = true; $('#ps').hidden = true; $('#plDn').hidden = false;
    if (E.ok) { E.setEx('stand'); E.speed(1); E.play(true); }
    const works = PL.st.filter((x, i) => i < PL.i && x.ph === 'work').length;
    $('#plDk').innerHTML = `<div><b>${mmss(PL.el)}</b><span>thời gian</span></div><div><b>~${nf(Math.round(PL.kc + 2.3 * kg() * PL.sess.cool / 60))}</b><span>kcal ước tính</span></div><div><b>${works}</b><span>hiệp đã làm</span></div>`;
    $('#plCool').innerHTML = COOL.map(x => `<li>${x}</li>`).join('');
    $('#plSave').focus();
  }
  function plClose() {
    PL.on = false; $('#pl').hidden = true; document.body.style.overflow = '';
    if (E.ok) { E.mount($('#stageHome')); E.setEx(S.ex); E.speed(libSpd); E.play(libPlay); setViewBtns('def'); }
    if (PL.ret && PL.ret.focus) PL.ret.focus();
  }
  setInterval(() => {
    const t = performance.now(), dt = (t - PL.last) / 1000; PL.last = t;
    if (!PL.on || PL.pz || PL.fin) return; const st = PL.st[PL.i]; if (!st) return;
    PL.el += dt; PL.kc += st.met * kg() * dt / 3600;
    if (st.secs) { const b = Math.ceil(PL.left); PL.left -= dt; const a = Math.ceil(PL.left); if (a !== b && a <= 3 && a > 0) beep(660, 0.1); if (PL.left <= 0) { go(PL.i + 1); return; } }
    ui();
  }, 200);
  E.onLoop = () => { if (!PL.on || PL.pz || PL.fin) return; const st = PL.st[PL.i]; if (st && st.reps) { PL.cnt++; if (PL.cnt >= st.loops) { beep(990, 0.2); go(PL.i + 1); } else { beep(520, 0.05); ui(); } } };
  $('#plNext').onclick = () => go(PL.i + 1);
  $('#plPrev').onclick = () => { let i = PL.i - 1; while (i > 0 && PL.st[i].ph === 'rest') i--; go(Math.max(0, i)); };
  $('#plPause').onclick = () => { PL.pz = !PL.pz; E.ok && E.play(!PL.pz); ui(); };
  $('#plAiBtn').onclick = () => {
    const st = PL.st[PL.i]; if (!st || !EXM[st.id]) return;
    plClose(); AI.setEx(st.id); $('#ai-camera').scrollIntoView({ behavior: 'smooth' });
  };
  $('#plX').onclick = plClose; $('#plClose').onclick = plClose;
  $('#plSave').onclick = () => { S.done[WKEY + ':' + PL.day] = true; save(); renderPlan(); plClose(); toast('Đã lưu buổi tập hôm nay!'); };
  $('#plSnd').onclick = () => { S.snd = !S.snd; save(); $('#plSnd').setAttribute('aria-pressed', S.snd); };
  document.addEventListener('keydown', e => { if (!PL.on) return; if (e.key === 'Escape') plClose(); else if (e.key === 'ArrowRight' && !PL.fin) go(PL.i + 1); });
  $('#today').onclick = () => { if (S.plan.days.includes(dow)) plOpen(dow); else { $('#lich').scrollIntoView({ behavior: 'smooth' }); toast('Hôm nay là ngày nghỉ trong lịch của bạn.'); } };

  /* ---------- Khởi chạy ---------- */
  renderLibMode(); renderFilters(); renderCards(); renderInfo();
  if (E.ok) E.setEx(S.ex, { snap: true });
  renderMusclePills(); selectMuscle(S.selMuscle, false, false);
  fillProf(); renderBMI(); renderPlan();
})();

/* DK Fitness 18.0 · MUSQ-inspired Today hub, Quick Log auto-fit, readiness & bento progress */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const F = window.fitnha || {};
  const D = window.FITNHA_DATA || { EX: [], MUS: {} };
  const L = window.DK_EXERCISE_LIBRARY;
  const EXM = Object.fromEntries((D.EX || []).map(e => [e.id, e]));

  const STORE_KEY = 'dk.musq.v1';
  const DAILY_KEY = 'dk.studio.daily.v1';
  const DEFAULT_ORDER = ['sleep', 'weight', 'sang', 'trua', 'workout', 'toi'];
  const SLOT_LABEL = { sang: 'Bữa sáng', trua: 'Bữa trưa', toi: 'Bữa tối', phu: 'Bữa phụ' };
  const SLOT_PCT = { sang: 0.25, trua: 0.35, toi: 0.30, phu: 0.10 };
  const SLOT_ICON = { sang: '🌅', trua: '☀️', toi: '🌙', phu: '🍎' };
  const SLOT_FIG = { sang: 'goblet_squat', trua: 'bicep_curl', toi: 'pushup', phu: 'squat' };

  const GROUP_LIST = [
    'chest', 'back', 'shoulders', 'biceps', 'triceps', 'abs',
    'quads', 'hams', 'glutes', 'calves', 'lowback', 'obliques', 'cardio'
  ];

  const EXTRA_FOODS = [
    { id: 'v_thit_nuong_xien', cat: 'pro', name: 'Thịt nướng xiên', en: 'Grilled pork skewer', unit: '1 xiên', kcal: 112, pro: 9, fat: 7, carb: 2 },
    { id: 'v_thit_kho_trung', cat: 'pro', name: 'Thịt kho trứng', en: 'Braised pork and egg', unit: '1 phần 120 g', kcal: 280, pro: 19, fat: 21, carb: 4 },
    { id: 'v_thit_heo_luoc', cat: 'pro', name: 'Thịt heo nạc luộc', en: 'Boiled lean pork', unit: '100 g chín', kcal: 145, pro: 25, fat: 4.5, carb: 0 },
    { id: 'v_thit_bo_chin', cat: 'pro', name: 'Thịt bò nạc chín', en: 'Cooked lean beef', unit: '100 g chín', kcal: 185, pro: 27, fat: 8, carb: 0 },
    { id: 'v_pho_bo_tai', cat: 'carb', name: 'Phở bò tái', en: 'Beef pho bowl', unit: '1 tô vừa', kcal: 420, pro: 28, fat: 9, carb: 56 },
    { id: 'v_com_tam_suon', cat: 'carb', name: 'Cơm tấm sườn', en: 'Broken rice grilled pork', unit: '1 đĩa', kcal: 620, pro: 32, fat: 21, carb: 76 },
    { id: 'v_banh_mi_thit', cat: 'carb', name: 'Bánh mì thịt trứng', en: 'Vietnamese banh mi', unit: '1 ổ', kcal: 390, pro: 18, fat: 14, carb: 48 },
    { id: 'v_bun_bo_hue', cat: 'carb', name: 'Bún bò Huế', en: 'Hue spicy beef noodle', unit: '1 tô vừa', kcal: 480, pro: 26, fat: 14, carb: 62 },
    { id: 'v_hu_tieu', cat: 'carb', name: 'Hủ tiếu Nam Vang', en: 'Pork shrimp noodle soup', unit: '1 tô', kcal: 410, pro: 22, fat: 11, carb: 55 },
    { id: 'v_xoi_ga', cat: 'carb', name: 'Xôi gà xé', en: 'Sticky rice with chicken', unit: '1 phần', kcal: 430, pro: 21, fat: 12, carb: 59 },
    { id: 'v_com_ga_xe', cat: 'carb', name: 'Cơm gà xé', en: 'Shredded chicken rice', unit: '1 đĩa', kcal: 540, pro: 33, fat: 13, carb: 72 },
    { id: 'v_bun_cha', cat: 'carb', name: 'Bún chả Hà Nội', en: 'Grilled pork vermicelli', unit: '1 suất', kcal: 520, pro: 27, fat: 18, carb: 62 },
    { id: 'v_chao_ga', cat: 'carb', name: 'Cháo gà', en: 'Chicken rice porridge', unit: '1 tô', kcal: 240, pro: 16, fat: 5, carb: 33 },
    { id: 'v_banh_cuon', cat: 'carb', name: 'Bánh cuốn nhân thịt', en: 'Steamed rice rolls', unit: '1 đĩa', kcal: 320, pro: 12, fat: 9, carb: 48 },
    { id: 'v_goi_cuon', cat: 'pro', name: 'Gỏi cuốn tôm thịt', en: 'Fresh spring rolls', unit: '2 cuốn', kcal: 150, pro: 11, fat: 3, carb: 20 },
    { id: 'v_trung_op_la', cat: 'pro', name: 'Trứng ốp la', en: 'Fried egg', unit: '1 quả', kcal: 95, pro: 6.5, fat: 7.2, carb: 0.6 },
    { id: 'v_whey', cat: 'pro', name: 'Whey Protein', en: 'Whey protein scoop', unit: '1 muỗng 30 g', kcal: 120, pro: 24, fat: 1.5, carb: 3 },
    { id: 'v_ca_phe_sua', cat: 'limit', name: 'Cà phê sữa đá', en: 'Iced milk coffee', unit: '1 ly 250 ml', kcal: 145, pro: 3, fat: 4, carb: 24 },
    { id: 'v_ca_phe_den', cat: 'veg', name: 'Cà phê đen không đường', en: 'Black coffee', unit: '1 ly', kcal: 5, pro: 0.2, fat: 0, carb: 1 },
    { id: 'v_sua_dau_nanh', cat: 'pro', name: 'Sữa đậu nành ít đường', en: 'Soy milk', unit: '1 hộp 200 ml', kcal: 96, pro: 6, fat: 3.2, carb: 10 },
    { id: 'v_nuoc_ep_cam', cat: 'veg', name: 'Nước ép cam tươi', en: 'Fresh orange juice', unit: '1 ly 250 ml', kcal: 112, pro: 1.7, fat: 0.5, carb: 26 },
    { id: 'v_tao', cat: 'veg', name: 'Táo tươi', en: 'Apple', unit: '1 quả vừa', kcal: 95, pro: 0.5, fat: 0.3, carb: 25 },
    { id: 'v_cam', cat: 'veg', name: 'Cam tươi', en: 'Orange', unit: '1 quả vừa', kcal: 62, pro: 1.2, fat: 0.2, carb: 15 },
    { id: 'v_sua_chua_uong', cat: 'pro', name: 'Sữa chua uống ít đường', en: 'Yogurt drink', unit: '1 chai 170 ml', kcal: 110, pro: 4.5, fat: 2, carb: 19 },
    { id: 'v_banh_bao', cat: 'carb', name: 'Bánh bao nhân thịt', en: 'Steamed pork bun', unit: '1 cái', kcal: 270, pro: 11, fat: 8, carb: 38 },
    { id: 'v_mi_xao_bo', cat: 'carb', name: 'Mì xào bò', en: 'Stir-fried beef noodles', unit: '1 đĩa', kcal: 540, pro: 25, fat: 18, carb: 68 },
    { id: 'v_com_rang_trung', cat: 'carb', name: 'Cơm rang trứng', en: 'Egg fried rice', unit: '1 đĩa', kcal: 460, pro: 13, fat: 14, carb: 70 },
    { id: 'v_salad_uc_ga', cat: 'pro', name: 'Salad ức gà', en: 'Chicken breast salad', unit: '1 tô lớn', kcal: 285, pro: 32, fat: 9, carb: 18 }
  ];

  const DEFAULT_SAVED_MEALS = [
    {
      id: 'sm_sang_nhanh',
      name: 'Sáng nhanh đủ đạm',
      slot: 'sang',
      items: [
        { name: 'Trứng ốp la', unit: '1 quả', qty: 2, kcal: 190, pro: 13, fat: 14.4, carb: 1.2 },
        { name: 'Bánh mì nguyên cám', unit: '2 lát, 60 g', qty: 1, kcal: 150, pro: 7, fat: 1.7, carb: 27 },
        { name: 'Sữa tươi không đường', unit: '200 ml', qty: 1, kcal: 120, pro: 6.5, fat: 6.8, carb: 8.2 }
      ]
    },
    {
      id: 'sm_trua_lean',
      name: 'Cơm ức gà rau xanh',
      slot: 'trua',
      items: [
        { name: 'Gạo lứt', unit: '1 chén cơm, 150 g', qty: 1, kcal: 170, pro: 4, fat: 1.9, carb: 34 },
        { name: 'Ức gà bỏ da', unit: '100 g đã nấu', qty: 1.5, kcal: 248, pro: 46.5, fat: 5.5, carb: 0 },
        { name: 'Bông cải xanh', unit: '100 g', qty: 1, kcal: 34, pro: 2.8, fat: 0, carb: 5.7 }
      ]
    },
    {
      id: 'sm_phu_sau_tap',
      name: 'Bữa phụ sau tập',
      slot: 'phu',
      items: [
        { name: 'Whey Protein', unit: '1 muỗng 30 g', qty: 1, kcal: 120, pro: 24, fat: 1.5, carb: 3 },
        { name: 'Chuối', unit: '1 quả vừa', qty: 1, kcal: 105, pro: 1.3, fat: 1.2, carb: 22 }
      ]
    }
  ];

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const localDay = (d = new Date()) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  const shiftDay = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return localDay(d); };
  const fmt = (n, d = 0) => Number(n || 0).toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d });
  const fmtQty = q => Number.isInteger(q) ? String(q) : fmt(q, 1);
  const uid = () => 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  function buildCatalog() {
    const out = [];
    const base = Array.isArray(F.foods) ? F.foods : [];
    base.forEach((f, idx) => {
      const [cat, name, unit, kcal, pro] = f;
      let fat = 0, carb = 0;
      const rem = Math.max(0, kcal - pro * 4);
      if (cat === 'pro') { fat = Math.max(1, Math.round(rem * 0.65 / 9)); carb = Math.max(0, Math.round((rem - fat * 9) / 4)); }
      else if (cat === 'carb') { fat = Math.max(1, Math.round(kcal * 0.10 / 9)); carb = Math.max(0, Math.round((rem - fat * 9) / 4)); }
      else if (cat === 'fat') { carb = Math.max(1, Math.round(kcal * 0.12 / 4)); fat = Math.max(0, Math.round((rem - carb * 4) / 9)); }
      else if (cat === 'veg') { fat = 0; carb = Math.max(0, Math.round(rem / 4)); }
      else { fat = Math.max(0, Math.round(rem * 0.45 / 9)); carb = Math.max(0, Math.round((rem - fat * 9) / 4)); }
      out.push({ id: 'b_' + idx, cat, name, en: '', unit, kcal, pro, fat, carb, key: norm(name + ' ' + unit) });
    });
    EXTRA_FOODS.forEach(x => out.push({ ...x, key: norm(x.name + ' ' + x.en + ' ' + x.unit) }));
    return out;
  }
  const CATALOG = buildCatalog();

  function defaultState() {
    return {
      days: {},
      goalWeight: null,
      startWeight: null,
      stepGoal: 8000,
      sleepGoal: 8,
      timelineOrder: [...DEFAULT_ORDER],
      savedMeals: DEFAULT_SAVED_MEALS.map(m => ({ ...m, items: m.items.map(it => ({ ...it })) }))
    };
  }

  let state = defaultState();
  let internalSync = false;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) { state = defaultState(); return; }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw Error();
      state = {
        ...defaultState(),
        ...parsed,
        days: parsed.days && typeof parsed.days === 'object' && !Array.isArray(parsed.days) ? parsed.days : {},
        timelineOrder: Array.isArray(parsed.timelineOrder) && parsed.timelineOrder.length
          ? [...new Set([...parsed.timelineOrder.filter(k => DEFAULT_ORDER.includes(k)), ...DEFAULT_ORDER])]
          : [...DEFAULT_ORDER],
        savedMeals: Array.isArray(parsed.savedMeals) ? parsed.savedMeals : defaultState().savedMeals
      };
    } catch {
      state = defaultState();
    }
  }

  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch {}
  }

  function readDailyRaw() {
    try {
      const raw = localStorage.getItem(DAILY_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch { return {}; }
  }

  function syncWaterToDaily(day, ml) {
    try {
      const all = readDailyRaw();
      const prev = all[day] && typeof all[day] === 'object' && !Array.isArray(all[day]) ? all[day] : {};
      all[day] = { ...prev, water: Math.max(0, Math.round(ml)) };
      internalSync = true;
      localStorage.setItem(DAILY_KEY, JSON.stringify(all));
      try {
        window.dispatchEvent(new StorageEvent('storage', { key: DAILY_KEY }));
      } catch {
        document.dispatchEvent(new Event('dk-daily-sync'));
      }
    } catch {} finally {
      internalSync = false;
    }
  }

  function getDay(day = localDay()) {
    const raw = state.days[day] || {};
    const dailyAll = readDailyRaw();
    const dRaw = dailyAll[day] || {};
    const water = Number.isFinite(Number(dRaw.water)) && dRaw.water !== undefined
      ? Math.max(0, Number(dRaw.water))
      : Math.max(0, Number(raw.water) || 0);
    return {
      water,
      meals: Array.isArray(raw.meals) ? raw.meals : [],
      walk: Array.isArray(raw.walk) ? raw.walk : [],
      sleep: raw.sleep && typeof raw.sleep === 'object' ? raw.sleep : null,
      weight: Number.isFinite(Number(raw.weight)) && Number(raw.weight) > 0 ? Number(raw.weight) : null,
      tasks: Array.isArray(raw.tasks) ? raw.tasks : [],
      legacyFood: Array.isArray(dRaw.food) ? dRaw.food.filter(id => Number.isInteger(id) && F.foods?.[id]) : []
    };
  }

  function mutateDay(day, fn) {
    const cur = getDay(day);
    const next = {
      water: cur.water,
      meals: cur.meals.map(x => ({ ...x })),
      walk: cur.walk.map(x => ({ ...x })),
      sleep: cur.sleep ? { ...cur.sleep } : null,
      weight: cur.weight,
      tasks: cur.tasks.map(x => ({ ...x }))
    };
    const prevWater = cur.water;
    fn(next);
    next.water = Math.max(0, Math.round(next.water));
    state.days[day] = next;
    saveState();
    if (next.water !== prevWater) syncWaterToDaily(day, next.water);
    refresh();
  }

  function getTargets() {
    const goal = F.autoGoal ? F.autoGoal() : 'keep';
    const r = F.nutri ? F.nutri(goal) : { kcal: 2100, pro: 110, fat: 60, carb: 270, water: 2.2, w: 62 };
    const kcalGoal = Math.round((r.kcal || 2100) / 10) * 10;
    const waterGoal = Math.max(1500, Math.round(((r.water || 2.2) * 1000) / 50) * 50);
    const curW = Number(F.S?.prof?.w) || r.w || 62;
    let goalW = Number(state.goalWeight);
    if (!Number.isFinite(goalW) || goalW < 30 || goalW > 250) {
      goalW = goal === 'gain' ? Math.round((curW + 3) * 2) / 2 : goal === 'lose' ? Math.max(40, Math.round((curW - 4) * 2) / 2) : curW;
    }
    return { goal, kcalGoal, proGoal: r.pro || 110, waterGoal, stepGoal: state.stepGoal || 8000, sleepGoal: state.sleepGoal || 8, curW, goalW };
  }

  function dayTotals(day = localDay()) {
    const d = getDay(day);
    let kcal = 0, pro = 0, fat = 0, carb = 0;
    const bySlot = { sang: 0, trua: 0, toi: 0, phu: 0 };
    for (const m of d.meals) {
      kcal += Number(m.kcal) || 0;
      pro += Number(m.pro) || 0;
      fat += Number(m.fat) || 0;
      carb += Number(m.carb) || 0;
      if (bySlot[m.slot] !== undefined) bySlot[m.slot] += Number(m.kcal) || 0;
    }
    for (const idx of d.legacyFood) {
      const f = F.foods[idx];
      if (!f) continue;
      kcal += f[3];
      pro += f[4];
      bySlot.trua += f[3];
    }
    let walkMins = 0, walkSteps = 0, walkKcal = 0;
    for (const w of d.walk) {
      walkMins += Number(w.mins) || 0;
      walkSteps += Number(w.steps) || 0;
      walkKcal += Number(w.kcal) || 0;
    }
    return { water: d.water, kcal: Math.round(kcal), pro: Math.round(pro), fat: Math.round(fat), carb: Math.round(carb), bySlot, walkMins: Math.round(walkMins), walkSteps: Math.round(walkSteps), walkKcal: Math.round(walkKcal), d };
  }

  function isWorkoutDoneToday() {
    const info = F.weekInfo?.();
    if (!info) return false;
    return !!F.S?.done?.[info.WKEY + ':' + info.dow];
  }

  function currentSessionInfo() {
    const info = F.weekInfo?.();
    if (!info) return null;
    const s = info.get(info.dow);
    if (!s) return { rest: true, dow: info.dow, done: false };
    const sets = Array.isArray(s.items) ? s.items.reduce((a, it) => a + (Number(it.sets) || 0), 0) : 0;
    return { rest: false, dow: info.dow, title: s.title, mins: s.mins, items: s.items?.length || 0, sets, done: !!F.S?.done?.[info.WKEY + ':' + info.dow] };
  }

  /* ===== Undo Toast for 1-tap Water ===== */
  let undoTimer = 0;
  let lastUndoFn = null;
  function showUndo(text, undoFn) {
    const el = $('#musqUndoToast');
    if (!el) return;
    lastUndoFn = undoFn;
    el.innerHTML = `<span>${esc(text)}</span><button type="button" id="musqUndoBtn">Hoàn tác</button>`;
    el.hidden = false;
    clearTimeout(undoTimer);
    undoTimer = setTimeout(() => { el.hidden = true; lastUndoFn = null; }, 5200);
    el.querySelector('#musqUndoBtn').onclick = () => {
      const fn = lastUndoFn;
      lastUndoFn = null;
      clearTimeout(undoTimer);
      el.hidden = true;
      if (fn) fn();
    };
  }

  function addWaterQuick(delta = 250) {
    const day = localDay();
    const before = getDay(day).water;
    mutateDay(day, x => { x.water = Math.max(0, x.water + delta); });
    const after = getDay(day).water;
    if (delta > 0) {
      showUndo(`Đã thêm ${fmt(delta)} ml nước`, () => {
        mutateDay(day, x => { x.water = before; });
      });
    } else if (before !== after) {
      showUndo(`Đã giảm ${fmt(Math.abs(delta))} ml nước`, () => {
        mutateDay(day, x => { x.water = before; });
      });
    }
    if (qlDialog?.open && qlMode === 'water') renderQL();
  }

  /* ===== 1. 3 Circular KPI Rings ===== */
  const RING_R = 26;
  const RING_C = 2 * Math.PI * RING_R;
  function ringSvg(ratio, color, iconSvg) {
    const p = clamp(ratio, 0, 1);
    const offset = RING_C * (1 - p);
    return `<svg class="musq-ring-svg" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="${RING_R}" class="musq-ring-bg"/>
      <circle cx="32" cy="32" r="${RING_R}" class="musq-ring-fg" style="stroke:${color};stroke-dasharray:${RING_C.toFixed(1)};stroke-dashoffset:${offset.toFixed(1)}"/>
      <g class="musq-ring-ic" style="color:${color}">${iconSvg}</g>
    </svg>`;
  }

  function renderRings() {
    const box = $('#musqRings');
    if (!box) return;
    const todayStr = localDay();
    const t = getTargets();
    const x = dayTotals(todayStr);
    const ses = currentSessionInfo();
    const logAll = window.DK_TRAIN_LOG?.all?.() || [];
    const todaySets = logAll.filter(r => r.date === todayStr).length;

    const kcalRem = t.kcalGoal - x.kcal;
    const waterRem = t.waterGoal - x.water;
    const kcalSub = kcalRem > 0 ? `Còn ${fmt(kcalRem)}` : kcalRem === 0 ? 'Đủ mục tiêu' : `Vượt ${fmt(-kcalRem)}`;
    const waterSub = waterRem > 0 ? `Còn ${fmt(waterRem / 1000, 1)} L` : 'Đủ nước ✓';
    const walkMain = x.walkSteps > 0 ? fmt(x.walkSteps) : '—';
    const walkSub = x.walkSteps > 0 ? `${fmt(x.walkMins)} p · ${fmt(x.walkKcal)} kcal` : `Mục tiêu ${fmt(t.stepGoal)}`;

    const walkRatio = clamp(x.walkSteps / Math.max(1, t.stepGoal), 0, 1);
    let leftPct;
    if (!ses || ses.rest) {
      const workRatio = isWorkoutDoneToday() || todaySets > 0 ? 1 : clamp(x.walkSteps / Math.max(2500, Math.round(t.stepGoal * 0.6)), 0, 1);
      leftPct = Math.round(workRatio * 100);
    } else {
      const trainRatio = ses.done ? 1 : clamp(todaySets / Math.max(1, ses.sets || 6), 0, 0.95);
      leftPct = Math.round((trainRatio * 0.65 + walkRatio * 0.35) * 100);
    }

    const kcalRatio = x.kcal <= 0
      ? 0
      : x.kcal <= t.kcalGoal * 1.15
        ? clamp(x.kcal / Math.max(1, t.kcalGoal), 0, 1)
        : clamp(1 - (x.kcal - t.kcalGoal * 1.15) / (t.kcalGoal * 0.6), 0.4, 1);
    const waterRatio = clamp(x.water / Math.max(1, t.waterGoal), 0, 1);
    const sleepHrs = x.d.sleep ? x.d.sleep.hours + (x.d.sleep.mins || 0) / 60 : 0;
    const sleepRatio = sleepHrs > 0 ? clamp(sleepHrs / 7.5, 0, 1) : 0;
    const rightPct = Math.round((kcalRatio * 0.40 + waterRatio * 0.30 + sleepRatio * 0.30) * 100);

    const diff = rightPct - leftPct;
    const tilt = (leftPct === 0 && rightPct === 0) ? 0 : clamp(diff * 0.11, -9, 9);
    let bState = 'warming', bBadge = 'Đang vào nhịp', bHint = 'Tiếp tục ghi nhận trong ngày để giữ hai bên ngang bằng.';
    if (leftPct === 0 && rightPct === 0) {
      bState = 'idle'; bBadge = 'Chờ ghi nhận'; bHint = 'Ghi bữa ăn, nước, ngủ và vận động để cân hai đầu thanh đòn.';
    } else if (Math.abs(diff) <= 15 && (leftPct + rightPct) >= 40) {
      bState = 'balanced'; bBadge = 'Thanh đòn cân bằng'; bHint = 'Tập luyện và phục hồi hôm nay đang cân đối rất tốt.';
    } else if (diff < -15) {
      bState = 'left'; bBadge = 'Nghiêng về Vận động'; bHint = 'Bạn vận động tốt — nhớ nạp thêm nước, đạm hoặc ghi giấc ngủ để cân lại.';
    } else if (diff > 15) {
      bState = 'right'; bBadge = 'Nghiêng về Phục hồi'; bHint = 'Nạp năng lượng ổn — thêm vài phút đi bộ hoặc hoàn thành buổi tập nhé.';
    }

    const plateFill = (pct, th, color) => pct >= th ? color : 'var(--dk-plate-off)';
    const kcalPct = Math.round(clamp(x.kcal / Math.max(1, t.kcalGoal), 0, 1) * 100);
    const waterPct = Math.round(waterRatio * 100);
    const walkPct = Math.round(walkRatio * 100);

    box.innerHTML = `<div class="dk-barbell-card is-${bState}">
      <div class="dk-barbell-head">
        <div>
          <span class="dk-bb-eyebrow">CHỈ SỐ ĐỘC QUYỀN DK</span>
          <h2>Cân bằng thanh đòn</h2>
        </div>
        <span class="dk-bb-badge is-${bState}">${bBadge}</span>
      </div>
      <div class="dk-barbell-stage">
        <div class="dk-bb-side is-left">
          <span>Vận động</span>
          <b>${leftPct}<small>%</small></b>
        </div>
        <svg class="dk-barbell-svg" viewBox="0 0 360 92" aria-label="Thanh đòn cân bằng: Vận động ${leftPct} phần trăm, Phục hồi ${rightPct} phần trăm" role="img">
          <path d="M166 86 L180 54 L194 86 Z" class="dk-bb-stand"/>
          <line x1="152" y1="86" x2="208" y2="86" class="dk-bb-base"/>
          <g class="dk-barbell-beam" data-tilt="${tilt.toFixed(1)}" style="transform: rotate(${tilt.toFixed(1)}deg)">
            <rect x="28" y="47" width="304" height="6" rx="3" class="dk-bb-shaft"/>
            <line x1="138" y1="47" x2="138" y2="53" class="dk-bb-knurl"/>
            <line x1="222" y1="47" x2="222" y2="53" class="dk-bb-knurl"/>
            <rect x="40" y="34" width="10" height="32" rx="3" style="fill:${plateFill(leftPct, 82, 'var(--red)')}"/>
            <rect x="54" y="27" width="12" height="46" rx="3.5" style="fill:${plateFill(leftPct, 50, 'var(--red)')}"/>
            <rect x="70" y="20" width="14" height="60" rx="4" style="fill:${plateFill(leftPct, 15, 'var(--red)')}"/>
            <rect x="88" y="42" width="7" height="16" rx="2" class="dk-bb-collar"/>
            <rect x="265" y="42" width="7" height="16" rx="2" class="dk-bb-collar"/>
            <rect x="276" y="20" width="14" height="60" rx="4" style="fill:${plateFill(rightPct, 15, 'var(--musq-ok)')}"/>
            <rect x="294" y="27" width="12" height="46" rx="3.5" style="fill:${plateFill(rightPct, 50, 'var(--musq-ok)')}"/>
            <rect x="310" y="34" width="10" height="32" rx="3" style="fill:${plateFill(rightPct, 82, 'var(--musq-ok)')}"/>
          </g>
          <circle cx="180" cy="50" r="6" class="dk-bb-pivot"/>
        </svg>
        <div class="dk-bb-side is-right">
          <span>Phục hồi</span>
          <b>${rightPct}<small>%</small></b>
        </div>
      </div>
      <p class="dk-bb-hint">${bHint}</p>
      <div class="dk-barbell-metrics">
        <button type="button" class="musq-ring-card dk-metric-tile" data-ql="food" aria-label="Calo hôm nay ${fmt(x.kcal)} kcal, ${kcalSub}. Chạm để ghi ăn">
          <div class="dk-mt-top"><span>Calo</span><em aria-hidden="true">+</em></div>
          <b>${fmt(x.kcal)} <small>kcal</small></b>
          <div class="dk-m-bar"><i style="width:${kcalPct}%;background:${x.kcal > t.kcalGoal ? 'var(--musq-warn)' : 'var(--musq-ok)'}"></i></div>
          <span class="dk-mt-sub">${kcalSub}</span>
        </button>
        <button type="button" class="musq-ring-card dk-metric-tile is-water" data-add-water="250" aria-label="Nước hôm nay ${fmt(x.water / 1000, 2)} lít, ${waterSub}. Chạm để thêm 250 ml">
          <div class="dk-mt-top"><span>Nước</span><em class="is-pill" aria-hidden="true">+250</em></div>
          <b>${fmt(x.water / 1000, 2)} <small>L</small></b>
          <div class="dk-m-bar"><i style="width:${waterPct}%;background:var(--musq-water)"></i></div>
          <span class="dk-mt-sub">${waterSub}</span>
        </button>
        <button type="button" class="musq-ring-card dk-metric-tile" data-ql="walk" aria-label="Đi bộ hôm nay ${walkMain} bước, ${walkSub}. Chạm để ghi đi bộ">
          <div class="dk-mt-top"><span>Đi bộ</span><em aria-hidden="true">+</em></div>
          <b>${walkMain}${x.walkSteps > 0 ? ' <small>bước</small>' : ''}</b>
          <div class="dk-m-bar"><i style="width:${walkPct}%;background:var(--red)"></i></div>
          <span class="dk-mt-sub">${walkSub}</span>
        </button>
      </div>
    </div>`;
  }

  /* ===== 2. Today Timeline & Goal Weight ===== */
  let reorderMode = false;

  function activeMealSlot(bySlot) {
    const h = new Date().getHours();
    const pref = h < 11 ? ['sang', 'trua', 'toi'] : h < 15 ? ['trua', 'toi', 'sang'] : ['toi', 'sang', 'trua'];
    return pref.find(s => !(bySlot[s] > 0)) || pref[0];
  }

  function renderTimeline() {
    const box = $('#musqTimeline');
    if (!box) return;
    const t = getTargets();
    const x = dayTotals();
    const d = x.d;
    const focusMeal = activeMealSlot(x.bySlot);
    const ses = currentSessionInfo();

    const sleepText = d.sleep
      ? `${d.sleep.hours} giờ${d.sleep.mins ? ' ' + d.sleep.mins : ''}${d.sleep.wake ? ' · dậy ' + d.sleep.wake : ''}`
      : 'Chưa ghi';
    const weightText = d.weight ? `${fmt(d.weight, 1)} kg` : `${fmt(t.curW, 1)} kg (hồ sơ)`;

    const renderOrderControls = (idx, len) => reorderMode
      ? `<span class="musq-ord-btns">
          <button type="button" data-ord-up="${idx}" ${idx === 0 ? 'disabled' : ''} aria-label="Đưa lên">↑</button>
          <button type="button" data-ord-dn="${idx}" ${idx === len - 1 ? 'disabled' : ''} aria-label="Đưa xuống">↓</button>
        </span>`
      : '';

    const order = state.timelineOrder.filter(k => DEFAULT_ORDER.includes(k));
    const rowsHtml = order.map((key, idx) => {
      const ordBtns = renderOrderControls(idx, order.length);
      if (key === 'sleep') {
        const done = !!d.sleep;
        return `<div class="musq-tl-row ${done ? 'is-done' : ''}">
          <span class="musq-tl-dot" aria-hidden="true">${done ? '✓' : '🌙'}</span>
          <div class="musq-tl-main"><b>Ngủ</b><small>${esc(sleepText)}</small></div>
          ${ordBtns}
          <button type="button" class="musq-tl-act" data-mini="sleep" aria-label="Ghi giấc ngủ">${done ? '✎' : '+'}</button>
        </div>`;
      }
      if (key === 'weight') {
        const done = !!d.weight;
        return `<div class="musq-tl-row ${done ? 'is-done' : ''}">
          <span class="musq-tl-dot" aria-hidden="true">${done ? '✓' : '⚖'}</span>
          <div class="musq-tl-main"><b>Cân nặng</b><small>${esc(weightText)}</small></div>
          ${ordBtns}
          <button type="button" class="musq-tl-act" data-mini="weight" aria-label="Ghi cân nặng">${done ? '✎' : '+'}</button>
        </div>`;
      }
      if (key === 'workout') {
        if (!ses || ses.rest) {
          return `<div class="musq-tl-row">
            <span class="musq-tl-dot" aria-hidden="true">🧘</span>
            <div class="musq-tl-main"><b>Ngày nghỉ</b><small>Giãn cơ nhẹ hoặc đi bộ</small></div>
            ${ordBtns}
            <button type="button" class="musq-tl-act" data-ql="walk" aria-label="Ghi đi bộ nhẹ">+</button>
          </div>`;
        }
        const shortT = String(ses.title || 'Buổi tập').split(' · ')[0];
        return `<div class="musq-tl-row ${ses.done ? 'is-done' : ''}">
          <span class="musq-tl-dot" aria-hidden="true">${ses.done ? '✓' : '🏋'}</span>
          <div class="musq-tl-main"><b>${esc(shortT)}</b><small>${ses.sets} hiệp · ${ses.mins} phút${ses.done ? ' · Đã xong' : ''}</small></div>
          ${ordBtns}
          <button type="button" class="musq-tl-act is-play" data-start-today="${ses.dow}" aria-label="Bắt đầu buổi tập">▶</button>
        </div>`;
      }
      // Meal row: sang, trua, toi
      const targetK = Math.round(t.kcalGoal * SLOT_PCT[key] / 10) * 10;
      const loggedK = Math.round(x.bySlot[key] || 0);
      const done = loggedK > 0;
      const isExpanded = !reorderMode && key === focusMeal;
      if (isExpanded) {
        return `<div class="musq-tl-row is-active-meal">
          <span class="musq-tl-dot" aria-hidden="true">${done ? '✓' : SLOT_ICON[key]}</span>
          <div class="musq-meal-hero">
            <div>
              <span class="musq-meal-tag">${done ? 'Đã ghi ' + fmt(loggedK) + ' kcal' : 'Bữa tiếp theo'}</span>
              <b>${SLOT_LABEL[key]}</b>
              <small>~${fmt(targetK)} kcal</small>
              <button type="button" class="musq-meal-cta" data-ql="food" data-slot="${key}">+ Ghi</button>
            </div>
            <img src="assets/images/thumb/${SLOT_FIG[key]}.webp" alt="" width="88" height="88" loading="lazy">
          </div>
        </div>`;
      }
      return `<div class="musq-tl-row ${done ? 'is-done' : ''}">
        <span class="musq-tl-dot" aria-hidden="true">${done ? '✓' : SLOT_ICON[key]}</span>
        <div class="musq-tl-main"><b>${SLOT_LABEL[key]}</b><small>${done ? fmt(loggedK) + ' / ~' + fmt(targetK) + ' kcal' : '~' + fmt(targetK) + ' kcal'}</small></div>
        ${ordBtns}
        <button type="button" class="musq-tl-act" data-ql="food" data-slot="${key}" aria-label="Ghi ${SLOT_LABEL[key]}">+</button>
      </div>`;
    }).join('');

    const tasksHtml = d.tasks.map(tk => `
      <div class="musq-tl-row is-task ${tk.done ? 'is-done' : ''}">
        <button type="button" class="musq-tl-check" data-task-toggle="${esc(tk.id)}" aria-label="${tk.done ? 'Bỏ đánh dấu' : 'Hoàn thành'} ${esc(tk.title)}">${tk.done ? '✓' : ''}</button>
        <div class="musq-tl-main"><b>${esc(tk.title)}</b>${tk.note ? `<small>${esc(tk.note)}</small>` : ''}</div>
        <button type="button" class="musq-tl-del" data-task-del="${esc(tk.id)}" aria-label="Xóa việc">×</button>
      </div>`).join('');

    box.innerHTML = `<div class="musq-tl-card">
      <div class="musq-tl-list">${rowsHtml}${tasksHtml}</div>
      <div class="musq-tl-foot">
        <button type="button" class="musq-tl-link" data-mini="task">+ Thêm việc</button>
        <button type="button" class="musq-tl-link ${reorderMode ? 'is-on' : ''}" data-toggle-reorder>${reorderMode ? 'Xong' : 'Sắp xếp'}</button>
      </div>
    </div>`;
  }

  function renderGoalWeight() {
    const box = $('#musqGoalWeight');
    if (!box) return;
    const t = getTargets();
    const cur = getDay().weight || t.curW;
    const goal = t.goalW;
    const start = Number(state.startWeight) || cur;
    const diff = goal - cur;
    const absDiff = Math.abs(diff);
    let eta = 'Đang duy trì';
    if (absDiff >= 0.2) {
      const weeks = Math.max(1, Math.ceil(absDiff / 0.35));
      const etaDate = new Date();
      etaDate.setDate(etaDate.getDate() + weeks * 7);
      eta = `khoảng ${etaDate.getDate()} tháng ${etaDate.getMonth() + 1}`;
    }
    const span = Math.abs(goal - start);
    const pct = span < 0.2 ? 100 : clamp(((goal > start ? cur - start : start - cur) / span) * 100, 0, 100);
    const deltaLabel = absDiff < 0.2 ? 'Đã đạt mục tiêu' : `Còn ${fmt(absDiff, 1)} kg`;

    box.innerHTML = `<button type="button" class="musq-gw-card" data-mini="weight" aria-label="Cập nhật cân nặng và mục tiêu">
      <div class="musq-gw-top">
        <div><b>${fmt(cur, 1)} <small>kg</small></b><span>${deltaLabel}</span></div>
        <div class="musq-gw-right"><b>Mục tiêu ${fmt(goal, 1)} kg</b><span>${eta}</span></div>
      </div>
      <div class="musq-gw-bar"><i style="width:${pct.toFixed(1)}%"></i></div>
    </button>`;
  }

  /* ===== 3. Muscle Readiness (#dkGroups) & Counts (#dkRail) ===== */
  function workedMusclesSince(daysAgo) {
    const cutoff = shiftDay(localDay(), -daysAgo);
    const hit = new Set();
    const done = F.S?.done || {};
    for (const s of Object.values(done)) {
      if (s && typeof s.date === 'string' && s.date >= cutoff && Array.isArray(s.ids)) {
        for (const id of s.ids) {
          const ex = EXM[id];
          if (ex?.pri) ex.pri.forEach(m => hit.add(m));
        }
      }
    }
    const logged = window.DK_TRAIN_LOG?.all?.() || [];
    for (const row of logged) {
      if (row && typeof row.date === 'string' && row.date >= cutoff && EXM[row.exercise]) {
        EXM[row.exercise].pri.forEach(m => hit.add(m));
      }
    }
    return hit;
  }

  function groupIsHit(group, hitSet) {
    if (hitSet.has(group)) return true;
    const members = L?.groups?.[group];
    if (Array.isArray(members) && members.some(m => hitSet.has(m))) return true;
    const list = L ? L.list('all', group, '') : [];
    return list.some(e => e.pri?.some(m => hitSet.has(m)));
  }

  function enhanceGroups() {
    if (!L) return;
    const recent = workedMusclesSince(1);
    for (const btn of $$('#dkGroups button[data-group]')) {
      const g = btn.dataset.group;
      const count = L.list('all', g, '').length;
      const rest = groupIsHit(g, recent);
      btn.classList.toggle('is-ready', !rest);
      btn.classList.toggle('is-rest', rest);
      let meta = btn.querySelector('.musq-g-meta');
      if (!meta) {
        meta = document.createElement('span');
        meta.className = 'musq-g-meta';
        btn.appendChild(meta);
      }
      meta.innerHTML = `<small class="musq-g-cnt">${count} bài tập</small><em class="musq-g-status ${rest ? 'is-rest' : 'is-ready'}">${rest ? '● Đang phục hồi' : '● Sẵn sàng'}</em>`;
    }
    for (const btn of $$('#dkRail button[data-group]')) {
      const g = btn.dataset.group;
      const count = g === 'all' ? (D.EX?.length || 160) : L.list('all', g, '').length;
      let badge = btn.querySelector('.musq-rail-cnt');
      if (!badge) {
        badge = document.createElement('i');
        badge.className = 'musq-rail-cnt';
        btn.appendChild(badge);
      }
      badge.textContent = String(count);
    }
  }

  /* ===== 4. Bento 6-Card Progress Overview (#musqProgress) ===== */
  function frontBodySvg(hit7) {
    const c = g => groupIsHit(g, hit7) ? '#d61912' : '#cfd5d0';
    return `<svg class="musq-body-svg" viewBox="0 0 80 140" aria-hidden="true">
      <circle cx="40" cy="14" r="9" fill="#c7cdc8"/>
      <rect x="36" y="23" width="8" height="6" rx="2" fill="#c7cdc8"/>
      <ellipse cx="22" cy="36" rx="7" ry="6" fill="${c('shoulders')}"/>
      <ellipse cx="58" cy="36" rx="7" ry="6" fill="${c('shoulders')}"/>
      <rect x="26" y="30" width="28" height="17" rx="4" fill="${c('chest')}"/>
      <rect x="31" y="48" width="18" height="22" rx="4" fill="${c('abs')}"/>
      <rect x="26" y="50" width="4.5" height="18" rx="2" fill="${c('obliques')}"/>
      <rect x="49.5" y="50" width="4.5" height="18" rx="2" fill="${c('obliques')}"/>
      <rect x="13" y="42" width="7" height="20" rx="3.5" fill="${c('biceps')}"/>
      <rect x="60" y="42" width="7" height="20" rx="3.5" fill="${c('biceps')}"/>
      <rect x="12" y="64" width="6" height="20" rx="3" fill="#c7cdc8"/>
      <rect x="62" y="64" width="6" height="20" rx="3" fill="#c7cdc8"/>
      <rect x="27" y="72" width="11" height="31" rx="5" fill="${c('quads')}"/>
      <rect x="42" y="72" width="11" height="31" rx="5" fill="${c('quads')}"/>
      <rect x="28" y="106" width="9" height="26" rx="4.5" fill="${c('calves')}"/>
      <rect x="43" y="106" width="9" height="26" rx="4.5" fill="${c('calves')}"/>
    </svg>`;
  }

  function renderProgress() {
    const box = $('#musqProgress');
    if (!box) return;
    const todayStr = localDay();
    const t = getTargets();
    const info = F.weekInfo?.();
    const days = F.S?.plan?.days || [];
    const doneWeek = info ? days.filter(d => F.S?.done?.[info.WKEY + ':' + d]).length : 0;
    const totalWeek = Math.max(1, days.length);
    const pctW = doneWeek / totalWeek;
    const ses = currentSessionInfo();

    // 7-day history arrays
    const last7 = [];
    for (let i = 6; i >= 0; i--) last7.push(shiftDay(todayStr, -i));
    const logAll = window.DK_TRAIN_LOG?.all?.() || [];
    const volByDay = last7.map(day => logAll.filter(r => r.date === day).reduce((a, r) => a + (r.kind === 'reps' ? r.amount * (r.kg || 1) : r.amount), 0));
    const setsWeek = logAll.filter(r => r.date >= last7[0]).length;
    const maxVol = Math.max(1, ...volByDay);
    const sparkPts = volByDay.map((v, i) => `${10 + i * 20},${34 - (v / maxVol) * 24}`).join(' ');

    const hit7 = workedMusclesSince(6);
    const hitCount = GROUP_LIST.filter(g => groupIsHit(g, hit7)).length;

    const todayTotals = dayTotals(todayStr);
    const ateOk = todayTotals.kcal > 0;
    const sleepOk = !!todayTotals.d.sleep;
    const workOk = isWorkoutDoneToday();

    const sleepVals = last7.map(d => getDay(d).sleep).filter(Boolean).map(s => s.hours + (s.mins || 0) / 60);
    const sleepAvg = sleepVals.length ? sleepVals.reduce((a, b) => a + b, 0) / sleepVals.length : 0;

    const stepVals = last7.map(d => dayTotals(d).walkSteps);
    const stepSum = stepVals.reduce((a, b) => a + b, 0);
    const stepDays = stepVals.filter(v => v > 0).length;
    const stepAvg = stepDays ? Math.round(stepSum / stepDays) : 0;
    const curW = todayTotals.d.weight || t.curW;

    const stepDots = stepVals.map(v => `<i class="musq-step-dot ${v > 0 ? 'on' : ''} ${v >= t.stepGoal ? 'full' : ''}"></i>`).join('');

    box.innerHTML = `
      <div class="dk-head dk-sub"><h2>Tiến độ tổng quan</h2><a href="#lich-trinh">Chi tiết ↗</a></div>
      <div class="musq-prog-hero">
        <div class="musq-prog-ring">
          ${ringSvg(pctW, doneWeek === totalWeek ? '#1f7a53' : '#c8102e', `<text x="32" y="37" text-anchor="middle" class="musq-ring-num">${doneWeek}/${totalWeek}</text>`)}
        </div>
        <div class="musq-prog-copy">
          <b>${doneWeek === totalWeek ? 'Hoàn thành mục tiêu tuần!' : doneWeek === 0 ? 'Tập buổi đầu tiên tuần này nhé' : `Còn ${totalWeek - doneWeek} buổi trong tuần`}</b>
          <small>${setsWeek} hiệp đã ghi trong 7 ngày qua</small>
        </div>
        ${ses && !ses.rest ? `<button type="button" class="musq-prog-cta" data-start-today="${ses.dow}">${ses.done ? 'Tập lại' : 'Bắt đầu tập'}</button>` : `<button type="button" class="musq-prog-cta" data-ql="walk">Đi bộ nhẹ</button>`}
      </div>
      <div class="musq-bento">
        <a class="musq-bento-card" href="#dkTrainingLog">
          <div class="musq-b-hd"><b>Sức mạnh</b><span aria-hidden="true">›</span></div>
          <p>${setsWeek ? `${setsWeek} hiệp tuần này` : 'Ghi 1 bài để thấy tiến bộ'}</p>
          <svg class="musq-spark" viewBox="0 0 140 42" aria-hidden="true">
            <line x1="8" y1="34" x2="132" y2="34" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="3 3"/>
            ${setsWeek ? `<polyline fill="none" stroke="var(--red)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${sparkPts}"/>` : ''}
            ${volByDay.map((v, i) => v > 0 ? `<circle cx="${10 + i * 20}" cy="${34 - (v / maxVol) * 24}" r="3.5" fill="var(--red)"/>` : '').join('')}
          </svg>
        </a>
        <a class="musq-bento-card musq-b-muscle" href="#luyen-tap">
          <div>
            <div class="musq-b-hd"><b>Nhóm cơ</b><span aria-hidden="true">›</span></div>
            <p>${hitCount ? `${hitCount} nhóm đã tập 7 ngày` : 'Tập đâu, sáng đó'}</p>
          </div>
          ${frontBodySvg(hit7)}
        </a>
        <button type="button" class="musq-bento-card" data-mini="weight">
          <div class="musq-b-hd"><b>Cân nặng</b><span aria-hidden="true">›</span></div>
          <div class="musq-b-big">${fmt(curW, 1)} <small>kg</small></div>
          <p>Mục tiêu ${fmt(t.goalW, 1)} kg</p>
          <div class="musq-b-dash"></div>
        </button>
        <div class="musq-bento-card">
          <div class="musq-b-hd"><b>Ăn · Ngủ · Tập</b></div>
          <p>${[ateOk, sleepOk, workOk].filter(Boolean).length}/3 thói quen hôm nay</p>
          <div class="musq-habits">
            <span class="${ateOk ? 'on' : ''}" title="Ăn uống">🍴</span>
            <span class="${sleepOk ? 'on' : ''}" title="Giấc ngủ">🌙</span>
            <span class="${workOk ? 'on' : ''}" title="Tập luyện">🏋</span>
          </div>
        </div>
        <button type="button" class="musq-bento-card" data-mini="sleep">
          <div class="musq-b-hd"><b>Giấc ngủ</b><span aria-hidden="true">›</span></div>
          <div class="musq-b-big">${todayTotals.d.sleep ? `${todayTotals.d.sleep.hours}g${todayTotals.d.sleep.mins ? todayTotals.d.sleep.mins : ''}` : '—'}</div>
          <p>${sleepAvg ? `TB 7 ngày: ${fmt(sleepAvg, 1)} giờ` : 'Ghi giấc ngủ đêm qua'}</p>
        </button>
        <button type="button" class="musq-bento-card" data-ql="walk">
          <div class="musq-b-hd"><b>Đi bộ</b><span aria-hidden="true">›</span></div>
          <div class="musq-b-big">${stepAvg ? fmt(stepAvg) : '—'} <small>${stepAvg ? '/ngày' : ''}</small></div>
          <p>${todayTotals.walkSteps ? `Hôm nay ${fmt(todayTotals.walkSteps)} bước` : `Mục tiêu ${fmt(t.stepGoal)} bước`}</p>
          <div class="musq-step-dots">${stepDots}</div>
        </button>
      </div>`;
  }

  /* ===== 5. Quick Log Sheet (#musqQuickLog) ===== */
  const qlDialog = $('#musqQuickLog');
  let qlMode = 'food'; // 'food' | 'water' | 'walk'
  let qlSubTab = 'search'; // 'search' | 'saved' | 'today'
  let qlSlot = 'sang';
  let qlSearch = '';
  let qlPicked = null; // catalog item object
  let qlQty = 1;
  let qlWalkUnit = 'mins'; // 'mins' | 'steps'
  let qlWalkVal = 30;
  let qlNlpMsg = '';

  function openQuickLog(mode = 'food', slot = null) {
    if (!qlDialog) return;
    qlMode = mode;
    qlSlot = slot || activeMealSlot(dayTotals().bySlot);
    qlPicked = null;
    qlQty = 1;
    qlSubTab = 'search';
    qlNlpMsg = '';
    if (mode === 'food') qlWalkVal = 30;
    renderQL();
    if (!qlDialog.open) qlDialog.showModal();
  }

  function parseNaturalInput(text) {
    const raw = String(text || '').trim();
    if (!raw) return;
    const q = norm(raw);
    const day = localDay();

    // 1. Sleep: "ngu 7.5 gio" / "ngu 8 tieng"
    const mSleep = q.match(/(?:ngu)\s*(\d+(?:[.,]\d+)?)\s*(?:gio|tieng|h)/);
    if (mSleep) {
      const val = clamp(parseFloat(mSleep[1].replace(',', '.')), 3, 12);
      const hrs = Math.floor(val), mins = Math.round((val - hrs) * 60 / 15) * 15;
      mutateDay(day, d => { d.sleep = { hours: hrs + (mins === 60 ? 1 : 0), mins: mins === 60 ? 0 : mins, wake: d.sleep?.wake || '06:30' }; });
      qlNlpMsg = `Đã ghi giấc ngủ: ${hrs} giờ${mins ? ' ' + mins : ''}.`;
      renderQL(); return;
    }

    // 2. Weight: "can 65.5 kg" / "65.5kg"
    const mWeight = q.match(/(?:can nang|can)?\s*(\d{2,3}(?:[.,]\d+)?)\s*kg/);
    if (mWeight) {
      const w = clamp(parseFloat(mWeight[1].replace(',', '.')), 30, 250);
      saveWeightValue(w, null);
      qlNlpMsg = `Đã ghi cân nặng: ${fmt(w, 1)} kg.`;
      renderQL(); return;
    }

    // 3. Water: "500 ml" / "0.5 l" / "2 ly nuoc"
    const mWaterMl = q.match(/(\d{2,4})\s*ml/);
    const mWaterL = q.match(/(\d+(?:[.,]\d+)?)\s*(?:l|lit)\b/);
    if (mWaterMl || mWaterL || (q.includes('nuoc') && /\d/.test(q))) {
      const ml = mWaterMl ? Number(mWaterMl[1]) : mWaterL ? Math.round(parseFloat(mWaterL[1].replace(',', '.')) * 1000) : 250;
      addWaterQuick(clamp(ml, 50, 3000));
      qlMode = 'water';
      qlNlpMsg = `Đã thêm ${fmt(ml)} ml nước.`;
      renderQL(); return;
    }

    // 4. Walking: "di bo 30 phut" / "3000 buoc"
    const mStep = q.match(/(\d{3,6})\s*buoc/);
    const mWalk = q.match(/(?:di bo|chay bo|walk)\s*(\d{1,3})\s*(?:phut|p)?/);
    if (mStep || mWalk) {
      const curW = getTargets().curW;
      const mins = mWalk ? Number(mWalk[1]) : Math.max(1, Math.round(Number(mStep[1]) / 100));
      const steps = mStep ? Number(mStep[1]) : mins * 100;
      const kcal = Math.round(mins * 2.4 * (curW / 68));
      mutateDay(day, d => { d.walk.push({ id: uid(), mins, steps, kcal, ts: Date.now() }); });
      qlMode = 'walk';
      qlNlpMsg = `Đã ghi đi bộ ${fmt(mins)} phút (≈ ${fmt(steps)} bước · ${fmt(kcal)} kcal).`;
      renderQL(); return;
    }

    // 5. Food: e.g. "2 trung", "1 pho bo", "thit nuong xien"
    const mQty = q.match(/^(\d+(?:[.,]\d+)?)\s+(.+)/);
    const qty = mQty ? clamp(parseFloat(mQty[1].replace(',', '.')), 0.5, 20) : 1;
    const term = mQty ? mQty[2] : q;
    const hit = CATALOG.find(item => item.key.includes(term)) || CATALOG.find(item => term.split(' ').filter(w => w.length >= 2).every(w => item.key.includes(w)));
    if (hit) {
      qlMode = 'food';
      qlSubTab = 'search';
      qlPicked = hit;
      qlQty = qty;
      qlNlpMsg = `Tìm thấy “${hit.name}” — kiểm tra khẩu phần rồi bấm + Thêm vào bữa.`;
      renderQL(); return;
    }

    // Fallback: filter food list
    qlMode = 'food';
    qlSubTab = 'search';
    qlSearch = raw;
    qlNlpMsg = '';
    renderQL();
  }

  function renderAutoFitPanel(t, x) {
    const it = qlPicked;
    const kcal = Math.round(it.kcal * qlQty);
    const pro = Math.round(it.pro * qlQty * 10) / 10;
    const fat = Math.round(it.fat * qlQty * 10) / 10;
    const carb = Math.round(it.carb * qlQty * 10) / 10;

    const mealTarget = Math.round(t.kcalGoal * SLOT_PCT[qlSlot] / 10) * 10;
    const mealLogged = Math.round(x.bySlot[qlSlot] || 0);
    const rem = mealTarget - mealLogged;
    const slotName = SLOT_LABEL[qlSlot];

    let fitHtml = '';
    if (rem > 40) {
      const tol = Math.max(45, rem * 0.15);
      const diff = kcal - rem;
      if (Math.abs(diff) <= tol) {
        fitHtml = `<div class="musq-fit is-ok"><b>✓ Vừa ~${fmt(mealTarget)} kcal cho ${slotName}</b><span>Khẩu phần ${fmtQty(qlQty)} (${fmt(kcal)} kcal) cân đối với bữa này.</span></div>`;
      } else {
        const recQty = Math.max(0.5, Math.round((rem / Math.max(1, it.kcal)) * 2) / 2);
        const recKcal = Math.round(recQty * it.kcal);
        const msg = diff < 0
          ? `Thiếu khoảng ${fmt(Math.abs(diff))} kcal · ~${fmt(mealTarget)} kcal cho ${slotName}`
          : `Dư khoảng ${fmt(diff)} kcal · ~${fmt(mealTarget)} kcal cho ${slotName}`;
        fitHtml = `<div class="musq-fit is-tip">
          <div><b>${msg}</b><span>${esc(it.name)}: dùng <b>≈&nbsp;${fmtQty(recQty)}</b> (${esc(it.unit)}) để vừa ~${fmt(recKcal)} kcal</span></div>
          <button type="button" class="musq-fit-btn" data-autofit="${recQty}">Áp dụng</button>
        </div>`;
      }
    } else {
      fitHtml = `<div class="musq-fit is-ok"><b>${slotName} đã đạt ~${fmt(mealTarget)} kcal</b><span>Tổng bữa hiện tại: ${fmt(mealLogged)} kcal.</span></div>`;
    }

    return `<div class="musq-picked">
      <div class="musq-picked-hd">
        <div><b>${esc(it.name)}</b><small>${esc(it.unit)}</small></div>
        <button type="button" class="musq-chip-sm" data-ql-back>← Chọn món khác</button>
      </div>
      <div class="musq-stepper">
        <button type="button" data-qty-step="-0.5" ${qlQty <= 0.5 ? 'disabled' : ''} aria-label="Giảm khẩu phần">−</button>
        <strong>${fmtQty(qlQty)}</strong>
        <button type="button" data-qty-step="0.5" aria-label="Tăng khẩu phần">+</button>
      </div>
      <div class="musq-macro-line"><b>${fmt(kcal)} kcal</b> · Đạm ${fmt(pro, 1)}g · Béo ${fmt(fat, 1)}g · Bột ${fmt(carb, 1)}g</div>
      ${fitHtml}
      <div class="musq-picked-acts">
        <button type="button" class="musq-btn-pri" data-add-picked>+ Thêm vào ${slotName}</button>
        <button type="button" class="musq-btn-sec" data-save-picked>Lưu thành Bữa của tôi</button>
      </div>
    </div>`;
  }

  function renderQL() {
    if (!qlDialog) return;
    const t = getTargets();
    const x = dayTotals();
    const kcalRem = Math.max(0, t.kcalGoal - x.kcal);
    const waterRem = Math.max(0, t.waterGoal - x.water);

    const head = `
      <div class="musq-sheet-hd">
        <h2 id="musqQLTitle">Sổ tay hôm nay</h2>
        <button type="button" class="musq-x" data-close-ql aria-label="Đóng">×</button>
      </div>
      <div class="musq-ql-modes" role="tablist" aria-label="Loại ghi nhanh">
        <button type="button" class="musq-mode-card ${qlMode === 'food' ? 'on' : ''}" data-ql-mode="food">
          <span class="musq-m-ic" style="color:#16a34a">🍴</span>
          <b>Đồ ăn</b><small>${kcalRem > 0 ? 'Còn ' + fmt(kcalRem) + ' kcal' : 'Đủ mục tiêu'}</small>
        </button>
        <button type="button" class="musq-mode-card ${qlMode === 'water' ? 'on' : ''}" data-ql-mode="water">
          <span class="musq-m-ic" style="color:#0ea5e9">💧</span>
          <b>Nước</b><small>${waterRem > 0 ? 'Còn ' + fmt(waterRem / 1000, 1) + ' L' : 'Đủ nước'}</small>
        </button>
        <button type="button" class="musq-mode-card ${qlMode === 'walk' ? 'on' : ''}" data-ql-mode="walk">
          <span class="musq-m-ic" style="color:#f97316">🚶</span>
          <b>Đi bộ</b><small>${x.walkSteps > 0 ? fmt(x.walkSteps) + ' bước' : 'Chưa ghi'}</small>
        </button>
      </div>
      <form class="musq-nlp" id="musqNlpForm">
        <input id="musqNlpIn" type="text" placeholder="Gõ nhanh: “đi bộ 30 phút”, “2 trứng”…" autocomplete="off">
        <button type="submit">Ghi</button>
      </form>
      ${qlNlpMsg ? `<p class="musq-nlp-msg">${esc(qlNlpMsg)}</p>` : ''}`;

    let body = '';
    if (qlMode === 'food') {
      const slotPills = ['sang', 'trua', 'toi', 'phu'].map(s => `<button type="button" class="musq-pill ${qlSlot === s ? 'on' : ''}" data-ql-slot="${s}">${SLOT_LABEL[s]}</button>`).join('');
      const subTabs = `<div class="musq-subtabs">
        <button type="button" class="${qlSubTab === 'search' ? 'on' : ''}" data-ql-sub="search">Tìm món</button>
        <button type="button" class="${qlSubTab === 'saved' ? 'on' : ''}" data-ql-sub="saved">Bữa của tôi (${state.savedMeals.length})</button>
        <button type="button" class="${qlSubTab === 'today' ? 'on' : ''}" data-ql-sub="today">Hôm nay (${x.d.meals.length + x.d.legacyFood.length})</button>
      </div>`;

      if (qlPicked) {
        body = `<div class="musq-slots">${slotPills}</div>${renderAutoFitPanel(t, x)}`;
      } else if (qlSubTab === 'search') {
        const qn = norm(qlSearch);
        const matches = qn ? CATALOG.filter(it => it.key.includes(qn)) : CATALOG.slice(0, 26);
        body = `<div class="musq-slots">${slotPills}</div>${subTabs}
          <input id="musqFoodSearch" class="musq-search" type="search" value="${esc(qlSearch)}" placeholder="Tìm món Việt, thịt, phở, trứng, ức gà…" autocomplete="off">
          <div class="musq-food-list">
            ${matches.length ? matches.slice(0, 40).map(it => `<div class="musq-food-row">
              <div class="musq-food-meta"><b>${esc(it.name)}</b><small>${esc(it.unit)} · ${fmt(it.kcal)} kcal · Đạm ${fmt(it.pro, 1)}g</small></div>
              <button type="button" class="musq-add-dot" data-pick-food="${esc(it.id)}" aria-label="Chọn ${esc(it.name)}">+</button>
            </div>`).join('') : '<p class="musq-empty">Không tìm thấy món phù hợp. Thử gõ ngắn hơn như “thịt”, “phở”, “gà”.</p>'}
          </div>`;
      } else if (qlSubTab === 'saved') {
        const curSlotItems = x.d.meals.filter(m => m.slot === qlSlot);
        body = `<div class="musq-slots">${slotPills}</div>${subTabs}
          ${curSlotItems.length ? `<button type="button" class="musq-save-cur" data-save-slot-meal>+ Lưu ${curSlotItems.length} món trong ${SLOT_LABEL[qlSlot]} thành Bữa của tôi</button>` : ''}
          <div class="musq-food-list">
            ${state.savedMeals.length ? state.savedMeals.map(sm => {
              const totK = Math.round(sm.items.reduce((a, it) => a + (Number(it.kcal) || 0), 0));
              const totP = Math.round(sm.items.reduce((a, it) => a + (Number(it.pro) || 0), 0));
              return `<div class="musq-food-row">
                <div class="musq-food-meta"><b>${esc(sm.name)}</b><small>${sm.items.length} món · ${fmt(totK)} kcal · Đạm ${fmt(totP)}g</small></div>
                <div class="musq-row-acts">
                  <button type="button" class="musq-pill-pri" data-log-saved="${esc(sm.id)}">+ Ghi</button>
                  <button type="button" class="musq-tl-del" data-del-saved="${esc(sm.id)}" aria-label="Xóa bữa đã lưu">×</button>
                </div>
              </div>`;
            }).join('') : '<p class="musq-empty">Chưa có bữa nào được lưu.</p>'}
          </div>`;
      } else {
        const rows = x.d.meals.map(m => `<div class="musq-food-row">
          <div class="musq-food-meta"><b>${esc(m.name)} <span class="musq-slot-badge">${SLOT_LABEL[m.slot] || ''}</span></b><small>${fmtQty(m.qty)} × ${esc(m.unit)} · ${fmt(m.kcal)} kcal · Đạm ${fmt(m.pro, 1)}g</small></div>
          <button type="button" class="musq-tl-del" data-del-meal="${esc(m.id)}" aria-label="Xóa món">×</button>
        </div>`).join('');
        const legacy = x.d.legacyFood.map(id => {
          const f = F.foods?.[id];
          return f ? `<div class="musq-food-row"><div class="musq-food-meta"><b>${esc(f[1])}</b><small>${esc(f[2])} · ${fmt(f[3])} kcal (cũ)</small></div></div>` : '';
        }).join('');
        body = `<div class="musq-slots">${slotPills}</div>${subTabs}
          <div class="musq-sum-bar">Đã ghi: <b>${fmt(x.kcal)} / ${fmt(t.kcalGoal)} kcal</b> · Đạm <b>${fmt(x.pro)}g</b></div>
          <div class="musq-food-list">${rows || legacy ? rows + legacy : '<p class="musq-empty">Hôm nay chưa ghi món ăn nào.</p>'}</div>`;
      }
    } else if (qlMode === 'water') {
      body = `<div class="musq-water-panel">
        <div class="musq-water-ring">${ringSvg(x.water / t.waterGoal, '#0ea5e9', `<text x="32" y="37" text-anchor="middle" class="musq-ring-num">${fmt(x.water / 1000, 1)}L</text>`)}</div>
        <b>${fmt(x.water)} / ${fmt(t.waterGoal)} ml</b>
        <small>${waterRem > 0 ? 'Còn ' + fmt(waterRem) + ' ml để đạt mục tiêu hôm nay' : 'Đã đạt mục tiêu nước hôm nay ✓'}</small>
        <div class="musq-water-btns">
          <button type="button" data-ql-water="250">+250 ml</button>
          <button type="button" data-ql-water="350">+350 ml</button>
          <button type="button" data-ql-water="500">+500 ml</button>
          <button type="button" class="is-sub" data-ql-water="-250" ${x.water < 50 ? 'disabled' : ''}>−250 ml</button>
        </div>
        <form class="musq-water-custom" id="musqWaterForm">
          <input id="musqWaterIn" type="number" min="50" max="3000" step="50" placeholder="Nhập ml khác (vd: 400)">
          <button type="submit" class="musq-btn-pri">Thêm</button>
        </form>
      </div>`;
    } else {
      const mins = qlWalkUnit === 'mins' ? qlWalkVal : Math.max(1, Math.round(qlWalkVal / 100));
      const steps = qlWalkUnit === 'steps' ? qlWalkVal : mins * 100;
      const estKcal = Math.round(mins * 2.4 * (t.curW / 68));
      body = `<div class="musq-walk-panel">
        <div class="musq-seg">
          <button type="button" class="${qlWalkUnit === 'mins' ? 'on' : ''}" data-walk-unit="mins">Số phút</button>
          <button type="button" class="${qlWalkUnit === 'steps' ? 'on' : ''}" data-walk-unit="steps">Số bước</button>
        </div>
        <div class="musq-stepper is-big">
          <button type="button" data-walk-step="-1" aria-label="Giảm">−</button>
          <strong>${fmt(qlWalkVal)} <span>${qlWalkUnit === 'mins' ? 'phút' : 'bước'}</span></strong>
          <button type="button" data-walk-step="1" aria-label="Tăng">+</button>
        </div>
        <p class="musq-walk-eq">${qlWalkUnit === 'mins' ? `≈ ${fmt(steps)} bước` : `≈ ${fmt(mins)} phút`} · <b>${fmt(estKcal)} kcal</b></p>
        <button type="button" class="musq-btn-pri musq-full" data-add-walk>Thêm đi bộ</button>
        <div class="musq-walk-hist">
          <h4>Hôm nay (${fmt(x.walkSteps)} bước)</h4>
          ${x.d.walk.length ? x.d.walk.map(w => `<div class="musq-food-row">
            <div class="musq-food-meta"><b>${fmt(w.mins)} phút · ${fmt(w.steps)} bước</b><small>≈ ${fmt(w.kcal)} kcal</small></div>
            <button type="button" class="musq-tl-del" data-del-walk="${esc(w.id)}" aria-label="Xóa lần đi bộ">×</button>
          </div>`).join('') : '<p class="musq-empty">Chưa có bản ghi đi bộ hôm nay.</p>'}
        </div>
      </div>`;
    }

    qlDialog.innerHTML = `<div class="musq-sheet-body">${head}${body}</div>`;

    const sIn = qlDialog.querySelector('#musqFoodSearch');
    if (sIn) {
      sIn.addEventListener('input', e => {
        qlSearch = e.target.value;
        const pos = e.target.selectionStart;
        const listEl = qlDialog.querySelector('.musq-food-list');
        if (listEl) {
          const qn = norm(qlSearch);
          const matches = qn ? CATALOG.filter(it => it.key.includes(qn)) : CATALOG.slice(0, 26);
          listEl.innerHTML = matches.length ? matches.slice(0, 40).map(it => `<div class="musq-food-row">
            <div class="musq-food-meta"><b>${esc(it.name)}</b><small>${esc(it.unit)} · ${fmt(it.kcal)} kcal · Đạm ${fmt(it.pro, 1)}g</small></div>
            <button type="button" class="musq-add-dot" data-pick-food="${esc(it.id)}" aria-label="Chọn ${esc(it.name)}">+</button>
          </div>`).join('') : '<p class="musq-empty">Không tìm thấy món phù hợp. Thử gõ ngắn hơn như “thịt”, “phở”, “gà”.</p>';
        }
        try { e.target.setSelectionRange(pos, pos); } catch {}
      });
    }
    const nlpForm = qlDialog.querySelector('#musqNlpForm');
    if (nlpForm) nlpForm.onsubmit = e => { e.preventDefault(); parseNaturalInput(qlDialog.querySelector('#musqNlpIn').value); };
    const waterForm = qlDialog.querySelector('#musqWaterForm');
    if (waterForm) waterForm.onsubmit = e => {
      e.preventDefault();
      const val = Number(qlDialog.querySelector('#musqWaterIn').value);
      if (val >= 50) addWaterQuick(val);
    };
  }

  /* ===== 6. Mini Sheet (Sleep / Weight / Add Task) ===== */
  const miniDialog = $('#musqMiniSheet');

  function saveWeightValue(newW, newGoal = null) {
    const w = clamp(Number(newW), 30, 250);
    if (!Number.isFinite(w)) return;
    if (!state.startWeight) state.startWeight = Number(F.S?.prof?.w) || w;
    if (newGoal !== null && Number.isFinite(Number(newGoal)) && Number(newGoal) >= 30 && Number(newGoal) <= 250) {
      state.goalWeight = Math.round(Number(newGoal) * 10) / 10;
    }
    mutateDay(localDay(), d => { d.weight = Math.round(w * 10) / 10; });
    if (F.S?.prof) {
      F.S.prof.w = Math.round(w * 10) / 10;
      F.S.prof.own = true;
      F.save?.();
      F.fillProf?.();
      F.renderBMI?.();
      F.renderNutri?.();
      document.dispatchEvent(new Event('dk-prof'));
    }
    refresh();
  }

  function openSleep() {
    if (!miniDialog) return;
    miniDialog.onclick = null;
    const cur = getDay().sleep || { hours: 7, mins: 30, wake: '06:00' };
    let val = cur.hours + (cur.mins || 0) / 60;
    const render = () => {
      const h = Math.floor(val), m = Math.round((val - h) * 60);
      const disp = `${h} giờ${m ? ' ' + String(m).padStart(2, '0') : ''}`;
      miniDialog.innerHTML = `<div class="musq-sheet-body">
        <div class="musq-sheet-hd"><h2 id="musqMiniTitle">Giấc ngủ đêm qua</h2><button type="button" class="musq-x" data-close-mini aria-label="Đóng">×</button></div>
        <div class="musq-big-readout" id="musqSleepDisp">${disp}</div>
        <input id="musqSleepRange" class="musq-range" type="range" min="3" max="12" step="0.5" value="${val}">
        <div class="musq-presets">${[6, 7, 8, 9].map(p => `<button type="button" class="musq-pill ${val === p ? 'on' : ''}" data-sleep-preset="${p}">${p} giờ</button>`).join('')}</div>
        <label class="musq-field"><span>Giờ thức dậy</span><input id="musqSleepWake" type="time" value="${esc(cur.wake || '06:00')}"></label>
        <button type="button" class="musq-btn-pri musq-full" id="musqSleepSave">Lưu</button>
      </div>`;
      const range = miniDialog.querySelector('#musqSleepRange');
      range.oninput = e => {
        val = parseFloat(e.target.value);
        const hh = Math.floor(val), mm = Math.round((val - hh) * 60);
        miniDialog.querySelector('#musqSleepDisp').textContent = `${hh} giờ${mm ? ' ' + String(mm).padStart(2, '0') : ''}`;
        miniDialog.querySelectorAll('[data-sleep-preset]').forEach(b => b.classList.toggle('on', Number(b.dataset.sleepPreset) === val));
      };
      miniDialog.querySelector('#musqSleepSave').onclick = () => {
        const hh = Math.floor(val), mm = Math.round((val - hh) * 60);
        const wake = miniDialog.querySelector('#musqSleepWake').value || '06:00';
        mutateDay(localDay(), d => { d.sleep = { hours: hh, mins: mm, wake }; });
        miniDialog.close();
      };
    };
    render();
    if (!miniDialog.open) miniDialog.showModal();
  }

  function openWeight() {
    if (!miniDialog) return;
    const t = getTargets();
    let val = Math.round((getDay().weight || t.curW) * 10) / 10;
    miniDialog.innerHTML = `<div class="musq-sheet-body">
      <div class="musq-sheet-hd"><h2 id="musqMiniTitle">Ghi cân nặng</h2><button type="button" class="musq-x" data-close-mini aria-label="Đóng">×</button></div>
      <div class="musq-stepper is-big">
        <button type="button" data-w-step="-0.1" aria-label="Giảm 0,1 kg">−</button>
        <strong id="musqWDisp">${fmt(val, 1)} <span>kg</span></strong>
        <button type="button" data-w-step="0.1" aria-label="Tăng 0,1 kg">+</button>
      </div>
      <div class="musq-w-inputs">
        <label class="musq-field"><span>Cân hiện tại (kg)</span><input id="musqWIn" type="number" step="0.1" min="30" max="250" value="${val}"></label>
        <label class="musq-field"><span>Mục tiêu (kg)</span><input id="musqWGIn" type="number" step="0.5" min="30" max="250" value="${t.goalW}"></label>
      </div>
      <p class="musq-tip">Cân vào cùng một giờ mỗi ngày (thường buổi sáng sau khi ngủ dậy) để số liệu chính xác nhất.</p>
      <button type="button" class="musq-btn-pri musq-full" id="musqWSave">Lưu</button>
    </div>`;
    const disp = miniDialog.querySelector('#musqWDisp');
    const wIn = miniDialog.querySelector('#musqWIn');
    const setW = n => { val = clamp(Math.round(n * 10) / 10, 30, 250); wIn.value = val; disp.innerHTML = `${fmt(val, 1)} <span>kg</span>`; };
    wIn.oninput = e => { const n = parseFloat(e.target.value); if (n >= 30 && n <= 250) { val = n; disp.innerHTML = `${fmt(n, 1)} <span>kg</span>`; } };
    miniDialog.onclick = ev => {
      if (ev.target === miniDialog) { miniDialog.close(); return; }
      const b = ev.target.closest('button'); if (!b) return;
      if ('closeMini' in b.dataset) { miniDialog.close(); return; }
      if (b.dataset.wStep) setW(val + Number(b.dataset.wStep));
    };
    miniDialog.querySelector('#musqWSave').onclick = () => {
      const g = Number(miniDialog.querySelector('#musqWGIn').value);
      saveWeightValue(Number(wIn.value) || val, g);
      miniDialog.close();
    };
    if (!miniDialog.open) miniDialog.showModal();
  }

  function openAddTask() {
    if (!miniDialog) return;
    miniDialog.onclick = null;
    miniDialog.innerHTML = `<div class="musq-sheet-body">
      <div class="musq-sheet-hd"><h2 id="musqMiniTitle">Thêm việc hôm nay</h2><button type="button" class="musq-x" data-close-mini aria-label="Đóng">×</button></div>
      <form id="musqTaskForm">
        <label class="musq-field"><span>Việc cần làm</span><input id="musqTaskTitle" type="text" required maxlength="80" placeholder="Vd: Giãn cơ vai 10 phút, uống vitamin…"></label>
        <label class="musq-field"><span>Ghi chú (tùy chọn)</span><input id="musqTaskNote" type="text" maxlength="100" placeholder="Vd: Trước khi đi ngủ"></label>
        <button type="submit" class="musq-btn-pri musq-full">Thêm</button>
      </form>
    </div>`;
    miniDialog.querySelector('#musqTaskForm').onsubmit = e => {
      e.preventDefault();
      const title = miniDialog.querySelector('#musqTaskTitle').value.trim();
      const note = miniDialog.querySelector('#musqTaskNote').value.trim();
      if (!title) return;
      mutateDay(localDay(), d => { d.tasks.push({ id: uid(), title, note, done: false }); });
      miniDialog.close();
    };
    if (!miniDialog.open) miniDialog.showModal();
    setTimeout(() => miniDialog.querySelector('#musqTaskTitle')?.focus(), 40);
  }

  /* ===== Global Click Delegation & Dialog Isolation ===== */
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;

    if (b.id === 'musqAskBtn') { $('#kkpChatFab')?.click(); return; }
    if (b.id === 'musqFab') { openQuickLog('food'); return; }
    if ('addWater' in d) { addWaterQuick(Number(d.addWater) || 250); return; }
    if ('ql' in d) { openQuickLog(d.ql || 'food', d.slot || null); return; }
    if ('mini' in d) {
      if (d.mini === 'sleep') openSleep();
      else if (d.mini === 'weight') openWeight();
      else if (d.mini === 'task') openAddTask();
      return;
    }
    if ('startToday' in d) { F.startDay?.(Number(d.startToday)); return; }
    if ('toggleReorder' in d) { reorderMode = !reorderMode; renderTimeline(); return; }
    if ('ordUp' in d) {
      const i = Number(d.ordUp);
      if (i > 0) { const arr = [...state.timelineOrder]; [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; state.timelineOrder = arr; saveState(); renderTimeline(); }
      return;
    }
    if ('ordDn' in d) {
      const i = Number(d.ordDn);
      if (i < state.timelineOrder.length - 1) { const arr = [...state.timelineOrder]; [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]]; state.timelineOrder = arr; saveState(); renderTimeline(); }
      return;
    }
    if ('taskToggle' in d) {
      mutateDay(localDay(), x => { const tk = x.tasks.find(item => item.id === d.taskToggle); if (tk) tk.done = !tk.done; });
      return;
    }
    if ('taskDel' in d) {
      mutateDay(localDay(), x => { x.tasks = x.tasks.filter(item => item.id !== d.taskDel); });
      return;
    }

    // Mini Sheet Sleep Presets
    if ('sleepPreset' in d && miniDialog?.open) {
      const val = Number(d.sleepPreset);
      const r = miniDialog.querySelector('#musqSleepRange');
      if (r) { r.value = String(val); r.dispatchEvent(new Event('input')); }
      return;
    }
    if ('closeMini' in d && miniDialog?.open) { miniDialog.close(); return; }

    // Quick Log Sheet actions
    if (!qlDialog?.open || !b.closest('#musqQuickLog')) return;
    if ('closeQl' in d) { qlDialog.close(); return; }
    if ('qlMode' in d) { qlMode = d.qlMode; qlPicked = null; qlNlpMsg = ''; renderQL(); return; }
    if ('qlSlot' in d) { qlSlot = d.qlSlot; renderQL(); return; }
    if ('qlSub' in d) { qlSubTab = d.qlSub; qlPicked = null; renderQL(); return; }
    if ('pickFood' in d) {
      const hit = CATALOG.find(it => it.id === d.pickFood);
      if (hit) { qlPicked = hit; qlQty = 1; renderQL(); }
      return;
    }
    if ('qlBack' in d) { qlPicked = null; renderQL(); return; }
    if ('qtyStep' in d) { qlQty = clamp(Math.round((qlQty + Number(d.qtyStep)) * 2) / 2, 0.5, 30); renderQL(); return; }
    if ('autofit' in d) { qlQty = clamp(Number(d.autofit) || 1, 0.5, 30); renderQL(); return; }
    if ('addPicked' in d && qlPicked) {
      const it = qlPicked;
      mutateDay(localDay(), x => {
        x.meals.push({
          id: uid(), slot: qlSlot, name: it.name, unit: it.unit, qty: qlQty,
          kcal: Math.round(it.kcal * qlQty), pro: Math.round(it.pro * qlQty * 10) / 10,
          fat: Math.round(it.fat * qlQty * 10) / 10, carb: Math.round(it.carb * qlQty * 10) / 10, ts: Date.now()
        });
      });
      qlNlpMsg = `Đã thêm ${fmtQty(qlQty)} ${it.name} vào ${SLOT_LABEL[qlSlot]}.`;
      qlPicked = null;
      qlSubTab = 'today';
      renderQL(); return;
    }
    if ('savePicked' in d && qlPicked) {
      const it = qlPicked;
      state.savedMeals.unshift({
        id: uid(), name: `${it.name} (${fmtQty(qlQty)})`, slot: qlSlot,
        items: [{
          name: it.name, unit: it.unit, qty: qlQty,
          kcal: Math.round(it.kcal * qlQty), pro: Math.round(it.pro * qlQty * 10) / 10,
          fat: Math.round(it.fat * qlQty * 10) / 10, carb: Math.round(it.carb * qlQty * 10) / 10
        }]
      });
      saveState();
      qlNlpMsg = `Đã lưu “${it.name} (${fmtQty(qlQty)})” vào Bữa của tôi.`;
      renderQL(); return;
    }
    if ('saveSlotMeal' in d) {
      const items = getDay().meals.filter(m => m.slot === qlSlot);
      if (items.length) {
        state.savedMeals.unshift({ id: uid(), name: `${SLOT_LABEL[qlSlot]} · ${items.length} món`, slot: qlSlot, items: items.map(m => ({ ...m })) });
        saveState();
        qlNlpMsg = `Đã lưu bữa mẫu vào “Bữa của tôi”.`;
        renderQL();
      }
      return;
    }
    if ('logSaved' in d) {
      const sm = state.savedMeals.find(m => m.id === d.logSaved);
      if (sm) {
        mutateDay(localDay(), x => {
          for (const it of sm.items) {
            x.meals.push({ id: uid(), slot: qlSlot, name: it.name, unit: it.unit || '1 phần', qty: it.qty || 1, kcal: it.kcal || 0, pro: it.pro || 0, fat: it.fat || 0, carb: it.carb || 0, ts: Date.now() });
          }
        });
        qlNlpMsg = `Đã ghi “${sm.name}” vào ${SLOT_LABEL[qlSlot]}.`;
        qlSubTab = 'today';
        renderQL();
      }
      return;
    }
    if ('delSaved' in d) {
      state.savedMeals = state.savedMeals.filter(m => m.id !== d.delSaved);
      saveState();
      renderQL(); return;
    }
    if ('delMeal' in d) {
      mutateDay(localDay(), x => { x.meals = x.meals.filter(m => m.id !== d.delMeal); });
      renderQL(); return;
    }
    if ('qlWater' in d) { addWaterQuick(Number(d.qlWater)); return; }
    if ('walkUnit' in d) {
      const next = d.walkUnit;
      if (next !== qlWalkUnit) {
        qlWalkVal = next === 'steps' ? Math.max(500, qlWalkVal * 100) : Math.max(5, Math.round(qlWalkVal / 100));
        qlWalkUnit = next;
        renderQL();
      }
      return;
    }
    if ('walkStep' in d) {
      const step = qlWalkUnit === 'mins' ? 5 : 500;
      const min = qlWalkUnit === 'mins' ? 5 : 500;
      const max = qlWalkUnit === 'mins' ? 240 : 40000;
      qlWalkVal = clamp(qlWalkVal + Number(d.walkStep) * step, min, max);
      renderQL(); return;
    }
    if ('addWalk' in d) {
      const curW = getTargets().curW;
      const mins = qlWalkUnit === 'mins' ? qlWalkVal : Math.max(1, Math.round(qlWalkVal / 100));
      const steps = qlWalkUnit === 'steps' ? qlWalkVal : mins * 100;
      const kcal = Math.round(mins * 2.4 * (curW / 68));
      mutateDay(localDay(), x => { x.walk.push({ id: uid(), mins, steps, kcal, ts: Date.now() }); });
      qlNlpMsg = `Đã ghi đi bộ ${fmt(mins)} phút (≈ ${fmt(steps)} bước).`;
      renderQL(); return;
    }
    if ('delWalk' in d) {
      mutateDay(localDay(), x => { x.walk = x.walk.filter(w => w.id !== d.delWalk); });
      renderQL(); return;
    }
  });

  if (qlDialog) {
    qlDialog.addEventListener('keydown', e => e.stopPropagation());
    qlDialog.addEventListener('click', e => { if (e.target === qlDialog) qlDialog.close(); });
  }
  if (miniDialog) {
    miniDialog.addEventListener('keydown', e => e.stopPropagation());
    miniDialog.addEventListener('click', e => { if (e.target === miniDialog) miniDialog.close(); });
  }

  function refresh() {
    renderRings();
    renderTimeline();
    renderGoalWeight();
    enhanceGroups();
    renderProgress();
  }

  loadState();
  refresh();

  document.addEventListener('dk-daily-change', () => { if (!internalSync) refresh(); });
  document.addEventListener('dk-daily-sync', () => { if (!internalSync) refresh(); });
  document.addEventListener('dk-overview', refresh);
  document.addEventListener('dk-plan', refresh);
  document.addEventListener('dk-region', enhanceGroups);
  document.addEventListener('dk-training-log', () => { enhanceGroups(); renderProgress(); });
  document.addEventListener('dk-prof', refresh);
  document.addEventListener('dk-new-day', refresh);
  document.addEventListener('kkp:view', e => { if (e.detail === 'tong-quan' || e.detail === 'luyen-tap') refresh(); });
  window.addEventListener('storage', e => {
    if (internalSync) return;
    if (e.key === STORE_KEY || e.key === DAILY_KEY || e.key === null) { loadState(); refresh(); }
  });

  window.DKMusq = { openQuickLog, openSleep, openWeight, openAddTask, refresh };
})();

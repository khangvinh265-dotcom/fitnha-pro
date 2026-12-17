/* FitNhà Pro — AI Camera Form Coach (MediaPipe Pose) hỗ trợ toàn bộ 35 bài Calisthenics & Gym + Chụp ảnh khoảnh khắc lỗi sai */
window.createAICoach = function({ EX, EXM, AI_PATTERNS, S, save, E, toast }) {
  const _sel = Object.create(null);
  const $ = s => _sel[s] || (_sel[s] = document.querySelector(s));
  const $$ = s => [...document.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const defaultSurf = () => ({ vid: $('#aiVid'), cv: $('#aiCv'), box: $('#camBox') });

  const AI = {
    exId: 'squat', modeFilter: 'all', running: false, demo: false, voice: true, facing: 'user',
    landmarker: null, loadingModel: false, stream: null, raf: 0, lastSpoken: 0, lastCueMsg: '',
    lastSnapTs: 0, sess: null, surf: null, setActive: true, frozen: false, prevLm: null
  };
  const SMOOTH = 0.55;
  const CAM_REPS = new Set(['squat', 'barbell_squat', 'goblet_squat', 'leg_press', 'leg_extension', 'leg_curl', 'calf_press', 'lunge', 'reverse_lunge', 'bulgarian_split', 'pushup', 'wall_pushup', 'incline_pushup', 'knee_pushup', 'diamond_pushup', 'pike_pushup', 'dips', 'dip', 'bench_press', 'decline_press', 'close_grip_bench', 'db_bench_press', 'incline_db_press', 'chest_press_machine', 'cable_crossover', 'pec_deck', 'pullup', 'chinup', 'lat_pulldown', 'seated_cable_row', 'db_row', 'rdl', 'deadlift', 'ohp', 'lateral_raise', 'bicep_curl', 'barbell_curl', 'hammer_curl', 'tricep_pushdown', 'overhead_tricep_ext', 'hip_thrust', 'bridge']);
  const CAM_HOLD = new Set(['plank', 'knee_plank', 'side_plank', 'wall_sit']);
  const camSupport = id => CAM_REPS.has(id) ? 'reps' : CAM_HOLD.has(id) ? 'hold' : null;
  function getPat(exId) { const e = EXM[exId] || EX[0]; return AI_PATTERNS[e.aiPat] || AI_PATTERNS.squat; }

  function resetSess() {
    AI.sess = {
      exId: AI.exId, pat: (EXM[AI.exId] || EX[0]).aiPat || 'squat',
      startTs: performance.now(), lastTs: performance.now(),
      reps: 0, goodReps: 0, holdSec: 0, goodHoldSec: 0, frames: 0, goodFrames: 0,
      phase: 'up', minAngle: 180, maxAngle: 0, maxLean: 0, baseNeckRatio: 0, repStartTs: 0,
      errHold: {}, repErrors: new Set(), errCounts: {}, proCounts: {}, snaps: [], kind: 'free',
      gate: { state: 'scan', stable: 0, absent: 0, cd: 0, tick: 0, msg: '', n: 0 }
    };
    AI.lastSnapTs = 0; AI.prevLm = null;
  }
  const addErr = k => { if (AI.sess) AI.sess.errCounts[k] = (AI.sess.errCounts[k] || 0) + 1; };
  const addPro = k => { if (AI.sess) AI.sess.proCounts[k] = (AI.sess.proCounts[k] || 0) + 1; };

  function speak(msg, force = false) {
    if (!AI.voice || !('speechSynthesis' in window)) return;
    const t = performance.now();
    if (!force && (t - AI.lastSpoken < 3400 || (msg === AI.lastCueMsg && t - AI.lastSpoken < 6200))) return;
    AI.lastSpoken = t; AI.lastCueMsg = msg;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(msg); u.lang = 'vi-VN'; u.rate = 1.08; speechSynthesis.speak(u); } catch (e) {}
  }

  function captureMistakeSnap(label) {
    const s = AI.sess;
    if (!s || s.kind !== 'free' || s.snaps.length >= 2) return;
    const now = performance.now();
    if (now - AI.lastSnapTs < 2800) return;
    AI.lastSnapTs = now;
    try {
      const cv = AI.surf.cv, vid = AI.surf.vid;
      const tmp = document.createElement('canvas'); tmp.width = 400; tmp.height = 300;
      const ctx = tmp.getContext('2d');
      if (!AI.demo && vid.readyState >= 2) {
        if (AI.facing === 'user') { ctx.translate(400, 0); ctx.scale(-1, 1); }
        ctx.drawImage(vid, 0, 0, 400, 300); ctx.drawImage(cv, 0, 0, 400, 300); ctx.setTransform(1, 0, 0, 1, 0, 0);
      } else { ctx.drawImage(cv, 0, 0, 400, 300); }
      ctx.fillStyle = 'rgba(220,38,38,0.88)'; ctx.fillRect(10, 10, Math.min(380, label.length * 9 + 28), 30);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 14px "Be Vietnam Pro", sans-serif'; ctx.fillText('! ' + label, 20, 30);
      s.snaps.push({ label, dataUrl: tmp.toDataURL('image/jpeg', 0.78) });
    } catch (e) {}
  }

  function renderExSelect() {
    const list = AI.modeFilter === 'all' ? EX : EX.filter(e => e.mode === AI.modeFilter);
    const sel = $('#aiExSelect');
    if (sel) sel.innerHTML = list.map(e => `<option value="${e.id}"${e.id === AI.exId ? ' selected' : ''}>[${e.mode === 'gym' ? 'Gym' : 'Cali'}] ${e.name} — ${e.cat}</option>`).join('');
    const quickIds = AI.modeFilter === 'gym' ? ['barbell_squat', 'bench_press', 'deadlift', 'rdl', 'ohp', 'bicep_curl'] : AI.modeFilter === 'calisthenics' ? ['squat', 'pushup', 'pullup', 'plank', 'lunge', 'dips'] : ['squat', 'pushup', 'pullup', 'plank', 'deadlift', 'bench_press'];
    const box = $('#aiExList');
    if (box) box.innerHTML = quickIds.filter(id => EXM[id]).map(id => `<button data-ai="${id}" aria-pressed="${id === AI.exId}">${EXM[id].name}</button>`).join('');
  }

  function setEx(id) {
    if (!EXM[id]) id = 'squat';
    if (AI.running) stop(false);
    AI.exId = id; const e = EXM[id], p = getPat(id);
    renderExSelect();
    if ($('#pCamTitle')) $('#pCamTitle').textContent = e.name;
    $('#aiAngleTip').innerHTML = `<b>${e.name} (${e.mode === 'gym' ? 'Gym' : 'Calisthenics'} · ${p.label}):</b> ${p.tip}`;
    $('#m1Lbl').textContent = p.m1[0]; $('#m1Hint').textContent = p.m1[1];
    $('#m2Lbl').textContent = p.m2[0]; $('#m2Hint').textContent = p.m2[1];
    $('#m1Val').textContent = '—'; $('#m2Val').textContent = '—'; $('#m3Val').textContent = '—';
    $('#liveCntLbl').textContent = p.mode === 'hold' ? 'GIÂY CHUẨN' : 'LẦN TẬP';
    $('#liveCnt').textContent = '0';
  }

  function angle3(a, b, c) {
    const abx = a.x - b.x, aby = a.y - b.y, cbx = c.x - b.x, cby = c.y - b.y;
    const dot = abx * cbx + aby * cby, mag = Math.hypot(abx, aby) * Math.hypot(cbx, cby);
    return mag ? Math.acos(clamp(dot / mag, -1, 1)) * 180 / Math.PI : 180;
  }
  function leanFromVertical(top, bot) { return Math.atan2(Math.abs(top.x - bot.x), Math.abs(bot.y - top.y) + 1e-5) * 180 / Math.PI; }
  function pickSide(lm) {
    const visL = (lm[11].visibility || 0) + (lm[23].visibility || 0) + (lm[25].visibility || 0) + (lm[27].visibility || 0);
    const visR = (lm[12].visibility || 0) + (lm[24].visibility || 0) + (lm[26].visibility || 0) + (lm[28].visibility || 0);
    return visL >= visR
      ? { sh: lm[11], el: lm[13], wr: lm[15], hp: lm[23], kn: lm[25], an: lm[27], vis: visL / 4 }
      : { sh: lm[12], el: lm[14], wr: lm[16], hp: lm[24], kn: lm[26], an: lm[28], vis: visR / 4 };
  }
  function setLiveStatus(kind, txt) { $('#aiStatus').className = 'status-pill ' + (kind || ''); $('#aiStatusTxt').textContent = txt; }
  function setLiveCue(kind, tag, txt) { $('#liveCue').className = 'live-cue ' + (kind || ''); $('#liveCueTag').textContent = tag; $('#liveCueTxt').textContent = txt; }

  const REQ_UPPER = [11, 12, 13, 14, 23, 24], REQ_LOWER = [11, 12, 23, 24, 25, 26, 27, 28], REQ_PUSH = [11, 12, 13, 14, 23, 24, 27, 28];
  const UPPER_PATS = ['pull', 'ohp', 'raise', 'curl'], PUSH_PATS = ['pushup', 'plank'];
  function bodyInFrame(lm, pat) {
    const idx = PUSH_PATS.includes(pat) ? REQ_PUSH : UPPER_PATS.includes(pat) ? REQ_UPPER : REQ_LOWER;
    for (const i of idx) { const q = lm[i]; if (!q || (q.visibility ?? 1) < 0.5 || q.x < 0.02 || q.x > 0.98 || q.y < 0.02 || q.y > 0.98) return false; }
    return true;
  }
  let _ac = null;
  function beepTone(f, d) {
    if (S && S.snd === false) return;
    try { _ac = _ac || new (window.AudioContext || window.webkitAudioContext)(); if (_ac.state === 'suspended') _ac.resume(); const o = _ac.createOscillator(), g = _ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.12, _ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, _ac.currentTime + d); o.connect(g); g.connect(_ac.destination); o.start(); o.stop(_ac.currentTime + d); } catch (e) {}
  }
  function gateUI(s, state, n) {
    const g = s.gate, ui = state === 'scan' && g.lost ? 'lost' : state, key = ui + '|' + (n || '');
    if (g.key === key) return;
    g.key = key; g.n = n || 0;
    const T = {
      scan: ['warn', 'TÌM NGƯỜI', 'Đứng lùi ra để camera thấy đủ vai, hông, gối và cổ chân.'],
      countdown: ['ok', 'CHUẨN BỊ', `Giữ nguyên tư thế, bắt đầu sau ${n}…`],
      active: ['ok', 'ĐANG ĐẾM', 'Đã nhận diện đủ người — bắt đầu đếm rep!'],
      lost: ['warn', 'MẤT NGƯỜI', 'Mất người trong khung hình — đã tạm dừng đếm.'],
      occluded: ['warn', 'KHÔNG THẤY ĐỦ', 'Giữ toàn thân trong khung hình để đếm tiếp.']
    }[ui];
    g.msg = T[2]; setLiveCue(T[0], T[1], T[2]); setLiveStatus(T[0], T[1]);
  }
  function gateStep(s, inFrame, dt) {
    const g = s.gate, ms = dt * 1000;
    if (inFrame) { g.absent = 0; g.stable += ms; } else { g.stable = 0; g.absent += ms; }
    if (g.state === 'scan') { if (g.stable < 900) { gateUI(s, 'scan'); return false; } g.state = 'countdown'; g.cd = 3000; g.tick = 4; g.lost = false; }
    if (g.state === 'countdown') {
      if (!inFrame) { g.state = 'scan'; g.stable = 0; gateUI(s, 'scan'); return false; }
      g.cd -= ms; const n = Math.ceil(g.cd / 1000);
      if (n > 0 && n < g.tick) { g.tick = n; beepTone(660, 0.08); gateUI(s, 'countdown', n); }
      if (g.cd > 0) return false;
      g.state = 'active'; g.tick = 0; g.stable = 0; s.phase = 'up'; s.repErrors.clear();
      beepTone(990, 0.18); speak('Bắt đầu', true); gateUI(s, 'active');
      return inFrame;
    }
    if (g.absent >= 1200) { g.state = 'scan'; g.stable = 0; g.lost = true; s.phase = 'up'; s.repErrors.clear(); speak('Đứng lại vào khung hình', true); gateUI(s, 'lost'); return false; }
    if (!inFrame) { gateUI(s, 'occluded'); return false; }
    gateUI(s, 'active'); return true;
  }

  function analyzePose(lm, dt) {
    const s = AI.sess; if (!s || AI.frozen) return { good: true, badSegs: [], snapErr: null, active: false };
    const p = pickSide(lm);
    if (!gateStep(s, bodyInFrame(lm, s.pat), dt)) return { good: false, badSegs: [], snapErr: null, active: false };
    setLiveStatus('ok', AI.demo ? 'Chế độ mô phỏng AI' : 'Đã nhận diện toàn thân');
    s.frames++;
    let good = true, badSegs = [], m1 = '—', m2 = '—', snapErr = null;
    const pat = s.pat;

    if (pat === 'squat') {
      const knee = angle3(p.hp, p.kn, p.an), lean = leanFromVertical(p.sh, p.hp);
      m1 = Math.round(knee) + '°'; m2 = Math.round(lean) + '°';
      if (lean > 48) {
        good = false; badSegs.push('torso'); s.errHold.lean = (s.errHold.lean || 0) + dt;
        if (s.errHold.lean >= 0.35) { s.repErrors.add('lean'); snapErr = 'Đổ lưng về trước quá nhiều'; }
        setLiveCue('err', 'LỖI LƯNG', 'Đổ người về trước hơi nhiều — mở ngực, giữ thẳng lưng!');
        speak('Giữ thẳng lưng');
      } else { s.errHold.lean = 0; }
      if (s.phase === 'up' && knee < 140) { s.phase = 'down'; s.minAngle = knee; s.maxLean = lean; s.repStartTs = performance.now(); s.repErrors.clear(); s.errHold = {}; }
      else if (s.phase === 'down') {
        if (knee < s.minAngle) s.minAngle = knee; if (lean > s.maxLean) s.maxLean = lean;
        if (knee <= 98 && lean <= 44) setLiveCue('ok', 'ĐẠT ĐỘ SÂU', 'Đẹp! Đùi song song sàn, đạp chắc lên chậm đều vẫn tính chuẩn.');
        if (knee > 150) {
          const dur = (performance.now() - s.repStartTs) / 1000; s.reps++; s.phase = 'up'; let repOk = true;
          if (s.minAngle > 108) { repOk = false; addErr('shallow_squat'); snapErr = 'Hạ hông chưa đủ sâu'; setLiveCue('warn', 'CHƯA ĐỦ SÂU', `Lần ${s.reps}: Hạ hông sâu hơn chút nữa nhé.`); speak('Xuống sâu thêm chút'); } else addPro('good_depth');
          if (s.repErrors.has('lean')) { repOk = false; addErr('forward_lean'); } else addPro('straight_back');
          if (dur < 0.75) { repOk = false; addErr('too_fast'); } else addPro('good_tempo');
          if (repOk) { s.goodReps++; setLiveCue('ok', 'XUẤT SẮC', `Lần ${s.reps} chuẩn form! (Lên nặng chậm có kiểm soát rất tốt)`); speak(String(s.reps), true); }
        }
      } else if (good) setLiveCue('ok', 'SẴN SÀNG', 'Hạ êm xuống, đạp chắc lên — lên nặng chậm vẫn là rep chuẩn.');
      $('#liveCnt').textContent = s.reps;
    } else if (pat === 'hinge') {
      const hipAng = angle3(p.sh, p.hp, p.kn), kneeAng = angle3(p.hp, p.kn, p.an);
      m1 = Math.round(hipAng) + '°'; m2 = Math.round(kneeAng) + '°';
      if (s.phase === 'up' && hipAng < 148) { s.phase = 'down'; s.minAngle = hipAng; s.repStartTs = performance.now(); s.repErrors.clear(); s.errHold = {}; }
      else if (s.phase === 'down') {
        if (hipAng < s.minAngle) s.minAngle = hipAng;
        if (kneeAng < 118 && s.exId === 'rdl') {
          good = false; badSegs.push('leg'); s.errHold.rdl = (s.errHold.rdl || 0) + dt;
          if (s.errHold.rdl >= 0.35) { s.repErrors.add('rdl_knee'); snapErr = 'Gập gối quá sâu khi tập RDL'; }
          setLiveCue('warn', 'GỐI GẬP QUÁ SÂU', 'RDL chỉ chùng nhẹ gối ~15°, đẩy hông ra sau nhiều hơn!'); speak('Ít gập gối thôi, đẩy hông ra sau');
        } else { s.errHold.rdl = 0; if (hipAng <= 112) setLiveCue('ok', 'BẢN LỀ HÔNG ĐẸP', 'Đùi sau căng tốt, giữ lưng phẳng kéo chắc lên.'); }
        if (hipAng > 158) {
          const dur = (performance.now() - s.repStartTs) / 1000; s.reps++; s.phase = 'up'; let repOk = true;
          if (s.minAngle > 122) { repOk = false; addErr('shallow_hinge'); snapErr = 'Gập hông chưa đủ biên độ'; setLiveCue('warn', 'CHƯA ĐỦ BIÊN ĐỘ', `Lần ${s.reps}: Đẩy hông ra sau sâu hơn chút.`); } else addPro('good_hinge');
          if (s.repErrors.has('rdl_knee')) { repOk = false; addErr('rdl_knee_bend'); } else addPro('neutral_spine');
          if (dur >= 1.0) addPro('good_tempo');
          if (repOk) { s.goodReps++; setLiveCue('ok', 'CHUẨN HINGE', `Lần ${s.reps} bản lề hông và lực kéo kiểm soát rất đẹp!`); speak(String(s.reps), true); }
        }
      } else if (good) setLiveCue('ok', 'SẴN SÀNG', 'Hạ êm sát đùi, kéo nặng lên chậm chắc vẫn tính chuẩn.');
      $('#liveCnt').textContent = s.reps;
    } else if (pat === 'pushup') {
      const elb = angle3(p.sh, p.el, p.wr), body = angle3(p.sh, p.hp, p.an);
      const lineY = p.sh.y + (p.an.y - p.sh.y) * ((p.hp.x - p.sh.x) / ((p.an.x - p.sh.x) || 1e-4)), hipDiff = p.hp.y - lineY;
      m1 = Math.round(elb) + '°'; m2 = Math.round(body) + '°';
      if (body < 156 && !['dips', 'dip', 'bench_press', 'decline_press', 'close_grip_bench', 'db_bench_press', 'incline_db_press', 'chest_press_machine', 'cable_crossover', 'pec_deck'].includes(s.exId)) {
        good = false; badSegs.push('torso'); s.errHold.body = (s.errHold.body || 0) + dt;
        if (hipDiff > 0.03) { if (s.errHold.body >= 0.35) { s.repErrors.add('sag'); snapErr = 'Võng lưng / sụp hông'; } setLiveCue('err', 'VÕNG LƯNG', 'Hông đang bị sụp — siết bụng và mông lại!'); speak('Siết bụng, nâng hông lên'); }
        else { if (s.errHold.body >= 0.35) { s.repErrors.add('pike'); snapErr = 'Chổng mông quá cao'; } setLiveCue('warn', 'CHỔNG MÔNG', 'Hạ mông xuống thẳng hàng với vai nhé.'); speak('Hạ mông xuống'); }
      } else { s.errHold.body = 0; }
      if (s.phase === 'up' && elb < 142) { s.phase = 'down'; s.minAngle = elb; s.repStartTs = performance.now(); s.repErrors.clear(); s.errHold = {}; }
      else if (s.phase === 'down') {
        if (elb < s.minAngle) s.minAngle = elb;
        if (elb <= 96) setLiveCue('ok', 'ĐỘ SÂU CHUẨN', 'Tốt! Đẩy chắc lên — lên nặng chậm vẫn là rep chuẩn.');
        if (elb > 150) {
          const dur = (performance.now() - s.repStartTs) / 1000; s.reps++; s.phase = 'up'; let repOk = true;
          if (s.minAngle > 108) { repOk = false; addErr('shallow_pushup'); snapErr = 'Hạ khuỷu tay chưa đủ sâu'; setLiveCue('warn', 'HẠ CHƯA SÂU', `Lần ${s.reps}: Gập khuỷu sâu gần 90° nhé.`); speak('Hạ sâu hơn chút'); } else addPro('pushup_depth');
          if (s.repErrors.has('sag')) { repOk = false; addErr('hip_sag'); } else if (s.repErrors.has('pike')) { repOk = false; addErr('hip_pike'); } else addPro('straight_body');
          if (dur >= 1.0) addPro('good_tempo');
          if (repOk) { s.goodReps++; setLiveCue('ok', 'RẤT CHUẨN', `Lần ${s.reps} thân ổn định và kiểm soát lực đẩy rất tốt!`); speak(String(s.reps), true); }
        }
      } else if (good) setLiveCue('ok', 'TƯ THẾ ĐẸP', 'Hạ êm, đẩy lên chắc chắn — chậm khi nặng vẫn tính chuẩn.');
      $('#liveCnt').textContent = s.reps;
    } else if (pat === 'pull') {
      const elb = angle3(p.sh, p.el, p.wr), lean = leanFromVertical(p.sh, p.hp);
      m1 = Math.round(elb) + '°'; m2 = Math.round(lean) + '°';
      if (lean > 26) { good = false; badSegs.push('torso'); s.repErrors.add('swing'); snapErr = 'Đung đưa thân lấy đà'; setLiveCue('warn', 'HẠN CHẾ ĐUNG ĐƯA', 'Siết nhẹ bụng giữ thân yên, tránh giật đà!'); }
      if (s.phase === 'up' && elb < 130) { s.phase = 'down'; s.minAngle = elb; s.repErrors.clear(); }
      else if (s.phase === 'down') {
        if (elb < s.minAngle) s.minAngle = elb;
        if (elb <= 78) setLiveCue('ok', 'SIẾT LƯNG XÔ', 'Đạt đỉnh kéo! Dừng 1 giây rồi hạ chậm.');
        if (elb > 145) {
          s.reps++; s.phase = 'up'; let repOk = true;
          if (s.minAngle > 92) { repOk = false; addErr('shallow_pull'); snapErr = 'Chưa kéo hết biên độ'; } else addPro('full_pull');
          if (s.repErrors.has('swing')) { repOk = false; addErr('body_swing'); } else addPro('stable_pull');
          if (repOk) { s.goodReps++; setLiveCue('ok', 'KÉO CHUẨN', `Lần ${s.reps} biên độ đầy đủ, lưng ổn định!`); speak(String(s.reps), true); }
        }
      } else if (good) setLiveCue('ok', 'SẴN SÀNG', 'Kéo bả vai xuống trước, đưa khuỷu tay hướng về hông.');
      $('#liveCnt').textContent = s.reps;
    } else if (pat === 'ohp') {
      const elb = angle3(p.sh, p.el, p.wr), lean = leanFromVertical(p.sh, p.hp);
      m1 = Math.round(elb) + '°'; m2 = Math.round(lean) + '°';
      if (lean > 20) { good = false; badSegs.push('torso'); s.repErrors.add('arch'); snapErr = 'Ưỡn ngửa lưng khi đẩy vai'; setLiveCue('err', 'ƯỠN LƯNG', 'Siết chặt bụng và mông, không ngả lưng ra sau!'); speak('Siết bụng, không ưỡn lưng'); }
      if (s.phase === 'up' && elb > 138) { s.phase = 'down'; s.maxAngle = elb; s.repErrors.clear(); }
      else if (s.phase === 'down') {
        if (elb > s.maxAngle) s.maxAngle = elb;
        if (elb >= 158) setLiveCue('ok', 'KHÓA ĐỈNH ĐẸP', 'Đẩy thẳng tay đẹp! Hạ chậm về ngang tai.');
        if (elb < 105) {
          s.reps++; s.phase = 'up'; let repOk = true;
          if (s.maxAngle < 150) { repOk = false; addErr('short_ohp'); snapErr = 'Chưa đẩy thẳng tay trên đỉnh'; } else addPro('full_ohp');
          if (s.repErrors.has('arch')) { repOk = false; addErr('ohp_arch'); } else addPro('straight_back');
          if (repOk) { s.goodReps++; setLiveCue('ok', 'ĐẨY VAI CHUẨN', `Lần ${s.reps} rất chắc chắn!`); speak(String(s.reps), true); }
        }
      } else if (good) setLiveCue('ok', 'SẴN SÀNG', 'Khuỷu hơi chếch trước 25°, đẩy thẳng qua đầu.');
      $('#liveCnt').textContent = s.reps;
    } else if (pat === 'raise') {
      const shAngL = angle3(lm[23], lm[11], lm[13]), shAngR = angle3(lm[24], lm[12], lm[14]);
      const shAng = (shAngL + shAngR) / 2;
      const shY = (lm[11].y + lm[12].y) / 2, hpY = (lm[23].y + lm[24].y) / 2;
      const earY = (lm[7] && lm[8] && (lm[7].visibility ?? 1) > 0.3) ? (lm[7].y + lm[8].y) / 2 : (lm[0].y + 0.02);
      const torsoLen = Math.max(0.12, Math.abs(hpY - shY));
      const neckRatio = (shY - earY) / torsoLen;
      if (shAng < 36 && neckRatio > 0.05) {
        s.baseNeckRatio = s.baseNeckRatio ? s.baseNeckRatio * 0.92 + neckRatio * 0.08 : neckRatio;
      }
      const shrugDrop = s.baseNeckRatio > 0 ? Math.max(0, (s.baseNeckRatio - neckRatio) / s.baseNeckRatio) : 0;
      const isShrug = shAng > 44 && shrugDrop > 0.18;
      m1 = Math.round(shAng) + '°';
      m2 = isShrug ? `Nhún ${Math.round(shrugDrop * 100)}%` : 'Ổn định';
      if (isShrug) {
        good = false; badSegs.push('torso', 'arm'); s.repErrors.add('shrug');
        snapErr = 'Nhún cầu vai (Traps) — hạ vai xa tai!';
        setLiveCue('err', 'LỖI NHÚN CẦU VAI', 'Hạ thấp vai xuống xa tai! Cầu vai đang gánh thay vai giữa!');
        speak('Hạ vai xuống xa tai, đừng nhún cầu vai');
      } else if (shAng > 100) {
        good = false; badSegs.push('arm'); s.repErrors.add('too_high');
        snapErr = 'Nâng tạ quá cao hơn vai (> 95°)';
        setLiveCue('warn', 'HƠI CAO QUÁ VAI', 'Dừng đúng ngang vai (80°–90°) để tập trung vào vai giữa!');
      }
      if (s.phase === 'up' && shAng > 48) { s.phase = 'down'; s.maxAngle = shAng; s.repErrors.clear(); }
      else if (s.phase === 'down') {
        if (shAng > s.maxAngle) s.maxAngle = shAng;
        if (!isShrug && shAng >= 75 && shAng <= 95) setLiveCue('ok', 'CHUẨN VAI GIỮA', 'Rất đẹp! Vai hạ thấp, dừng 1 giây rồi hạ chậm 3 giây.');
        if (shAng < 32) {
          s.reps++; s.phase = 'up'; let repOk = true;
          if (s.repErrors.has('shrug')) { repOk = false; addErr('shrug_traps'); } else addPro('depressed_shoulders');
          if (s.maxAngle < 70) { repOk = false; addErr('low_raise'); } else addPro('good_raise');
          if (s.repErrors.has('too_high')) { repOk = false; addErr('high_raise'); } else addPro('shoulder_safe');
          if (repOk) { s.goodReps++; setLiveCue('ok', 'BAY VAI CHUẨN', `Lần ${s.reps} vai hạ thấp, ăn trọn bó vai giữa!`); speak(String(s.reps), true); }
        }
      } else if (good) setLiveCue('ok', 'SẴN SÀNG', 'Hạ thấp vai xa tai, đẩy tạ vươn rộng sang hai bên.');
      $('#liveCnt').textContent = s.reps;
    } else if (pat === 'curl') {
      const elb = angle3(p.sh, p.el, p.wr), upperSwing = leanFromVertical(p.sh, p.el);
      m1 = Math.round(elb) + '°'; m2 = Math.round(upperSwing) + '°';
      if (upperSwing > 24) { good = false; badSegs.push('arm'); s.repErrors.add('swing_arm'); snapErr = 'Vung bắp tay trên lấy đà'; setLiveCue('err', 'KHÓA KHUỶU TAY', 'Ép khuỷu tay sát sườn, không vung bắp tay ra trước!'); speak('Khóa khuỷu tay sát sườn'); }
      if (s.phase === 'up' && elb < 115) { s.phase = 'down'; s.minAngle = elb; s.repErrors.clear(); }
      else if (s.phase === 'down') {
        if (elb < s.minAngle) s.minAngle = elb;
        if (elb <= 60) setLiveCue('ok', 'SIẾT ĐỈNH TỐT', 'Siết tay 1 giây rồi hạ chậm có kiểm soát.');
        if (elb > 142) {
          s.reps++; s.phase = 'up'; let repOk = true;
          if (s.minAngle > 75) { repOk = false; addErr('short_curl'); } else addPro('full_curl');
          if (s.repErrors.has('swing_arm')) { repOk = false; addErr('curl_swing'); } else addPro('locked_elbow');
          if (repOk) { s.goodReps++; setLiveCue('ok', 'CÔ LẬP CHUẨN', `Lần ${s.reps} khóa khuỷu tay rất chắc!`); speak(String(s.reps), true); }
        }
      } else if (good) setLiveCue('ok', 'SẴN SÀNG', 'Cố định cánh tay trên, chỉ gập/duỗi quanh khớp khuỷu.');
      $('#liveCnt').textContent = s.reps;
    } else if (pat === 'lunge') {
      const knee = angle3(p.hp, p.kn, p.an), lean = leanFromVertical(p.sh, p.hp);
      m1 = Math.round(knee) + '°'; m2 = Math.round(lean) + '°';
      if (lean > 26) { good = false; badSegs.push('torso'); s.repErrors.add('lunge_lean'); snapErr = 'Đổ thân trên về trước khi chùng chân'; setLiveCue('err', 'ĐỔ NGƯỜI', 'Giữ thân trên thẳng đứng, không gập người về trước.'); speak('Giữ thân trên thẳng'); }
      if (s.phase === 'up' && knee < 140) { s.phase = 'down'; s.minAngle = knee; s.maxLean = lean; s.repErrors.clear(); }
      else if (s.phase === 'down') {
        if (knee < s.minAngle) s.minAngle = knee; if (lean > s.maxLean) s.maxLean = lean;
        if (knee <= 102 && lean <= 24) setLiveCue('ok', 'ĐẸP RỒI', 'Gối gập 90° chuẩn! Đạp gót chân trước đứng lên.');
        if (knee > 150) {
          s.reps++; s.phase = 'up'; let repOk = true;
          if (s.minAngle > 112) { repOk = false; addErr('shallow_lunge'); snapErr = 'Chùng chân chưa đủ sâu'; setLiveCue('warn', 'CHƯA ĐỦ SÂU', `Lần ${s.reps}: Hạ thẳng người thấp hơn chút.`); } else addPro('lunge_depth');
          if (s.maxLean > 26) { repOk = false; addErr('lunge_lean'); } else addPro('lunge_upright');
          if (repOk) { s.goodReps++; setLiveCue('ok', 'CHUẨN KỸ THUẬT', `Lần ${s.reps} giữ thăng bằng rất tốt!`); speak(String(s.reps), true); }
        }
      } else if (good) setLiveCue('ok', 'SẴN SÀNG', 'Hạ thẳng người xuống tới khi hai gối gập khoảng 90°.');
      $('#liveCnt').textContent = s.reps;
    } else if (pat === 'plank') {
      const body = angle3(p.sh, p.hp, p.an), shOverEl = Math.abs(p.sh.x - p.el.x);
      const lineY = p.sh.y + (p.an.y - p.sh.y) * ((p.hp.x - p.sh.x) / ((p.an.x - p.sh.x) || 1e-4)), hipDiff = p.hp.y - lineY;
      m1 = Math.round(body) + '°'; m2 = Math.round(shOverEl * 100) + '%'; s.holdSec += dt;
      if (body < 162) {
        good = false; badSegs.push('torso');
        if (hipDiff > 0.025) { addErr('plank_sag'); snapErr = 'Võng lưng / sụp hông khi Plank'; setLiveCue('err', 'VÕNG LƯNG', 'Hông rơi xuống rồi — siết bụng kéo hông lên!'); speak('Nâng hông lên, siết bụng'); }
        else { addErr('plank_pike'); snapErr = 'Chổng mông quá cao khi Plank'; setLiveCue('warn', 'MÔNG QUÁ CAO', 'Hạ nhẹ mông xuống ngang hàng vai.'); speak('Hạ nhẹ mông xuống'); }
      } else if (shOverEl > 0.15) {
        good = false; badSegs.push('arm'); addErr('plank_shoulder'); snapErr = 'Vai lệch khỏi trục khuỷu tay';
        setLiveCue('warn', 'LỆCH VAI', 'Đưa vai về ngay phía trên khuỷu tay.'); speak('Đưa vai về trên khuỷu tay');
      } else {
        s.goodHoldSec += dt; addPro('plank_align'); if (shOverEl <= 0.1) addPro('plank_shoulder_ok');
        setLiveCue('ok', 'FORM PLANK CHUẨN', 'Tuyệt vời! Đường thẳng vai–hông–gót rất đẹp, thở đều nhé.');
        if (Math.floor(s.goodHoldSec) > 0 && Math.floor(s.goodHoldSec) % 10 === 0 && Math.floor(s.goodHoldSec - dt) % 10 !== 0) speak(`Được ${Math.floor(s.goodHoldSec)} giây chuẩn rồi, cố lên!`, true);
      }
      $('#liveCnt').textContent = Math.floor(s.goodHoldSec) + 's';
    } else {
      const hipAng = angle3(p.sh, p.hp, p.kn), kneeAng = angle3(p.hp, p.kn, p.an);
      m1 = Math.round(hipAng) + '°'; m2 = Math.round(kneeAng) + '°';
      if (s.phase === 'up' && hipAng > 142) { s.phase = 'down'; s.maxAngle = hipAng; s.repErrors.clear(); }
      else if (s.phase === 'down') {
        if (hipAng > s.maxAngle) s.maxAngle = hipAng;
        if (hipAng >= 164) setLiveCue('ok', 'KHÓA MÔNG ĐẸP', 'Vai – hông – gối thẳng hàng! Siết mông 1–2 giây.');
        if (hipAng < 130) {
          s.reps++; s.phase = 'up'; let repOk = true;
          if (s.maxAngle < 156) { repOk = false; addErr('low_bridge'); snapErr = 'Đẩy hông chưa đạt đường thẳng'; } else addPro('good_bridge');
          if (repOk) { s.goodReps++; setLiveCue('ok', 'ĐẨY HÔNG CHUẨN', `Lần ${s.reps} siết mông rất tốt!`); speak(String(s.reps), true); }
        }
      } else if (good) setLiveCue('ok', 'SẴN SÀNG', 'Đạp mạnh gót chân đẩy hông lên thẳng hàng vai – gối.');
      $('#liveCnt').textContent = s.reps;
    }

    if (good) s.goodFrames++;
    $('#m1Val').textContent = m1; $('#m2Val').textContent = m2;
    $('#m3Val').textContent = s.frames ? Math.round(s.goodFrames / s.frames * 100) + '%' : '—';
    return { good, badSegs, snapErr, active: true };
  }

  function sessState() { const s = AI.sess; return s ? { reps: s.reps, goodReps: s.goodReps, holdSec: s.holdSec, gate: s.gate.state, gateN: s.gate.n, gateMsg: s.gate.msg } : { reps: 0, goodReps: 0, holdSec: 0, gate: 'scan', gateN: 0, gateMsg: '' }; }
  function smoothLm(raw) {
    const prev = AI.prevLm;
    const out = raw.map((q, i) => { const p = prev && prev[i]; return p ? { x: p.x + (q.x - p.x) * SMOOTH, y: p.y + (q.y - p.y) * SMOOTH, z: q.z, visibility: q.visibility } : { x: q.x, y: q.y, z: q.z, visibility: q.visibility }; });
    AI.prevLm = out; return out;
  }

  const CONNS = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];
  /* Khung hướng dẫn căn góc đứng trực quan khi AI đang tìm người */
  function drawFramingGuide(ctx, w, h, pat) {
    ctx.save();
    const isFloor = pat === 'plank' || pat === 'pushup' || pat === 'bridge';
    const isFront = pat === 'raise' || pat === 'pull';
    const padX = isFloor ? w * 0.08 : w * 0.24, padY = isFloor ? h * 0.26 : h * 0.07;
    const bw = w - padX * 2, bh = h - padY * 2;
    ctx.strokeStyle = 'rgba(232, 211, 160, 0.72)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([10, 7]);
    ctx.strokeRect(padX, padY, bw, bh);
    ctx.setLineDash([]);
    // Gợi ý dáng đứng mờ bên trong khung
    ctx.strokeStyle = 'rgba(232, 211, 160, 0.34)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    if (isFloor) {
      // Dáng nằm ngang
      ctx.beginPath();
      ctx.arc(padX + bw * 0.18, padY + bh * 0.52, Math.min(w, h) * 0.055, 0, Math.PI * 2);
      ctx.moveTo(padX + bw * 0.24, padY + bh * 0.54);
      ctx.lineTo(padX + bw * 0.84, padY + bh * 0.66);
      ctx.stroke();
    } else {
      // Dáng đứng thẳng (chính diện hoặc ngang)
      const cx = w * 0.5;
      ctx.beginPath();
      ctx.arc(cx, padY + bh * 0.13, Math.min(w, h) * 0.055, 0, Math.PI * 2);
      ctx.moveTo(cx, padY + bh * 0.20); ctx.lineTo(cx, padY + bh * 0.54);
      if (isFront) {
        ctx.moveTo(cx - bw * 0.28, padY + bh * 0.28); ctx.lineTo(cx + bw * 0.28, padY + bh * 0.28);
        ctx.moveTo(cx, padY + bh * 0.54); ctx.lineTo(cx - bw * 0.14, padY + bh * 0.92);
        ctx.moveTo(cx, padY + bh * 0.54); ctx.lineTo(cx + bw * 0.14, padY + bh * 0.92);
      } else {
        ctx.moveTo(cx, padY + bh * 0.54); ctx.lineTo(cx + bw * 0.06, padY + bh * 0.92);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawSkeleton(ctx, w, h, lm, res) {
    ctx.clearRect(0, 0, w, h);
    if (AI.demo) {
      const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#121d42'); g.addColorStop(1, '#0b0e18');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(96,165,250,.18)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, h * 0.85); ctx.lineTo(w, h * 0.85); ctx.stroke();
    }
    if (AI.sess && AI.sess.gate.state === 'scan') drawFramingGuide(ctx, w, h, AI.sess.pat);
    const badTorso = res.badSegs.includes('torso'), badArm = res.badSegs.includes('arm'), badLeg = res.badSegs.includes('leg');
    ctx.lineCap = 'round';
    for (const [a, b] of CONNS) {
      const p1 = lm[a], p2 = lm[b]; if (!p1 || !p2 || (p1.visibility || 1) < 0.35 || (p2.visibility || 1) < 0.35) continue;
      const isTorso = (a === 11 && b === 23) || (a === 12 && b === 24);
      const isArm = (a === 11 && b === 13) || (a === 12 && b === 14) || (a === 13 && b === 15) || (a === 14 && b === 16);
      const isLeg = (a === 23 && b === 25) || (a === 25 && b === 27) || (a === 24 && b === 26) || (a === 26 && b === 28);
      ctx.strokeStyle = (isTorso && badTorso) || (isArm && badArm) || (isLeg && badLeg) ? '#ff4a2a' : res.good ? '#22c55e' : '#ffb21a';
      ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(p1.x * w, p1.y * h); ctx.lineTo(p2.x * w, p2.y * h); ctx.stroke();
    }
    for (const idx of [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]) {
      const p = lm[idx]; if (!p || (p.visibility || 1) < 0.35) continue;
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(p.x * w, p.y * h, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = res.good ? '#22c55e' : '#ff4a2a'; ctx.lineWidth = 2.5; ctx.stroke();
    }
  }

  function makeDemoLandmarks(pat, t) {
    const lm = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, z: 0, visibility: 1 }));
    const set = (i, x, y) => { lm[i] = { x, y, z: 0, visibility: 1 }; };
    const cyc = (t % 3.0) / 3.0, wave = Math.sin(cyc * Math.PI), badRep = Math.floor(t / 3.0) % 3 === 2;
    if (pat === 'squat') {
      const d = badRep ? wave * 0.56 : wave, hipX = 0.49 + d * 0.13, hipY = 0.49 + d * 0.19, knX = 0.48 - d * 0.05, knY = 0.67 + d * 0.01, shX = hipX - (badRep ? 0.25 * d : 0.06 * d), shY = hipY - 0.24 + d * 0.04;
      for (const o of [0, 0.015]) { const k = o ? 1 : 0; set(11 + k, shX + o, shY); set(13 + k, shX - 0.11 + o, shY + 0.08); set(15 + k, shX - 0.2 + o, shY + 0.05); set(23 + k, hipX + o, hipY); set(25 + k, knX + o, knY); set(27 + k, 0.48 + o, 0.84); }
    } else if (pat === 'hinge') {
      const d = badRep ? wave * 0.52 : wave, hipX = 0.50 + d * 0.12, hipY = 0.50 + d * 0.04, shX = hipX - 0.03 - d * 0.22, shY = hipY - 0.24 + d * 0.14, knX = 0.49 - (badRep ? d * 0.09 : d * 0.015), knY = 0.67 + (badRep ? d * 0.03 : 0);
      for (const o of [0, 0.015]) { const k = o ? 1 : 0; set(11 + k, shX + o, shY); set(13 + k, shX + 0.02 + o, shY + 0.12); set(15 + k, shX + 0.03 + o, shY + 0.24); set(23 + k, hipX + o, hipY); set(25 + k, knX + o, knY); set(27 + k, 0.50 + o, 0.84); }
    } else if (pat === 'pushup') {
      const d = badRep ? wave * 0.48 : wave, shX = 0.34, shY = 0.52 + d * 0.17, hpX = 0.56, hpY = 0.63 + d * 0.08 + (badRep ? 0.095 : 0), elX = 0.345 + d * 0.075, elY = 0.67 + d * 0.045;
      for (const o of [0, 0.01]) { const k = o ? 1 : 0; set(11 + k, shX + o, shY); set(13 + k, elX + o, elY); set(15 + k, 0.34 + o, 0.82); set(23 + k, hpX + o, hpY); set(25 + k, 0.67 + o, 0.70 + d * 0.04); set(27 + k, 0.78 + o, 0.76); }
    } else if (pat === 'pull') {
      const d = badRep ? wave * 0.5 : wave, shY = 0.44 - d * 0.15, hpX = 0.50 + (badRep ? d * 0.11 : 0.01), hpY = shY + 0.23;
      for (const o of [0, 0.02]) { const k = o ? 1 : 0; set(11 + k, 0.50 + o, shY); set(13 + k, 0.48 - d * 0.09 + o, shY - 0.10 + d * 0.15); set(15 + k, 0.49 + o, 0.18); set(23 + k, hpX + o, hpY); set(25 + k, hpX + 0.02 + o, hpY + 0.16); set(27 + k, hpX + 0.03 + o, hpY + 0.30); }
    } else if (pat === 'ohp') {
      const d = badRep ? wave * 0.55 : wave, shX = 0.50 - (badRep ? d * 0.09 : 0), shY = 0.36, elX = shX - 0.07 + d * 0.06, elY = shY + 0.08 - d * 0.19, wrX = shX - 0.04 + d * 0.04, wrY = elY - 0.11 - d * 0.02;
      for (const o of [0, 0.015]) { const k = o ? 1 : 0; set(11 + k, shX + o, shY); set(13 + k, elX + o, elY); set(15 + k, wrX + o, wrY); set(23 + k, 0.50 + o, 0.58); set(25 + k, 0.50 + o, 0.72); set(27 + k, 0.50 + o, 0.85); }
    } else if (pat === 'raise') {
      const d = wave, a = 0.22 + d * 1.24;
      const shrug = badRep ? d * 0.045 : 0; // Lần 3 mô phỏng lỗi nhún cầu vai lên tai
      set(0, 0.50, 0.21); set(7, 0.46, 0.22); set(8, 0.54, 0.22);
      set(11, 0.43, 0.34 - shrug); set(12, 0.57, 0.34 - shrug);
      set(13, 0.43 - Math.sin(a) * 0.14, 0.34 - shrug + Math.cos(a) * 0.14);
      set(15, 0.43 - Math.sin(a) * 0.27, 0.34 - shrug + Math.cos(a) * 0.24);
      set(14, 0.57 + Math.sin(a) * 0.14, 0.34 - shrug + Math.cos(a) * 0.14);
      set(16, 0.57 + Math.sin(a) * 0.27, 0.34 - shrug + Math.cos(a) * 0.24);
      set(23, 0.46, 0.58); set(24, 0.54, 0.58); set(25, 0.46, 0.72); set(26, 0.54, 0.72); set(27, 0.46, 0.85); set(28, 0.54, 0.85);
    } else if (pat === 'curl') {
      const d = wave, elX = 0.50 - (badRep ? d * 0.08 : 0.01), elY = 0.49, wrAng = -Math.PI / 2 + d * 2.15, wrX = elX - Math.cos(wrAng) * 0.13, wrY = elY - Math.sin(wrAng) * 0.13;
      for (const o of [0, 0.015]) { const k = o ? 1 : 0; set(11 + k, 0.50 + o, 0.34); set(13 + k, elX + o, elY); set(15 + k, wrX + o, wrY); set(23 + k, 0.50 + o, 0.56); set(25 + k, 0.50 + o, 0.71); set(27 + k, 0.50 + o, 0.85); }
    } else if (pat === 'plank') {
      const sag = Math.floor(t / 3.5) % 2 === 1 ? 0.08 : 0;
      for (const o of [0, 0.01]) { const k = o ? 1 : 0; set(11 + k, 0.32 + o, 0.62); set(13 + k, 0.33 + o, 0.78); set(15 + k, 0.22 + o, 0.80); set(23 + k, 0.55 + o, 0.68 + sag); set(25 + k, 0.67 + o, 0.73 + sag * 0.4); set(27 + k, 0.79 + o, 0.79); }
    } else if (pat === 'lunge') {
      const d = badRep ? wave * 0.5 : wave, hipX = 0.44 + d * 0.05, hipY = 0.47 + d * 0.18, shX = hipX - (badRep ? 0.15 * d : 0.02 * d), shY = hipY - 0.23;
      set(11, shX, shY); set(12, shX + 0.01, shY); set(13, shX + 0.03, shY + 0.12); set(14, shX + 0.04, shY + 0.12); set(15, shX + 0.01, shY + 0.22); set(16, shX + 0.02, shY + 0.22);
      set(23, hipX, hipY); set(25, 0.41 - d * 0.04, 0.67); set(27, 0.40, 0.84); set(24, hipX + 0.01, hipY); set(26, 0.58, 0.67 + d * 0.12); set(28, 0.68, 0.82);
    } else {
      const d = badRep ? wave * 0.55 : wave, hpY = 0.79 - d * 0.15;
      for (const o of [0, 0.01]) { const k = o ? 1 : 0; set(11 + k, 0.32 + o, 0.76); set(13 + k, 0.42 + o, 0.80); set(15 + k, 0.52 + o, 0.82); set(23 + k, 0.52 + o, hpY); set(25 + k, 0.68 + o, 0.63); set(27 + k, 0.73 + o, 0.82); }
    }
    return lm;
  }

  const PRO_TXT = { good_depth: 'Độ sâu Squat đạt chuẩn (đùi song song sàn), tác động tốt vào mông và đùi trước.', straight_back: 'Giữ lưng thẳng và mở ngực tốt, bảo vệ cột sống thắt lưng hiệu quả.', good_tempo: 'Nhịp kiểm soát tốt (xuống êm, lên nặng chậm chắc — được tính là rep chuẩn kỹ thuật).', good_hinge: 'Bản lề hông (Hip Hinge) sâu và rõ nét, kích hoạt tốt đùi sau và mông.', neutral_spine: 'Giữ cột sống phẳng ổn định suốt quá trình gập và nâng hông.', pushup_depth: 'Biên độ gập khuỷu sâu (~90°), ăn trọn vào nhóm cơ đẩy.', straight_body: 'Giữ thân người thẳng một đường chắc chắn suốt các lần lặp.', full_pull: 'Kéo hết biên độ và siết lưng xô rõ ràng trên đỉnh động tác.', stable_pull: 'Thân người giữ yên ổn định, không giật đà chân/lưng.', full_ohp: 'Đẩy vai hết biên độ trên đỉnh dứt khoát và kiểm soát tốt.', good_raise: 'Độ cao bay vai vừa chuẩn ngang vai (80°–90°), cô lập tốt vai giữa.', depressed_shoulders: 'Hạ thấp vai xa tai rất tốt — không bị cầu vai (Traps) cướp lực của vai giữa.', shoulder_safe: 'Kiểm soát khớp vai an toàn, không nâng quá cao gây cấn khớp.', full_curl: 'Biên độ gập duỗi khuỷu tay trọn vẹn, kích thích tối đa bắp tay.', locked_elbow: 'Khóa cố định bắp tay trên sát sườn rất chuẩn, không đánh đà.', plank_align: 'Đường thẳng vai–hông–gót ổn định, siết cơ lõi (core) hiệu quả.', plank_shoulder_ok: 'Vai đặt đúng ngay phía trên khuỷu tay, giảm áp lực khớp vai.', lunge_depth: 'Hạ trọng tâm đủ sâu, góc gối đạt chuẩn ~90°.', lunge_upright: 'Giữ thân trên thẳng đứng, thăng bằng tốt khi chùng chân.', good_bridge: 'Mở hông đạt đường thẳng vai–hông–gối, siết mông hiệu quả.' };
  const ERR_TXT = { shallow_squat: { t: 'Hạ hông chưa đủ sâu', tip: 'Hạ mông ngang mức gối (có thể tập chạm ghế để quen cảm giác sâu).' }, forward_lean: { t: 'Đổ lưng về trước quá nhiều', tip: 'Mở ngực, mắt nhìn thẳng và siết bụng trước khi hạ xuống.' }, too_fast: { t: 'Hạ người quá nhanh', tip: 'Đếm nhẩm 2–3 giây khi hạ để cơ làm việc tốt và an toàn khớp gối.' }, shallow_hinge: { t: 'Biên độ đẩy hông còn nông', tip: 'Đẩy mông thẳng về bức tường phía sau cho tới khi cảm nhận đùi sau căng.' }, rdl_knee_bend: { t: 'Gập gối quá sâu khi RDL', tip: 'Chỉ mở khóa nhẹ gối ~15°, không biến động tác thành Squat.' }, shallow_pushup: { t: 'Chưa hạ khuỷu đủ sâu', tip: 'Gập khuỷu tới ~90°. Nếu nặng, chọn biến thể dễ hơn hoặc giảm tạ.' }, hip_sag: { t: 'Võng lưng / sụp hông', tip: 'Siết chặt bụng và mông như Plank để thân thành đường thẳng.' }, hip_pike: { t: 'Chổng mông lên cao', tip: 'Hạ hông xuống ngang hàng vai và gót chân.' }, shallow_pull: { t: 'Kéo chưa hết biên độ', tip: 'Kéo khuỷu tay sâu xuống hông, giảm mức tạ hoặc dùng dây trợ lực.' }, body_swing: { t: 'Đung đưa thân lấy đà', tip: 'Hạ chậm 3 giây và dừng 0,5 giây ở đáy để triệt tiêu quán tính.' }, short_ohp: { t: 'Chưa đẩy thẳng hết tay trên đỉnh', tip: 'Đẩy thẳng tạ qua đỉnh đầu, khóa nhẹ khuỷu tay.' }, ohp_arch: { t: 'Ưỡn ngửa lưng dưới khi đẩy vai', tip: 'Gồng chặt bụng, siết mông hoặc ngồi ghế có tựa lưng.' }, low_raise: { t: 'Bay vai chưa đạt ngang vai', tip: 'Đẩy tay vươn rộng ra hai bên tới ngang tầm vai (~85°).' }, shrug_traps: { t: 'Nhún cầu vai lên tai (Shoulder Shrug)', tip: 'Giảm tạ một nấc; ấn hai vai hạ thấp xuống xa tai và đẩy tay vươn ngang ra xa thay vì nhấc lên trên.' }, high_raise: { t: 'Nâng tay quá cao vượt vai', tip: 'Dừng ngay tầm ngang vai (80°–90°) để tránh cầu vai cướp lực và không cấn khớp.' }, short_curl: { t: 'Chưa đi hết biên độ cuốn tay', tip: 'Cuốn hết lên đỉnh siết 1 giây và duỗi gần thẳng khi hạ.' }, curl_swing: { t: 'Vung bắp tay trên lấy đà', tip: 'Giảm tạ một nấc và ép chặt khuỷu tay sát sườn.' }, plank_sag: { t: 'Hông bị võng xuống sàn', tip: 'Cuộn nhẹ xương chậu về rốn, siết mông; nghỉ ngay khi bụng đã mỏi.' }, plank_pike: { t: 'Đẩy mông quá cao khi Plank', tip: 'Hạ hông xuống thẳng hàng vai–gót.' }, plank_shoulder: { t: 'Vai lệch khỏi trục khuỷu tay', tip: 'Đặt khuỷu tay thẳng ngay dưới khớp vai.' }, shallow_lunge: { t: 'Chùng chân chưa đủ sâu', tip: 'Hạ thẳng người xuống tới khi gối sau cách sàn vài cm.' }, lunge_lean: { t: 'Đổ thân trên về trước khi chùng chân', tip: 'Giữ ngực thẳng đứng, siết bụng.' }, low_bridge: { t: 'Đẩy hông chưa đạt đường thẳng', tip: 'Đạp mạnh gót chân nâng hông thẳng hàng vai – gối và siết mông.' } };

  function renderReport(s) {
    const e = EXM[s.exId] || EX[0], p = getPat(s.exId), ratio = s.frames ? s.goodFrames / s.frames : 0;
    let score = Math.round(ratio * 100);
    if (p.mode === 'reps' && s.reps > 0) score = Math.round((ratio * 0.4 + (s.goodReps / s.reps) * 0.6) * 100);
    score = clamp(score, 15, 100);
    const pros = [], cons = [];
    for (const k of Object.keys(s.proCounts)) if (PRO_TXT[k]) pros.push(PRO_TXT[k]);
    if (!pros.length) pros.push('Bạn giữ đúng khung hình giúp AI theo dõi trọn vẹn khớp vận động.');
    if (p.mode === 'reps' && s.reps >= 2) pros.push(`Hoàn thành đều đặn ${s.reps} lần lặp (${s.goodReps} lần đạt form chuẩn).`);
    if (p.mode === 'hold' && s.goodHoldSec >= 4) pros.push(`Giữ được ${Math.round(s.goodHoldSec)} giây ở tư thế chuẩn kỹ thuật.`);
    for (const [k, cnt] of Object.entries(s.errCounts).sort((a, b) => b[1] - a[1]).slice(0, 3)) {
      const info = ERR_TXT[k]; if (info) cons.push(`<b>${info.t}</b>${p.mode === 'reps' ? ` (${cnt} lần)` : ''}: ${info.tip}`);
    }
    if (!cons.length) cons.push('Không phát hiện lỗi kỹ thuật đáng kể nào trong hiệp này — tiếp tục phát huy!');
    $('#aiReportEmpty').hidden = true; $('#aiReportBody').hidden = false; $('#repScore').textContent = score;
    const g = $('#repGrade');
    if (score >= 80) { g.textContent = 'Xuất sắc'; g.className = 'grade-tag good'; }
    else if (score >= 60) { g.textContent = 'Khá tốt'; g.className = 'grade-tag mid'; }
    else { g.textContent = 'Cần chỉnh form'; g.className = 'grade-tag low'; }
    $('#repSummary').textContent = p.mode === 'hold' ? `${e.name}: giữ tổng ${Math.round(s.holdSec)} giây (${Math.round(s.goodHoldSec)} giây chuẩn kỹ thuật).` : `${e.name} (${e.mode === 'gym' ? 'Gym' : 'Calisthenics'}): ${s.reps} lần (${s.goodReps} lần chuẩn form, ổn định ${Math.round(ratio * 100)}%).`;
    $('#repPros').innerHTML = pros.map(x => `<li>${x}</li>`).join('');
    $('#repCons').innerHTML = cons.map(x => `<li>${x}</li>`).join('');
    const snapBox = $('#repSnaps');
    if (snapBox) {
      if (s.snaps.length) { snapBox.hidden = false; snapBox.innerHTML = `<h4>Ảnh chụp khoảnh khắc cần chỉnh</h4><div class="snap-grid">${s.snaps.map(sn => `<figure><img src="${sn.dataUrl}" alt="${sn.label}"><figcaption>${sn.label}</figcaption></figure>`).join('')}</div>`; }
      else { snapBox.hidden = true; snapBox.innerHTML = ''; }
    }
    const d = new Date(), stamp = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} · ${d.getDate()}/${d.getMonth() + 1}`;
    S.aiHist.unshift({ ex: e.name, mode: e.mode, score, detail: p.mode === 'hold' ? `${Math.round(s.goodHoldSec)}s chuẩn` : `${s.reps} lần`, time: stamp });
    S.aiHist = S.aiHist.slice(0, 8); save(); renderHist();
  }
  function renderHist() {
    if (!S.aiHist.length) { $('#aiHistCard').hidden = true; return; }
    $('#aiHistCard').hidden = false;
    $('#aiHistList').innerHTML = S.aiHist.map(h => `<div class="hist-item"><div><b>${h.ex}</b> <span class="m-pill ${h.mode || 'calisthenics'}">${h.mode === 'gym' ? 'Gym' : 'Cali'}</span> · ${h.detail}<br><span>${h.time}</span></div><span class="hist-score">${h.score}/100</span></div>`).join('');
  }

  async function ensurePoseModel() {
    if (AI.landmarker) return AI.landmarker;
    if (AI.loadingModel) return null;
    AI.loadingModel = true; setLiveStatus('warn', 'Đang tải mô hình AI Pose (lần đầu ~5MB)…');
    try {
      const vision = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm');
      const fileset = await vision.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
      try {
        AI.landmarker = await vision.PoseLandmarker.createFromOptions(fileset, { baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task', delegate: 'GPU' }, runningMode: 'VIDEO', numPoses: 1, minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.5 });
      } catch (_) {
        AI.landmarker = await vision.PoseLandmarker.createFromOptions(fileset, { baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task', delegate: 'CPU' }, runningMode: 'VIDEO', numPoses: 1, minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.5 });
      }
      return AI.landmarker;
    } catch (err) { console.error(err); toast('Không tải được mô hình AI Pose. Kiểm tra kết nối mạng hoặc thử Chế độ mô phỏng.'); return null; }
    finally { AI.loadingModel = false; }
  }
  async function startCameraStream() {
    if (AI.stream) { AI.stream.getTracks().forEach(t => t.stop()); AI.stream = null; }
    const v = AI.surf.vid;
    AI.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: AI.facing, width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30, max: 30 } }, audio: false });
    v.srcObject = AI.stream; await v.play();
  }
  function camLoop(lmModel) {
    const vid = AI.surf.vid, cv = AI.surf.cv, ctx = cv.getContext('2d'); let lastVidTime = -1;
    const step = nowTs => {
      if (!AI.running) return;
      if (!AI.setActive || AI.frozen) { AI.raf = requestAnimationFrame(step); return; }
      if (vid.readyState >= 2 && vid.currentTime !== lastVidTime) {
        lastVidTime = vid.currentTime;
        if (cv.width !== vid.videoWidth || cv.height !== vid.videoHeight) { cv.width = vid.videoWidth; cv.height = vid.videoHeight; }
        const dt = Math.min(0.1, Math.max(0, (nowTs - AI.sess.lastTs) / 1000)); AI.sess.lastTs = nowTs;
        const out = lmModel.detectForVideo(vid, nowTs), raw = out.landmarks && out.landmarks[0];
        if (raw) { const lm = smoothLm(raw), res = analyzePose(lm, dt); drawSkeleton(ctx, cv.width, cv.height, lm, res); if (res.snapErr) captureMistakeSnap(res.snapErr); }
        else { AI.prevLm = null; ctx.clearRect(0, 0, cv.width, cv.height); if (AI.sess) { drawFramingGuide(ctx, cv.width, cv.height, AI.sess.pat); gateStep(AI.sess, false, dt); } setLiveStatus('warn', 'Không thấy người trong khung hình'); }
      }
      AI.raf = requestAnimationFrame(step);
    };
    AI.raf = requestAnimationFrame(step);
  }

  async function start(isDemo = false) {
    if (AI.running) { stop(true); return; }
    AI.surf = defaultSurf(); AI.demo = isDemo; AI.running = true; resetSess(); E.suspend && E.suspend(true);
    $('#camEmpty').hidden = true; $('#camHudTop').hidden = false; $('#camHudBot').hidden = false;
    $('#aiStartBtn').textContent = 'Dừng & Xem báo cáo'; $('#aiStartBtn').className = 'dng'; $('#aiDemoBtn').disabled = true; $('#aiFlipBtn').hidden = isDemo;
    $('#camBox').classList.toggle('mir', !isDemo && AI.facing === 'user');
    const cv = $('#aiCv'), ctx = cv.getContext('2d'), vid = $('#aiVid'), e = EXM[AI.exId] || EX[0];
    if (isDemo) {
      vid.hidden = true; cv.width = 800; cv.height = 600; setLiveStatus('ok', 'Chế độ mô phỏng AI'); speak(`Bắt đầu mô phỏng bài ${e.name}`, true);
      const t0 = performance.now();
      const step = nowTs => { if (!AI.running) return; const dt = Math.min(0.05, (nowTs - AI.sess.lastTs) / 1000); AI.sess.lastTs = nowTs; const lm = makeDemoLandmarks(AI.sess.pat, (nowTs - t0) / 1000), res = analyzePose(lm, dt); drawSkeleton(ctx, cv.width, cv.height, lm, res); if (res.snapErr) captureMistakeSnap(res.snapErr); AI.raf = requestAnimationFrame(step); };
      AI.raf = requestAnimationFrame(step); return;
    }
    vid.hidden = false;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast('Trình duyệt không hỗ trợ Camera hoặc cần mở qua localhost / HTTPS.'); stop(false); return; }
    try { setLiveStatus('warn', 'Đang mở Camera…'); await startCameraStream(); const lmModel = await ensurePoseModel(); if (!lmModel || !AI.running) { stop(false); return; } speak(`Đã sẵn sàng soi bài ${e.name}`, true); AI.setActive = true; camLoop(lmModel); }
    catch (err) { console.error(err); toast('Không mở được Camera (chưa cấp quyền hoặc không có webcam). Bạn hãy bấm “Chạy mô phỏng thử”.'); stop(false); }
  }
  function stop(showRep = true) {
    AI.running = false; cancelAnimationFrame(AI.raf);
    if (AI.stream) { AI.stream.getTracks().forEach(t => t.stop()); AI.stream = null; }
    if (AI.surf) { AI.surf.vid.srcObject = null; AI.surf.cv.getContext('2d').clearRect(0, 0, AI.surf.cv.width, AI.surf.cv.height); }
    AI.surf = defaultSurf(); AI.setActive = true; AI.frozen = false; AI.prevLm = null;
    try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) {}
    E.suspend && E.suspend(false);
    $('#camEmpty').hidden = false; $('#camHudTop').hidden = true; $('#camHudBot').hidden = true;
    $('#aiStartBtn').textContent = 'Bật Camera & Bắt đầu'; $('#aiStartBtn').className = 'pri'; $('#aiDemoBtn').disabled = false;
    if (showRep && AI.sess && (AI.sess.reps > 0 || AI.sess.holdSec >= 2)) { renderReport(AI.sess); toast('Hoàn tất phân tích! Xem báo cáo Ưu & Nhược điểm bên dưới.'); }
  }

  $('#aiModeSeg').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; AI.modeFilter = b.dataset.m; $$('#aiModeSeg [data-m]').forEach(x => x.setAttribute('aria-pressed', x === b)); const list = AI.modeFilter === 'all' ? EX : EX.filter(x => x.mode === AI.modeFilter); if (!list.some(x => x.id === AI.exId) && list[0]) setEx(list[0].id); else renderExSelect(); });
  $('#aiExList').addEventListener('click', e => { const b = e.target.closest('[data-ai]'); if (b) setEx(b.dataset.ai); });
  $('#aiExSelect').addEventListener('change', e => setEx(e.target.value));
  $('#aiVoiceBtn').onclick = () => { AI.voice = !AI.voice; $('#aiVoiceBtn').setAttribute('aria-pressed', AI.voice); $('#aiVoiceBtn').textContent = AI.voice ? 'Giọng nói: Bật' : 'Giọng nói: Tắt'; };
  $('#aiFlipBtn').onclick = async () => { AI.facing = AI.facing === 'user' ? 'environment' : 'user'; $('#camBox').classList.toggle('mir', AI.facing === 'user'); if (AI.running && !AI.demo) await startCameraStream(); };
  $('#aiStartBtn').onclick = () => start(false);
  $('#aiDemoBtn').onclick = () => start(true);

  async function openPlayerCam(surf) {
    if (AI.running) stop(false);
    AI.surf = surf; AI.demo = false; AI.running = true; AI.frozen = false; AI.setActive = false; resetSess(); AI.sess.kind = 'set';
    try { setLiveStatus('warn', 'Đang mở camera…'); await startCameraStream(); const lmModel = await ensurePoseModel(); if (!lmModel || !AI.running) throw new Error('Chưa có mô hình'); camLoop(lmModel); return true; }
    catch (err) { console.error(err); stop(false); return false; }
  }
  function closePlayerCam() { stop(false); }
  function beginSet(exId) { if (!AI.running || !EXM[exId]) return false; AI.exId = exId; resetSess(); AI.sess.kind = 'set'; AI.setActive = true; return true; }
  function endSet() { AI.setActive = false; if (AI.surf) AI.surf.cv.getContext('2d').clearRect(0, 0, AI.surf.cv.width, AI.surf.cv.height); }
  function setFrozen(b) { AI.frozen = !!b; }

  AI.surf = defaultSurf(); setEx('squat'); renderHist();
  return { setEx, start, stop, isRunning: () => AI.running, openPlayerCam, closePlayerCam, beginSet, endSet, setFrozen, state: sessState, camSupport };
};

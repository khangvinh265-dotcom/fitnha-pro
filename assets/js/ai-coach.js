/* DK Fitness — AI Camera Form Coach (MediaPipe Pose) hỗ trợ toàn bộ 86 bài Calisthenics & Gym + Chụp ảnh khoảnh khắc lỗi sai */
window.createAICoach = function({ EX, EXM, S, save, E, toast }) {
  const _sel = Object.create(null);
  const $ = s => _sel[s] || (_sel[s] = document.querySelector(s));
  const $$ = s => [...document.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const defaultSurf = () => ({ vid: $('#aiVid'), cv: $('#aiCv'), box: $('#camBox') });

  const AI = {
    exId: 'squat', modeFilter: 'all', strict: 'std', running: false, demo: false, voice: true, facing: 'user',
    landmarker: null, loadingModel: false, stream: null, raf: null, videoCallback: false, lastSpoken: 0, lastCueMsg: '',
    lastSnapTs: 0, sess: null, surf: null, setActive: true, frozen: false, prevLm: null
  };
  const STRICT_CFG = {
    easy: { tol: 0.18, minPeak: 0.85, minSpeed: 0.42, holdMin: 0.30, label: 'Dễ' },
    std: { tol: 0, minPeak: 1.0, minSpeed: 0.55, holdMin: 0.2, label: 'Chuẩn' },
    strict: { tol: -0.15, minPeak: 1.05, minSpeed: 0.72, holdMin: 0.13, label: 'Chặt' }
  };
  const strictCfg = () => STRICT_CFG[AI.strict] || STRICT_CFG.std;
  // Thresholds describe projected landmarks at the indicated viewing angle.
  // start and target are deliberately separated to tolerate jitter at either end.
  const profiles = {};
  const metrics = {
    knee: ['Góc gối', '°'], hip: ['Góc hông', '°'], elbow: ['Góc khuỷu', '°'],
    arm: ['Góc cánh tay', '°'], torso: ['Độ nghiêng thân', '°'], line: ['Thẳng thân', '°'],
    ankle: ['Góc cổ chân', '°'], offset: ['Lệch trục vai', '%'], wristGap: ['Lệch cao hai tay', '%'], spread: ['Khoảng cách tay', '%'],
    rise: ['Độ nâng vai', '%'], lift: ['Độ nâng chân', '%'], extension: ['Tay và chân chéo', '°'],
    head: ['Độ nâng đầu', '%'], width: ['Độ mở chân', '%'], asym: ['Chênh lệch hai tay', '°'],
    overhead: ['Độ cao cổ tay', '%'], upper: ['Lệch cánh tay', '°']
  };
  const joints = {sh:11,el:13,wr:15,hp:23,kn:25,an:27,toe:31,heel:29,ear:7};
  function profile(ids, first, second, start, target, keys, cue, options = {}) {
    for (const id of ids.split(' ')) {
      const mode = EXM[id].kind === 'time' ? 'hold' : 'reps';
      const front = !!options.front;
      const angle = options.angle || (front ? 'Chính diện' : 'Quay ngang');
      const hint = options.relative ? 'Thay đổi từ vị trí đầu ' : 'Mốc tham khảo ';
      const m1 = [metrics[first][0], mode === 'hold' ? cue : hint + target + metrics[first][1]];
      const m2 = [metrics[second][0], metrics[second][1] === '%' ? 'So với chiều dài thân' : 'Ước tính theo hình chiếu'];
      profiles[id] = {id, first, second, start, target, mode, cue, front, keys:keys.split(' '),
        label:angle, tip:angle + ' · ' + cue, m1, m2, ...options};
    }
  }
  const lower = 'sh hp kn an', arm = 'sh hp el wr';
  const floor = {floor:true}, both = {both:true}, frontal = {both:true,front:true};
  profile('squat barbell_squat goblet_squat','knee','torso',151,111,lower,'Giữ vai, hông, gối và cổ chân trong hình. Hạ hông rồi đứng lên.');
  profile('lunge reverse_lunge bulgarian_split','knee','torso',146,115,lower,'Đặt chân trụ gần camera. Chùng gối trước rồi đứng lên.');
  profile('leg_press leg_curl','knee','hip',148,111,lower,'Quay bên hông máy, thấy rõ gối và cổ chân. Gập rồi duỗi chân.');
  profile('leg_extension','knee','hip',108,150,lower,'Bắt đầu với gối gập. Duỗi chân rồi thu về.');
  profile('wall_sit','knee','torso',0,0,lower,'Tựa lưng vào tường, giữ góc gối ổn định.');
  profile('deadlift','hip','knee',119,154,lower,'Bắt đầu ở vị trí thấp, đứng lên rồi hạ tạ về vị trí đầu.');
  profile('rdl','hip','knee',152,121,lower,'Đứng thẳng, đẩy hông ra sau rồi trở về.');
  profile('bridge hip_thrust','hip','knee',138,157,lower,'Nâng hông đến khi vai, hông và gối gần thẳng hàng.',floor);
  profile('hanging_leg_raise','hip','knee',147,110,lower,'Giữ cả chân trong hình khi nâng và hạ chân.');
  profile('calf calf_press','ankle','knee',0,23,lower+' heel toe','Đặt máy thấp để thấy rõ mũi chân. Bắt đầu ở vị trí hạ gót.',{relative:true});
  profile('pushup diamond_pushup incline_pushup','elbow','line',146,110,arm+' an','Đặt máy ngang thân, lấy trọn từ tay đến chân.',floor);
  profile('wall_pushup','elbow','line',150,126,arm+' an','Đứng nghiêng với máy. Gập tay về phía tường rồi đẩy ra.');
  profile('knee_pushup','elbow','line',146,111,arm+' kn','Giữ vai, hông và gối thẳng hàng khi hạ thân.',floor);
  profile('pike_pushup','elbow','hip',150,118,arm+' kn','Giữ hông cao hình chữ V. Gập và duỗi khuỷu.',floor);
  profile('plank side_plank','line','offset',0,0,'sh hp el an','Giữ vai trên khuỷu, hông thẳng với vai và cổ chân.',{floor:true,front:false});
  profile('knee_plank','line','offset',0,0,'sh hp el kn','Giữ vai, hông và gối thẳng hàng, khuỷu dưới vai.',floor);
  profile('dips dip','elbow','torso',142,111,arm,'Để máy thấy rõ khuỷu và bàn tay khi hạ và đẩy người lên.');
  profile('bench_press incline_db_press decline_press close_grip_bench db_bench_press','elbow','overhead',140,112,arm,'Quay ngang ghế, thấy cổ tay ở cả vị trí cao và thấp.',floor);
  profile('chest_press_machine','elbow','torso',110,146,arm,'Bắt đầu với khuỷu gập, đẩy ra rồi thu về.');
  profile('pullup','elbow','torso',145,100,arm,'Giữ cả hai tay trong hình từ lúc treo đến khi lên xà.',{front:true});
  profile('chinup lat_pulldown','elbow','torso',140,97,arm,'Lấy trọn tay khi duỗi, kéo khuỷu xuống rồi trở về.');
  profile('barbell_row db_row seated_cable_row','elbow','torso',144,110,arm,'Quay bên tay kéo tạ. Giữ góc thân ổn định trong lúc kéo.');
  profile('ohp','elbow','overhead',110,151,arm,'Bắt đầu với tạ ngang vai, giữ tay trong hình khi đẩy lên.');
  profile('t_bar_row','elbow','torso',143,99,arm,'Quay từ bên hông. Giữ góc cúi ổn định và kéo tay cầm về bụng.');
  profile('iliac_lat_pulldown','arm','elbow',133,42,arm,'Đặt bên tay kéo gần máy. Vươn lên, kéo khuỷu về hông rồi duỗi lại.');
  profile('incline_bicep_curl','elbow','upper',145,81,arm,'Quay ngang ghế để thấy vai và khuỷu. Giữ lưng tựa ghế khi cuốn.');
  profile('rear_delt_fly','arm','asym',24,69,'sh hp el','Quay từ trước, lấy đủ hai khuỷu. Cúi người và mở đều hai tay.',frontal);
  profile('lateral_raise','arm','asym',34,71,'sh hp el','Quay rõ hai vai và khuỷu khi nâng ngang.',frontal);
  profile('bicep_curl barbell_curl hammer_curl','elbow','upper',142,81,arm,'Giữ cánh tay trên ổn định khi cuốn tạ.');
  profile('overhead_tricep_ext','elbow','arm',145,101,arm,'Giữ cánh tay trên gần tai khi gập và duỗi tay.');
  profile('tricep_pushdown','elbow','upper',108,149,arm,'Giữ khuỷu gần thân, đẩy cáp xuống rồi thu lại.');
  profile('cable_crossover pec_deck','spread','wristGap',173,90,'sh hp wr','Giữ cả hai cổ tay trong hình, khép tay rồi mở ra.',frontal);
  profile('crunch','rise','hip',12,25,'sh hp kn','Quay ngang thảm, cuộn vai lên rồi hạ xuống.',floor);
  profile('superman','rise','lift',6,15,lower+' wr','Nằm sấp, nâng tay và chân rồi hạ xuống.',floor);
  profile('cat_cow','head','torso',0,17,'ear sh hp kn','Quay rõ đầu và thân. Theo dõi nhịp ngẩng và cúi đầu.',{floor:true,relative:true});
  profile('dead_bug birddog','extension','torso',110,145,'sh el hp kn','Quay hơi chéo để thấy hai bên. Duỗi tay và chân đối diện rồi thu về.',{...both,floor:true});
  profile('jack step_jack','arm','width',0,0,'sh hp el an','Giữ cả tay và chân trong hình khi dang và khép.',frontal);
  profile('knees climber','hip','knee',0,0,lower,'Quay hơi chéo để thấy hai chân luân phiên nâng gối.',{...both,floor:false});
  profiles.climber.floor = true;
  profiles.side_plank.front = true;
  profiles.side_plank.label = 'Đối diện ngực';
  profiles.side_plank.tip = 'Đặt máy đối diện ngực để thấy rõ khuỷu chống và chân.';
  Object.assign(metrics,{
    travel:['Độ nâng hông','%'],heelRise:['Độ nhấc gót','%'],supportArm:['Khuỷu hỗ trợ','°'],
    straightLeg:['Gối bên duỗi','°'], handLift:['Độ nâng tay','%'], hipHeight:['Hông so với vai','%']
  });
  const small = {...floor,relative:true};
  const diagonal = {...small,angle:'Chéo bên thảm'};
  profile('feet_elevated_pushup','elbow','line',148,112,arm+' an','Quay rõ chân kê cao, hạ ngực và giữ hông thẳng.',floor);
  profile('staggered_pushup','elbow','line',142,108,arm+' an','Đặt tay trước gần máy, giữ người thẳng khi hạ.',floor);
  profile('archer_pushup','elbow','supportArm',143,108,arm+' an','Quay chéo từ phía đầu, thấy hai tay. Hạ về từng bên rồi về giữa.',{...both,...floor,angle:'Chéo phía đầu'});
  profile('chest_dip_assisted','elbow','torso',146,110,arm,'Giữ máy ngang xà kép. Nghiêng nhẹ thân khi hạ.');
  profile('band_assisted_pullup','elbow','torso',148,95,arm,'Treo yên trước khi kéo, tránh bật dây.',{angle:'Chéo bên hông'});
  profile('neutral_grip_pullup','elbow','torso',148,95,arm,'Quay rõ tay cầm và thân khi kéo lên.');
  profile('negative_pullup','elbow','torso',94,149,arm,'Bắt đầu ở trên xà, hạ trong 3–5 giây rồi lên lại bằng bục.',{angle:'Chéo từ phía trước'});
  profile('inverted_row','elbow','line',146,116,arm+' kn','Quay ngang xà thấp, kéo ngực về xà.',floor);
  profile('high_inverted_row','elbow','line',140,117,arm+' kn','Quay hơi chéo để thấy khuỷu mở khi kéo ngực trên.',floor);
  profile('prone_y_raise','handLift','elbow',0,8,arm,'Quay chéo ngang thảm, bắt đầu với hai tay chữ Y trên sàn.',diagonal);
  profile('prone_t_raise','handLift','elbow',0,8,arm,'Quay chéo từ phía chân để thấy tay chữ T. Nâng tay nhẹ.',diagonal);
  profile('scapular_pullup','travel','elbow',0,6,arm,'Treo yên trước đếm ngược. Nâng thân nhẹ, giữ khuỷu duỗi.',{relative:true});
  profile('scapular_pushup','travel','elbow',0,4,arm+' an','Bắt đầu khi ngực hạ nhẹ. Đẩy sàn, giữ tay thẳng.',small);
  profile('incline_pike_pushup','elbow','hip',145,119,arm+' kn','Giữ hông cao, hạ đầu chếch trước bục.',floor);
  profile('hollow_hold','rise','lift',0,0,lower,'Giữ vai và chân cao hơn hông, tự kiểm tra lưng dưới trên thảm.',floor);
  profile('reverse_crunch','hipHeight','knee',0,9,lower,'Giữ góc gối, cuộn hông nhẹ khỏi thảm.',small);
  profile('hanging_knee_raise','hip','knee',149,98,lower+' wr','Treo yên, nâng gối rồi hạ chậm.');
  profile('tuck_l_sit','hip','elbow',0,0,arm+' kn an','Chống thẳng tay và co gối, giữ chân khỏi sàn.',floor);
  profile('bodyweight_stepup','knee','torso',126,154,lower,'Đặt chân trên bục gần máy. Đứng lên rồi bước xuống.');
  profile('assisted_pistol','knee','torso',149,112,lower,'Chân trụ gần máy, đưa chân kia về trước khi hạ.');
  profile('single_leg_bridge','hip','knee',145,164,lower,'Chân gập gần máy, nâng hông thẳng vai và gối.',floor);
  profile('sliding_leg_curl','knee','hip',146,116,lower,'Giữ hông nâng khi kéo và trượt gót ra.',floor);
  profile('single_leg_calf_raise','heelRise','knee',6,15,lower+' heel toe','Quay sát bên chân trụ, lấy rõ gót và mũi chân.');
  profile('cossack_squat','knee','straightLeg',148,119,lower,'Quay từ trước, thấy cả hai bàn chân. Trở về giữa trước khi đổi bên.',frontal);

  const getPat = id => profiles[id];
  const camSupport = id => profiles[id]?.mode || null;
  function resetSess() {
    AI.sess = {
      exId: AI.exId,
      startTs: performance.now(), lastTs: performance.now(),
      reps: 0, goodReps: 0, holdSec: 0, goodHoldSec: 0, frames: 0, goodFrames: 0,
      phase: 'ready', repLog: [], curProgress: 0, curReading: null, curUnit: '', repFlash: 0, diag: '',
      errHold: {}, repErrors: new Set(), errCounts: {}, proCounts: {}, snaps: [], kind: 'free',
      gate: { state: 'scan', stable: 0, absent: 0, cd: 0, tick: 0, msg: '', n: 0 }
    };
    resetMotion(AI.sess);
    $('#liveCnt').textContent = '0';
    for (const id of ['#m1Val','#m2Val','#m3Val']) $(id).textContent = '—';
    const romBar = $('#aiRomBar'), romPct = $('#aiRomPct'), romWrap = $('#aiRomWrap');
    if (romBar?.style) romBar.style.width = '0%';
    if (romPct) romPct.textContent = '0%';
    romWrap?.classList?.remove('is-hit');
    AI.lastSnapTs = 0; AI.prevLm = null;
  }
  const addErr = k => { if (AI.sess) AI.sess.errCounts[k] = (AI.sess.errCounts[k] || 0) + 1; };
  const addPro = k => { if (AI.sess) AI.sess.proCounts[k] = (AI.sess.proCounts[k] || 0) + 1; };

  function speak(msg, force = false) {
    if (AI.demo || !AI.voice || !('speechSynthesis' in window)) return;
    const t = performance.now();
    if (!force && (t - AI.lastSpoken < 3400 || (msg === AI.lastCueMsg && t - AI.lastSpoken < 6200))) return;
    AI.lastSpoken = t; AI.lastCueMsg = msg;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(msg); u.lang = 'vi-VN'; u.rate = 1.08; speechSynthesis.speak(u); } catch (e) {}
  }

  function captureMistakeSnap(label) {
    const s = AI.sess;
    if (AI.demo || !s || s.kind !== 'free' || s.snaps.length >= 2) return;
    const now = performance.now();
    if (now - AI.lastSnapTs < 2800) return;
    AI.lastSnapTs = now;
    try {
      const cv = AI.surf.cv, vid = AI.surf.vid;
      const tmp = document.createElement('canvas'); tmp.width = 400; tmp.height = Math.round(400 * cv.height / cv.width);
      const ctx = tmp.getContext('2d');
      if (vid.readyState >= 2) {
        if (AI.facing === 'user') { ctx.translate(400, 0); ctx.scale(-1, 1); }
        ctx.drawImage(vid, 0, 0, 400, tmp.height); ctx.drawImage(cv, 0, 0, 400, tmp.height); ctx.setTransform(1, 0, 0, 1, 0, 0);
      } else { ctx.drawImage(cv, 0, 0, 400, tmp.height); }
      ctx.fillStyle = 'rgba(200,16,46,0.92)'; ctx.fillRect(10, 10, Math.min(380, label.length * 9 + 28), 30);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 14px "DK Noi Dung", sans-serif'; ctx.fillText('! ' + label, 20, 30);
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
    if (!getPat(id)) return;
    if (AI.running) stop(false);
    if (AI.exId !== id) {
      $('#aiReportBody').hidden = true;
      $('#aiReportEmpty').hidden = false;
    }
    AI.exId = id; const e = EXM[id], p = getPat(id);
    if (AI.modeFilter !== 'all' && AI.modeFilter !== e.mode) {
      AI.modeFilter = 'all';
      $$('#aiModeSeg [data-m]').forEach(x => x.setAttribute('aria-pressed', x.dataset.m === 'all'));
    }
    renderExSelect();
    if ($('#pCamTitle')) $('#pCamTitle').textContent = e.name;
    const placeEl = $('#aiPlaceBadge');
    if (placeEl) {
      const posture = p.floor ? 'Nằm / Sàn' : 'Đứng / Treo';
      placeEl.innerHTML = `<span>${p.label}</span><span>${posture}</span><span>Cách máy 2–2,5 m</span>`;
    }
    $('#aiAngleTip').innerHTML = `<b>${e.name} (${e.mode === 'gym' ? 'Gym' : 'Calisthenics'})</b> · ${p.tip}`;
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
  function updateText(selector, text) {
    const el = $(selector);
    if (el.textContent !== text) el.textContent = text;
  }
  function setLiveStatus(kind, txt) {
    if (AI.sess?.kind === 'set') {if(!AI.ready)AI.sess.gate.msg=txt;return;}
    const status = $('#aiStatus'), cls = 'status-pill ' + kind;
    if (status.className !== cls) status.className = cls;
    updateText('#aiStatusTxt',txt);
  }
  function setLiveCue(kind, tag, txt) {
    if (AI.sess?.kind === 'set') return;
    const cue = $('#liveCue'), cls = 'live-cue ' + kind;
    if (cue.className !== cls) cue.className = cls;
    updateText('#liveCueTag',tag);
    updateText('#liveCueTxt',txt);
  }

  let _ac = null;
  function beepTone(f, d) {
    if (AI.demo || (S && S.snd === false)) return;
    try { _ac = _ac || new (window.AudioContext || window.webkitAudioContext)(); if (_ac.state === 'suspended') _ac.resume(); const o = _ac.createOscillator(), g = _ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.12, _ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, _ac.currentTime + d); o.connect(g); g.connect(_ac.destination); o.start(); o.stop(_ac.currentTime + d); } catch (e) {}
  }
  function gateUI(s, state, n) {
    const g = s.gate, ui = state === 'scan' && g.lost ? 'lost' : state, key = ui + '|' + (n || '');
    if (g.key === key) return;
    g.key = key; g.n = n || 0;
    const T = {
      scan: ['warn', AI.demo ? 'MÔ PHỎNG' : 'TÌM NGƯỜI', getPat(s.exId).tip],
      countdown: ['ok', 'CHUẨN BỊ', `Giữ nguyên tư thế, bắt đầu sau ${n}…`],
      active: ['ok', 'ĐANG ĐẾM', 'Đã thấy các khớp cần đo.'],
      lost: ['warn', 'MẤT NGƯỜI', 'Mất người trong khung hình — đã tạm dừng đếm.'],
      occluded: ['warn', 'KHÔNG THẤY ĐỦ', 'Giữ toàn thân trong khung hình để đếm tiếp.']
    }[ui];
    g.msg = T[2]; setLiveCue(T[0], T[1], T[2]); setLiveStatus(T[0], T[1]);
  }
  function gateStep(s, inFrame, dt) {
    const g = s.gate, ms = dt * 1000;
    if (inFrame) { g.absent = 0; g.stable += ms; } else { g.stable = 0; g.absent += ms; }
    if (!inFrame && g.absent >= 0.28 * 1000) {
      resetMotion(s);
      AI.prevLm = null;
      s.feedback = '';
    }
    if (g.state === 'scan') { if (g.stable < 900) { gateUI(s, 'scan'); return false; } g.state = 'countdown'; g.cd = 3000; g.tick = 4; g.lost = false; }
    if (g.state === 'countdown') {
      if (!inFrame) { g.state = 'scan'; g.stable = 0; gateUI(s, 'scan'); return false; }
      g.cd -= ms; const n = Math.ceil(g.cd / 1000);
      if (n > 0 && n < g.tick) { g.tick = n; beepTone(660, 0.08); gateUI(s, 'countdown', n); }
      if (g.cd > 0) return false;
      g.state = 'active'; g.tick = 0; g.stable = 0; resetMotion(s);
      beepTone(990, 0.18); speak('Bắt đầu', true); gateUI(s, 'active');
      return inFrame;
    }
    if (g.absent >= 1200) { g.state = 'scan'; g.stable = 0; g.lost = true; resetMotion(s); speak('Đứng lại vào khung hình', true); gateUI(s, 'lost'); return false; }
    if (!inFrame) { s.feedback = ''; gateUI(s, 'occluded'); return false; }
    gateUI(s, 'active'); return true;
  }

  function resetMotion(s) {
    s.messageTime = 0;
    s.feedback = '';
    s.phase = 'ready';
    s.side = null;
    s.elapsed = s.stable = s.peak = s.moving = s.retHold = 0;
    s.base = null;
    s.neck = null;
    s.lastSide = null;
    s.repErrors.clear();
    s.errHold = {};
  }
  const distance = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
  function measure(lm, s) {
    const cfg = getPat(s.exId);
    const aspect = AI.surf.cv.width / AI.surf.cv.height || 1;
    const sides = [0,1].map(side => {
      const p = {side, quality:1};
      for (const name of cfg.keys) {
        const q = lm[joints[name]+side];
        if (!q || !Number.isFinite(q.x+q.y) || q.x < 0.015 || q.x > 0.985 || q.y < 0.015 || q.y > 0.985) return null;
        p.quality = Math.min(p.quality, q.visibility ?? 1);
        p[name] = {x:q.x*aspect, y:q.y};
      }
      const {sh,hp,wr,el,kn,an,toe,ear} = p;
      const length = distance(sh,hp);
      if (p.quality < 0.54 || length < 0.08) return null;
      const minSegment = Math.max(0.009, length * 0.11);
      if ((el && distance(sh,el)<minSegment) || (wr && el && distance(el,wr)<minSegment) ||
          (kn && distance(hp,kn)<minSegment) || (an && kn && distance(kn,an)<minSegment) ||
          (toe && distance(an,toe)<Math.max(0.008, length * 0.07))) return null;
      p.length = length;
      p.hipHeight = 100*(sh.y-hp.y)/length;
      if (wr) {
        p.handLift = 100*(sh.y-wr.y)/length;
        p.travel = 100*(wr.y-hp.y)/(s.base?.length || length);
      }
      if (toe) p.heelRise = 100*(toe.y-p.heel.y)/length;
      p.torso = leanFromVertical(sh,hp);
      p.rise = 100*(hp.y-sh.y)/length;
      if (wr) p.overhead = 100*(sh.y-wr.y)/length;
      if (el) {
        p.arm = angle3(hp,sh,el);
        p.offset = 100*Math.abs(sh.x-el.x)/length;
        p.upper = leanFromVertical(sh,el);
        if (wr) p.elbow = angle3(sh,el,wr);
      }
      if (kn) p.hip = angle3(sh,hp,kn);
      if (an) p.lift = 100*(hp.y-an.y)/length;
      if (kn && an) p.knee = angle3(hp,kn,an);
      if (toe) {
        const foot = {x:an.x + toe.x-p.heel.x, y:an.y + toe.y-p.heel.y};
        p.ankle = angle3(kn,an,foot);
      }
      if (ear) p.head = 100*(hp.y-ear.y)/length;
      if (an || kn) p.line = angle3(sh,hp,an || kn);
      return p;
    });
    const [left,right] = sides;
    if (cfg.both && (!left || !right)) return null;
    if (s.side == null) {
      if (!left && !right) return null;
      if (cfg.id === 'side_plank' && left && right) s.side = left.el.y > right.el.y ? 0 : 1;
      else s.side = (left?.quality || 0) >= (right?.quality || 0) ? 0 : 1;
    }
    // Select the reaching arm at setup. Keep that side through the return,
    // even when its elbow drops below the resting arm.
    if (cfg.id === 'iliac_lat_pulldown' && s.phase === 'ready' && left && right) {
      s.side = left.arm >= right.arm ? 0 : 1;
    }
    // A single-arm row may be filmed from either side. Keep the active arm until the return.
    if (cfg.id === 'db_row' && s.phase === 'armed' && left && right &&
        Math.abs(left.elbow-right.elbow) > 14) s.side = left.elbow < right.elbow ? 0 : 1;
    const p = sides[s.side];
    if (!p || !cfg.both) return p;
    if (cfg.id==='archer_pushup') {
      p.supportArm=Math.max(left.elbow,right.elbow);
      p.elbow=Math.min(left.elbow,right.elbow);
    }
    if (cfg.id==='cossack_squat') {
      p.straightLeg=Math.max(left.knee,right.knee);
      p.knee=Math.min(left.knee,right.knee);
    }
    const scale = 200/(left.length+right.length);
    if (left.el) {
      if (cfg.id === 'rear_delt_fly') {
        // The hips project close to the shoulders in a front view of a hinge.
        // Use gravity for each arm, retaining direction above shoulder level.
        for (const arm of sides) arm.arm = arm.el.y >= arm.sh.y ? arm.upper : 180-arm.upper;
      }
      p.asym = Math.abs(left.arm-right.arm);
      p.extension = Math.max(Math.min(left.arm,right.hip),Math.min(right.arm,left.hip));
      p.arm = (left.arm+right.arm)/2;
    }
    if (left.an) p.width = distance(left.an,right.an)*scale;
    if (left.wr) {
      p.spread = distance(left.wr,right.wr)*scale;
      p.wristGap = Math.abs(left.wr.y-right.wr.y)*scale;
    }
    if (cfg.id === 'climber' || cfg.id === 'knees') {
      p.leading = left.hip < right.hip ? 0 : 1;
      p.knee = sides[p.leading].knee;
      p.hip = Math.min(left.hip,right.hip);
    }
    if (cfg.id === 'lateral_raise' && [lm[7],lm[8]].every(q => q && q.visibility >= 0.6)) {
      p.neck = (left.sh.y+right.sh.y-lm[7].y-lm[8].y)*scale/2;
    }
    return p;
  }

  const faults = {
    bent:['Khuỷu đang gập','Giữ cánh tay gần thẳng trong chuyển động này.'],
    freeLeg:['Chân bên kia gập','Giữ chân bên kia duỗi khi hạ sang ngang.'],
    lowerSlowly:['Hạ nhanh','Dùng bục để lên lại, hạ chậm trong 3–5 giây.'],
    hollow:['Vai hoặc chân thấp','Nhấc vai và chân nhẹ, thu gối nếu cần.'],
    tuck:['Chân thấp','Co gối về ngực, giữ chân cao hơn thanh chống.'],
    dropped:['Hông thấp','Nâng hông nhẹ khi trượt gót.'],
    range: ['Biên độ còn ngắn','Chậm lại và đối chiếu hai đầu chuyển động với mẫu 3D.'],
    speed: ['Chuyển động quá nhanh','Kiểm soát cả hai chiều động tác.'],
    lean: ['Góc thân thay đổi nhiều','Giữ thân ổn định trong khi di chuyển.'],
    align: ['Thân lệch trục','Đưa hông về đường nối vai với điểm tựa dưới.'],
    support: ['Vai lệch khuỷu','Đưa vai về trên khuỷu tay.'],
    pike: ['Hông thấp','Giữ tư thế chữ V trong khi gập tay.'],
    knee: ['Góc gối ngoài vùng mẫu','So sánh độ gập gối với mẫu 3D.'],
    arm: ['Cánh tay trên di chuyển','Giữ cánh tay trên ổn định.'],
    uneven: ['Hai tay lệch nhau','Nâng và hạ hai tay đều nhau.'],
    high: ['Tay vượt mức mẫu','Dừng ở gần ngang vai.'],
    shrug: ['Vai tiến gần tai','Thả lỏng cổ và giữ đầu ổn định.'],
    legs: ['Chân chưa nâng','Phối hợp tay và chân khi nâng.'],
    still: ['Chưa thấy chuyển động','Tiếp tục đổi bên theo nhịp mẫu.'],
    setup: ['Kiểm tra tư thế','Đặt máy đúng hướng và vào tư thế như mẫu.']
  };

  function checkForm(s, p, dt) {
    const id = s.exId, errors = [], holdMin = strictCfg().holdMin;
    const check = (key, condition, segment = 'torso') => {
      s.errHold[key] = condition ? (s.errHold[key] || 0)+dt : 0;
      if (s.errHold[key] >= holdMin) errors.push({key,segment});
    };
    if (id==='archer_pushup') {
      check('align',p.line<150);
      check('bent',p.supportArm<130,'arm');
      check('setup',p.torso<43);
    }
    if (id==='chest_dip_assisted') check('lean',p.torso>43);
    if (['negative_pullup','neutral_grip_pullup','band_assisted_pullup','scapular_pullup','hanging_knee_raise'].includes(id)) {
      check('lean',p.torso>28);
      check('setup',p.overhead<0);
    }
    if (id==='scapular_pushup') check('align',p.line<154 || p.torso<48);
    if (['scapular_pullup','scapular_pushup','prone_y_raise','prone_t_raise','tuck_l_sit'].includes(id))
      check('bent',p.elbow<145,'arm');
    if (id.startsWith('prone_')) check('lean',p.torso<67);
    if (id==='incline_pike_pushup') check('pike',p.hip>132 || p.sh.y<p.hp.y);
    if (id==='hollow_hold') check('hollow',p.rise<8 || p.rise>60 || p.lift<10 || p.hip<95);
    if (id==='reverse_crunch') {
      check('setup',p.torso<60 || p.hip>126);
      check('knee',p.knee>128 || p.knee<54,'leg');
    }
    if (id==='tuck_l_sit') check('tuck',p.hip>98 || p.an.y>p.wr.y+.06*p.length || p.torso>32 || p.overhead>-50,'leg');
    if (id==='hanging_knee_raise') check('knee',p.hip<115 && p.knee>143,'leg');
    if (id==='bodyweight_stepup' || id==='assisted_pistol') check('lean',p.torso>(id==='assisted_pistol'?54:36));
    if (id==='single_leg_bridge') {
      check('setup',p.torso<42);
      check('knee',p.knee>143,'leg');
    }
    if (id==='sliding_leg_curl') check('dropped',p.hipHeight<8 || p.torso<42);
    if (id==='single_leg_calf_raise') {
      check('knee',p.knee<148,'leg');
      check('lean',p.torso>24);
    }
    if (id==='cossack_squat') check('freeLeg',p.straightLeg<142,'leg');
    if (['plank','knee_plank','side_plank'].includes(id)) {
      check('setup',p.torso < 54);
      check('align',p.line < 158);
      check('support',p.offset > 24,'arm');
    }
    if (id === 'wall_sit') {
      check('knee',p.knee < 70 || p.knee > 114,'leg');
      check('lean',p.torso > 25);
    }
    if (getPat(id).second === 'line') {
      check('align',p.line < 154);
      check('setup',id === 'wall_pushup' ? p.torso > 55 : p.torso < 32);
    }
    if (['bench_press','incline_db_press','decline_press','close_grip_bench','db_bench_press'].includes(id)) {
      check('setup',p.torso < 40 || p.overhead < 0);
    }
    if (id === 'bridge' || id === 'hip_thrust') check('setup',p.torso < 35);
    if (id === 'leg_extension' || id === 'leg_curl') check('setup',p.hip > 135);
    if (id === 'hanging_leg_raise') check('lean',p.torso > 30);
    if (id === 'cable_crossover' || id === 'pec_deck') check('uneven',p.wristGap > 26,'arm');
    if (id === 'pike_pushup') check('pike',p.hip > 130);
    if (id === 'rdl') check('knee',p.knee < 118,'leg');
    if (['squat','barbell_squat','goblet_squat'].includes(id)) check('lean',p.torso > 52);
    if (['lunge','reverse_lunge','bulgarian_split'].includes(id)) check('lean',p.torso > 38);
    if (['pullup','chinup','lat_pulldown','seated_cable_row','ohp','chest_press_machine'].includes(id)) check('lean',p.torso > 28);
    if (['barbell_row','db_row','t_bar_row'].includes(id)) check('lean',p.torso < 24 || Math.abs(p.torso - (s.base?.torso ?? p.torso)) > 18);
    if (['calf','calf_press','hanging_leg_raise'].includes(id)) check('knee',p.knee < 138,'leg');
    if (['bicep_curl','barbell_curl','hammer_curl','tricep_pushdown'].includes(id)) check('arm',p.upper > 27,'arm');
    if (id === 'overhead_tricep_ext') check('arm',p.arm < 135,'arm');
    if (id === 'iliac_lat_pulldown') {
      check('lean',p.torso > 26 || Math.abs(p.torso - (s.base?.torso ?? p.torso)) > 18);
      check('setup',p.arm < 45 && p.elbow > 142,'arm');
    }
    if (id === 'incline_bicep_curl') {
      check('arm',p.upper > 24,'arm');
      check('lean',p.torso < 14 || p.torso > 69 || Math.abs(p.torso - (s.base?.torso ?? p.torso)) > 14);
    }
    if (id === 'rear_delt_fly') {
      check('uneven',p.asym > 20,'arm');
      check('high',p.arm > 104,'arm');
    }
    if (id === 'lateral_raise') {
      if (p.arm < 34 && p.neck > 5) s.neck = s.neck ? 0.9*s.neck+0.1*p.neck : p.neck;
      check('shrug',p.arm > 44 && s.neck && p.neck < s.neck*0.78);
      check('high',p.arm > 104,'arm');
      check('uneven',p.asym > 23,'arm');
    }
    if (id === 'superman') check('legs',p.rise > 14 && p.lift < 10,'leg');
    if (id === 'ohp') check('setup',p.overhead < 0,'arm');
    if (['jack','step_jack','climber','knees'].includes(id)) {
      const jack = id.includes('jack');
      const side = jack ? (p.arm > 100 && p.width > 72 ? 1 : p.arm < 49 ? 0 : null)
        : p.hip < 126 ? p.leading : null;
      s.moving = Math.max(0,s.moving-dt);
      if (side !== null && side !== s.lastSide) {
        if (s.lastSide !== null) s.moving = 1.2;
        s.lastSide = side;
      }
      if (id === 'climber') check('setup',p.torso < 46);
      if (id === 'knees') check('setup',p.torso > 38);
      if (!s.moving) errors.push({key:'still',segment:'leg'});
    }
    return errors;
  }

  function countMotion(s, cfg, p, errors, dt) {
    const raw = p[cfg.first];
    if (cfg.relative && !s.base) s.base = p;
    const direction = cfg.id === 'cat_cow' ? -1 : 1;
    const value = cfg.relative ? (raw-s.base[cfg.first])*direction : raw;
    const progress = (value-cfg.start)/(cfg.target-cfg.start);
    if (s.phase === 'ready') {
      s.stable = progress <= 0.06 ? s.stable+dt : 0;
      if (s.stable >= 0.12) {
        s.phase = 'armed';
        if (!cfg.relative) s.base = p;
      }
      return;
    }
    if (s.phase === 'armed') {
      if (cfg.id==='negative_pullup') {
        // Time the descent from the first visible opening of the elbow.
        if (raw < s.base.elbow) s.base = p;
        if (raw < s.base.elbow+8) return;
      } else if (progress < 0.32) return;
      s.phase = 'moving';
      s.peak = s.elapsed = s.retHold = 0;
      s.repErrors.clear();
    }
    s.elapsed += dt;
    s.peak = Math.max(s.peak,progress);
    for (const error of errors) s.repErrors.add(error.key);
    const negative = cfg.id==='negative_pullup';
    if (negative) {
      if (progress<1 && raw>s.base.elbow+4) return;
    } else if (progress>.03) {
      s.retHold = 0;
      return;
    } else {
      s.retHold = (s.retHold || 0) + dt;
      const needHold = s.peak >= 0.52 ? 0.06 : 0.14;
      if (s.retHold < needHold) return;
    }
    s.phase = 'ready';
    s.stable = 0;
    s.retHold = 0;
    if (s.peak < 0.52 || s.elapsed < 0.26 || (negative && progress<1)) return;
    if (negative && s.elapsed<1.6) s.repErrors.add('lowerSlowly');
    const sc = strictCfg();
    s.reps++;
    if (s.peak < sc.minPeak) s.repErrors.add('range');
    if (s.elapsed < sc.minSpeed) s.repErrors.add('speed');
    for (const key of s.repErrors) addErr(key);
    const isOk = !s.repErrors.size;
    if (Array.isArray(s.repLog)) {
      s.repLog.push({ n: s.reps, peak: Math.round(clamp(s.peak, 0, 1.5) * 100), secs: Number(s.elapsed.toFixed(2)), errs: [...s.repErrors], ok: isOk });
    }
    if (isOk) {
      s.goodReps++;
      s.repFlash = 0.85;
      addPro('range');
      speak(String(s.reps),true);
    }
    s.message = s.repErrors.size ? faults[[...s.repErrors][0]][1] : 'Hoàn thành lần ' + s.reps + ' · Đạt biên độ mẫu';
    s.messageTime = 1.2;
  }

  function diagnoseFraming(lm, cfg) {
    if (!lm || !cfg) return '';
    const aspect = (AI.surf?.cv?.width && AI.surf?.cv?.height) ? AI.surf.cv.width / AI.surf.cv.height : 1;
    let maxLen = 0, edgeClip = false;
    for (const side of [0, 1]) {
      for (const name of cfg.keys) {
        const q = lm[joints[name] + side];
        if (!q || (q.visibility ?? 1) < 0.45) continue;
        if (q.x < 0.03 || q.x > 0.97 || q.y < 0.03 || q.y > 0.97) edgeClip = true;
      }
      const sh = lm[joints.sh + side], hp = lm[joints.hp + side];
      if (sh && hp && (sh.visibility ?? 1) >= 0.4 && (hp.visibility ?? 1) >= 0.4) {
        const len = Math.hypot((sh.x - hp.x) * aspect, sh.y - hp.y);
        if (len > maxLen) maxLen = len;
      }
    }
    if (edgeClip) return 'Lùi ra xa hơn một chút để lấy trọn khớp.';
    if (maxLen > 0 && maxLen < 0.08) return 'Lại gần camera hơn một chút để AI thấy rõ.';
    return '';
  }

  function analyzePose(lm, dt) {
    const s = AI.sess, cfg = getPat(s.exId);
    const inactive = {good:false,badSegs:[],snapErr:null,active:false};
    if (AI.frozen) return inactive;
    const p = measure(lm,s);
    s.diag = p ? '' : diagnoseFraming(lm, cfg);
    s.repFlash = Math.max(0, (s.repFlash || 0) - dt);
    if (!gateStep(s,!!p,dt)) {
      if (s.diag && s.kind !== 'set') setLiveCue('warn', 'CĂN KHUNG', s.diag);
      return inactive;
    }
    const errors = checkForm(s,p,dt);
    const good = !errors.length;
    const holding = cfg.mode === 'hold';
    s.frames++;
    if (good) s.goodFrames++;
    if (holding) {
      s.holdSec += dt;
      if (good) s.goodHoldSec += dt;
      for (const item of errors) addErr(item.key);
    } else countMotion(s,cfg,p,errors,dt);
    const reading = cfg.relative && s.base ? (p[cfg.first]-s.base[cfg.first])*(cfg.id==='cat_cow'?-1:1) : p[cfg.first];
    s.curReading = Number.isFinite(reading) ? Math.round(reading) : null;
    s.curUnit = metrics[cfg.first]?.[1] || '';
    if (holding) {
      s.curProgress = s.frames ? s.goodFrames / s.frames : 0;
    } else if (cfg.target !== cfg.start) {
      const val = cfg.relative && s.base ? reading : p[cfg.first];
      s.curProgress = clamp((val - cfg.start) / (cfg.target - cfg.start), 0, 1.2);
    } else {
      s.curProgress = good ? 1 : 0.2;
    }
    const error = errors[0]?.key;
    const cue = error ? faults[error] : null;
    s.messageTime = Math.max(0,(s.messageTime || 0)-dt);
    const instruction = holding ? 'Giữ nhịp ổn định' : s.phase === 'ready' ? 'Về tư thế bắt đầu' :
      s.phase === 'armed' ? 'Sẵn sàng' : s.peak >= strictCfg().minPeak ? 'Đạt biên độ' : 'Đang theo dõi';
    s.feedback = cue ? cue[1] : s.messageTime ? s.message : cfg.cue;
    setLiveStatus(good ? 'ok' : 'warn',AI.demo ? 'Mô phỏng 3D' : 'Đang theo dõi');
    setLiveCue(good ? 'ok' : 'warn',cue ? cue[0] : instruction,s.feedback);
    if (cue) speak(cue[1]);
    if (s.kind !== 'set') {
      updateText('#liveCnt',holding ? Math.floor(s.goodHoldSec)+'s' : String(s.reps));
      updateText('#m1Val',Math.round(reading)+metrics[cfg.first][1]);
      updateText('#m2Val',Math.round(p[cfg.second])+metrics[cfg.second][1]);
      updateText('#m3Val',Math.round(100*s.goodFrames/s.frames)+'%');
      const romWrap = $('#aiRomWrap'), romBar = $('#aiRomBar'), romPct = $('#aiRomPct');
      if (romWrap && romBar && romPct) {
        const pct = Math.round(clamp(s.curProgress, 0, 1.15) * 100);
        const hit = !holding && pct >= Math.round(strictCfg().minPeak * 100);
        romWrap.hidden = false;
        if (romBar.style) romBar.style.width = Math.min(100, pct) + '%';
        if (romPct.textContent !== pct + '%') romPct.textContent = pct + '%';
        romWrap.classList?.toggle('is-hit', hit || (holding && good));
      }
    }
    return {good,badSegs:errors.map(item => item.segment),snapErr:cue && error !== 'still' ? cue[0] : null,active:true};
  }

  function sessState() { const s = AI.sess; return s ? { reps: s.reps, goodReps: s.goodReps, holdSec: s.goodHoldSec, feedback: s.feedback, gate: s.gate.absent && s.gate.state === 'active' ? 'occluded' : s.gate.state, gateN: s.gate.n, gateMsg: s.gate.msg } : { reps: 0, goodReps: 0, holdSec: 0, gate: 'scan', gateN: 0, gateMsg: '' }; }
  function smoothLm(raw,dt) {
    const prev = AI.prevLm;
    const safeDt = clamp(dt || 0.033, 0.004, 0.2);
    const out = raw.map((q, i) => {
      const p = prev && prev[i];
      if (!p || (p.visibility ?? 1) <= 0.4) return { x: q.x, y: q.y, z: q.z, visibility: q.visibility };
      const sp = Math.hypot(q.x - p.x, q.y - p.y) / safeDt;
      const tau = clamp(0.11 - sp * 0.24, 0.024, 0.11);
      const vis = clamp(q.visibility ?? 1, 0.45, 1);
      const alpha = clamp((1 - Math.exp(-safeDt / tau)) * vis, 0.12, 0.96);
      return { x: p.x + (q.x - p.x) * alpha, y: p.y + (q.y - p.y) * alpha, z: q.z, visibility: q.visibility };
    });
    AI.prevLm = out; return out;
  }

  const CONNS = [[27,31], [28,32], [11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];
  /* Khung hướng dẫn căn góc đứng trực quan khi AI đang tìm người */
  function drawFramingGuide(ctx, w, h) {
    ctx.save();
    const isFloor = getPat(AI.exId).floor;
    const isFront = getPat(AI.exId).front;
    const padX = isFloor ? w * 0.08 : w * 0.24, padY = isFloor ? h * 0.26 : h * 0.07;
    const bw = w - padX * 2, bh = h - padY * 2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([10, 7]);
    ctx.strokeRect(padX, padY, bw, bh);
    ctx.setLineDash([]);
    // Gợi ý dáng đứng mờ bên trong khung
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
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
      const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#161616'); g.addColorStop(1, '#000000');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, h * 0.85); ctx.lineTo(w, h * 0.85); ctx.stroke();
    }
    if (AI.demo && lm[0]) {
      const head = lm[0], shoulder = lm[11];
      const radius = 0.42 * Math.hypot((head.x-shoulder.x)*w,(head.y-shoulder.y)*h);
      ctx.strokeStyle = res.active ? '#FFFFFF' : '#8A8A8A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(head.x*w,head.y*h,Math.min(h*0.056, radius),0,2*Math.PI);
      ctx.stroke();
    }
    if (!AI.demo && AI.sess && AI.sess.gate.state === 'scan') drawFramingGuide(ctx, w, h);
    const badTorso = res.badSegs.includes('torso'), badArm = res.badSegs.includes('arm'), badLeg = res.badSegs.includes('leg');
    ctx.lineCap = 'round';
    for (const [a, b] of CONNS) {
      const p1 = lm[a], p2 = lm[b]; if (!p1 || !p2 || (p1.visibility ?? 1) < 0.35 || (p2.visibility ?? 1) < 0.35) continue;
      const isTorso = (a === 11 && b === 23) || (a === 12 && b === 24);
      const isArm = (a === 11 && b === 13) || (a === 12 && b === 14) || (a === 13 && b === 15) || (a === 14 && b === 16);
      const isLeg = (a === 23 && b === 25) || (a === 25 && b === 27) || (a === 24 && b === 26) || (a === 26 && b === 28);
      ctx.strokeStyle = (isTorso && badTorso) || (isArm && badArm) || (isLeg && badLeg) ? '#E3203A' : res.good ? '#FFFFFF' : '#9A9A9A';
      ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(p1.x * w, p1.y * h); ctx.lineTo(p2.x * w, p2.y * h); ctx.stroke();
    }
    for (const idx of [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]) {
      const p = lm[idx]; if (!p || (p.visibility ?? 1) < 0.35) continue;
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(p.x * w, p.y * h, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = res.good ? '#000000' : '#E3203A'; ctx.lineWidth = 2.5; ctx.stroke();
    }
    const s = AI.sess, mirrored = !AI.demo && AI.facing === 'user';
    const drawTextForward = (txt, x, y, align = 'center') => {
      ctx.save();
      ctx.translate(x, y);
      if (mirrored) ctx.scale(-1, 1);
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, 0, 0);
      ctx.restore();
    };
    const rrect = (x, y, rw, rh, r) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + rw - r, y);
      ctx.quadraticCurveTo(x + rw, y, x + rw, y + r);
      ctx.lineTo(x + rw, y + rh - r);
      ctx.quadraticCurveTo(x + rw, y + rh, x + rw - r, y + rh);
      ctx.lineTo(x + r, y + rh);
      ctx.quadraticCurveTo(x, y + rh, x, y + rh - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    };
    // Countdown ring overlay
    if (s && s.gate.state === 'countdown' && s.gate.n > 0) {
      const cx = w * 0.5, cy = h * 0.48, rad = Math.min(w, h) * 0.14;
      ctx.save();
      ctx.fillStyle = 'rgba(22,23,26,0.72)';
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#C8102E'; ctx.lineWidth = 6;
      const frac = clamp((s.gate.cd % 1000) / 1000, 0.08, 1);
      ctx.beginPath(); ctx.arc(cx, cy, rad - 3, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac); ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 ${Math.round(rad * 0.9)}px "DK Noi Dung", sans-serif`;
      drawTextForward(String(s.gate.n), cx, cy + 2);
      ctx.restore();
    }
    // Live HUD: vertical ROM gauge, joint angle badge, and clean-rep +1 flash
    if (s && res.active && s.kind !== 'set') {
      const cfg = getPat(s.exId), holding = cfg.mode === 'hold';
      if (!holding) {
        const gw = Math.max(10, Math.round(w * 0.016)), gh = Math.round(h * 0.48);
        const gx = mirrored ? 18 : w - 18 - gw, gy = Math.round(h * 0.25);
        const pct = clamp(s.curProgress || 0, 0, 1.15), target = strictCfg().minPeak;
        const fillH = Math.round((pct / 1.15) * gh);
        const hit = pct >= target;
        ctx.save();
        ctx.fillStyle = 'rgba(15,17,20,0.62)';
        rrect(gx - 3, gy - 3, gw + 6, gh + 6, gw); ctx.fill();
        ctx.fillStyle = hit ? '#16A34A' : '#E3203A';
        if (fillH > 0) { rrect(gx, gy + gh - fillH, gw, fillH, gw * 0.5); ctx.fill(); }
        // Target marker line
        const ty = gy + gh - Math.round((target / 1.15) * gh);
        ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(gx - 5, ty); ctx.lineTo(gx + gw + 5, ty); ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 12px "DK Noi Dung", sans-serif';
        drawTextForward(Math.round(pct * 100) + '%', gx + gw / 2, gy - 14);
        ctx.restore();
      }
      if (s.curReading != null) {
        const jName = cfg.first === 'knee' ? 'kn' : cfg.first === 'elbow' ? 'el' : cfg.first === 'hip' ? 'hp' : 'sh';
        const q = lm[(joints[jName] ?? 25) + (s.side || 0)];
        if (q && (q.visibility ?? 1) >= 0.35) {
          const txt = s.curReading + s.curUnit;
          const bx = clamp(q.x * w + (mirrored ? -46 : 16), 12, w - 74);
          const by = clamp(q.y * h - 14, 16, h - 42);
          ctx.save();
          ctx.fillStyle = res.good ? 'rgba(22,23,26,0.82)' : 'rgba(200,16,46,0.9)';
          rrect(bx, by, 58, 26, 13); ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '700 13px "DK Noi Dung", sans-serif';
          drawTextForward(txt, bx + 29, by + 13);
          ctx.restore();
        }
      }
      if (s.repFlash > 0) {
        ctx.save();
        ctx.globalAlpha = clamp(s.repFlash / 0.85, 0, 1);
        const fy = Math.round(h * 0.045 - (1 - s.repFlash) * 10);
        ctx.fillStyle = '#16A34A';
        rrect(w * 0.5 - 38, fy, 76, 34, 17); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 17px "DK Noi Dung", sans-serif';
        drawTextForward('+1 ✓', w * 0.5, fy + 17);
        ctx.restore();
      }
    }
  }

  const PRO_TXT = {range:'Đã hoàn thành chuyển động đi và về theo biên độ mẫu.'};

  function renderReport(s) {
    const e = EXM[s.exId] || EX[0], p = getPat(s.exId), ratio = s.frames ? s.goodFrames / s.frames : 0;
    let score = Math.round(ratio * 100);
    if (p.mode === 'reps' && s.reps > 0) score = Math.round((ratio * 0.4 + (s.goodReps / s.reps) * 0.6) * 100);
    score = p.mode === 'hold' ? Math.round(100*s.goodHoldSec/Math.max(0.001,s.holdSec)) : clamp(score, 0, 100);
    const pros = [], cons = [];
    for (const k of Object.keys(s.proCounts)) if (PRO_TXT[k]) pros.push(PRO_TXT[k]);
    if (!pros.length) pros.push('Bạn giữ đúng khung hình giúp AI theo dõi trọn vẹn khớp vận động.');
    if (p.mode === 'reps' && s.reps >= 2) pros.push(`Hoàn thành đều đặn ${s.reps} lần lặp (${s.goodReps} lần đạt form chuẩn).`);
    if (p.mode === 'hold' && s.goodHoldSec >= 4) pros.push(`Giữ được ${Math.round(s.goodHoldSec)} giây ở tư thế chuẩn kỹ thuật.`);
    for (const [k, cnt] of Object.entries(s.errCounts).sort((a, b) => b[1] - a[1]).slice(0, 3)) {
      const info = {t:faults[k][0], tip:faults[k][1]}; if (info) cons.push(`<b>${info.t}</b>${p.mode === 'reps' ? ` (${cnt} lần)` : ''}: ${info.tip}`);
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
    const metBox = $('#repMetrics'), stripWrap = $('#repStripWrap'), stripEl = $('#repStrip'), fatEl = $('#repFatigue');
    if (p.mode === 'reps' && Array.isArray(s.repLog) && s.repLog.length) {
      const avgPeak = Math.round(s.repLog.reduce((a, r) => a + r.peak, 0) / s.repLog.length);
      const avgSec = (s.repLog.reduce((a, r) => a + r.secs, 0) / s.repLog.length).toFixed(1).replace('.', ',');
      if (metBox) {
        metBox.hidden = false;
        metBox.innerHTML = `<div><span>Biên độ TB</span><b>${avgPeak}%</b></div><div><span>Nhịp TB</span><b>${avgSec}s/rep</b></div><div><span>Hợp lệ</span><b>${s.goodReps}/${s.reps}</b></div>`;
      }
      if (stripWrap && stripEl) {
        stripWrap.hidden = false;
        stripEl.innerHTML = s.repLog.map(r => {
          const tip = r.errs.length ? r.errs.map(k => faults[k]?.[0] || k).join(', ') : 'Chuẩn form';
          return `<span class="rep-chip ${r.ok ? 'is-ok' : 'is-bad'}" title="${tip}">#${r.n} · ${r.peak}% · ${String(r.secs.toFixed(1)).replace('.', ',')}s</span>`;
        }).join('');
      }
      if (fatEl) {
        if (s.repLog.length >= 4) {
          const firstAvg = (s.repLog[0].peak + s.repLog[1].peak) / 2;
          const n = s.repLog.length;
          const lastAvg = (s.repLog[n - 2].peak + s.repLog[n - 1].peak) / 2;
          const drop = Math.round(firstAvg - lastAvg);
          if (drop >= 15) {
            fatEl.hidden = false;
            fatEl.textContent = `Cảnh báo mỏi cơ: biên độ 2 rep cuối giảm ${drop}% so với 2 rep đầu — nên dừng hiệp hoặc giảm nhẹ tạ.`;
          } else fatEl.hidden = true;
        } else fatEl.hidden = true;
      }
    } else {
      if (metBox) metBox.hidden = true;
      if (stripWrap) stripWrap.hidden = true;
      if (fatEl) fatEl.hidden = true;
    }
    const snapBox = $('#repSnaps');
    if (snapBox) {
      if (s.snaps.length) { snapBox.hidden = false; snapBox.innerHTML = `<h4>Ảnh chụp khoảnh khắc cần chỉnh</h4><div class="snap-grid">${s.snaps.map(sn => `<figure><img src="${sn.dataUrl}" alt="${sn.label}"><figcaption>${sn.label}</figcaption></figure>`).join('')}</div>`; }
      else { snapBox.hidden = true; snapBox.innerHTML = ''; }
    }
    if (AI.demo) {
      $('#repSummary').textContent = 'Mô phỏng · ' + $('#repSummary').textContent;
      return;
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

  let generation=0, modelEpoch=0, lastInference=-1;
  let scheduleCamera=null, frameTimer=null, callbackEpoch=0;
  let cpuOnly=false, reconnects=0, reconnecting=false;
  function deadline(promise,ms,late) {
    let expired=false,timer;
    const result=Promise.resolve(promise).then(value=>{
      if(expired)late?.(value);
      return value;
    });
    return Promise.race([result,new Promise((_,reject)=>{
      timer=setTimeout(()=>{expired=true;reject(new Error('Timeout'))},ms);
    })]).finally(()=>clearTimeout(timer));
  }
  function release(model){try{model?.close()}catch{}}
  function discardModel(){
    modelEpoch++;
    release(AI.landmarker);
    AI.landmarker=null; AI.loadingModel=null;
  }
  async function ensurePoseModel() {
    if(AI.landmarker)return AI.landmarker;
    if(AI.loadingModel)return AI.loadingModel;
    const epoch=++modelEpoch;
    setLiveStatus('warn','Đang tải mô hình nhận diện…');
    const load=async()=>{
      const vision=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm');
      const fileset=await vision.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
      for(const delegate of cpuOnly?['CPU']:['GPU','CPU']){
        if(epoch!==modelEpoch)return null;
        try{
          const model=await deadline(vision.PoseLandmarker.createFromOptions(fileset,{
            baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',delegate},
            runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.5,minPosePresenceConfidence:.5,minTrackingConfidence:.5
          }),25000,release);
          if(epoch!==modelEpoch){release(model);return null}
          cpuOnly=delegate==='CPU';
          AI.landmarker=model;
          return model;
        }catch(err){console.warn('AI Pose',delegate,err)}
      }
      return null;
    };
    AI.loadingModel=deadline(load(),55000).catch(err=>{
      console.warn('AI Pose',err);
      if(epoch===modelEpoch)discardModel();
      return null;
    }).finally(()=>{if(epoch===modelEpoch)AI.loadingModel=null});
    return AI.loadingModel;
  }
  function cancelFrame(){
    callbackEpoch++; clearTimeout(frameTimer); frameTimer=null;
    if(AI.raf!=null){
      if(AI.videoCallback){try{AI.surf.vid.cancelVideoFrameCallback?.(AI.raf)}catch{ /* ticket invalidated */ }}
      else cancelAnimationFrame(AI.raf);
    }
    AI.raf=null;AI.videoCallback=false;
  }
  function interrupt(msg){
    const s=AI.sess;
    resetMotion(s);AI.prevLm=null;
    Object.assign(s.gate,{state:'scan',stable:0,absent:0,cd:0,n:0,key:null,msg});
    const cv=AI.surf.cv;cv.getContext('2d').clearRect(0,0,cv.width,cv.height);
    setLiveStatus('warn',msg);setLiveCue('warn','CAMERA',msg);
  }
  function current(token){return AI.running&&token===generation}
  function failCamera(msg){stop(false);toast(msg)}
  function stopTracks(stream){
    stream?.getTracks().forEach(t=>{t.onended=null;t.onmute=null;t.onunmute=null;t.stop()});
  }
  async function startCameraStream(token){
    stopTracks(AI.stream);AI.stream=null;
    const v=AI.surf.vid;
    const stream=await deadline(navigator.mediaDevices.getUserMedia({video:{facingMode:AI.facing,width:{ideal:640},height:{ideal:480},frameRate:{ideal:30,max:30}},audio:false}),30000,stopTracks);
    if(!current(token)){stopTracks(stream);return false}
    AI.stream=stream;
    const track=stream.getVideoTracks()[0];
    if(!track)throw Error('Missing video track');
    track.onended=()=>{
      if(!current(token)||AI.stream!==stream)return;
      if(AI.ready&&!document.hidden&&AI.setActive&&!AI.frozen) reconnect(token);
      else failCamera('Camera đã ngắt. Bật lại camera để tiếp tục.');
    };
    track.onmute=()=>{if(current(token)&&AI.setActive)interrupt('Camera tạm gián đoạn…')};
    track.onunmute=()=>{if(current(token))scheduleCamera?.()};
    AI.surf.box.classList.toggle('mir',AI.facing==='user');
    v.muted=true;v.playsInline=true;v.srcObject=stream;
    await deadline(v.play(),10000);
    return current(token);
  }
  async function reconnect(token){
    if(!current(token)||reconnecting||document.hidden)return;
    if(reconnects>=1){failCamera('Camera không gửi hình mới. Hãy mở lại camera.');return}
    reconnects++;reconnecting=true;AI.ready=false;
    cancelFrame();scheduleCamera=null;
    interrupt('Đang kết nối lại camera…');
    try{
      if(await startCameraStream(token))camLoop(AI.landmarker,token);
    }catch{if(current(token))failCamera('Không kết nối lại được. Hãy bật lại camera.')}
    finally{if(current(token))reconnecting=false}
  }
  async function switchCPU(token){
    if(!current(token))return;
    AI.ready=false;cancelFrame();scheduleCamera=null;
    interrupt('Đang chuyển sang nhận diện bằng CPU…');
    cpuOnly=true;discardModel();
    const model=await ensurePoseModel();
    if(!current(token))return;
    if(!model){failCamera('Không tải được mô hình CPU. Kiểm tra kết nối rồi thử lại.');return}
    camLoop(model,token);
  }
  function camLoop(model,token){
    if(!current(token))return;
    AI.ready=true;$('#aiFlipBtn').disabled=false;
    const {vid,cv}=AI.surf,ctx=cv.getContext('2d');
    const buffer=cpuOnly?document.createElement('canvas'):null;
    const pixels=buffer?.getContext('2d',{alpha:false});
    let useVideo=!!(vid.requestVideoFrameCallback&&vid.cancelVideoFrameCallback);
    let lastMedia=-1, lastFrame=performance.now(), firstEmpty=null, stableFrames=0, failures=0;
    const active=()=>current(token)&&AI.ready&&AI.setActive&&!AI.frozen&&!document.hidden;
    const waiting='Đang chờ hình từ camera…';
    interrupt(waiting);
    function step(metadata){
      if(!active())return;
      const now=performance.now(), time=metadata?.mediaTime??vid.currentTime;
      if(useVideo&&time===lastMedia&&now-lastFrame>950)useVideo=false;
      if(vid.readyState<2||!vid.videoWidth||!vid.videoHeight||!Number.isFinite(time)||time===lastMedia||AI.stream?.getVideoTracks()[0]?.muted){
        if(now-lastFrame>5000)reconnect(token);
        else if(now-lastFrame>1300&&AI.sess.gate.msg!==waiting)interrupt(waiting);
        return;
      }
      lastMedia=time;lastFrame=now;
      if(cv.width!==vid.videoWidth||cv.height!==vid.videoHeight){cv.width=vid.videoWidth;cv.height=vid.videoHeight}
      const gap=(now-AI.sess.lastTs)/1000;
      if(gap>.45){resetMotion(AI.sess);AI.prevLm=null}
      AI.sess.lastTs=now;
      const dt=clamp(gap,.001,.2);
      let raw;
      try{
        if(buffer){
          if(buffer.width!==cv.width||buffer.height!==cv.height){buffer.width=cv.width;buffer.height=cv.height}
          pixels.drawImage(vid,0,0,cv.width,cv.height);
        }
        lastInference=Math.max(lastInference+1,Math.floor(now));
        const result=model.detectForVideo(buffer||vid,lastInference);
        if(!Array.isArray(result?.landmarks))throw Error('Invalid pose result');
        raw=result.landmarks[0];
        if(raw&& (raw.length!==33||raw.some(p=>!Number.isFinite(p.x+p.y))))throw Error('Invalid landmarks');
        failures=0;
      }catch(err){
        console.warn('Pose inference failed',err);
        if(!cpuOnly){switchCPU(token);return}
        if(++failures>=3){discardModel();failCamera('Nhận diện bị gián đoạn. Hãy mở lại camera.');return}
        interrupt('Đang thử lại nhận diện…');return;
      }
      if(++stableFrames>=30)reconnects=0;
      if(raw){
        firstEmpty=null;
        const lm=smoothLm(raw,dt),res=analyzePose(lm,dt);
        if(AI.sess.gate.state==='scan'){
          const msg=AI.sess.diag||(AI.sess.gate.stable?'Đã thấy người. Giữ yên để bắt đầu.':'Đã thấy người. Cần thấy rõ các khớp.');
          AI.sess.gate.msg=AI.sess.diag?msg:msg+' '+getPat(AI.exId).tip;
          setLiveStatus('warn',msg);
        }
        drawSkeleton(ctx,cv.width,cv.height,lm,res);
        if(res.snapErr)captureMistakeSnap(res.snapErr);
      }else{
        AI.prevLm=null;ctx.clearRect(0,0,cv.width,cv.height);
        gateStep(AI.sess,false,dt);drawFramingGuide(ctx,cv.width,cv.height);
        const msg='Không thấy người trong khung hình';
        AI.sess.gate.msg=msg;setLiveStatus('warn',msg);
        firstEmpty??=now;
        // One compatibility retry for devices returning empty GPU output indefinitely.
        if(!cpuOnly&&now-firstEmpty>8000)switchCPU(token);
      }
    }
    function schedule(){
      if(!active()||AI.raf!=null)return;
      const ticket=++callbackEpoch;
      function run(_,metadata){
        if(ticket!==callbackEpoch||!active())return;
        clearTimeout(frameTimer);AI.raf=null;AI.videoCallback=false;
        try{step(metadata)}
        catch(err){console.warn('Pose processing',err);failCamera('Lỗi phân tích hình ảnh. Hãy bật lại camera.');return}
        if(ticket===callbackEpoch)schedule();
      }
      if(useVideo){
        try{
          AI.videoCallback=true;AI.raf=vid.requestVideoFrameCallback(run);
          frameTimer=setTimeout(()=>{
            if(ticket!==callbackEpoch||!active())return;
            cancelFrame();useVideo=false;schedule();
          },950);
          return;
        }catch{useVideo=false;AI.videoCallback=false}
      }
      AI.raf=requestAnimationFrame(run);
    }
    scheduleCamera=()=>{lastFrame=performance.now();firstEmpty=null;schedule()};
    scheduleCamera();
  }
  document.addEventListener?.('visibilitychange',()=>{
    if(!AI.running||AI.demo||!AI.ready)return;
    cancelFrame();
    if(document.hidden){interrupt('Đã tạm dừng khi rời màn hình.');return}
    const token=generation;
    const v=AI.surf.vid;
    if(v.paused)Promise.resolve(v.play()).catch(()=>{if(current(token))reconnect(token)});
    scheduleCamera?.();
  });

  async function start(isDemo = false) {
    if (AI.running) { stop(true); return; }
    const token = ++generation;
    $('#aiReportBody').hidden = true;
    $('#aiReportEmpty').hidden = false;
    AI.surf = defaultSurf(); AI.demo = isDemo; AI.running = true; resetSess(); E.suspend && E.suspend(true);
    $('#camEmpty').hidden = true; $('#camHudTop').hidden = false; $('#camHudBot').hidden = false;
    $('#aiStartBtn').textContent = 'Dừng & Xem báo cáo'; $('#aiStartBtn').className = 'dng'; $('#aiDemoBtn').disabled = true; $('#aiFlipBtn').hidden = isDemo;
    if (window.matchMedia?.('(max-width: 760px)').matches) {
      $('#camBox').scrollIntoView({block:'center',behavior:'smooth'});
    }
    $('#camBox').classList.toggle('mir', !isDemo && AI.facing === 'user');
    const cv = $('#aiCv'), ctx = cv.getContext('2d'), vid = $('#aiVid'), e = EXM[AI.exId] || EX[0];
    $('#aiVoiceBtn').hidden = isDemo;
    $('#aiFlipBtn').disabled = true;
    setLiveCue('warn', isDemo ? 'MÔ PHỎNG' : 'CAMERA', getPat(AI.exId).tip);
    if (isDemo) {
      if (!E.motion) {
        setLiveStatus('warn','Đang tải mô hình 3D…');
        try { await E.ready?.(); } catch (_) { /* Check the loaded API below. */ }
        if (token !== generation || !AI.running) return;
        if (!E.motion) { stop(false); toast('Chưa tải được mô hình 3D. Hãy thử lại.'); return; }
        E.suspend?.(true);
      }
      vid.hidden = true; cv.width = 800; cv.height = 600; setLiveStatus('ok', 'Chế độ mô phỏng AI'); speak(`Bắt đầu mô phỏng bài ${e.name}`, true);
      const project = E.motion(AI.exId, getPat(AI.exId).front);
      let time = 0;
      const step = now => {
        if (!AI.running || token !== generation) return;
        const dt = clamp((now-AI.sess.lastTs)/1000, 0, 0.15);
        AI.sess.lastTs = now;
        if (AI.sess.gate.state === 'active') time += dt;
        const lm = project(Math.max(0,time-0.4));
        const result = analyzePose(lm,dt);
        drawSkeleton(ctx,cv.width,cv.height,lm,result);
        AI.raf = requestAnimationFrame(step);
      };
      AI.raf = requestAnimationFrame(step);
      return;
    }
    vid.hidden = false;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast('Trình duyệt không hỗ trợ Camera hoặc cần mở qua localhost / HTTPS.'); stop(false); return; }
    try {
      setLiveStatus('warn', 'Đang mở camera…');
      if (!await startCameraStream(token)) return;
      const lmModel = await ensurePoseModel();
      if (token !== generation || !AI.running) return;
      if (!lmModel) { stop(false); toast('Không tải được mô hình AI. Kiểm tra mạng hoặc chạy mô phỏng.'); return; }
      speak(`Đã sẵn sàng soi bài ${e.name}`, true);
      AI.setActive = true;
      camLoop(lmModel, token);
    } catch (err) {
      if (token !== generation) return;
      stop(false);
      toast(err.name === 'NotAllowedError' ? 'Camera chưa được cấp quyền. Cho phép trong trình duyệt hoặc chạy mô phỏng.' :
        'Không mở được camera. Kiểm tra thiết bị hoặc chạy mô phỏng.');
    }
  }
  function stop(showRep = true) {
    generation++;reconnecting=false;reconnects=0;
    AI.ready = false;
    AI.running = false; cancelFrame(); scheduleCamera = null;
    stopTracks(AI.stream);AI.stream=null;
    if (AI.surf) { AI.surf.vid.srcObject = null; AI.surf.cv.getContext('2d').clearRect(0, 0, AI.surf.cv.width, AI.surf.cv.height); }
    AI.surf = defaultSurf(); AI.setActive = true; AI.frozen = false; AI.prevLm = null;
    try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) {}
    E.suspend && E.suspend(!$('#stage').getClientRects().length);
    $('#camEmpty').hidden = false; $('#camHudTop').hidden = true; $('#camHudBot').hidden = true;
    const romWrap = $('#aiRomWrap'); if (romWrap) romWrap.hidden = true;
    $('#aiStartBtn').textContent = 'Bật Camera & Bắt đầu'; $('#aiStartBtn').className = 'pri'; $('#aiDemoBtn').disabled = false;
    if (showRep && AI.sess && !AI.sess.reps && AI.sess.holdSec < 2) {
      $('#aiReportBody').hidden = true;
      $('#aiReportEmpty').hidden = false;
      toast('Chưa đủ dữ liệu. Hoàn thành một lần tập hoặc giữ tư thế ít nhất 2 giây.');
    }
    if (showRep && AI.sess && (AI.sess.reps > 0 || AI.sess.holdSec >= 2)) { renderReport(AI.sess); toast('Hoàn tất phân tích! Xem báo cáo Ưu & Nhược điểm bên dưới.'); }
  }

  $('#aiModeSeg').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; AI.modeFilter = b.dataset.m; $$('#aiModeSeg [data-m]').forEach(x => x.setAttribute('aria-pressed', x === b)); const list = AI.modeFilter === 'all' ? EX : EX.filter(x => x.mode === AI.modeFilter); if (!list.some(x => x.id === AI.exId) && list[0]) setEx(list[0].id); else renderExSelect(); });
  $('#aiStrictSeg')?.addEventListener('click', e => { const b = e.target.closest('[data-strict]'); if (!b || !STRICT_CFG[b.dataset.strict]) return; AI.strict = b.dataset.strict; $$('#aiStrictSeg [data-strict]').forEach(x => x.setAttribute('aria-pressed', x === b)); toast(`Độ chặt chấm form: ${STRICT_CFG[AI.strict].label}`); });
  $('#aiExList').addEventListener('click', e => { const b = e.target.closest('[data-ai]'); if (b) setEx(b.dataset.ai); });
  $('#aiExSelect').addEventListener('change', e => setEx(e.target.value));
  $('#aiVoiceBtn').onclick = () => { AI.voice = !AI.voice; $('#aiVoiceBtn').setAttribute('aria-pressed', AI.voice); $('#aiVoiceBtn').textContent = AI.voice ? 'Giọng nói: Bật' : 'Giọng nói: Tắt'; };
  $('#aiFlipBtn').onclick = async () => {
    if (!AI.running || AI.demo || !AI.landmarker || !AI.stream || !AI.ready) return;
    const token = ++generation;
    scheduleCamera=null;reconnects=0;
    AI.ready = false;
    cancelFrame();
    $('#aiFlipBtn').disabled = true;
    interrupt('Đang đổi camera…');
    const previous = AI.facing;
    AI.facing = AI.facing === 'user' ? 'environment' : 'user';
    resetMotion(AI.sess);
    AI.prevLm = null;
    try {
      if (await startCameraStream(token)) camLoop(AI.landmarker,token);
    } catch (error) {
      if (token === generation) { AI.facing = previous; stop(false); toast('Không đổi được camera.'); }
    }
  };
  $('#aiStartBtn').onclick = () => start(false);
  $('#aiDemoBtn').onclick = () => start(true);

  async function openPlayerCam(surf) {
    if (AI.running) stop(false);
    const token = ++generation;
    AI.surf = surf; AI.demo = false; AI.running = true; AI.frozen = false; AI.setActive = false; resetSess(); AI.sess.kind = 'set';
    try { setLiveStatus('warn', 'Đang mở camera…'); if (!await startCameraStream(token)) return false; const lmModel = await ensurePoseModel(); if (token !== generation) return false; if (!lmModel || !AI.running) throw new Error('Chưa có mô hình'); camLoop(lmModel, token); return true; }
    catch (err) { if (token === generation) stop(false); return false; }
  }
  function closePlayerCam() { stop(false); }
  function beginSet(exId) { if (!AI.running || !getPat(exId)) return false; AI.exId = exId; resetSess(); AI.sess.kind = 'set'; AI.setActive = true; scheduleCamera?.(); return true; }
  function endSet() { AI.setActive = false; cancelFrame(); if (AI.surf) AI.surf.cv.getContext('2d').clearRect(0, 0, AI.surf.cv.width, AI.surf.cv.height); }
  function setFrozen(b) {
    AI.frozen = !!b;
    if (AI.frozen) cancelFrame(); else scheduleCamera?.();
    if (AI.sess) {
      resetMotion(AI.sess);
      AI.sess.lastTs = performance.now();
      AI.prevLm = null;
    }
  }

  AI.surf = defaultSurf(); setEx('squat'); renderHist();
  return { setEx, start, stop, isRunning: () => AI.running, openPlayerCam, closePlayerCam, beginSet, endSet, setFrozen, state: sessState, camSupport };
};

/* KKP Fitness — Trợ lý PT AI (DeepSeek qua Cloudflare Worker + RAG 58 bài tập + Chỉ số cá nhân + Tự dạy kiến thức) */
(() => {
  'use strict';
  const KB_KEY = 'kkp.chatbot.kb.v1';
  const WORKER_STORE = 'kkp.chatbot.deepseek_url.v1';
  /* URL Cloudflare Worker cầu nối DeepSeek (an toàn 100% vì API Key nằm kín trên Cloudflare) */
  const DEFAULT_DEEPSEEK_WORKER_URL = 'https://kkp-deepseek.khangvinh265.workers.dev';

  /* Chuẩn hóa tiếng Việt không dấu để tìm kiếm chính xác cả có dấu & không dấu */
  const norm = s => String(s || '')
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ').trim();

  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nf = (v, d = 0) => Number(v).toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d });

  /* Kho kiến thức do người dùng tự dạy (lưu trong localStorage) */
  const DEFAULT_KB = [
    { title: 'Nguyên tắc nhịp tập (Xuống êm – Lên nặng chậm)', content: 'Khi tập kháng lực, pha hạ xuống (eccentric) thường nhẹ và dễ kiểm soát (2–3 giây), còn pha đẩy/kéo lên (concentric) chịu tải nặng hơn nên có độ chậm là hoàn toàn bình thường — miễn giữ vững form và hết biên độ thì vẫn được tính là 1 rep chuẩn kỹ thuật.' },
    { title: 'Đau cơ (DOMS) vs Đau khớp', content: 'Đau mỏi âm ỉ trong bắp cơ sau 24–48 giờ tập là bình thường (DOMS), vẫn có thể tập nhóm cơ khác hoặc vận động nhẹ. Ngược lại, nếu đau nhói tại khớp gối, vai, cổ tay hoặc thắt lưng thì phải dừng bài đó ngay, giảm tạ và kiểm tra lại form.' },
    { title: 'Muốn lộ cơ bụng 6 múi cần gì?', content: 'Gập bụng nhiều chỉ giúp cơ bụng dày hơn, không đốt mỡ cục bộ vùng bụng. Để lộ 6 múi cần kết hợp ăn thâm hụt nhẹ 15% TDEE, đủ đạm 1,6–1,8g/kg, tập toàn thân 3–5 buổi/tuần và ngủ đủ 7–9 tiếng.' }
  ];
  let userKB = [];
  try {
    const raw = localStorage.getItem(KB_KEY);
    if (raw === null) { userKB = [...DEFAULT_KB]; localStorage.setItem(KB_KEY, JSON.stringify(userKB)); }
    else { const saved = JSON.parse(raw); if (Array.isArray(saved)) userKB = saved; }
  } catch (e) { userKB = [...DEFAULT_KB]; }
  const saveKB = () => { try { localStorage.setItem(KB_KEY, JSON.stringify(userKB)); } catch (e) {} };

  let deepseekUrl = DEFAULT_DEEPSEEK_WORKER_URL;
  try {
    const savedUrl = (localStorage.getItem(WORKER_STORE) || '').trim();
    if (/^https?:\/\//i.test(savedUrl)) deepseekUrl = savedUrl;
  } catch (e) {}
  const saveWorkerUrl = u => {
    deepseekUrl = (u || '').trim() || DEFAULT_DEEPSEEK_WORKER_URL;
    try { localStorage.setItem(WORKER_STORE, (u || '').trim()); } catch (e) {}
  };
  const chatHistory = []; // Giữ ngữ cảnh hội thoại nhiều lượt cho DeepSeek

  /* Đọc dữ liệu trực tiếp từ web KKP Fitness */
  function getCtx() {
    const D = window.FITNHA_DATA || { EX: [], MUS: {}, MUS_INFO: {} };
    const F = window.fitnha || {};
    const S = F.S || { prof: { sex: 'm', age: 22, h: 168, w: 62, act: 1.375, std: 'asia' }, plan: { mode: 'calisthenics', goal: 'mus', lvl: 0, days: [0, 2, 4], mins: 30 }, aiHist: [] };
    const p = S.prof || {};
    const w = +p.w || 62, h = +p.h || 168, age = +p.age || 22, act = +p.act || 1.375;
    const bmi = w / ((h / 100) ** 2);
    const bmr = 10 * w + 6.25 * h - 5 * age + (p.sex === 'f' ? -161 : 5);
    const tdee = Math.round((bmr * act) / 10) * 10;
    const cut = Math.max(Math.round(tdee * 0.82 / 10) * 10, Math.round(bmr / 10) * 10);
    const gain = Math.round(tdee * 1.12 / 10) * 10;
    const proLow = Math.round(w * 1.5), proHigh = Math.round(w * 1.8);
    const water = (w * 0.035).toFixed(1);
    return { D, F, S, p, stats: { w, h, age, bmi, bmr: Math.round(bmr), tdee, cut, gain, proLow, proHigh, water } };
  }

  /* Tìm kiến thức khớp trong kho tự dạy (User KB) */
  function searchUserKB(qNorm) {
    if (!userKB.length) return [];
    const tokens = qNorm.split(' ').filter(t => t.length >= 2);
    const scored = userKB.map(item => {
      const hay = norm(item.title + ' ' + (item.tags || '') + ' ' + item.content);
      let score = 0;
      if (hay.includes(qNorm) && qNorm.length >= 4) score += 12;
      for (const tk of tokens) {
        if (norm(item.title + ' ' + (item.tags || '')).includes(tk)) score += 3;
        else if (hay.includes(tk)) score += 1;
      }
      return { item, score };
    }).filter(x => x.score >= 2).sort((a, b) => b.score - a.score);
    return scored.slice(0, 3);
  }

  /* Tìm bài tập khớp trong 58 bài của web */
  const ALIASES = {
    lateral_raise: ['bay vai', 'dang vai', 'lateral', 'vai giua', 'nhun vai', 'shrug'],
    bench_press: ['day nguc ngang', 'bench press', 'day nguc ta don', 'nguc ngang'],
    decline_press: ['nguc duoi', 'decline'],
    incline_db_press: ['nguc tren', 'incline'],
    cable_crossover: ['ep nguc cap', 'cable crossover', 'crossover'],
    pec_deck: ['ep nguc may', 'pec deck'],
    pushup: ['hit dat', 'chong day', 'push up', 'pushup'],
    wall_pushup: ['hit dat tuong', 'tua tuong', 'wall pushup'],
    knee_pushup: ['hit dat goi', 'chong goi'],
    squat: ['squat', 'ngoi xom'],
    barbell_squat: ['ganh ta', 'back squat', 'barbell squat'],
    goblet_squat: ['goblet'],
    deadlift: ['deadlift', 'keo ta tu san'],
    rdl: ['rdl', 'romanian'],
    hip_thrust: ['hip thrust', 'day hong'],
    pullup: ['keo xa', 'xa don', 'pull up', 'pullup'],
    lat_pulldown: ['keo xo', 'pulldown', 'cap lung'],
    barbell_row: ['cheo ta don', 'barbell row'],
    db_row: ['cheo ta don mot tay', 'dumbbell row', 'db row'],
    ohp: ['day vai', 'overhead press', 'shoulder press', 'ohp'],
    bicep_curl: ['cuon tay truoc', 'bicep curl', 'tay truoc'],
    barbell_curl: ['barbell curl', 'cuon ta don'],
    tricep_pushdown: ['keo cap tay sau', 'tricep pushdown', 'tay sau'],
    overhead_tricep_ext: ['duoi tay sau qua dau', 'overhead tricep'],
    close_grip_bench: ['day nguc tay hep', 'close grip'],
    leg_extension: ['da dui', 'leg extension'],
    leg_curl: ['gap dui', 'leg curl'],
    calf_press: ['dap bap chan', 'calf press'],
    plank: ['plank', 'bung'],
    dead_bug: ['dead bug']
  };

  const STOP_WORDS = new Set([
    'may', 'hom', 'nay', 'thu', 'ngay', 'gio', 'cho', 'voi', 'cua', 'nhu', 'the', 'nao',
    'lam', 'sao', 'bao', 'nhieu', 'toi', 'ban', 'minh', 'khong', 'duoc', 'can', 'nen',
    'hay', 'mot', 'hai', 'cac', 'bai', 'tap', 'don', 'doi', 'tren', 'duoi', 'trong',
    'ngoai', 'truoc', 'sau', 'khi', 'thi', 'voi', 'tai', 'nha', 'phong', 'nhung', 'nguoi', 'moi'
  ]);

  function findExercises(qNorm, EX, MUS) {
    const tokens = qNorm.split(' ').filter(t => t.length >= 2 && !STOP_WORDS.has(t));
    return EX.map(e => {
      let score = 0;
      const nName = norm(e.name), nEn = norm(e.en), nCat = norm(e.cat);
      if (qNorm.includes(nName) || (nEn.length > 3 && qNorm.includes(nEn))) score += 16;
      const als = ALIASES[e.id] || [];
      for (const a of als) if (qNorm.includes(a)) score += 10;
      const nameWords = new Set(nName.split(' ')), enWords = new Set(nEn.split(' '));
      for (const tk of tokens) {
        if (nameWords.has(tk) || enWords.has(tk)) score += 4;
        else if (tk.length >= 4 && (nName.includes(tk) || nEn.includes(tk))) score += 2.5;
        if (tk.length >= 4 && nCat.includes(tk)) score += 1.5;
        if (e.pri.some(m => norm(MUS[m]) === tk)) score += 2.5;
      }
      return { e, score };
    }).filter(x => x.score >= 6).sort((a, b) => b.score - a.score);
  }

  /* Trích xuất chiều cao & cân nặng nhanh từ câu chat (VD: "cao 170 nặng 65", "1m72 68kg") */
  function parseBodyNums(raw) {
    const s = norm(raw);
    let h = null, w = null;
    const hm1 = s.match(/1\s*m\s*(\d{2})/);
    if (hm1) h = 100 + parseInt(hm1[1], 10);
    const hm2 = s.match(/(?:cao|chieu cao)\s*(\d{3})/);
    if (!h && hm2) h = parseInt(hm2[1], 10);
    const wm = s.match(/(?:nang|can nang)\s*(\d{2,3})/) || s.match(/(\d{2,3})\s*kg/);
    if (wm) w = parseInt(wm[1], 10);
    if (h && (h < 120 || h > 230)) h = null;
    if (w && (w < 30 || w > 220)) w = null;
    return (h && w) ? { h, w } : null;
  }

  /* Engine trả lời cục bộ thông minh (Chào hỏi + Tác vụ nhỏ + FAQ phổ biến + Local RAG 58 bài & Hồ sơ) */
  function answerLocal(question) {
    const { D, F, S, stats } = getCtx();
    const { EX, MUS, MUS_INFO } = D;
    const q = norm(question);
    const actions = [];

    // 0A. Ngày giờ hôm nay + Chào hỏi, cảm ơn, tạm biệt, giới thiệu
    if (/(hom nay thu may|thu may|ngay bao nhieu|may gio)/.test(q)) {
      const now = new Date();
      const thu = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'][now.getDay()];
      const hh = String(now.getHours()).padStart(2, '0'), mm = String(now.getMinutes()).padStart(2, '0');
      return {
        text: `Hôm nay là **${thu}, ngày ${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}** (hiện tại ${hh}:${mm}). Bạn có muốn xem lịch tập hôm nay không?`,
        actions: [{ label: 'Xem Lịch tập hôm nay', type: 'nav', target: '#lich' }]
      };
    }
    if (/^(xin chao|chao|hello|hi|hey|alo|chao ban|chao pt|chao bot|yo)(\s|$)/.test(q)) {
      const hr = new Date().getHours();
      const buoi = hr < 11 ? 'buổi sáng' : hr < 14 ? 'buổi trưa' : hr < 18 ? 'buổi chiều' : 'buổi tối';
      return {
        text: `Chào ${buoi} bạn! Mình là **Trợ lý PT KKP**.\nHôm nay bạn muốn **chỉnh form bài tập**, **xem lịch tập**, hay **tính calo/dinh dưỡng**? Cứ nhắn ngắn gọn (VD: *"cao 170 nặng 65"*, *"lỗi bay vai"*, *"mở bấm giờ"*).`,
        actions: [
          { label: 'Bài cho Người mới', type: 'filterBeg' },
          { label: 'Mở Bấm giờ', type: 'nav', target: '#bam-gio' },
          { label: 'Xem Dinh dưỡng', type: 'nav', target: '#tu-van' }
        ]
      };
    }
    if (/^(cam on|thank|thanks|tks|tk|ok|oke|okay|hay qua|tot qua|tuyet|gioi qua)/.test(q) && q.length < 35) {
      return { text: 'Không có gì đâu! Cứ ưu tiên **kỹ thuật chuẩn và đều đặn từng buổi**, cần kiểm tra form hay tính lại calo cứ gọi mình nhé!', actions: [] };
    }
    if (/(tam biet|bye|ngu ngon|di ngu|nghi thoi)/.test(q) && q.length < 30) {
      return { text: 'Chúc bạn nghỉ ngơi thật tốt! Nhớ **ngủ đủ 7–9 tiếng** vì đó mới là lúc cơ bắp phục hồi và phát triển mạnh nhất. Hẹn gặp lại ở buổi tập tới!', actions: [] };
    }
    if (/(ban la ai|ban lam duoc gi|co chuc nang gi|huong dan dung|giup gi duoc)/.test(q)) {
      return {
        text: `Mình là **Trợ lý PT AI của KKP Fitness**. Mình có thể giúp bạn:\n• **Sửa form 58 bài tập** (kèm mở nhanh mô hình 3D & Camera AI).\n• **Tính nhanh BMI, calo, đạm** (chỉ cần nhắn *"cao 170 nặng 65"*).\n• **Tư vấn lịch tập, khởi động, phục hồi, đau cơ/khớp**.\n• **Làm tác vụ nhanh:** *"đổi nền tối/sáng"*, *"mở bấm giờ"*, *"đổi tượng đồng"*, *"tập buổi hôm nay"*.\n• Bạn còn có thể vào tab **Dạy Bot** để nạp thêm giáo án riêng!`,
        actions: [{ label: 'Lọc bài Người mới', type: 'filterBeg' }]
      };
    }

    // 0B. Tác vụ nhỏ trực tiếp (đổi theme, đổi chất liệu 3D, mở nhanh mục, tính nhanh BMI)
    if (/(nen toi|che do toi|dark mode|giao dien toi)/.test(q)) {
      document.documentElement.setAttribute('data-theme', 'dark');
      return { text: 'Đã chuyển sang **giao diện Tối (Dark Mode)** cho dịu mắt rồi nhé!', actions: [] };
    }
    if (/(nen sang|che do sang|light mode|giao dien sang)/.test(q)) {
      document.documentElement.setAttribute('data-theme', 'light');
      return { text: 'Đã chuyển sang **giao diện Sáng (Light Mode)** rồi nhé!', actions: [] };
    }
    if (/(doi mau dong|tuong dong|chat lieu dong|chat lieu carbon|su titan)/.test(q)) {
      const sk = /carbon/.test(q) ? ['carbon', 'Carbon'] : /dong/.test(q) ? ['bronze', 'Đồng KKP'] : ['porcelain', 'Sứ Titan'];
      if (F.E && F.E.setSkin) F.E.setSkin(sk[0]);
      const sb = document.getElementById('skinBtn'); if (sb) sb.textContent = sk[1];
      return { text: `Đã đổi chất liệu mô hình 3D sang **${sk[1]}**!`, actions: [{ label: 'Xem mô hình 3D', type: 'open3d', exId: S.ex || 'squat' }] };
    }
    if (/(mo bam gio|bat dong ho|bam gio|tich diem|xem diem)/.test(q) && q.length < 40) {
      return { text: 'Mình mở ngay **Đồng hồ bấm giờ & tích điểm** cho bạn nhé (12 điểm/phút tập, chạm 10.000 điểm đạt 6 múi)!', actions: [{ label: 'Mở Bấm giờ ngay', type: 'nav', target: '#bam-gio' }, { label: 'Xem Hồ sơ điểm', type: 'nav', target: '#ho-so' }] };
    }
    if (/(tap buoi hom nay|bat dau tap|tap ngay)/.test(q) && q.length < 35) {
      return { text: 'Sẵn sàng vào buổi tập hôm nay! Nhớ khởi động kỹ khớp 3–5 phút và giữ form chuẩn nhé.', actions: [{ label: 'Mở Lịch tập hôm nay', type: 'nav', target: '#lich' }, { label: 'Lọc bài Người mới', type: 'filterBeg' }] };
    }
    const quickBody = parseBodyNums(question);
    if (quickBody) {
      const bmi = quickBody.w / ((quickBody.h / 100) ** 2);
      const cat = bmi < 18.5 ? 'Thiếu cân' : bmi < 23 ? 'Bình thường (chuẩn Châu Á)' : bmi < 25 ? 'Thừa cân' : 'Béo phì';
      const tdeeEst = Math.round(((10 * quickBody.w + 6.25 * quickBody.h - 110) * 1.375) / 10) * 10;
      const cutEst = Math.round(tdeeEst * 0.82 / 10) * 10;
      const gainEst = Math.round(tdeeEst * 1.12 / 10) * 10;
      return {
        text: `**Tính nhanh cho chiều cao ${quickBody.h} cm · nặng ${quickBody.w} kg:**\n• **BMI:** **${nf(bmi, 1)}** (*${cat}*)\n• **Giữ cân (TDEE ước tính):** ~**${nf(tdeeEst)} kcal/ngày**\n• **Giảm mỡ an toàn:** ~**${nf(cutEst)} kcal/ngày**\n• **Tăng cơ / tăng cân:** ~**${nf(gainEst)} kcal/ngày**\n• **Đạm mục tiêu:** **${Math.round(quickBody.w * 1.6)}–${Math.round(quickBody.w * 1.8)} g/ngày** · **Nước:** **${(quickBody.w * 0.035).toFixed(1)} lít/ngày**.`,
        actions: [{ label: 'Mở bảng tính BMI chi tiết', type: 'nav', target: '#bmi' }]
      };
    }

    // 0C. Động viên khi mệt / lười / nản
    if (/(met qua|luoi qua|nan qua|het dong luc|khong muon tap|duoi suc|buon ngu)/.test(q)) {
      return {
        text: `Ngày mệt không có nghĩa là bỏ tập! Bạn chỉ cần làm **phiên bản nhẹ 10–15 phút** (giãn cơ + vài hiệp nhẹ) là đủ giữ chuỗi kỷ luật mà cơ thể lại thấy tỉnh táo hơn hẳn.`,
        actions: [
          { label: 'Lật thẻ Động lực', type: 'nav', target: '#the-lat' },
          { label: 'Thở nạp năng lượng 64s', type: 'nav', target: '#nang-luong' }
        ]
      };
    }

    // 0D. Các câu hỏi FAQ thông dụng về tập luyện
    if (/(khoi dong|gian co|warm up|cool down)/.test(q)) {
      return {
        text: `**Quy trình Khởi động & Giãn cơ chuẩn:**\n• **Trước tập (4–5 phút):** Xoay kỹ cổ, vai, cổ tay, hông, gối → làm 1–2 hiệp nhẹ (tạ rất nhẹ hoặc không tạ) đúng động tác bài đầu tiên.\n• **Sau tập (3–5 phút):** Giãn tĩnh ngực, đùi trước, đùi sau, lưng xô (mỗi nhóm giữ 30 giây, thở sâu).`,
        actions: [{ label: 'Xem bài Mèo – Bò giãn lưng', type: 'open3d', exId: 'cat_cow' }]
      };
    }
    if (/(nghi giua hiep|nghi bao lau|bao nhieu hiep|bao nhieu rep|chon ta|muc ta)/.test(q)) {
      return {
        text: `**Hướng dẫn chọn mức tạ & thời gian nghỉ:**\n• **Bài nặng đa khớp** (Squat, Bench, Deadlift, Pull-up): nghỉ **90–120 giây**, 3–4 hiệp × 6–10 rep.\n• **Bài cô lập** (Bay vai, Cuốn tay, Kéo cáp): nghỉ **45–75 giây**, 3–4 hiệp × 12–15 rep.\n• **Cách chọn tạ:** Chọn mức mà 2 rep cuối thấy nặng và chậm lại nhưng **form vẫn giữ chuẩn** (còn dư ~1–2 rep dự phòng).`,
        actions: [{ label: 'Mở Lịch tập 4 tuần', type: 'nav', target: '#lich' }]
      };
    }
    if (/(truoc tap|sau tap|tap sang|tap toi|nhin an)/.test(q)) {
      return {
        text: `**Ăn quanh buổi tập & giờ tập:**\n• **Trước tập 45–60 phút:** Ăn nhẹ tinh bột dễ tiêu (1 quả chuối, lát bánh mì hoặc hộp sữa chua) để có sức đẩy.\n• **Sau tập 1–2 giờ:** Bữa chính đủ **25–40 g đạm** + tinh bột giúp phục hồi cơ.\n• **Sáng hay tối:** Khung giờ tốt nhất là khung giờ bạn **duy trì đều đặn được nhất** (tránh tập quá nặng sát giờ ngủ < 2 tiếng).`,
        actions: [{ label: 'Xem Thực đơn mẫu', type: 'nav', target: '#tu-van' }]
      };
    }
    if (/(whey|creatine|thuc pham bo sung|tpbs|bcaa)/.test(q)) {
      return {
        text: `**Về thực phẩm bổ sung cho người mới:**\n• **Không bắt buộc!** Cơm, thịt, cá, trứng, sữa, đậu phụ đã đáp ứng tốt nếu ăn đủ đạm (**${stats.proLow}–${stats.proHigh} g/ngày**).\n• **Whey Protein:** Chỉ là nguồn đạm tiện lợi khi bạn bận không ăn đủ thịt/trứng.\n• **Creatine Monohydrate** (3–5 g/ngày): An toàn, hỗ trợ tăng sức mạnh và phục hồi, nhớ uống đủ **${stats.water} lít nước/ngày**.`,
        actions: [{ label: 'Xem danh sách thực phẩm', type: 'nav', target: '#tu-van' }]
      };
    }
    if (/(dau goi|dau vai|dau lung|dau co tay|chan thuong)/.test(q)) {
      return {
        text: `**Xử lý khi thấy đau khớp:**\n• **Đau nhói ở khớp** (gối, vai, lưng dưới, cổ tay) là tín hiệu phải **dừng bài đó ngay**.\n• Kiểm tra lại lỗi kỹ thuật phổ biến: *đau vai* thường do bè khuỷu 90° hoặc nhún cầu vai; *đau lưng dưới* do võng lưng khi Plank/Push-up hoặc gù lưng khi Deadlift; *đau gối* do gối sụp vào trong khi Squat.\n• Nếu đau kéo dài > 3–5 ngày hoặc sưng, hãy đi khám bác sĩ chuyên khoa.`,
        actions: [{ label: 'Mở Camera AI kiểm tra form', type: 'openCam', exId: S.ex || 'squat' }]
      };
    }
    if (/(bao lau|may thang|6 mui|sau mui|mo bung|giam bung)/.test(q)) {
      return {
        text: `**Thời gian thấy kết quả & giảm mỡ bụng:**\n• **Sau 2–4 tuần:** Cảm nhận rõ khỏe hơn, đỡ mỏi, form chắc hơn.\n• **Sau 8–12 tuần:** Vóc dáng gọn rõ, cơ bắt đầu lên nét nếu tập đều 3–5 buổi/tuần.\n• **Lưu ý 6 múi:** Không thể đốt mỡ riêng vùng bụng bằng cách gập bụng 100 cái/ngày — cần **ăn thâm hụt nhẹ (~${nf(stats.cut)} kcal/ngày)** kết hợp tập toàn thân.`,
        actions: [{ label: 'Xem Mô phỏng 10 ngày', type: 'nav', target: '#mo-phong' }]
      };
    }

    // 1. Ưu tiên kiến thức do người dùng tự dạy (User KB)
    const kbHits = searchUserKB(q);
    if (kbHits.length && kbHits[0].score >= 5) {
      const top = kbHits[0].item;
      return {
        text: `**Theo kiến thức đã huấn luyện (${top.title}):**\n${top.content}`,
        actions: []
      };
    }

    // 2. Hỏi về dinh dưỡng / calo / ăn gì / giảm cân / tăng cân / BMI
    if (/(an gi|dinh duong|calo|kcal|tdee|bmr|bmi|giam can|giam mo|tang can|tang co|dam|protein|uong nuoc|thuc don)/.test(q)) {
      const isLose = /(giam can|giam mo|cat mo|beo)/.test(q);
      const isGain = /(tang can|tang co|gay)/.test(q);
      const bmiText = `**Hồ sơ hiện tại của bạn:** ${stats.w} kg · ${stats.h} cm · BMI **${nf(stats.bmi, 1)}** · TDEE **~${nf(stats.tdee)} kcal/ngày**.`;
      let advice = '';
      if (isLose) {
        advice = `• **Mục tiêu giảm mỡ:** Ăn khoảng **${nf(stats.cut)} kcal/ngày** (thâm hụt nhẹ 15–18% so với TDEE).\n• **Đạm (Protein):** **${stats.proLow}–${stats.proHigh} g/ngày** (ức gà, trứng, cá, đậu phụ) để giữ cơ.\n• **Nước:** ~**${stats.water} lít/ngày** + ưu tiên nửa đĩa là rau xanh.`;
      } else if (isGain) {
        advice = `• **Mục tiêu tăng cân / tăng cơ:** Ăn khoảng **${nf(stats.gain)} kcal/ngày** (dư nhẹ 10–12%).\n• **Đạm (Protein):** **${stats.proLow}–${stats.proHigh} g/ngày**, chia 4–5 bữa/ngày.\n• Kết hợp tập kháng lực đều để năng lượng dư chuyển thành cơ thay vì mỡ bụng.`;
      } else {
        advice = `• **Giảm mỡ:** ~**${nf(stats.cut)} kcal/ngày**\n• **Giữ dáng:** ~**${nf(stats.tdee)} kcal/ngày**\n• **Tăng cơ:** ~**${nf(stats.gain)} kcal/ngày**\n• **Đạm khuyến nghị:** **${stats.proLow}–${stats.proHigh} g/ngày** · **Nước:** **${stats.water} lít/ngày**.`;
      }
      actions.push({ label: 'Mở trang Dinh dưỡng', type: 'nav', target: '#tu-van' });
      return { text: `${bmiText}\n\n${advice}`, actions };
    }

    // 3. Hỏi về lịch tập / người mới bắt đầu tập gì
    if (/(lich tap|chia lich|bao nhieu buoi|nguoi moi|moi tap|bat dau|push pull|upper lower|full body|tap may ngay)/.test(q)) {
      const modeName = { calisthenics: 'Calisthenics', gym: 'Gym', hybrid: 'Kết hợp' }[S.plan.mode] || 'Calisthenics';
      const goalName = { mus: 'Tăng cơ chuẩn form', fat: 'Giảm mỡ', end: 'Sức bền' }[S.plan.goal] || 'Tăng cơ';
      const daysCnt = (S.plan.days || []).length || 3;
      const guide = (F && F.SPLIT_GUIDE) || {
        6: 'Push · Pull · Legs · Rest · Push · Pull · Legs',
        5: 'Push · Pull · Legs · Upper · Lower',
        4: 'Upper · Lower · Upper · Lower',
        3: 'Full Body · Bụng, Cardio · Full Body',
        2: 'Full Body · Full Body',
        1: 'Full Body'
      };
      const curSplit = guide[daysCnt] || guide[3];
      const matchDay = q.match(/\b([1-6])\s*(?:buoi|ngay)/);
      const pickNote = matchDay ? `\n\n👉 **Gợi ý chuẩn cho lịch ${matchDay[1]} buổi/tuần:** **${guide[matchDay[1]]}**` : '';
      const text = `**Lịch tập hiện tại của bạn:** ${modeName} · Mục tiêu *${goalName}* · **${daysCnt} buổi/tuần** → **${curSplit}**.${pickNote}\n\n**Hệ thống lịch tập chuẩn DK Fitness (1–6 buổi/tuần):**\n• **6 buổi:** Push · Pull · Legs · Rest · Push · Pull · Legs\n• **5 buổi:** Push · Pull · Legs · Upper · Lower\n• **4 buổi:** Upper · Lower · Upper · Lower\n• **3 buổi:** Full Body · Bụng, Cardio · Full Body\n• **2 buổi:** Full Body · Full Body\n• **1 buổi:** Full Body`;
      actions.push({ label: 'Mở Lịch tập 4 tuần', type: 'nav', target: '#lich' });
      actions.push({ label: 'Lọc bài Người mới', type: 'filterBeg' });
      return { text, actions };
    }

    // 4. Tìm bài tập cụ thể (hỏi về form, lỗi sai, cách tập, thở, biến thể)
    const exHits = findExercises(q, EX, MUS);
    if (exHits.length) {
      const e = exHits[0].e;
      const askErr = /(loi|sai|dau|nhun|vong|sua)/.test(q);
      const askBreath = /(tho|hit)/.test(q);
      let text = `**${e.name}** (*${e.en}*) — ${e.mode === 'gym' ? 'Gym' : 'Calisthenics'} · ${e.equip} · Tempo \`${e.tempo}\`\n`;
      if (askErr) {
        text += `\n**Lỗi thường gặp & cách sửa:**\n` + e.err.map(x => `• ❌ *${x.e}* → ✅ ${x.f}`).join('\n');
      } else if (askBreath) {
        text += `\n**Nhịp thở chuẩn:** ${e.breath}`;
      } else {
        text += `\n**4 điểm khóa Form:**\n• **Đầu/Cổ:** ${e.checks.head}\n• **Vai/Lưng:** ${e.checks.torso}\n• **Hông/Core:** ${e.checks.hip}\n• **Tay/Chân:** ${e.checks.base}\n\n**Lỗi cần tránh:** ${e.err[0]?.e} → ${e.err[0]?.f}\n**Nhịp thở:** ${e.breath}`;
      }
      actions.push({ label: `Xem mô hình 3D`, type: 'open3d', exId: e.id });
      actions.push({ label: `Quét Camera AI`, type: 'openCam', exId: e.id });
      return { text, actions };
    }

    // 5. Hỏi theo nhóm cơ (ngực, lưng, vai, tay trước, tay sau, mông, đùi, bụng...)
    for (const [k, name] of Object.entries(MUS)) {
      if (q.includes(norm(name)) || q.includes(k)) {
        const info = MUS_INFO[k];
        const recs = EX.filter(e => e.pri.includes(k)).slice(0, 4);
        const text = `**Nhóm cơ ${name}:** ${info ? info.role : ''}\n${info ? `• **Nguyên tắc vàng:** ${info.goldenRule}\n` : ''}\n**Bài tập tiêu biểu trên web:**\n` + recs.map(e => `• **${e.name}** (${e.mode === 'gym' ? 'Gym' : 'Cali'}, ${e.lvl === 1 ? 'Dễ' : e.lvl === 2 ? 'Vừa' : 'Khó'})`).join('\n');
        if (recs[0]) actions.push({ label: `Mở bài ${recs[0].name}`, type: 'open3d', exId: recs[0].id });
        actions.push({ label: `Lọc nhóm ${name}`, type: 'filterMus', mk: k });
        return { text, actions };
      }
    }

    // 6. Nếu có kết quả yếu từ User KB
    if (kbHits.length) {
      const top = kbHits[0].item;
      return { text: `**Từ kho kiến thức bạn đã nạp (${top.title}):**\n${top.content}`, actions: [] };
    }

    // 7. Mặc định gợi ý cách hỏi
    return {
      text: `Mình là **Trợ lý PT KKP** được huấn luyện từ 58 bài tập, hồ sơ BMI/TDEE của bạn (${stats.w} kg, ~${nf(stats.tdee)} kcal/ngày) và kho kiến thức bạn tự nạp.\n\nBạn có thể hỏi mình:\n• *"Bài bay vai ngang hay bị lỗi gì?"*\n• *"Tôi muốn giảm mỡ nên ăn bao nhiêu calo và đạm?"*\n• *"Người mới nên tập lịch mấy buổi 1 tuần?"*\n• *"Cách tập Squat / Deadlift / Bench Press chuẩn form?"*\n\nHoặc bấm tab **Dạy Bot** ở trên để nạp thêm tài liệu riêng của bạn!`,
      actions: [
        { label: 'Lọc bài Người mới', type: 'filterBeg' },
        { label: 'Xem Dinh dưỡng', type: 'nav', target: '#tu-van' }
      ]
    };
  }

  /* Gọi DeepSeek API qua Cloudflare Worker kèm toàn bộ ngữ cảnh RAG từ web + kho tự dạy */
  async function answerWithDeepSeek(question) {
    const { D, S, stats } = getCtx();
    const q = norm(question);
    const exHits = findExercises(q, D.EX, D.MUS).slice(0, 3);
    const kbHits = searchUserKB(q).slice(0, 3);

    const sysParts = [
      'Bạn là Trợ lí DK của ứng dụng web DK Fitness. Trả lời bằng tiếng Việt tự nhiên, ngắn gọn, thân thiện, dùng gạch đầu dòng dễ đọc.',
      'Nguyên tắc chuyên môn: ưu tiên an toàn khớp và chuẩn form; pha hạ xuống (eccentric) êm gọn, pha đẩy/kéo lên (concentric) nặng nên có độ chậm vẫn được tính là 1 rep chuẩn kỹ thuật.',
      'Hệ thống gợi ý lịch tập CHUẨN của DK Fitness (LUÔN dùng đúng cấu trúc này khi tư vấn lịch tập theo số buổi/tuần):\n- 6 buổi: Push · Pull · Legs · Rest · Push · Pull · Legs\n- 5 buổi: Push · Pull · Legs · Upper · Lower\n- 4 buổi: Upper · Lower · Upper · Lower\n- 3 buổi: Full Body · Bụng, Cardio · Full Body\n- 2 buổi: Full Body · Full Body\n- 1 buổi: Full Body',
      `Hồ sơ người dùng hiện tại trên web: ${stats.w}kg, ${stats.h}cm, ${stats.age} tuổi, BMI ${stats.bmi.toFixed(1)}, TDEE ~${stats.tdee} kcal/ngày, giảm mỡ ~${stats.cut} kcal, tăng cơ ~${stats.gain} kcal, đạm ${stats.proLow}-${stats.proHigh}g/ngày, nước ${stats.water} lít/ngày, lịch tập ${S.plan.mode} (${(S.plan.days || []).length} buổi/tuần).`
    ];
    if (exHits.length) {
      sysParts.push('Dữ liệu bài tập liên quan trên web:\n' + exHits.map(({ e }) => `- ${e.name} (${e.en}): Tempo ${e.tempo}. Checklist: ${Object.values(e.checks).join('; ')}. Lỗi sai: ${e.err.map(x => x.e + ' -> ' + x.f).join('; ')}. Thở: ${e.breath}`).join('\n'));
    }
    if (kbHits.length) {
      sysParts.push('Kiến thức riêng do chủ web/người dùng đã dạy thêm (ƯU TIÊN DÙNG):\n' + kbHits.map(({ item }) => `- [${item.title}]: ${item.content}`).join('\n'));
    }

    const messages = [
      { role: 'system', content: sysParts.join('\n\n') },
      ...chatHistory.slice(-6),
      { role: 'user', content: question }
    ];

    const res = await fetch(deepseekUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages })
    });
    const data = await res.json();
    if (!res.ok || !data.reply) throw new Error(data?.error || 'DeepSeek Worker error ' + res.status);

    chatHistory.push({ role: 'user', content: question }, { role: 'assistant', content: data.reply });
    const actions = exHits[0] ? [
      { label: `Xem 3D: ${exHits[0].e.name}`, type: 'open3d', exId: exHits[0].e.id },
      { label: 'Quét Camera AI', type: 'openCam', exId: exHits[0].e.id }
    ] : [];
    return { text: data.reply, actions };
  }

  /* Render markdown nhẹ (**bold**, *italic*, `code`, xuống dòng) */
  function fmtMd(s) {
    return esc(s)
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`(.+?)`/g, '<code>$1</code>')
      .replace(/\n/g, '<br>');
  }

  /* ==================== DỰNG GIAO DIỆN CHATBOT NỔI ==================== */
  const root = document.createElement('div');
  root.id = 'kkpChatRoot';
  root.innerHTML = `
    <button type="button" id="kkpChatFab" aria-label="Mở Trợ lý PT AI" aria-expanded="false">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
      <span>Hỏi PT AI</span>
    </button>
    <aside id="kkpChatWin" hidden role="dialog" aria-label="Trợ lí DK Fitness">
      <header class="cb-hd">
        <div>
          <b>Trợ lí DK</b>
          <small id="cbModeLbl">Đọc trực tiếp 58 bài &amp; hồ sơ của bạn</small>
        </div>
        <div class="cb-tabs">
          <button type="button" data-tab="chat" aria-pressed="true">Hỏi đáp</button>
          <button type="button" data-tab="train" aria-pressed="false">Dạy Bot (<span id="cbKbCnt">0</span>)</button>
          <button type="button" id="cbClose" aria-label="Đóng">✕</button>
        </div>
      </header>

      <div id="cbTabChat" class="cb-body">
        <div class="cb-msgs" id="cbMsgs"></div>
        <div class="cb-quick" id="cbQuick">
          <button type="button" data-q="Xin chào PT!">Xin chào</button>
          <button type="button" data-q="Bài bay vai ngang hay bị lỗi gì?">Lỗi bay vai ngang?</button>
          <button type="button" data-q="Tôi nên ăn bao nhiêu calo và đạm để giảm mỡ?">Calo giảm mỡ?</button>
          <button type="button" data-q="Nghỉ giữa hiệp bao lâu và chọn tạ thế nào?">Nghỉ &amp; chọn tạ?</button>
          <button type="button" data-q="Đổi nền tối">Đổi nền tối</button>
        </div>
        <form class="cb-form" id="cbForm">
          <input id="cbInput" type="text" placeholder="Hỏi về form tập, lịch tập, dinh dưỡng…" autocomplete="off">
          <button type="submit" class="pri">Gửi</button>
        </form>
      </div>

      <div id="cbTabTrain" class="cb-body cb-train" hidden>
        <p class="cb-note">Nạp thêm giáo án, mẹo sửa form hoặc quy tắc dinh dưỡng riêng của bạn. Bot sẽ <b>ưu tiên trả lời từ kiến thức bạn dạy</b> kết hợp dữ liệu trên web.</p>
        <form id="cbTrainForm" class="cb-tform">
          <input id="cbTitle" type="text" placeholder="Chủ đề / Từ khóa (VD: Lịch tập tăng cơ tay, Thực đơn sinh viên…)" required>
          <textarea id="cbContent" rows="3" placeholder="Nội dung kiến thức bạn muốn dạy cho Bot…" required></textarea>
          <div class="cb-trow">
            <button type="submit" class="pri">+ Lưu kiến thức</button>
            <button type="button" id="cbExport">Xuất JSON</button>
            <label class="cb-imp">Nhập JSON<input type="file" id="cbImport" accept=".json" hidden></label>
          </div>
        </form>
        <div class="cb-kblist" id="cbKbList"></div>
        <div class="cb-api">
          <label>Kết nối Gemini AI (URL Cloudflare Worker — API Key nằm kín trên Cloudflare)</label>
          <div class="cb-trow">
            <input id="cbKeyIn" type="url" placeholder="https://kkp-deepseek.<ten>.workers.dev">
            <button type="button" id="cbKeySave">Lưu URL</button>
          </div>
        </div>
      </div>
    </aside>
  `;
  document.body.appendChild(root);

  const $ = s => root.querySelector(s);
  const msgsEl = $('#cbMsgs'), win = $('#kkpChatWin'), fab = $('#kkpChatFab');

  function updateModeLabel() {
    $('#cbKbCnt').textContent = userKB.length;
    $('#cbModeLbl').textContent = deepseekUrl
      ? `Trợ lí DK AI · 58 bài + ${userKB.length} mục tự dạy`
      : `Chế độ nội bộ · 58 bài + ${userKB.length} mục tự dạy`;
  }

  function addMsg(role, text, actions = []) {
    const div = document.createElement('div');
    div.className = 'cb-msg ' + role;
    div.innerHTML = `<div class="cb-bub">${fmtMd(text)}</div>`;
    if (actions.length) {
      const bar = document.createElement('div');
      bar.className = 'cb-acts';
      actions.forEach(a => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = a.label;
        b.onclick = () => runAction(a);
        bar.appendChild(b);
      });
      div.appendChild(bar);
    }
    msgsEl.appendChild(div);
    msgsEl.scrollTop = msgsEl.scrollHeight;
    return div;
  }

  function runAction(a) {
    const F = window.fitnha || {};
    if (a.type === 'open3d' && F.open3d) { F.open3d(a.exId); win.hidden = true; fab.setAttribute('aria-expanded', 'false'); }
    else if (a.type === 'openCam' && F.openCam) { F.openCam(a.exId); win.hidden = true; fab.setAttribute('aria-expanded', 'false'); }
    else if (a.type === 'filterBeg' && F.filterMode) { F.filterMode('beginner'); win.hidden = true; fab.setAttribute('aria-expanded', 'false'); }
    else if (a.type === 'filterMus' && F.filterMuscle) { F.filterMuscle(a.mk); win.hidden = true; fab.setAttribute('aria-expanded', 'false'); }
    else if (a.type === 'nav' && a.target) { location.hash = a.target; win.hidden = true; fab.setAttribute('aria-expanded', 'false'); }
  }

  async function ask(q) {
    const text = q.trim(); if (!text) return;
    addMsg('user', text);
    const qn = norm(text);
    // Tác vụ giao diện trực tiếp (đổi nền sáng/tối, đổi chất liệu 3D) thực thi tức thì
    if (/(nen toi|che do toi|dark mode|giao dien toi|nen sang|che do sang|light mode|giao dien sang|doi mau dong|tuong dong|chat lieu dong|chat lieu carbon|su titan)/.test(qn)) {
      const ans = answerLocal(text);
      addMsg('bot', ans.text, ans.actions);
      return;
    }
    const thinking = addMsg('bot', 'Trợ lí DK đang suy nghĩ...');
    try {
      let ans;
      if (deepseekUrl) {
        try { ans = await answerWithDeepSeek(text); }
        catch (err) {
          console.warn('Gemini Worker fallback to local RAG:', err);
          ans = answerLocal(text);
          ans.text += `\n\n*⚠️ Không gọi được Gemini Worker (${err.message}) — đang dùng chế độ nội bộ.*`;
        }
      } else {
        ans = answerLocal(text);
      }
      thinking.remove();
      addMsg('bot', ans.text, ans.actions);
    } catch (e) {
      thinking.remove();
      addMsg('bot', 'Có lỗi khi xử lý câu hỏi. Bạn thử hỏi lại nhé!');
    }
  }

  function renderKB() {
    updateModeLabel();
    const list = $('#cbKbList');
    if (!userKB.length) {
      list.innerHTML = '<p class="cb-empty">Chưa có kiến thức tùy chỉnh nào. Hãy thêm chủ đề đầu tiên ở trên!</p>';
      return;
    }
    list.innerHTML = userKB.map((it, i) => `
      <div class="cb-kbi">
        <div><b>${esc(it.title)}</b><p>${esc(it.content)}</p></div>
        <button type="button" data-del="${i}" title="Xóa">✕</button>
      </div>
    `).join('');
  }

  fab.onclick = () => {
    const open = win.hidden;
    win.hidden = !open;
    fab.setAttribute('aria-expanded', open);
    if (open && !msgsEl.children.length) {
      const { stats } = getCtx();
      addMsg('bot', `Chào bạn! Mình là **Trợ lí DK**. Mình đã đọc sẵn **58 bài tập**, lịch tập và chỉ số hiện tại của bạn (**${stats.w} kg · ~${nf(stats.tdee)} kcal/ngày**).\n\nBạn muốn hỏi gì về **form tập, lịch tập hay dinh dưỡng**?`);
    }
    if (open) $('#cbInput').focus();
  };
  $('#cbClose').onclick = () => { win.hidden = true; fab.setAttribute('aria-expanded', 'false'); };

  root.querySelectorAll('.cb-tabs [data-tab]').forEach(b => {
    b.onclick = () => {
      const t = b.dataset.tab;
      root.querySelectorAll('.cb-tabs [data-tab]').forEach(x => x.setAttribute('aria-pressed', x === b));
      $('#cbTabChat').hidden = t !== 'chat';
      $('#cbTabTrain').hidden = t !== 'train';
    };
  });

  $('#cbQuick').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) ask(b.dataset.q); });
  $('#cbForm').addEventListener('submit', e => { e.preventDefault(); const v = $('#cbInput').value; $('#cbInput').value = ''; ask(v); });

  $('#cbTrainForm').addEventListener('submit', e => {
    e.preventDefault();
    const title = $('#cbTitle').value.trim(), content = $('#cbContent').value.trim();
    if (!title || !content) return;
    userKB.unshift({ title, content, ts: Date.now() });
    saveKB(); renderKB();
    $('#cbTitle').value = ''; $('#cbContent').value = '';
  });
  $('#cbKbList').addEventListener('click', e => {
    const d = e.target.closest('[data-del]'); if (!d) return;
    userKB.splice(+d.dataset.del, 1); saveKB(); renderKB();
  });
  $('#cbExport').onclick = () => {
    const blob = new Blob([JSON.stringify(userKB, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'kkp-bot-knowledge.json'; a.click();
  };
  $('#cbImport').addEventListener('change', e => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const arr = JSON.parse(r.result);
        if (Array.isArray(arr)) { userKB = [...arr.filter(x => x && x.title && x.content), ...userKB]; saveKB(); renderKB(); }
      } catch (err) {}
    };
    r.readAsText(f);
  });

  $('#cbKeyIn').value = deepseekUrl;
  $('#cbKeySave').onclick = () => {
    saveWorkerUrl($('#cbKeyIn').value);
    updateModeLabel();
    $('#cbKeySave').textContent = 'Đã lưu ✓';
    setTimeout(() => { $('#cbKeySave').textContent = 'Lưu URL'; }, 1600);
  };

  /* Xuất API tạo lịch tập cá nhân hóa cho mục Luyện tập */
  window.fitnha = window.fitnha || {};
  window.fitnha.generatePlanAI = async function (cfg) {
    const { stats, F } = getCtx();
    const guide = (F && F.SPLIT_GUIDE) || {
      6: 'Push · Pull · Legs · Rest · Push · Pull · Legs',
      5: 'Push · Pull · Legs · Upper · Lower',
      4: 'Upper · Lower · Upper · Lower',
      3: 'Full Body · Bụng, Cardio · Full Body',
      2: 'Full Body · Full Body',
      1: 'Full Body'
    };
    const modeLabel = { calisthenics: 'Calisthenics tại nhà', gym: 'Gym phòng tập', hybrid: 'Kết hợp (Hybrid)' }[cfg.mode] || 'Calisthenics';
    const goalLabel = { mus: 'Tăng cơ, chuẩn form', fat: 'Giảm mỡ giữ cơ', end: 'Sức bền & dẻo dai' }[cfg.goal] || 'Tăng cơ';
    const lvlLabel = ['Mới bắt đầu', 'Trung bình', 'Nâng cao'][+cfg.lvl] || 'Mới bắt đầu';
    const nDays = Math.min(6, Math.max(1, +cfg.days || 3));
    const splitStr = guide[nDays] || guide[3];
    const mins = +cfg.mins || 30;
    const note = (cfg.note || '').trim();

    const fallbackText = () => {
      const kcal = cfg.goal === 'fat' ? stats.cut : cfg.goal === 'mus' ? stats.gain : stats.tdee;
      const lines = [
        `**Đề xuất lịch tập ${nDays} buổi/tuần (${modeLabel})**`,
        `• **Cấu trúc tuần:** **${splitStr}**`,
        `• **Thông số áp dụng:** ${goalLabel} · Trình độ *${lvlLabel}* · ${mins} phút/buổi`,
        `• **Dinh dưỡng đi kèm:** ~**${nf(kcal)} kcal/ngày** · **${stats.proLow}–${stats.proHigh} g đạm/ngày** · **${stats.water} lít nước/ngày** (BMI hiện tại ${nf(stats.bmi, 1)})`
      ];
      if (note) lines.push(`• **Lưu ý sức khỏe bạn nhập:** *${note}* — hãy ưu tiên biên độ an toàn và tránh bài gây đau khớp nhói.`);
      lines.push(`• **Nguyên tắc rep chuẩn:** Pha hạ xuống êm kiểm soát 2–3 giây; pha đẩy/kéo nặng chậm lại nhưng giữ vững form vẫn tính là 1 rep chuẩn.`);
      lines.push(`\nBấm **"Áp dụng vào Lịch tập 4 tuần"** bên dưới để nạp ngay danh sách bài tập chi tiết cho từng ngày!`);
      return lines.join('\n');
    };

    if (!deepseekUrl) return { text: fallbackText(), html: fmtMd(fallbackText()), source: 'local' };

    const sys = [
      'Bạn là Trợ lí DK — huấn luyện viên cá nhân AI của DK Fitness. Hãy thiết kế lịch tập cá nhân hóa ngắn gọn, rõ ràng, dễ làm bằng tiếng Việt.',
      'BẮT BUỘC bám sát đúng cấu trúc split theo số buổi/tuần của DK Fitness.',
      'Ghi rõ: (1) Lịch chia từng ngày trong tuần kèm 3–5 bài cụ thể + số hiệp x rep gọn gàng, (2) Lưu ý an toàn dựa trên thể trạng/chấn thương người dùng, (3) Mục tiêu calo/đạm/nước.',
      'Nhớ nguyên tắc: xuống êm kiểm soát, lên nặng chậm vẫn giữ form là 1 rep chuẩn. Dùng gạch đầu dòng ngắn gọn, không quá dài.'
    ].join('\n');

    const userMsg = [
      `Hồ sơ thể trạng: ${stats.w} kg, ${stats.h} cm, ${stats.age} tuổi, BMI ${stats.bmi.toFixed(1)}, TDEE ~${stats.tdee} kcal/ngày (giảm mỡ ~${stats.cut}, tăng cơ ~${stats.gain}, đạm ${stats.proLow}-${stats.proHigh}g/ngày, nước ${stats.water}L/ngày).`,
      `Yêu cầu lịch tập: ${modeLabel}, mục tiêu ${goalLabel}, trình độ ${lvlLabel}, ${nDays} buổi/tuần (cấu trúc chuẩn: ${splitStr}), mỗi buổi ${mins} phút.`,
      note ? `Tình trạng sức khỏe / lưu ý đặc biệt: ${note}` : 'Không có chấn thương đặc biệt.'
    ].join('\n');

    try {
      const res = await fetch(deepseekUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'system', content: sys }, { role: 'user', content: userMsg }] })
      });
      const data = await res.json();
      if (!res.ok || !data.reply) throw new Error(data?.error || 'Worker error ' + res.status);
      return { text: data.reply, html: fmtMd(data.reply), source: 'ai' };
    } catch (err) {
      console.warn('generatePlanAI fallback:', err);
      const t = fallbackText();
      return { text: t, html: fmtMd(t), source: 'local' };
    }
  };

  renderKB();
})();

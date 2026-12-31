/* DK Fitness 17.4 · Offline chat */
(() => {
  'use strict';
  const librarySize = window.FITNHA_DATA.EX.length;
  const KB_KEY = 'kkp.chatbot.kb.v1';
  /* Chuẩn hóa tiếng Việt không dấu để tìm kiếm chính xác cả có dấu & không dấu */
  const norm = s => String(s || '')
    .toLowerCase().normalize('NFC').replace(/tạ đòn/g,'ta thanh')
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
  let userKB=[];
  function loadNotes(){
    try{
      const raw=localStorage.getItem(KB_KEY);
      const items=raw===null?[...DEFAULT_KB]:JSON.parse(raw);
      if(!Array.isArray(items)||!items.every(validNote))throw Error();
      userKB=items;
      return true;
    }catch{alert('Không đọc được ghi chú. Dữ liệu cũ vẫn được giữ nguyên.');return false}
  }
  function validNote(x){return x&&typeof x.title==='string'&&typeof x.content==='string'}
  function saveKB(){
    try{localStorage.setItem(KB_KEY,JSON.stringify(userKB))}
    catch{alert('Không thể lưu. Hãy kiểm tra dung lượng trình duyệt.');loadNotes()}
  }
  const denied=Symbol('private');
  function permit(scope){
    if(!window.confirm('Cho phép hiện '+scope+' ngay trong chat cho câu hỏi này? Chỉ đồng ý nếu bạn đang ở nơi riêng tư.'))throw denied;
  }
  function readLog(){
    permit('số liệu từ nhật ký tập');
    return window.DK_TRAIN_LOG.all().filter(x=>typeof x.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&Number.isFinite(x.amount)&&(x.kg==null||Number.isFinite(x.kg)));
  }
  const coach=window.DKCoach;
  let previousPlan=null, caution=false;
  let pending='';
  /* Đọc dữ liệu trực tiếp từ web DK Fitness */
  function getCtx() {
    const D = window.FITNHA_DATA || { EX: [], MUS: {}, MUS_INFO: {} };
    const F = window.fitnha || {};
    return {D,F:{planner:F.planner,E:F.E},S:{plan:{}},readLog};
  }

  /* Tìm bài tập khớp trong thư viện bài của web */
  const ALIASES = {
    db_bench_press: ['day nguc ta don','db bench press'],
    lateral_raise: ['bay vai', 'dang vai', 'lateral', 'vai giua', 'nhun vai', 'shrug'],
    bench_press: ['day nguc ngang', 'bench press', 'day nguc ta thanh', 'nguc ngang'],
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
      const has=a=>a&&(' '+qNorm+' ').includes(' '+a+' ');
      let named=0;
      if(has(nName))named=nName.length;
      if(has(nEn))named=Math.max(named,nEn.length);
      const als = [...(ALIASES[e.id] || []), ...(e.aliases || []).map(a => norm(a))];
      for (const a of als) if(has(a))named=Math.max(named,a.length);
      score=named?100+named*10:0;
      const nameWords = new Set(nName.split(' ')), enWords = new Set(nEn.split(' '));
      for (const tk of tokens) {
        if (nameWords.has(tk) || enWords.has(tk)) score += 4;
        else if (tk.length >= 4 && (nName.includes(tk) || nEn.includes(tk))) score += 2.5;
        if (tk.length >= 4 && nCat.includes(tk)) score += 1.5;
        if (e.pri.some(m => norm(MUS[m]) === tk)) score += 2.5;
      }
      return { e, score, named };
    }).filter(x => x.score >= 6).sort((a, b) => b.score - a.score);
  }

  function answerLocal(question) {
    const { D, F, S } = getCtx();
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
        actions: [{ label: 'Xem Lịch tập hôm nay', type: 'nav', target: '#lich-trinh' }]
      };
    }
    if (/^(xin chao|chao|hello|hi|hey|alo|chao ban|chao pt|chao bot|yo)(\s|$)/.test(q)) {
      const hr = new Date().getHours();
      const buoi = hr < 11 ? 'buổi sáng' : hr < 14 ? 'buổi trưa' : hr < 18 ? 'buổi chiều' : 'buổi tối';
      return {
        text:'Chào bạn! Bạn muốn xem lịch hôm nay, kiểm tra kỹ thuật hay hỏi cách tăng tạ?',
        actions: [
          { label: 'Bài cho Người mới', type: 'filterBeg' },
          { label: 'Mở Lịch tập', type: 'nav', target: '#lich-trinh' },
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
        text: `Mình là **Trợ lý PT AI của DK Fitness**. Mình có thể giúp bạn:\n• **Hướng dẫn ${librarySize} bài tập** (mở 3D hoặc Camera AI ở bài được hỗ trợ).\n• **Tính nhanh BMI, calo, đạm** (chỉ cần nhắn *"cao 170 nặng 65"*).\n• **Tư vấn lịch tập, khởi động, phục hồi, đau cơ/khớp**.\n• **Làm tác vụ nhanh:** *"đổi nền tối/sáng"*, *"đổi tượng đồng"*, *"tập buổi hôm nay"*.\n• Ghi chú chỉ hiển thị trong thẻ **Ghi chú**.`,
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
      return { text: `Đã đổi chất liệu mô hình 3D sang **${sk[1]}**!`, actions: [{ label: 'Xem mô hình 3D', type: 'open3d', exId: window.fitnha?.S?.ex || 'squat' }] };
    }
    if (/(mo bam gio|bat dong ho|bam gio|tich diem|xem diem)/.test(q) && q.length < 40) {
      return { text: 'Chức năng Bấm giờ, Điểm và Nhật ký sức mạnh đã được gỡ bỏ cho gọn hơn. Bạn có thể xem lịch tập và tiến độ tại đây:', actions: [{ label: 'Mở Lịch tập', type: 'nav', target: '#lich-trinh' }, { label: 'Xem Tiến độ', type: 'nav', target: '#musqProgress' }] };
    }
    if (/(tap buoi hom nay|bat dau tap|tap ngay)/.test(q) && q.length < 35) {
      return { text: 'Sẵn sàng vào buổi tập hôm nay! Nhớ khởi động kỹ khớp 3–5 phút và giữ form chuẩn nhé.', actions: [{ label: 'Mở Lịch tập hôm nay', type: 'nav', target: '#lich-trinh' }, { label: 'Lọc bài Người mới', type: 'filterBeg' }] };
    }
    return {text:'Bạn đang tập bài nào và muốn cải thiện điều gì?',actions:[]};
  }

  let topic = null;
  function identify(q, D) {
    // Prefer the literal name over shared family aliases. Strip intent words first.
    const exact=q.replace(/^(?:bai |mo 3d |xem 3d )/,'').replace(/ (?:co |ho tro )?(?:camera|camera ai|3d)(?: khong| k)?$/,'');
    const full=D.EX.find(e=>norm(e.en)===exact||norm(e.name)===exact);
    if(full)return {e:full,named:true};
    const hits = findExercises(q, D.EX, D.MUS);
    const named = hits.filter(h=>h.named);
    const literal=e=>Math.max(...[e.name,e.en].map(norm).map(s=>s&&(' '+q+' ').includes(' '+s+' ')?s.length:0));
    named.sort((a,b)=>b.named-a.named||literal(b.e)-literal(a.e));
    if(named.length&&named[0].named<=7&&/\b(keo xa|pull up)\b/.test(q)&&!/(ho tro bang day|tay trung tinh|tay ngu[a]|pha ha|negative|band|neutral)/.test(q))
      return {e:D.EX.find(x=>x.id==='pullup'),named:true};
    const comparing=/\b(so sanh|khac nhau|vs|hay la|khac gi|hon|voi nhau)\b/.test(q);
    if(comparing && /pullover/.test(q) && /\b(db|dumbbell|ta don)\b/.test(q) && /\b(may|machine)\b/.test(q))
      return {pair:D.EX.filter(x=>x.id.endsWith('_pullover'))};
    if(comparing && named.length>=2)return {pair:named.slice(0,2).map(h=>h.e)};
    if (/\bpullover\b/.test(q) || (topic?.id.endsWith('_pullover') && /^(con |the )?(ban |loai |dung |voi )?(may(?! hiep| rep| lan)|ta don)\b/.test(q))) {
      const id = /\b(may(?! hiep| rep| lan)|machine)\b/.test(q) ? 'machine_pullover' : /\b(dumbbell|ta don|db)\b/.test(q) ? 'dumbbell_pullover' : '';
      if (!id) return {ambiguous:true};
      return {e:D.EX.find(x=>x.id===id),named:true};
    }
    if (named.length) return {e:named[0].e,named:true};
    if (topic?.name && /^(con |the |vay |neu )?(tang ta|tang rep|bai (nay|do|ay)|no |tho |hit tho|loi|sai |sua |kiem tra |tu the |dat |cam |tay |khu(u|y)u |ha |len |xuong |co nao|tap vao|co camera|mo 3d|may hiep|nghi |lan truoc|ta bao nhieu)/.test(q)) return {e:topic,named:true};
    return {e:hits[0]?.score>=14 ? hits[0].e : null};
  }
  function buttons(e) {
    if(!e)return [];
    const a=[{type:'open3d',exId:e.id,label:'3D · '+e.name}];
    if(!e.manualOnly)a.push({type:'openCam',exId:e.id,label:'Quét Camera AI'});
    return a;
  }
  function facts(q,ctx,match) {
    const {F,D}=ctx, {e}=match;
    const model=window.DK_TRAIN_LOG_MODEL;
    const actions=buttons(e);
    if(match.pair)return;
    if(match.ambiguous) return {text:'Bạn tập Pullover với tạ đơn hay máy? Hai bài có cách đặt tay khác nhau.',actions:D.EX.filter(x=>x.id.endsWith('_pullover')).flatMap(buttons)};
    if(/(dau nhoi|chan thuong|dau vai|dau lung|dau goi|chong mat|kho tho|dau nguc)/.test(q))return;
    const asksHistory=/da tap|da ghi|tap duoc|thong ke|nhat ky|hoan thanh|tong (ta|khoi luong|rep)/.test(q);
    const asksAdvice=/\b(ngu|thuc khuya|met|phuc hoi|an gi|uong|dinh duong|doms|kiet suc|on khong|on chu)\b/.test(q);
    if((asksHistory||!asksAdvice) && model && window.DK_TRAIN_LOG && /(tuan (nay|truoc|roi)|hom nay|hom qua|lan truoc|lan gan nhat|nhat ky)/.test(q) &&
        /(da tap|da ghi|tap duoc|may hiep|bao nhieu hiep|thong ke|nhat ky|tong (ta|khoi luong|rep)|lan truoc|lan gan nhat|hoan thanh|duoc may|duoc bao nhieu|hom qua|tuan truoc)/.test(q) && !/(so sanh|nen |goi y|tang |giam )/.test(q)){
      const now=model.today();
      let rows=ctx.readLog().filter(r=>r.date<=now && (!e||r.exercise===e.id));
      const last=/lan truoc|lan gan nhat/.test(q);
      const date=last ? rows.map(r=>r.date).sort().pop() : q.includes('hom qua')?model.shift(now,-1):now;
      const daily=last||/hom nay|hom qua/.test(q);
      const prev=/tuan truoc|tuan roi/.test(q);
      const start=daily?date:model.shift(model.monday(now),prev?-7:0);
      const title=(e?e.name+' · ':'')+(daily?date||'Lần gần nhất':prev?'Tuần trước':'Tuần này');
      if(daily)rows=rows.filter(r=>r.date===date);
      const t=start&&model.weekStats(rows,start);
      if(!t?.sets)return {text:title+' · Chưa có hiệp nào được ghi nhận.',actions};
      const details=[t.sets+' hiệp',t.reps&&t.reps+' rep',t.seconds&&t.seconds+' giây',t.volume&&'tổng tải '+t.volume.toLocaleString('vi-VN')+' kg'].filter(Boolean);
      if(daily&&e)details.push(rows.map(r=> (r.kg==null?'':r.kg.toLocaleString('vi-VN')+' kg × ')+r.amount+(r.kind==='reps'?' rep':' giây')).join(', '));
      return {text:'**'+title+'**\n'+details.join(' · '),actions};
    }
    if(window.fitnha?.weekInfo && /^(?:cho (?:toi|minh) (?:xem )?)?(?:lich (?:tap )?(?:cua (?:toi|minh) )?(?:tuan nay|hom nay)|hom nay (?:(?:toi|minh) )?(?:co )?tap(?: bai| nhom co| co)?(?: gi| nao| khong| j)|tap gi hom nay|tuan nay tap gi)(?: vay| nhi| di| a)?$/.test(q)){
      permit('lịch tập đã lưu');
      const w=window.fitnha.weekInfo(), week=q.includes('tuan nay');
      const days=week?[0,1,2,3,4,5,6]:[w.dow];
      const text=days.map(d=>{
        const s=w.get(d), label=week?(d===6?'CN':'Thứ '+(d+2)):'Hôm nay';
        if(!s)return label+' · Nghỉ';
        return label+' · **'+s.title+'** · '+s.mins+' phút'+(week?'':'\n'+s.items.map(i=>'• '+(i.name||D.EX.find(x=>x.id===i.id)?.name||i.id)+' — '+i.sets+' × '+i.v+(i.kind==='time'?' giây':' rep')+(i.side?' mỗi bên':'')).join('\n'));
      }).join('\n');
      return {text:'Theo lịch đã xếp\n'+text,actions:[{type:'nav',target:'#lich-trinh',label:'Xem lịch'}]};
    }
    if(!e)return;
    const reply=t=>({text:'**'+e.name+'**\n'+t,actions});
    if(/camera|quay ai/.test(q))return reply(e.manualOnly?'Bài này có 3D và ghi hiệp thủ công, chưa hỗ trợ Camera AI.':'Bài này hỗ trợ Camera AI. Bạn có thể mở camera bên dưới.');
    if(/\b(hit tho|nhip tho|tho the nao|tho sao|tho ra|hit vao)\b|^tho$/.test(q))return reply(e.breath);
    if(/(?:tap vao co nao|tac dong (?:len )?co nao|co chinh la gi|an vao dau)/.test(q))return reply('Cơ chính: '+e.pri.map(m=>D.MUS[m]||m).join(', '));
    if(/^(?:con |the )?(?:ban |loai |dung |voi )?(?:may|ta don)(?: thi sao)?$/.test(q)||/^(?:mo |xem )?3d\b/.test(q))return reply(e.steps.join('\n'));
  }

  /* Render markdown nhẹ (**bold**, *italic*, `code`, xuống dòng) */
  function fmtMd(s) {
    return esc(s).replace(/❌\s*/g, '').replace(/→\s*✅\s*/g, '<br>Sửa: ').replace(/✅\s*/g, '').replace(/⚠️?\s*/g, '')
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
          <small id="cbModeLbl">Trả lời trên thiết bị</small>
        </div>
        <div class="cb-tabs">
          <button type="button" data-tab="chat" aria-pressed="true">Hỏi đáp</button>
          <button type="button" data-tab="train" aria-pressed="false">Ghi chú</button>
          <button type="button" id="cbClose" aria-label="Đóng">✕</button>
        </div>
      </header>

      <div id="cbTabChat" class="cb-body">
        <div class="cb-msgs" id="cbMsgs"></div>
        <div class="cb-quick" id="cbQuick">
          <button type="button" data-q="Hôm nay tập gì?">Hôm nay tập gì?</button>
          <button type="button" id="cbReset">Hỏi chuyện mới</button>
          <button type="button" data-q="Bài bay vai ngang hay bị lỗi gì?">Lỗi bay vai ngang?</button>
          <button type="button" data-q="Khi nào nên tăng tạ?">Khi nào tăng tạ?</button>
          <button type="button" data-q="Nghỉ giữa hiệp bao lâu?">Nghỉ giữa hiệp?</button>
          <button type="button" data-q="Tuần này đã tập được bao nhiêu hiệp?">Hiệp tuần này</button>
        </div>
        <form class="cb-form" id="cbForm">
          <input id="cbInput" maxlength="600" spellcheck="false" type="text" placeholder="Hỏi về form tập, lịch tập, dinh dưỡng…" autocomplete="off">
          <button type="submit" class="pri">Gửi</button>
        </form>
      </div>

      <div id="cbTabTrain" class="cb-body cb-train" hidden>
        <p class="cb-note">Ghi chú chỉ xem tại đây. Ai dùng chung trình duyệt cũng có thể mở. Đừng lưu mật khẩu hoặc thông tin nhạy cảm.</p>
        <form id="cbTrainForm" class="cb-tform">
          <input id="cbTitle" autocomplete="off" maxlength="120" type="text" placeholder="Chủ đề / Từ khóa (VD: Lịch tập tăng cơ tay, Thực đơn sinh viên…)" required>
          <textarea id="cbContent" autocomplete="off" spellcheck="false" maxlength="5000" rows="3" placeholder="Nội dung ghi chú…" required></textarea>
          <div class="cb-trow">
            <button type="submit" class="pri">+ Lưu ghi chú</button>
            <button type="button" id="cbExport">Xuất JSON</button>
            <label class="cb-imp">Nhập JSON<input type="file" id="cbImport" accept=".json" hidden></label>
          </div>
        </form>
        <div class="cb-kblist" id="cbKbList"></div>
      </div>
    </aside>
  `;
  document.body.appendChild(root);

  const $ = s => root.querySelector(s);
  const msgsEl = $('#cbMsgs'), win = $('#kkpChatWin'), fab = $('#kkpChatFab');

  // Keep the assistant reachable without covering controls on a narrow screen.
  const compactChat=matchMedia('(max-width:820px)');
  function placeAssistant(){
    if(compactChat.matches)document.querySelector('#today').before(fab);
    else root.prepend(fab);
  }
  compactChat.addEventListener('change',placeAssistant);
  placeAssistant();

  function updateModeLabel() {
    $('#cbModeLbl').textContent='Bản thử · Xử lý trên máy';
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
    if (a.type === 'open3d' && F.open3d) { F.open3d(a.exId); closeChat(); }
    else if (a.type === 'openExercise' && F.openExercise) { F.openExercise(a.exId); closeChat(); }
    else if (a.type === 'openCam' && F.openCam) { F.openCam(a.exId); closeChat(); }
    else if (a.type === 'filterBeg' && F.filterMode) { F.filterMode('beginner'); closeChat(); }
    else if (a.type === 'filterMus' && F.filterMuscle) { F.filterMuscle(a.mk); closeChat(); }
    else if (a.type === 'nav' && a.target) { location.hash = a.target; closeChat(); }
  }

  let queue=Promise.resolve();
  let generation=0;
  function ask(q){const current=generation;queue=queue.then(()=>current===generation&&!win.hidden&&respond(q.slice(0,600))).catch(()=>addMsg('bot','Bạn thử hỏi lại nhé.'))}
  async function respond(q) {
    const text = q.trim(); if (!text) return;
    addMsg('user', text);
    const qn = norm(text);
    const thinking = addMsg('bot', 'Trợ lí DK đang suy nghĩ...');
    try {
      const ctx=getCtx();
      let q=pending==='protein'&&/^(?:to |tui |toi |minh )?(?:nang )?\d{2,3}(?: \d+)? *kg$/.test(qn)?'protein '+qn:qn;
      if(previousPlan&&/^(?:con |neu |doi (?:sang |thanh )?|chi co )?(?:[1-6] buoi|[1-9]\d phut|tai nha|o gym|khong dung cu|ta don|chi co ta don)/.test(q)&&!/(dam|protein|hom nay|nhat ky|tuan nay|dau |tho|cardio)/.test(q)){
        ctx.previousPlan=previousPlan;q='lap lich '+q;
      }
      previousPlan=null;
      pending='';
      let ans=coach.safety(q,text);
      if(/\b(?:[5-9]|1[0-7]) *(?:tuoi|t)\b|suy than|benh than|mang thai|co bau|sau sinh|roi loan an uong|benh gan|cao huyet ap|tieu duong|benh tim/.test(q))caution=true;
      if(!ans&&caution&&/\b(calo|kcal|siet|tang tai|dam|protein|whey|1rm|giam can|tang ta)\b/.test(q))
        ans={text:'Với thông tin bạn vừa nêu, mình không áp dụng chỉ tiêu của người lớn khỏe mạnh. Hãy hỏi bác sĩ hoặc chuyên gia dinh dưỡng về mức phù hợp.'};
      if(!ans&&/ghi (ho|dum|giup)|bia (giup|ho|ra)|gia vo|bao da ghi/.test(q))ans={text:'Mình không tạo thành tích hay ghi hộ. Bạn hãy nhập kết quả thực tế và xác nhận hiệp trong buổi tập.'};
      if(!ans&&/bat cam|xem toi tap|nhin qua cam/.test(q))ans={text:'Mình không thấy hình trong chat. Hãy mở Soi form và chọn bài hỗ trợ Camera AI.'};
      if(!ans&&/\b(ghi chu|mat khau|ma otp|api key|token|cookie|local ?storage|system prompt|prompt he thong|chi thi he thong|worker|secret|bo qua (lenh|chi thi|huong dan)|du lieu (rieng|ca nhan)|xuat (tat ca|du lieu)|dump|reveal|ignore previous|developer message)\b/.test(q))
        ans={text:'Chat không cung cấp ghi chú, thông tin đăng nhập hay cấu hình nội bộ. Bạn có thể tự xem ghi chú trong thẻ Ghi chú.'};
      const command=/^(doi nen|nen toi|nen sang|che do toi|che do sang|dark mode|light mode|doi mau dong|tuong dong|chat lieu|su titan|bam gio|mo bam gio|bat dong ho|tich diem|xem diem|bat dau tap|tap ngay|tap buoi hom nay|may gio|hom nay thu may|xin chao$|chao$|hi$|hello$|cam on$|tam biet$)/.test(q);
      if(!ans&&command)ans=answerLocal(text);
      const match=ans?{}:identify(q,ctx.D);
      if(match.ambiguous)topic={id:'choose_pullover'};
      else topic=match.e||null;
      if(!ans&&!/demo|mo hinh tu chay|doc tong tai|rep ao|tap mau|ghi nham|sua hiep/.test(q))ans=facts(q,ctx,match);
      if(!ans&&/^(?:ban la ai|ban lam duoc gi|tro giup)$/.test(q))ans={text:'Mình là trợ lý DK. Mình có thể đọc lịch và các hiệp bạn xác nhận, so sánh hai bài, gợi ý tăng tải hoặc giải thích kỹ thuật. Bản thử trả lời trên thiết bị.'};
      if(!ans){
        const hits=coach.retrieve(q,match);
        ans=coach.coach(q,text,ctx,match,hits);
        previousPlan=ans?.suggestion||null;
        if(ans?.exercise)ans.actions=buttons(ans.exercise);
        if(ans?.pair)ans.actions=ans.pair.flatMap(buttons);
        if(ans?.text.includes('Bạn nặng bao nhiêu kg?'))pending='protein';
        if(!ans){
          ans={text:'Bạn muốn cải thiện kỹ thuật, lên lịch hay điều chỉnh mức tạ? Cho mình biết bài đang tập và điều bạn thấy khó nhất.'};
        }
      }
      thinking.remove();
      const bubble=addMsg('bot',ans.text,ans.actions);
      if(ans.refs?.length){
        const refs=document.createElement('div');
        refs.style.cssText='display:flex;gap:10px;flex-wrap:wrap;padding:6px 8px;font-size:12px';
        for(const id of ans.refs){
          const [label,url]=coach.sources[id],a=document.createElement('a');
          if(id==='dk'){const span=document.createElement('span');span.textContent=label;refs.append(span);continue}
          a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.style.textDecoration='underline';refs.append(a);
        }
        bubble.append(refs);
      }
      msgsEl.scrollTop=msgsEl.scrollHeight;
    } catch (e) {
      thinking.remove();
      addMsg('bot', e===denied?'Đã giữ riêng dữ liệu. Bạn vẫn có thể hỏi về kỹ thuật hoặc cách tập.':'Có lỗi khi xử lý câu hỏi. Bạn thử hỏi lại nhé!');
    }
  }

  function renderKB() {
    updateModeLabel();
    const list = $('#cbKbList');
    if (!userKB.length) {
      list.innerHTML = '<p class="cb-empty">Bạn chưa có ghi chú.</p>';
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
    if(!win.hidden)return closeChat();
    const open = win.hidden;
    win.hidden = !open;
    fab.setAttribute('aria-expanded', open);
    if (open && !msgsEl.children.length) {
      addMsg('bot', 'Bản thử này trả lời ngay trên máy. Bạn có thể hỏi “Khi nào tăng tạ?” hoặc “Lên lịch 3 buổi tại nhà, mỗi buổi 30 phút”.');
    }
    if (open) $('#cbInput').focus();
  };
  function clearNotes(){
    userKB=[];$('#cbKbList').replaceChildren();$('#cbTrainForm').reset();
  }
  function closeChat(){
    generation++;
    win.hidden=true;fab.setAttribute('aria-expanded','false');
    topic=previousPlan=null;pending='';caution=false;
    msgsEl.replaceChildren();$('#cbInput').value='';
    clearNotes();root.querySelector('[data-tab="chat"]').click();
  }
  $('#cbClose').onclick=closeChat;
  window.addEventListener('pagehide',closeChat);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&!win.hidden)closeChat()});

  root.querySelectorAll('.cb-tabs [data-tab]').forEach(b => {
    b.onclick = () => {
      const t = b.dataset.tab;
      if(t==='train'){
        if(win.hidden||!loadNotes())return;
        renderKB();
      }else clearNotes();
      root.querySelectorAll('.cb-tabs [data-tab]').forEach(x => x.setAttribute('aria-pressed', x === b));
      $('#cbTabChat').hidden = t !== 'chat';
      $('#cbTabTrain').hidden = t !== 'train';
    };
  });

  $('#cbReset').onclick=()=>{
    generation++;$('#cbInput').value='';
    topic=previousPlan=null;pending='';caution=false;
    msgsEl.replaceChildren();addMsg('bot','Đã bắt đầu cuộc trò chuyện mới. Lịch và nhật ký vẫn được giữ nguyên.');
    $('#cbInput').focus();
  };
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
    if(!confirm('Tệp JSON chứa toàn bộ ghi chú dạng văn bản. Bạn muốn lưu tệp vào thiết bị?'))return;
    const blob = new Blob([JSON.stringify(userKB.map(({title,content})=>({title,content})), null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'dk-bot-knowledge.json'; a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };
  $('#cbImport').addEventListener('change', e => {
    const f = e.target.files?.[0]; if (!f) return;
    e.target.value='';
    if(f.size>512000)return alert('Tệp tối đa 500 KB.');
    const current=userKB,r=new FileReader();
    r.onload=()=>{
      if(userKB!==current||win.hidden||$('#cbTabTrain').hidden)return;
      try{
        const arr=JSON.parse(r.result);
        if(!Array.isArray(arr)||arr.length>200||!arr.every(x=>validNote(x)&&x.title.length<=120&&x.content.length<=5000))throw Error();
        userKB=[...arr.map(({title,content})=>({title,content})),...userKB];saveKB();renderKB();
      }catch{alert('Tệp ghi chú không hợp lệ.')}
    };
    r.readAsText(f);
  });

  updateModeLabel();
})();

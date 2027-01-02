/* ============================================================
   NHÀ ĐỒNG SÁNG LẬP: sửa nội dung ở đây, không cần đụng file khác.
   - anh:       đường dẫn ảnh chân dung, ví dụ 'assets/images/khanh.jpg'
                (ảnh vuông, từ 600 × 600 px). Để trống thì hiện tên.
   - vaiTro:    chức danh hiện dưới tên và trên vành huy hiệu.
   - gioiThieu: vài câu giới thiệu.
   - lienHe:    danh sách liên kết, ví dụ
                [{ nhan: 'Facebook', url: 'https://facebook.com/...' }]
   ============================================================ */
window.DK_FOUNDERS = [
  {
    ten: 'Trương Ngọc Vĩnh Khang',
    goi: 'Khang',
    vaiTro: 'Trưởng nhóm · Đồng sáng lập',
    anh: '',
    gioiThieu: 'Phụ trách Mô hình 3D, Camera AI, Chatbot và nền tảng website DK Fitness (THPT Nguyễn Đình Chiểu, TP Huế).',
    lienHe: []
  },
  {
    ten: 'Phạm Trần Quốc Khánh',
    goi: 'Khánh',
    vaiTro: 'Đồng sáng lập',
    anh: '',
    gioiThieu: 'Phụ trách Lịch tập, Dinh dưỡng, nội dung bài tập và giao diện DK Fitness (THPT Nguyễn Đình Chiểu, TP Huế).',
    lienHe: []
  }
];

(() => {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const F = window.DK_FOUNDERS.slice(0, 2), K = window.DKPattern; if (!K) return;
  const plate = p => K.namePlate({ name: esc(p.ten), role: esc(p.vaiTro), short: esc(p.goi), photo: esc(p.anh) });
  const links = p => (p.lienHe || []).filter(l => /^(https?:|mailto:|tel:)/i.test(l.url || '')).map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.nhan)}</a>`).join('');
  const el = document.getElementById('fdBar');
  if (el) el.innerHTML = '<i class="fd-shaft" aria-hidden="true"></i>' + F.map(p => `<article><div class="fd-plate">${plate(p)}</div><h3>${esc(p.ten)}</h3><p class="fd-role">${esc(p.vaiTro)}</p>${p.gioiThieu ? `<p>${esc(p.gioiThieu)}</p>` : ''}${links(p) ? `<p class="fd-links">${links(p)}</p>` : ''}</article>`).join('');
  document.querySelectorAll('[data-founder-mini]').forEach(m => { m.innerHTML = F.map(p => `<a href="#sang-lap" class="hf-p"><span class="fd-plate">${plate(p)}</span><span class="hf-n"><strong>${esc(p.ten)}</strong><small>${esc(p.vaiTro)}</small></span></a>`).join(''); });
})();

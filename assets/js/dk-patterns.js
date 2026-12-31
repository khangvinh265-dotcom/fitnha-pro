/* DK Fitness — Hoa văn khắc nét: các vành đồng tâm của trống đồng Đông Sơn, vẽ lại bằng động tác gym
   với nét mảnh như mặt đồng hồ. Mọi họa tiết là vector do mã sinh ra, đổi màu bằng currentColor. */
(() => {
  const f = v => (+v).toFixed(1).replace(/\.0$/, '');
  const mir = s => `${s}<g transform="matrix(-1 0 0 1 64 0)">${s}</g>`;
  const S = (d, w = 5) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="butt"/>`;
  const P = d => `<path d="${d}" fill="currentColor"/>`;
  const C = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor"/>`;
  const R = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="currentColor"/>`;

  /* Hình người tập, khung 64 × 64, chân chạm đáy y = 62 */
  const FIG = {
    squat: { ex: 'barbell_squat', n: 'Squat tạ đòn', s:
      C(32, 13, 5.4) + R(1, 20.4, 62, 2.6) +
      mir(R(3, 11, 4.2, 21.5) + R(8.6, 14.5, 3, 14.5) + S('M23 26 L15.5 32 L19 22', 3.8) + P('M32.4 24 L20.5 24 L26 42 L32.4 42 Z') + S('M29.5 41 L12.5 43.5 L17.5 60', 6.2) + P('M20.8 58 L20.8 62 L9.5 62 L13 58 Z')) },
    press: { ex: 'ohp', n: 'Đẩy tạ qua đầu', s:
      C(32, 20, 5.2) + R(1, 5.6, 62, 2.6) +
      mir(R(3, -3, 4.2, 20) + R(8.6, .3, 3, 13.4) + S('M23.5 29.5 L16.5 20 L21 7', 4.2) + P('M32.4 27.5 L20.5 27.5 L26.5 44 L32.4 44 Z') + S('M29.6 43 L23.5 53 L21 60', 6) + P('M24 58 L24 62 L13.5 62 L17 58 Z')) },
    pullup: { ex: 'pullup', n: 'Kéo xà đơn', s:
      R(0, 5, 64, 3) + mir(R(1.5, 1, 3, 11) + S('M22 23.5 L12.5 18.5 L16 6', 4.4) + P('M32.4 21.5 L19.5 21.5 L27 42 L32.4 42 Z')) + C(32, 14.5, 5.2) +
      S('M29.4 41 L25.5 51 L30 61.5', 5.4) + S('M34.6 41 L38.5 51 L34 61.5', 5.4) },
    deadlift: { ex: 'deadlift', n: 'Deadlift', s:
      `<circle cx="20" cy="49" r="11.4" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="20" cy="49" r="6.8" fill="none" stroke="currentColor" stroke-width="1.6"/>` + C(20, 49, 2.6) +
      C(19.5, 13.5, 5.2) + P('M20 22 L28 15.5 L48 25 L54 33 L50 41 L43 38 Z') + S('M25 21 L20.5 47', 4) + S('M50 35 L36.5 42.5 L43.5 60', 6.6) + P('M40.3 58 L40.3 62 L52 62 L47 58 Z') },
    pushup: { ex: 'pushup', n: 'Hít đất', s:
      C(9, 32.5, 5.2) + P('M14.5 34 L22 33 L43 42.5 L60 53.5 L57.5 59 L40 51 L20 46 Z') + S('M20 41 L15 50 L20.5 61', 4.4) + S('M27 44 L27 53 L30 61', 3.6) + P('M55 55 L61 54 L61.5 62 L57.5 62 Z') + R(4, 61, 58, 1.6) },
    handstand: { ex: 'pike_pushup', n: 'Trồng chuối (Vai)', s:
      C(32, 49.5, 5.2) + mir(S('M23 40 L20.5 51 L20.5 61', 4.4) + R(15, 59, 9, 3)) + P('M20.5 42.5 L43.5 42.5 L37 24 L27 24 Z') + S('M30 25.5 L25 13 L14 4', 5.8) + S('M34 25.5 L38.5 12 L36.5 -1', 5.8) },
    lever: { ex: 'hanging_leg_raise', n: 'Treo xà nâng chân', s:
      R(2, 3, 34, 3.4) + S('M18.5 28 L17.6 5', 5) + C(26, 17.2, 5.1) + P('M12.5 25 L24.5 24 L26.5 34 L23.5 50 L13.5 50 Z') + S('M17 46.4 L38 44.5 L60 41', 7) + P('M56 36.5 L61.5 35.6 L63.5 47 L58.2 47.6 Z') }
  };
  const KB = `<path d="M23 26 C20 8 44 8 41 26" fill="none" stroke="currentColor" stroke-width="5.4"/><path d="M22 25 H42 C53 33 55 50 45 60 H19 C9 50 11 33 22 25 Z" fill="currentColor"/>`;
  const DB = R(20, 28.6, 24, 6.8) + mir(R(12.5, 16, 7, 32) + R(6, 21, 5, 22) + R(2, 27.5, 3, 9));

  const use = (inner, x, y, s, rot = 0) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${s}) translate(-32 -32)">${inner}</g>`;
  const pol = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
  const TAU = Math.PI * 2;
  const circ = (r, w, extra = '') => `<circle r="${f(r)}" fill="none" stroke="currentColor" stroke-width="${w}"${extra}/>`;

  /* Vành răng cưa */
  function saw(r0, r1, n, solid = true) {
    let d = ''; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, m = (a + b) / 2, p = pol(r0, a), q = pol(r1, m), s = pol(r0, b); d += `M${f(p[0])} ${f(p[1])} L${f(q[0])} ${f(q[1])} L${f(s[0])} ${f(s[1])}${solid ? 'Z' : ''} `; }
    return `<path d="${d}" fill="${solid ? 'currentColor' : 'none'}"${solid ? '' : ' stroke="currentColor" stroke-width="1.2" stroke-linejoin="miter"'}/>`;
  }
  /* Vành vòng tròn tiếp tuyến: mỗi vòng là một bánh tạ nhìn trực diện, nối nhau bằng thanh đòn */
  function plates(r,n,s,w=1.2) {
    // A single stroke and fill path replace three SVG nodes per weight.
    const disc=(x,y,radius)=>`M${f(x-radius)} ${f(y)}a${f(radius)} ${f(radius)} 0 1 0 ${f(2*radius)} 0a${f(radius)} ${f(radius)} 0 1 0 ${f(-2*radius)} 0Z`;
    let lines='',dots='';
    for(let i=0;i<n;i++){
      const a=i/n*TAU,b=(i+1)/n*TAU,[x,y]=pol(r,a);
      lines+=disc(x,y,s)+'M'+pol(r+s*.72,a+s*.8/r).map(f).join(' ')+'L'+pol(r-s*.72,b-s*.8/r).map(f).join(' ');
      dots+=disc(x,y,s*.3);
    }
    return `<path d="${lines}" stroke="currentColor" fill="none" stroke-width="${w}"/><path d="${dots}" fill="currentColor"/>`;
  }
  function ladder(r0, r1, n, w = 2.4) { let d = ''; for (let i = 0; i < n; i++) { const a = i / n * TAU, p = pol(r0, a), q = pol(r1, a); d += `M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}`; } return `<path d="${d}" stroke="currentColor" stroke-width="${w}" fill="none"/>`; }
  /* Vành người tập, đầu hướng ra ngoài */
  function figures(r, reps, s) {
    const keys = Object.keys(FIG), n = keys.length * reps; let o = '';
    for (let i = 0; i < n; i++) { const a = i / n * TAU - Math.PI / 2, p = pol(r, a); o += use(FIG[keys[i % keys.length]].s, p[0], p[1], s, a * 180 / Math.PI + 90); }
    return o;
  }
  /* Vành khắc phút: vạch dài mỗi 5 vạch */
  function minutes(r0, r1, n, w = 1.2) { const k = (r1 - r0) * .45; let d = ''; for (let i = 0; i < n; i++) { const a = i / n * TAU - Math.PI / 2, p = pol(i % 5 ? r0 + k : r0, a), q = pol(r1, a); d += `M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}`; } return `<path d="${d}" stroke="currentColor" stroke-width="${w}" fill="none"/>`; }

  let uid = 0;
  /* Chữ khắc chạy theo vành: top cong trên, bot cong dưới */
  function lettering(top, bot, r, size) {
    const u = 'dkp' + (++uid), r2 = r + size * .72;
    return `<defs><path id="${u}t" d="M${-r} 0 A${r} ${r} 0 0 1 ${r} 0"/><path id="${u}b" d="M${-r2} 0 A${r2} ${r2} 0 0 0 ${r2} 0"/></defs><g class="dk-cast" font-size="${size}" fill="currentColor" text-anchor="middle"><text><textPath href="#${u}t" startOffset="50%">${top}</textPath></text><text><textPath href="#${u}b" startOffset="50%">${bot}</textPath></text></g>`;
  }
  const spin = (cls, s) => `<g class="dk-spin ${cls}">${s}</g>`;

  /* Vành hào quang sau nhân vật: để trống phần giữa */
  const engrave = () => `<svg viewBox="-500 -500 1000 1000" aria-hidden="true">${circ(498, 1.2)}${minutes(474, 492, 300)}${circ(468, 1.2)}${spin('a', figures(424, 4, .98))}${circ(382, 1.2)}${spin('b', plates(364, 60, 9))}${circ(346, 1.2)}${saw(322, 340, 132, false)}${circ(316, 1.2)}</svg>`;

  /* Mặt huy hiệu cấp độ: vành phút sáng đỏ theo điểm (0..1), lõi chứa bức tượng */
  function profilePlate({ p = 0, top = 'DK FITNESS', bot = '', core = '' }) {
    const n = 120, lit = Math.round(p * n); let on = '', off = '';
    for (let i = 0; i < n; i++) { const a = i / n * TAU - Math.PI / 2, u = pol(i % 10 ? 230 : 224, a), v = pol(246, a), d = `M${f(u[0])} ${f(u[1])}L${f(v[0])} ${f(v[1])}`; if (i < lit) on += d; else off += d; }
    const u = 'dkc' + (++uid);
    return `<svg class="dk-plate" viewBox="-404 -404 808 808" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><clipPath id="${u}"><circle r="212"/></clipPath></defs><circle r="402" class="dk-disc"/>${circ(400, 1.6)}${lettering(top, bot, 360, 25)}${circ(342, 1.4)}${spin('a', figures(299, 3, 1.02))}${circ(256, 1.4)}<path d="${off}" class="dim" stroke-width="2.4"/><path d="${on}" class="lit" stroke-width="4.4"/><g clip-path="url(#${u})">${core}</g>${circ(214, 1.4)}</svg>`;
  }
  /* Mặt huy hiệu mang tên người */
  function namePlate({ name, role, short, photo = '' }) {
    const u = 'dkn' + (++uid), fs = Math.min(112, 330 / ([...short].length * .52));
    const core = photo
      ? `<defs><clipPath id="${u}"><circle r="212"/></clipPath></defs><image href="${photo}" x="-212" y="-212" width="424" height="424" preserveAspectRatio="xMidYMid slice" clip-path="url(#${u})"/>`
      : `<text class="dk-name" text-anchor="middle" y="${f(fs * .33)}" font-size="${f(fs)}" fill="currentColor">${short}</text>`;
    return `<svg class="dk-plate" viewBox="-404 -404 808 808" role="img" aria-label="${name}, ${role}"><circle r="402" class="dk-disc"/>${circ(400, 1.6)}${lettering(name.toUpperCase(), role.toUpperCase(), 360, 25)}${circ(342, 1.4)}${spin('a', figures(299, 3, 1.02))}${circ(256, 1.4)}${spin('b', plates(235, 40, 8.5, 1.4))}${circ(214, 1.4)}${core}</svg>`;
  }
  /* Mặt sau thẻ lật */
  const card = () => `<svg viewBox="-400 -400 800 800" aria-hidden="true">${circ(396, 1.4)}${minutes(376, 392, 240)}${circ(370, 1.4)}${spin('a', figures(322, 3, 1.16))}${circ(274, 1.4)}${spin('b', plates(252, 36, 11, 1.4))}${circ(230, 1.4)}${saw(200, 222, 72, false)}${circ(194, 1.4)}</svg>`;

  window.DKPattern = { FIG, KB, DB, engrave, card, profilePlate, namePlate };

  /* Đường diềm người tập ở chân trang (dùng làm mask trong CSS) */
  const uri = svg => `url("data:image/svg+xml,${encodeURIComponent(svg.replace(/currentColor/g, '#000'))}")`;
  const keys = Object.keys(FIG); let fr = '';
  keys.forEach((k, i) => { fr += `<g transform="translate(${i * 150 + 6} 6)">${FIG[k].s}</g><g transform="translate(${i * 150 + 97} 35) scale(.4)">${i % 2 ? KB : DB}</g>`; });
  const root = document.documentElement.style;
  root.setProperty('--frieze', uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${keys.length * 150} 76" width="${keys.length * 150}" height="76">${fr}</svg>`));
  const visible=new Set();
  const animated=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf=0,pattern;
  function spinVisible(){
    raf=0;
    const angle=(scrollY*.03).toFixed(2)+'deg';
    visible.forEach(el=>el.style.setProperty('--spin',angle));
  }
  function showPattern(el){
    if(el.hasAttribute('data-engrave')&&!el.firstElementChild)el.innerHTML=pattern ||= engrave();
  }
  const rings=document.querySelectorAll('[data-engrave],.medal,.fd-plate,#deck');
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries){
        if(isIntersecting){showPattern(target);visible.add(target)}
        else visible.delete(target);
      }
      if(animated&&visible.size&&!raf)raf=requestAnimationFrame(spinVisible);
    },{rootMargin:'100px'});
    rings.forEach(el=>io.observe(el));
  }else rings.forEach(showPattern);
  if(animated)addEventListener('scroll',()=>{
    if(visible.size&&!raf)raf=requestAnimationFrame(spinVisible);
  },{passive:true});

  /* Trang chủ: chọn bài mẫu ở hero, và ảnh xem trước của sáu khu vực */
  const swap = (imgs, i) => imgs.forEach((im,k)=>{
    if(k===i&&im.dataset.src){im.src=im.dataset.src;delete im.dataset.src}
    im.classList.toggle('on',k===i);
  });
  const hero = document.querySelector('.hero');
  if (hero) {
    const tabs = [...hero.querySelectorAll('.hero-tab')], imgs = [...hero.querySelectorAll('.hero-stage img')], open = hero.querySelector('.hero-open');
    const pick = i => { tabs.forEach((t, k) => t.setAttribute('aria-pressed', k === i)); swap(imgs, i); if (open) { open.dataset.dkEx = tabs[i].dataset.id; open.querySelector('span').textContent = tabs[i].querySelector('b').textContent; } };
    tabs.forEach((t, i) => t.addEventListener('click', () => pick(i)));
  }
  const areas = [...document.querySelectorAll('.ar')], pics = [...document.querySelectorAll('.ar-pic img')];
  areas.forEach((a, i) => ['pointerenter', 'focus'].forEach(ev => a.addEventListener(ev, () => { areas.forEach((x, k) => x.classList.toggle('cur', k === i)); swap(pics, i); })));

  /* Mở đúng bài trong thư viện (ưu tiên mở thẳng mô hình 3D) */
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('[data-dk-ex]'); if (!a || e.defaultPrevented) return; e.preventDefault(); e.stopPropagation(); if (window.fitnha && window.fitnha.open3d) window.fitnha.open3d(a.dataset.dkEx); else if (window.fitnha && window.fitnha.openExercise) window.fitnha.openExercise(a.dataset.dkEx); }, true);
})();

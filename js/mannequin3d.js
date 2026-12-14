/* FitNhà Pro — Mô hình AI 3D giải phẫu chi tiết, có dụng cụ tập (Calisthenics & Gym) và Raycaster bấm trực tiếp từng nhóm cơ */
window.createMannequin3D = function({ MUS, EXM }) {
  const $ = s => document.querySelector(s);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const R = Math.PI / 180;

  const api = { ok: false, onLoop: null, onView: null, onMuscleClick: null };
  const stage = $('#stage'), cv = $('#cv'), cueEl = $('#cue'), labs = $('#labs'), lines = $('#lines'), load = $('#load'), tipEl = $('#mTooltip');
  api.stage = stage;
  if (!window.THREE) {
    load.textContent = 'Không tải được thư viện 3D. Kiểm tra kết nối mạng rồi tải lại trang.';
    return api;
  }
  const T = THREE;
  let ren;
  try {
    ren = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    load.textContent = 'Trình duyệt chưa bật WebGL nên chưa hiển thị được mô hình 3D.';
    return api;
  }
  load.hidden = true;
  api.ok = true;
  ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  ren.shadowMap.enabled = true;
  ren.shadowMap.type = T.PCFSoftShadowMap;
  ren.toneMapping = T.ACESFilmicToneMapping;
  ren.toneMappingExposure = 1.08;

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(31, 1, 0.05, 60);

  /* Studio Lighting (3-point + Cyan AI Rim Light) */
  scene.add(new T.HemisphereLight(0xf5f8ff, 0x1b2b6b, 0.92));
  const key = new T.DirectionalLight(0xfffaf2, 1.25);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  const sc = key.shadow.camera;
  sc.left = -2.2; sc.right = 2.2; sc.top = 2.4; sc.bottom = -2.0; sc.near = 0.5; sc.far = 14;
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  scene.add(key, key.target);

  const rimL = new T.DirectionalLight(0x38bdf8, 0.78);
  rimL.position.set(-3.4, 2.8, -3.2);
  scene.add(rimL);

  const rimR = new T.DirectionalLight(0x818cf8, 0.48);
  rimR.position.set(3.2, 1.9, -2.5);
  scene.add(rimR);

  /* Sân khấu vòng radar & lưới sàn hiện đại */
  const floorGrp = new T.Group();
  scene.add(floorGrp);
  const floorM = new T.MeshStandardMaterial({ roughness: 0.85, metalness: 0.1 });
  const floor = new T.Mesh(new T.CircleGeometry(3.2, 72), floorM);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floorGrp.add(floor);

  const ring1 = new T.Mesh(new T.RingGeometry(1.15, 1.175, 120), new T.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.32 }));
  ring1.rotation.x = -Math.PI / 2; ring1.position.y = 0.004;
  floorGrp.add(ring1);

  const ring2 = new T.Mesh(new T.RingGeometry(1.58, 1.595, 120), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16 }));
  ring2.rotation.x = -Math.PI / 2; ring2.position.y = 0.004;
  floorGrp.add(ring2);

  const grid = new T.GridHelper(4.8, 16, 0x93c5fd, 0x60a5fa);
  grid.position.y = 0.003;
  grid.material.transparent = true;
  grid.material.opacity = 0.12;
  floorGrp.add(grid);

  /* Vật liệu AI Athlete cao cấp */
  const SPH = new T.SphereGeometry(1, 28, 20);
  const CYL = new T.CylinderGeometry(1, 1, 1, 20);
  const BOX = new T.BoxGeometry(1, 1, 1);

  const bodyMat = new T.MeshStandardMaterial({ color: 0xd9e0ec, roughness: 0.44, metalness: 0.12 });
  const jointMat = new T.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.38 });
  const suitMat = new T.MeshStandardMaterial({ color: 0x131726, roughness: 0.52, metalness: 0.22 });
  const accentMat = new T.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35, metalness: 0.4 });
  const visorMat = new T.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0ea5e9, emissiveIntensity: 0.85, roughness: 0.12, metalness: 0.85 });
  const chromeMat = new T.MeshStandardMaterial({ color: 0xdbe4f0, roughness: 0.2, metalness: 0.9 });
  const plateMat = new T.MeshStandardMaterial({ color: 0x181b26, roughness: 0.45, metalness: 0.45 });
  const plateRingMat = new T.MeshStandardMaterial({ color: 0xff4a2a, roughness: 0.4, metalness: 0.3 });
  const padMat = new T.MeshStandardMaterial({ color: 0x1e2438, roughness: 0.72, metalness: 0.08 });

  const mm = {};
  for (const k in MUS) {
    mm[k] = new T.MeshStandardMaterial({ color: 0xcbd4e3, roughness: 0.42, metalness: 0.15 });
  }

  const limb = (len, r1, r2) => {
    const p = [];
    for (let i = 0; i <= 6; i++) {
      const a = -Math.PI / 2 + (i / 6) * (Math.PI / 2);
      p.push(new T.Vector2(Math.max(1e-4, r2 * Math.cos(a)), -len + r2 * Math.sin(a)));
    }
    for (let i = 0; i <= 6; i++) {
      const a = (i / 6) * (Math.PI / 2);
      p.push(new T.Vector2(Math.max(1e-4, r1 * Math.cos(a)), r1 * Math.sin(a)));
    }
    return new T.LatheGeometry(p, 24);
  };

  const M = {}, mk = {}, mus = [], hitMeshes = [];
  const add = (par, geo, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => {
    const o = new T.Mesh(geo, m);
    o.position.set(x, y, z);
    o.scale.set(sx, sy, sz);
    o.castShadow = true;
    o.receiveShadow = true;
    par.add(o);
    return o;
  };
  const grp = (par, n, x, y, z) => {
    const g = new T.Group();
    g.position.set(x, y, z);
    par.add(g);
    M[n] = g;
    return g;
  };
  const mark = (par, n, x, y, z, r) => {
    const o = new T.Object3D();
    o.position.set(x, y, z);
    o.userData.r = r;
    par.add(o);
    mk[n] = o;
  };
  const mu = (par, k, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => {
    const o = add(par, SPH, mm[k], x, y, z, sx, sy, sz);
    o.rotation.set(rx, ry, rz);
    o.userData.muscleKey = k;
    mus.push({ k, o });
    hitMeshes.push(o);
    return o;
  };

  /* ==================== CẤU TRÚC GIẢI PHẪU CHI TIẾT ==================== */
  const H0 = 0.935;
  const root = new T.Group();
  root.rotation.order = 'YXZ';
  M.root = root;
  scene.add(root);

  // Hông & Quần tập thể thao ôm sát
  add(root, SPH, suitMat, 0, 0.03, 0, 0.158, 0.112, 0.108);
  add(root, CYL, accentMat, 0, 0.095, 0, 0.136, 0.022, 0.095); // Đai lưng thể thao
  for (const s of [1, -1]) {
    // Cơ mông điêu khắc (Gluteus Maximus + Medius)
    mu(root, 'glutes', s * 0.068, -0.012, -0.066, 0.076, 0.086, 0.062, 0.08, 0, -s * 0.08);
    mu(root, 'glutes', s * 0.105, 0.035, -0.025, 0.044, 0.058, 0.052, 0, 0, s * 0.15);
  }
  mark(root, 'pelvis', 0, 0.03, 0, 0.105);

  const SIDES = [['l', 1], ['r', -1]];
  for (const [L, s] of SIDES) {
    const hip = grp(root, L + 'Hip', s * 0.094, 0, 0);
    add(hip, limb(0.43, 0.084, 0.056), bodyMat);
    add(hip, limb(0.11, 0.091, 0.082), suitMat); // Ống quần compression
    // Đùi trước 2 bó (Rectus Femoris + Vastus Lateralis)
    mu(hip, 'quads', 0, -0.22, 0.044, 0.056, 0.155, 0.046);
    mu(hip, 'quads', s * 0.042, -0.24, 0.018, 0.042, 0.142, 0.044, 0, 0, -s * 0.08);
    // Đùi sau 2 bó (Hamstrings)
    mu(hip, 'hams', s * 0.012, -0.23, -0.042, 0.058, 0.152, 0.046);

    const kn = grp(hip, L + 'Knee', 0, -0.43, 0);
    add(kn, SPH, jointMat, 0, 0, 0.008, 0.054, 0.056, 0.052); // Xương bánh chè
    mark(kn, L + 'Knee', 0, -0.01, 0.015, 0.055);
    add(kn, limb(0.42, 0.056, 0.036), bodyMat);
    // Bắp chân 2 đầu hình kim cương (Gastrocnemius)
    mu(kn, 'calves', -s * 0.016, -0.125, -0.032, 0.036, 0.105, 0.042, 0, 0, s * 0.08);
    mu(kn, 'calves', s * 0.022, -0.135, -0.028, 0.036, 0.115, 0.042, 0, 0, -s * 0.08);

    const an = grp(kn, L + 'Ank', 0, -0.42, 0);
    add(an, SPH, jointMat, 0, 0, 0, 0.038, 0.038, 0.038);
    mark(an, L + 'AnkP', 0, 0, 0, 0.04);
    // Giày thể thao 2 tông màu
    const ft = add(an, limb(0.195, 0.039, 0.029), suitMat, 0, -0.036, -0.042);
    ft.rotation.x = -88.5 * R;
    add(an, BOX, accentMat, 0, -0.062, 0.045, 0.072, 0.016, 0.21); // Đế giày
    mark(an, L + 'Heel', 0, -0.04, -0.045, 0.036);
    mark(an, L + 'Toe', 0, -0.045, 0.145, 0.027);
  }

  // Eo & Cơ bụng 6 múi điêu khắc + Bụng chéo + Lưng dưới
  const spn = grp(root, 'spine', 0, 0.1, 0);
  add(spn, SPH, bodyMat, 0, 0.1, 0.002, 0.122, 0.138, 0.088);
  // 6 múi bụng rõ nét (3 hàng x 2 cột)
  for (let row = 0; row < 3; row++) {
    for (const s of [1, -1]) {
      mu(spn, 'abs', s * 0.032, 0.155 - row * 0.052, 0.072 - row * 0.003, 0.030, 0.025, 0.022);
    }
  }
  for (const s of [1, -1]) {
    mu(spn, 'obliques', s * 0.098, 0.095, 0.022, 0.036, 0.095, 0.056, 0, 0, -s * 0.08);
    mu(spn, 'lowback', s * 0.038, 0.085, -0.068, 0.034, 0.105, 0.034);
  }
  mark(spn, 'abd', 0, 0.1, 0.005, 0.092);

  // Lồng ngực, Ngực (Pecs), Lưng Xô (Lats) & Cầu vai (Traps)
  const ch = grp(spn, 'chest', 0, 0.2, 0);
  add(ch, SPH, bodyMat, 0, 0.125, -0.002, 0.156, 0.172, 0.106);
  for (const s of [1, -1]) {
    // Cơ ngực trên & giữa điêu khắc
    mu(ch, 'chest', s * 0.072, 0.162, 0.078, 0.074, 0.056, 0.044, -0.08, s * 0.14, -s * 0.08);
    mu(ch, 'chest', s * 0.062, 0.195, 0.064, 0.064, 0.036, 0.036, -0.15, s * 0.12, s * 0.18);
    // Cơ lưng xô V-taper + Cầu vai sau
    mu(ch, 'back', s * 0.098, 0.095, -0.054, 0.068, 0.135, 0.048, 0, 0, -s * 0.26);
    mu(ch, 'back', s * 0.055, 0.205, -0.066, 0.062, 0.072, 0.042, 0, 0, s * 0.22);
  }
  // Lõi năng lượng AI nhỏ giữa xương ức
  add(ch, SPH, visorMat, 0, 0.165, 0.102, 0.016, 0.016, 0.01);
  mark(ch, 'scap', 0, 0.15, 0, 0.105);

  // Cổ & Đầu AI Trainer phong cách tương lai (Cyber-Athlete)
  const nk = grp(ch, 'neck', 0, 0.275, 0);
  add(nk, limb(0.08, 0.046, 0.052), bodyMat, 0, 0.075, 0);
  // Hộp sọ + hàm điêu khắc
  add(nk, SPH, bodyMat, 0, 0.162, 0.008, 0.094, 0.108, 0.104);
  add(nk, SPH, bodyMat, 0, 0.108, 0.024, 0.068, 0.058, 0.076);
  // Mũ/tóc công nghệ màu tối
  const helm = new T.Mesh(new T.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, 1.38), suitMat);
  helm.position.set(0, 0.172, -0.002);
  helm.scale.set(0.099, 0.112, 0.109);
  helm.rotation.x = -0.32;
  helm.castShadow = true;
  nk.add(helm);
  // Kính AI Visor phát sáng xanh cyan
  const visor = new T.Mesh(new T.CylinderGeometry(0.095, 0.092, 0.036, 24, 1, true, -Math.PI * 0.36, Math.PI * 0.72), visorMat);
  visor.position.set(0, 0.158, 0.016);
  nk.add(visor);
  // Tai nghe cảm biến AI hai bên
  for (const s of [1, -1]) {
    add(nk, CYL, suitMat, s * 0.095, 0.158, 0.005, 0.022, 0.018, 0.022).rotation.z = Math.PI / 2;
    add(nk, SPH, visorMat, s * 0.102, 0.158, 0.005, 0.01, 0.01, 0.01);
  }
  mark(nk, 'head', 0, 0.158, 0.012, 0.11);

  // Vai (3 bó cơ Deltoid), Tay trước, Tay sau, Cẳng tay & Bàn tay + Tạ đơn gắn tay
  const dbMeshes = [];
  for (const [L, s] of SIDES) {
    const sh = grp(ch, L + 'Sh', s * 0.198, 0.222, 0);
    add(sh, SPH, jointMat, 0, 0, 0, 0.048, 0.048, 0.048);
    // Vai trước – giữa – sau
    mu(sh, 'shoulders', s * 0.018, -0.018, 0.006, 0.068, 0.078, 0.068);
    mu(sh, 'shoulders', s * 0.004, -0.016, 0.042, 0.045, 0.058, 0.042);
    mu(sh, 'shoulders', s * 0.006, -0.018, -0.040, 0.045, 0.056, 0.042);

    add(sh, limb(0.29, 0.051, 0.04), bodyMat);
    // Tay trước (Biceps peak) & Tay sau (Triceps horseshoe)
    mu(sh, 'biceps', 0, -0.145, 0.029, 0.044, 0.104, 0.036);
    mu(sh, 'triceps', s * 0.006, -0.132, -0.032, 0.046, 0.114, 0.038);

    const el = grp(sh, L + 'El', 0, -0.29, 0);
    add(el, SPH, jointMat, 0, 0, 0, 0.04, 0.04, 0.04);
    mark(el, L + 'Elb', 0, 0, 0, 0.044);
    add(el, limb(0.25, 0.043, 0.030), bodyMat);
    // Vòng đeo tay cảm biến nhịp tim/form AI
    add(el, CYL, suitMat, 0, -0.20, 0, 0.034, 0.036, 0.034);
    add(el, BOX, visorMat, 0, -0.20, 0.032, 0.022, 0.026, 0.008);

    const wr = grp(el, L + 'Wr', 0, -0.25, 0);
    mark(wr, L + 'WrP', 0, 0, 0, 0.03);
    add(wr, limb(0.088, 0.030, 0.024), suitMat); // Găng tập thể thao

    // Tạ đơn 3D (Dumbbell) gắn trực tiếp vào cổ tay, chỉ bật khi chọn bài tạ đơn
    const db = new T.Group();
    db.position.set(0, -0.065, 0);
    const handle = new T.Mesh(CYL, chromeMat);
    handle.scale.set(0.015, 0.16, 0.015); handle.rotation.z = Math.PI / 2;
    db.add(handle);
    for (const dx of [-0.08, 0.08]) {
      const w = new T.Mesh(new T.CylinderGeometry(0.055, 0.055, 0.042, 6), plateMat);
      w.position.x = dx; w.rotation.z = Math.PI / 2; w.castShadow = true;
      db.add(w);
      const rg = new T.Mesh(new T.CylinderGeometry(0.057, 0.057, 0.008, 6), plateRingMat);
      rg.position.x = dx; rg.rotation.z = Math.PI / 2;
      db.add(rg);
    }
    db.visible = false;
    wr.add(db);
    dbMeshes.push(db);
  }

  /* ==================== ĐẠO CỤ 3D (CALISTHENICS & GYM) ==================== */
  // 1. Thảm tập
  const matM = new T.Mesh(new T.BoxGeometry(0.72, 0.01, 1.98), new T.MeshStandardMaterial({ color: 0x161b2c, roughness: 0.95 }));
  matM.receiveShadow = true;
  scene.add(matM);

  // 2. Ghế tập (Bench Dip / Bulgarian Split)
  const chair = new T.Group(); scene.add(chair);
  const cp = (par, m) => { const o = new T.Mesh(BOX, m); o.castShadow = true; o.receiveShadow = true; par.add(o); return o; };
  const seat = cp(chair, padMat), cl = [cp(chair, suitMat), cp(chair, suitMat), cp(chair, suitMat), cp(chair, suitMat)], cb = cp(chair, padMat), cbp = [cp(chair, suitMat), cp(chair, suitMat)];

  // 3. Thanh tạ đòn Olympic (Barbell) — tự động bám theo 2 cổ tay!
  const barbell = new T.Group(); scene.add(barbell);
  const barShaft = new T.Mesh(CYL, chromeMat);
  barShaft.scale.set(0.016, 1.65, 0.016); barShaft.rotation.z = Math.PI / 2; barShaft.castShadow = true;
  barbell.add(barShaft);
  for (const s of [-1, 1]) {
    for (const [off, rad, thick, matP] of [[0.62, 0.17, 0.036, plateMat], [0.67, 0.135, 0.028, plateMat], [0.64, 0.172, 0.008, plateRingMat]]) {
      const pl = new T.Mesh(CYL, matP);
      pl.scale.set(rad, thick, rad); pl.position.x = s * off; pl.rotation.z = Math.PI / 2; pl.castShadow = true;
      barbell.add(pl);
    }
  }
  barbell.visible = false;

  // 4. Ghế Gym phẳng/dốc (Weight Bench)
  const gymBench = new T.Group(); scene.add(gymBench);
  const bPad = cp(gymBench, padMat); bPad.scale.set(0.36, 0.06, 1.25); bPad.position.set(0, 0.44, 0);
  const bLeg1 = cp(gymBench, suitMat); bLeg1.scale.set(0.06, 0.42, 0.06); bLeg1.position.set(0, 0.21, 0.48);
  const bLeg2 = cp(gymBench, suitMat); bLeg2.scale.set(0.06, 0.42, 0.06); bLeg2.position.set(0, 0.21, -0.48);
  const bFoot1 = cp(gymBench, suitMat); bFoot1.scale.set(0.42, 0.04, 0.08); bFoot1.position.set(0, 0.02, 0.48);
  const bFoot2 = cp(gymBench, suitMat); bFoot2.scale.set(0.42, 0.04, 0.08); bFoot2.position.set(0, 0.02, -0.48);
  gymBench.visible = false;

  // 5. Khung Xà đơn (Pull-up Bar)
  const pullupBar = new T.Group(); scene.add(pullupBar);
  const puTop = new T.Mesh(CYL, chromeMat); puTop.scale.set(0.02, 1.35, 0.02); puTop.rotation.z = Math.PI / 2; puTop.position.set(0, 2.22, 0); pullupBar.add(puTop);
  for (const s of [-1, 1]) {
    const post = cp(pullupBar, suitMat); post.scale.set(0.055, 2.25, 0.055); post.position.set(s * 0.66, 1.125, 0);
    const foot = cp(pullupBar, suitMat); foot.scale.set(0.08, 0.04, 0.75); foot.position.set(s * 0.66, 0.02, 0);
  }
  pullupBar.visible = false;

  // 6. Xà kép (Parallel Dip Bars)
  const dipBars = new T.Group(); scene.add(dipBars);
  for (const s of [-1, 1]) {
    const bar = new T.Mesh(CYL, chromeMat); bar.scale.set(0.022, 0.9, 0.022); bar.rotation.x = Math.PI / 2; bar.position.set(s * 0.29, 1.12, 0); dipBars.add(bar);
    const p1 = cp(dipBars, suitMat); p1.scale.set(0.045, 1.12, 0.045); p1.position.set(s * 0.29, 0.56, 0.38);
    const p2 = cp(dipBars, suitMat); p2.scale.set(0.045, 1.12, 0.045); p2.position.set(s * 0.29, 0.56, -0.38);
    const bf = cp(dipBars, suitMat); bf.scale.set(0.08, 0.04, 0.86); bf.position.set(s * 0.29, 0.02, 0);
  }
  dipBars.visible = false;

  // 7. Trụ cáp Gym (Cable Tower + Handle Bar)
  const cableTower = new T.Group(); scene.add(cableTower);
  const cCol = cp(cableTower, suitMat); cCol.scale.set(0.28, 2.25, 0.22); cCol.position.set(0, 1.125, 0.56);
  const cArm = cp(cableTower, suitMat); cArm.scale.set(0.12, 0.08, 0.56); cArm.position.set(0, 2.18, 0.30);
  const cLine = new T.Mesh(CYL, chromeMat); cLine.scale.set(0.005, 0.85, 0.005); cLine.position.set(0, 1.72, 0.06); cableTower.add(cLine);
  const cBar = new T.Mesh(CYL, chromeMat); cBar.scale.set(0.015, 0.72, 0.015); cBar.rotation.z = Math.PI / 2; cableTower.add(cBar);
  cableTower.visible = false;

  /* ==================== ĐỘNG HỌC & KEYFRAMES CHO 35 BÀI ==================== */
  const F = [0, 0, 1], HF = [0, 0, 1], BF = [0, -0.35, -0.94];
  const DEF = { px: 0, py: 0, pz: 0, rx: 0, ry: 0, rz: 0, sp: 0, st: 0, ss: 0, nk: 0, lSx: 0, lSy: 0, lSz: 7, lE: -8, lW: 0, rSx: 0, rSy: 0, rSz: -7, rE: -8, rW: 0, lHx: 0, lHy: 0, lHz: 2, lK: 2, lA: 0, rHx: 0, rHy: 0, rHz: -2, rK: 2, rA: 0, lift: 0, wla: 1, wra: 1, wll: 1, wrl: 1 };
  const SQ = { lHz: 7, rHz: -7, lHy: -10, rHy: 10 };
  const SQB = { ...SQ, py: -0.4, pz: -0.17, rx: 12, sp: 26, nk: -22, lSx: -122, rSx: -122, lSz: 3, rSz: -3, lE: -4, rE: -4 };
  const BBSQ = { ...SQ, lSx: -12, rSx: -12, lSz: 55, rSz: -55, lE: -115, rE: -115 };
  const BBSQB = { ...BBSQ, py: -0.42, pz: -0.18, rx: 14, sp: 28, nk: -20 };
  const PU = { rx: 66, lSx: -66, rSx: -66, lSz: 8, rSz: -8, lE: 0, rE: 0, nk: -8, lA: -5, rA: -5 };
  const DPU = { rx: 66, lSx: -66, rSx: -66, lSz: -8, rSz: 8, lE: 0, rE: 0, nk: -8, lA: -5, rA: -5 };
  const PIKE = { rx: 112, lSx: -158, rSx: -158, lSz: 8, rSz: -8, lE: -8, rE: -8, lHx: -74, rHx: -74, lK: 10, rK: 10, nk: -12 };
  const LU = { lHx: -26, rHx: 22, lHz: 3, rHz: -3, lK: 2, rK: 2, lSz: 10, rSz: -10 };
  const PK = { rx: 78, lSx: -78, rSx: -78, lSz: 3, rSz: -3, lE: -90, rE: -90, nk: -6, lA: -5, rA: -5 };
  const SPK = { rz: 74, lSx: 0, lSz: 82, lE: -85, rSz: -18, rE: -10, lHz: 2, rHz: -2 };
  const BR = { rx: -90, lHx: -50, rHx: -50, lK: 100, rK: 100, lHz: 5, rHz: -5, lSx: 8, rSx: 8, lSz: 10, rSz: -10, lE: 0, rE: 0 };
  const J1 = { lift: 0.07, lHz: 9, rHz: -9, lSz: 95, rSz: -95, lE: -6, rE: -6 };
  const J2 = { lHz: 16, rHz: -16, lSz: 165, rSz: -165, lE: -8, rE: -8, lHx: -8, rHx: -8, lK: 14, rK: 14 };
  const CL = { rx: 66, lSx: -66, rSx: -66, lSz: 6, rSz: -6, lE: 0, rE: 0, nk: -10, lHx: -112, lK: 125, lA: 10, rA: -5 };
  const SU = { rx: 90, lSx: -172, rSx: -172, lSz: 14, rSz: -14, lE: -4, rE: -4, lA: 65, rA: 65, lHz: 4, rHz: -4 };
  const DU = { rx: 3, lSx: 30, rSx: 30, lSz: 6, rSz: -6, lE: -2, rE: -2, lHx: -84, rHx: -84, lK: 84, rK: 84, lHz: 4, rHz: -4 };
  const K1 = { lHx: -86, lK: 96, lA: 18, rA: 20, rHx: 4, rK: 6, lSx: 35, lE: -85, rSx: -60, rE: -85, sp: 3 };
  const K2 = { rHx: -86, rK: 96, rA: 18, lA: 20, lHx: 4, lK: 6, rSx: 35, rE: -85, lSx: -60, lE: -85, sp: 3 };
  const Q = { rx: 80, lSx: -80, rSx: -80, lHx: -80, rHx: -80, lK: 90, rK: 90, lE: 0, rE: 0, nk: -8, lSz: 3, rSz: -3, lHz: 3, rHz: -3 };
  const HANG = { py: 0.28, lSx: -172, rSx: -172, lSz: 14, rSz: -14, lE: -4, rE: -4, lK: 14, rK: 14 };
  const PULLTOP = { py: 0.62, lSx: -58, rSx: -58, lSz: 36, rSz: -36, lE: -118, rE: -118, lK: 18, rK: 18, sp: -8 };
  const DIPTOP = { py: 0.35, rx: 10, lSx: 10, rSx: 10, lSz: 12, rSz: -12, lE: -6, rE: -6, lK: 32, rK: 32 };
  const DIPBOT = { py: 0.08, rx: 18, lSx: 52, rSx: 52, lSz: 16, rSz: -16, lE: -92, rE: -92, lK: 36, rK: 36 };
  const BENCH_TOP = { py: -0.34, rx: -90, lHx: -44, rHx: -44, lK: 95, rK: 95, lSx: -90, rSx: -90, lSz: 18, rSz: -18, lE: -6, rE: -6 };
  const BENCH_BOT = { ...BENCH_TOP, lSx: -18, rSx: -18, lSz: 42, rSz: -42, lE: -96, rE: -96 };
  const INC_TOP = { py: -0.22, rx: -58, lHx: -32, rHx: -32, lK: 86, rK: 86, lSx: -118, rSx: -118, lSz: 14, rSz: -14, lE: -8, rE: -8 };
  const INC_BOT = { ...INC_TOP, lSx: -52, rSx: -52, lSz: 40, rSz: -40, lE: -92, rE: -92 };
  const DL_TOP = { lHz: 5, rHz: -5, lSx: 6, rSx: 6, lSz: 10, rSz: -10, lE: -4, rE: -4 };
  const DL_BOT = { lHz: 5, rHz: -5, py: -0.26, pz: -0.14, rx: 58, sp: 6, nk: -22, lHx: -58, rHx: -58, lK: 42, rK: 42, lSx: -58, rSx: -58, lSz: 12, rSz: -12, lE: -4, rE: -4 };
  const RDL_BOT = { lHz: 5, rHz: -5, py: -0.06, pz: -0.16, rx: 66, sp: 4, nk: -26, lHx: -66, rHx: -66, lK: 16, rK: 16, lSx: -64, rSx: -64, lSz: 10, rSz: -10, lE: -4, rE: -4 };
  const ROW_BOT = { lHz: 6, rHz: -6, py: -0.08, pz: -0.1, rx: 46, sp: 4, nk: -18, lHx: -46, rHx: -46, lK: 22, rK: 22, lSx: -46, rSx: -46, lSz: 12, rSz: -12, lE: -6, rE: -6 };
  const ROW_TOP = { ...ROW_BOT, lSx: 18, rSx: 18, lSz: 24, rSz: -24, lE: -96, rE: -96 };
  const LAT_TOP = { py: -0.32, rx: -8, lHx: -82, rHx: -82, lK: 90, rK: 90, lSx: -162, rSx: -162, lSz: 22, rSz: -22, lE: -10, rE: -10 };
  const LAT_BOT = { ...LAT_TOP, rx: -14, lSx: -42, rSx: -42, lSz: 42, rSz: -42, lE: -110, rE: -110 };
  const OHP_BOT = { lHz: 5, rHz: -5, lSx: -58, rSx: -58, lSz: 46, rSz: -46, lE: -98, rE: -98 };
  const OHP_TOP = { lHz: 5, rHz: -5, lSx: -172, rSx: -172, lSz: 12, rSz: -12, lE: -6, rE: -6 };
  const RAISE_BOT = { lHz: 5, rHz: -5, lSx: -8, rSx: -8, lSz: 12, rSz: -12, lE: -16, rE: -16 };
  const RAISE_TOP = { lHz: 5, rHz: -5, lSx: -14, rSx: -14, lSz: 86, rSz: -86, lE: -18, rE: -18 };
  const CURL_BOT = { lHz: 5, rHz: -5, lSx: 4, rSx: 4, lSz: 10, rSz: -10, lE: -14, rE: -14 };
  const CURL_TOP = { lHz: 5, rHz: -5, lSx: -10, rSx: -10, lSz: 10, rSz: -10, lE: -132, rE: -132 };
  const PUSH_TOP = { lHz: 5, rHz: -5, rx: 10, lSx: -8, rSx: -8, lSz: 8, rSz: -8, lE: -98, rE: -98 };
  const PUSH_BOT = { lHz: 5, rHz: -5, rx: 10, lSx: -4, rSx: -4, lSz: 8, rSz: -8, lE: -10, rE: -10 };
  const LEG_TOP = { py: -0.28, rx: -45, lHx: -45, rHx: -45, lK: 14, rK: 14, lSz: 16, rSz: -16 };
  const LEG_BOT = { py: -0.28, rx: -45, lHx: -115, rHx: -115, lK: 102, rK: 102, lSz: 16, rSz: -16 };

  const allKf = (A, f) => { for (const k of A._kf) f(k.p); };
  const ANIM = {
    stand: { dur: 4, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, view: { th: 35, ph: 80 },
      kf: [[0, {}, 'Đứng thẳng, thả lỏng vai, hít thở sâu'], [0.5, { sp: -2, lSz: 10, rSz: -10, nk: -3 }]] },
    squat: { dur: 3.4, ground: 'init', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], pins: ['ll', 'rl'], flat: { lf: F, rf: F }, view: { th: 50, ph: 80 },
      kf: [[0, SQ, 'Chân rộng bằng vai, siết bụng'], [0.12, SQ, 'Hít vào · đẩy hông ra sau, gập gối'], [0.46, SQB, 'Đùi song song sàn, gót bám sàn'], [0.58, SQB, 'Thở ra · đạp cả bàn chân, đứng lên']] },
    barbell_squat: { dur: 3.6, ground: 'init', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], pins: ['ll', 'rl'], flat: { lf: F, rf: F }, prop: 'barbell_neck', view: { th: 52, ph: 78 },
      kf: [[0, BBSQ, 'Thanh tạ đặt lên cơ cầu vai, gồng cứng bụng'], [0.12, BBSQ, 'Hít sâu · mở hông gối hạ tạ thẳng đứng'], [0.48, BBSQB, 'Đùi song song sàn, lưng giữ chắc'], [0.6, BBSQB, 'Thở ra · đạp mạnh cả bàn chân đứng lên']] },
    pushup: { dur: 3, ground: 'frame', sup: ['lToe', 'rToe'], anc: ['lToe', 'rToe'], pins: ['la', 'ra'], flat: { lh: HF, rh: HF }, prop: 'mat', view: { th: 72, ph: 76 },
      kf: [[0, PU, 'Thân thẳng một đường từ đầu đến gót'], [0.1, PU, 'Hít vào · hạ ngực xuống'], [0.46, { ...PU, nk: -14 }, 'Ngực sát sàn, khuỷu chếch 45°'], [0.56, { ...PU, nk: -14 }, 'Thở ra · đẩy sàn, duỗi tay']],
      setup(h, A) { h.level(v => allKf(A, p => { p.rx = v; p.lSx = p.rSx = -v; }), 'lWrP', 'lToe', 45, 88); },
      post(h, A) { h.solve(2, v => { A._kf[2].p.rx = A._kf[3].p.rx = v; }, () => h.Y('scap') - 0.05, A._kf[0].p.rx, 89.5); } },
    diamond_pushup: { dur: 3, ground: 'frame', sup: ['lToe', 'rToe'], anc: ['lToe', 'rToe'], pins: ['la', 'ra'], flat: { lh: HF, rh: HF }, prop: 'mat', view: { th: 56, ph: 74 },
      kf: [[0, DPU, 'Hai tay khép hình kim cương dưới giữa ngực'], [0.1, DPU, 'Hít vào · khuỷu ép sát sườn hạ xuống'], [0.46, { ...DPU, nk: -14 }, 'Ngực gần chạm mu bàn tay'], [0.56, { ...DPU, nk: -14 }, 'Thở ra · siết tay sau đẩy thẳng lên']],
      setup(h, A) { h.level(v => allKf(A, p => { p.rx = v; p.lSx = p.rSx = -v; }), 'lWrP', 'lToe', 45, 88); },
      post(h, A) { h.solve(2, v => { A._kf[2].p.rx = A._kf[3].p.rx = v; }, () => h.Y('scap') - 0.06, A._kf[0].p.rx, 89.5); } },
    pike_pushup: { dur: 3.2, ground: 'frame', sup: ['lToe', 'rToe', 'lWrP', 'rWrP'], prop: 'mat', view: { th: 68, ph: 76 },
      kf: [[0, PIKE, 'Đẩy hông cao thành chữ V ngược'], [0.14, PIKE, 'Hít vào · đưa đỉnh đầu hướng chếch về trước'], [0.48, { ...PIKE, lE: -88, rE: -88, lSx: -120, rSx: -120, py: -0.12 }, 'Gập khuỷu 90°, vai chịu tải chính'], [0.6, { ...PIKE, lE: -88, rE: -88, lSx: -120, rSx: -120, py: -0.12 }, 'Thở ra · đẩy mạnh vai trở lại chữ V']] },
    pullup: { dur: 3.4, ground: 'none', prop: 'pullupbar', view: { th: 42, ph: 80 },
      kf: [[0, HANG, 'Treo thẳng tay, kéo bả vai xuống xa tai'], [0.12, HANG, 'Thở ra · kéo khuỷu tay hướng xuống hông'], [0.45, PULLTOP, 'Cằm vượt thanh xà, siết chặt lưng xô'], [0.6, PULLTOP, 'Hít vào · hạ chậm 3 giây có kiểm soát']] },
    chinup: { dur: 3.4, ground: 'none', prop: 'pullupbar', view: { th: 36, ph: 80 },
      kf: [[0, { ...HANG, lSz: 6, rSz: -6 }, 'Nắm ngửa tay rộng bằng vai'], [0.12, { ...HANG, lSz: 6, rSz: -6 }, 'Thở ra · siết tay trước và lưng xô kéo lên'], [0.45, { ...PULLTOP, lSz: 14, rSz: -14 }, 'Ngực trên sát xà, giữ thân yên'], [0.6, { ...PULLTOP, lSz: 14, rSz: -14 }, 'Hít vào · hạ chậm hết biên độ']] },
    dips: { dur: 3.2, ground: 'none', prop: 'dipbars', view: { th: 58, ph: 78 },
      kf: [[0, DIPTOP, 'Chống thẳng tay trên xà kép, đẩy vai xuống thấp'], [0.12, DIPTOP, 'Hít vào · hơi đổ ngực về trước, gập khuỷu'], [0.46, DIPBOT, 'Bắp tay song song sàn (góc khuỷu ~90°)'], [0.58, DIPBOT, 'Thở ra · đẩy mạnh thẳng tay lên']] },
    hanging_leg_raise: { dur: 3.2, ground: 'none', prop: 'pullupbar', view: { th: 68, ph: 80 },
      kf: [[0, HANG, 'Treo yên trên xà, siết nhẹ lưng xô'], [0.12, HANG, 'Thở ra · siết bụng nâng chân lên cao'], [0.46, { ...HANG, lHx: -102, rHx: -102, lK: 6, rK: 6, sp: 16 }, 'Cuộn nhẹ xương chậu ở điểm cao nhất'], [0.6, { ...HANG, lHx: -102, rHx: -102, lK: 6, rK: 6, sp: 16 }, 'Hít vào · hạ chậm, không đung đưa người']] },
    lunge: { dur: 3.6, ground: 'init', sup: ['lHeel', 'lToe', 'rToe'], pins: ['ll', 'rl'], flat: { lf: F, rf: [0, -0.6, 0.8] }, view: { th: 62, ph: 80 },
      kf: [[0, LU, 'Chân trước chân sau rộng bằng hông'], [0.12, LU, 'Hít vào · hạ thẳng người xuống'], [0.46, { ...LU, sp: 2 }, 'Hai gối gập ~90°, gối sau gần chạm sàn'], [0.58, { ...LU, sp: 2 }, 'Thở ra · đạp gót chân trước đứng lên']],
      setup(h, A) { h.level(v => allKf(A, p => { p.rHx = v; }), 'rToe', 'lHeel', 5, 45); },
      post(h, A) { h.solve(2, v => { A._kf[2].p.py = A._kf[3].p.py = v; }, () => h.Y('rKnee') - 0.04, -0.6, -0.02); } },
    bulgarian_split: { dur: 3.6, ground: 'init', sup: ['lHeel', 'lToe'], pins: ['ll'], flat: { lf: F }, prop: 'chair_back', view: { th: 64, ph: 80 },
      kf: [[0, { ...LU, rK: 34, rx: 8 }, 'Gác mu bàn chân sau lên ghế, trụ chắc chân trước'], [0.14, { ...LU, rK: 34, rx: 8 }, 'Hít vào · hạ hông sâu xuống'], [0.48, { ...LU, py: -0.32, rHx: 38, rK: 76, rx: 14 }, 'Đùi trước song song sàn, gối hướng theo mũi chân'], [0.6, { ...LU, py: -0.32, rHx: 38, rK: 76, rx: 14 }, 'Thở ra · đạp mạnh gót chân trước đứng lên']] },
    plank: { dur: 4, ground: 'frame', sup: ['lToe', 'rToe', 'lElb', 'rElb'], anc: ['lToe', 'rToe'], flat: { lh: HF, rh: HF }, prop: 'mat', view: { th: 74, ph: 76 },
      kf: [[0, PK, 'Khuỷu tay ngay dưới vai, cẳng tay song song'], [0.5, { ...PK, sp: 2, nk: -7 }, 'Siết bụng, siết mông · thở đều']],
      setup(h, A) { h.level(v => allKf(A, p => { p.rx = v; p.lSx = p.rSx = -v; }), 'lElb', 'lToe', 55, 89); } },
    side_plank: { dur: 4, ground: 'frame', sup: ['lElb', 'lAnkP'], prop: 'mat', view: { th: 24, ph: 76 },
      kf: [[0, SPK, 'Chống cẳng tay dưới vai, nâng hông thẳng hàng'], [0.5, { ...SPK, rz: 72 }, 'Siết chặt bụng chéo, không để hông xệ xuống']] },
    bridge: { dur: 3.4, ground: 'frame', sup: ['scap'], anc: ['scap'], pins: ['ll', 'rl'], flat: { lf: F, rf: F }, prop: 'mat', view: { th: 90, ph: 74 },
      kf: [[0, BR, 'Nằm ngửa, gót cách mông một gang tay'], [0.12, BR, 'Thở ra · đạp gót, nâng hông lên'], [0.46, { ...BR, rx: -124, lSx: 40, rSx: 40, nk: 30 }, 'Vai, hông, gối thẳng hàng; siết chặt mông'], [0.6, { ...BR, rx: -124, lSx: 40, rSx: 40, nk: 30 }, 'Hít vào · hạ hông chậm']],
      setup(h, A) { h.level(v => allKf(A, p => { p.lK = p.rK = v; }), 'lHeel', 'scap', 60, 140); } },
    hip_thrust: { dur: 3.4, ground: 'frame', sup: ['lHeel', 'rHeel'], pins: ['ll', 'rl'], flat: { lf: F, rf: F }, prop: 'bench_hip', view: { th: 82, ph: 76 },
      kf: [[0, { ...BR, py: 0.25, rx: -58, lHx: -102, rHx: -102, lK: 96, rK: 96, nk: 22 }, 'Tựa bả vai lên ghế, cằm thu nhìn về gối'], [0.14, { ...BR, py: 0.25, rx: -58, lHx: -102, rHx: -102, lK: 96, rK: 96, nk: 22 }, 'Thở ra · đạp gót đẩy hông lên cao'], [0.46, { ...BR, py: 0.34, rx: -90, lHx: -90, rHx: -90, lK: 90, rK: 90, nk: 34 }, 'Ống đồng vuông góc 90°, siết chặt mông 2 giây'], [0.62, { ...BR, py: 0.34, rx: -90, lHx: -90, rHx: -90, lK: 90, rK: 90, nk: 34 }, 'Hít vào · hạ hông chậm có kiểm soát']] },
    crunch: { dur: 2.8, ground: 'frame', sup: ['pelvis'], anc: ['pelvis'], flat: { lf: F, rf: F }, prop: 'mat', view: { th: 90, ph: 74 },
      kf: [[0, BR, 'Nằm ngửa, gối gập, lưng dưới áp sát sàn'], [0.12, BR, 'Thở ra · siết bụng, cuộn vai lên'], [0.42, { ...BR, sp: 36, nk: 14, lSx: -30, rSx: -30 }, 'Bả vai rời sàn, không kéo cổ'], [0.56, { ...BR, sp: 36, nk: 14, lSx: -30, rSx: -30 }, 'Hít vào · hạ xuống chậm']],
      setup(h, A) { h.level(v => allKf(A, p => { p.lK = p.rK = v; }), 'lHeel', 'pelvis', 60, 140); } },
    jack: { dur: 1.3, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, view: { th: 15, ph: 80 },
      kf: [[0, {}, 'Chân khép, tay xuôi theo thân'], [0.25, J1, 'Bật nhảy, dang tay và chân'], [0.5, J2, 'Tiếp đất nhẹ bằng mũi chân, gối hơi chùng'], [0.75, J1, 'Bật về tư thế chân khép']] },
    climber: { dur: 1.2, ground: 'init', sup: ['rToe'], pins: ['la', 'ra'], flat: { lh: HF, rh: HF }, prop: 'mat', view: { th: 72, ph: 76 },
      kf: [[0, CL, 'Kéo gối về phía ngực, giữ hông thấp'], [0.5, { ...CL, lHx: 0, lK: 2, lA: -5, rHx: -112, rK: 125, rA: 10 }, 'Đổi chân liên tục, vai khóa trên cổ tay']],
      setup(h, A) { h.level(v => allKf(A, p => { p.rx = v; p.lSx = p.rSx = -v; }), 'lWrP', 'rToe', 45, 88); } },
    superman: { dur: 3.4, ground: 'frame', sup: ['abd', 'pelvis', 'scap'], anc: ['pelvis'], prop: 'mat', view: { th: 68, ph: 72 },
      kf: [[0, SU, 'Nằm sấp, tay duỗi thẳng qua đầu'], [0.14, SU, 'Thở ra · nâng tay, ngực và chân'], [0.42, { ...SU, sp: -22, nk: -4, lSx: -186, rSx: -186, lHx: 14, rHx: 14 }, 'Giữ 2 giây, mắt nhìn xuống sàn'], [0.64, { ...SU, sp: -22, nk: -4, lSx: -186, rSx: -186, lHx: 14, rHx: 14 }, 'Hít vào · hạ xuống chậm']] },
    dip: { dur: 3.2, ground: 'init', sup: ['lHeel', 'rHeel'], pins: ['la', 'ra', 'll', 'rl'], flat: { lf: F, rf: F, lh: HF, rh: HF }, prop: 'chair', view: { th: 60, ph: 78 },
      kf: [[0, DU, 'Tay chống mép ghế chắc chắn sát tường'], [0.12, DU, 'Hít vào · gập khuỷu, hạ người sát mép ghế'], [0.46, { ...DU, py: -0.2, pz: 0.02, rx: 6 }, 'Khuỷu tay 90°, không nhún vai'], [0.58, { ...DU, py: -0.2, pz: 0.02, rx: 6 }, 'Thở ra · duỗi tay đẩy người lên']],
      post(h, A) { h.solve(2, v => { A._kf[2].p.py = A._kf[3].p.py = v; }, () => h.El() + 88, -0.45, -0.02); } },
    calf: { dur: 2.4, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], anc: ['lToe', 'rToe'], view: { th: 145, ph: 80 },
      kf: [[0, { lHz: 3, rHz: -3 }, 'Đứng thẳng, chân rộng bằng hông'], [0.1, { lHz: 3, rHz: -3 }, 'Thở ra · nhón gót lên cao nhất'], [0.4, { lHz: 3, rHz: -3, lA: 36, rA: 36 }, 'Giữ 1 giây trên đỉnh, siết bắp chân'], [0.55, { lHz: 3, rHz: -3, lA: 36, rA: 36 }, 'Hít vào · hạ gót chậm 3 giây']] },
    knees: { dur: 0.95, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], view: { th: 55, ph: 80 },
      kf: [[0, K1, 'Nâng gối ngang hông, đánh tay theo nhịp'], [0.5, K2, 'Tiếp đất nhẹ bằng nửa trước bàn chân']] },
    birddog: { dur: 5.2, ground: 'frame', sup: ['lKnee', 'rKnee'], pins: ['la', 'ra'], flat: { lh: HF, rh: HF, lf: BF, rf: BF }, prop: 'mat', view: { th: 70, ph: 74 },
      kf: [[0, Q, 'Quỳ 4 điểm, lưng phẳng như mặt bàn'], [0.08, Q, 'Thở ra · duỗi tay phải và chân trái'], [0.3, { ...Q, wra: 0 }, 'Giữ 2 giây, hông không xoay'], [0.42, { ...Q, wra: 0 }, 'Hít vào · thu về chậm'], [0.55, Q, 'Đổi bên: tay trái và chân phải'], [0.77, { ...Q, wla: 0 }, 'Giữ 2 giây, siết bụng'], [0.89, { ...Q, wla: 0 }, 'Thu về chậm']],
      setup(h, A) {
        h.level(v => allKf(A, p => { p.rx = v; p.lSx = p.rSx = -v; p.lHx = p.rHx = -v; }), 'lWrP', 'lKnee', 50, 110);
        allKf(A, p => { const v = p.rx; if (p.wra === 0) { p.rSx = -90 - v; p.rE = 0; p.lHx = 90 - v; p.lK = 0; } if (p.wla === 0) { p.lSx = -90 - v; p.lE = 0; p.rHx = 90 - v; p.rK = 0; } });
      } },
    bench_press: { dur: 3.2, ground: 'none', prop: 'bench_barbell', view: { th: 58, ph: 72 },
      kf: [[0, BENCH_TOP, 'Ép chặt bả vai xuống ghế, mông áp ghế'], [0.12, BENCH_TOP, 'Hít vào · hạ tạ chậm về phần dưới ngực'], [0.46, BENCH_BOT, 'Khuỷu chếch 45°–60°, chạm nhẹ ngực'], [0.58, BENCH_BOT, 'Thở ra · đạp chân, đẩy thẳng lên']] },
    incline_db_press: { dur: 3.2, ground: 'none', prop: 'bench_db', view: { th: 52, ph: 74 },
      kf: [[0, INC_TOP, 'Ghế dốc 30°, ép bả vai xuống đệm'], [0.14, INC_TOP, 'Hít vào · hạ tạ đơn chậm 3 giây'], [0.48, INC_BOT, 'Cẳng tay vuông góc sàn, căng ngực trên'], [0.6, INC_BOT, 'Thở ra · đẩy lên hội tụ nhẹ trên ngực']] },
    deadlift: { dur: 3.8, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'barbell_hand', view: { th: 68, ph: 80 },
      kf: [[0, DL_BOT, 'Thanh tạ trên giữa bàn chân, lưng phẳng tuyệt đối'], [0.18, DL_BOT, 'Hít sâu gồng bụng · đạp sàn kéo tạ sát ống đồng'], [0.5, DL_TOP, 'Đứng thẳng khóa hông, siết mông không ưỡn lưng'], [0.64, DL_TOP, 'Đẩy hông ra sau hạ tạ thẳng xuống sàn']] },
    rdl: { dur: 3.6, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'barbell_hand', view: { th: 72, ph: 80 },
      kf: [[0, DL_TOP, 'Gối chùng nhẹ cố định ~15°, siết lưng xô'], [0.12, DL_TOP, 'Hít vào · đẩy hông thẳng ra sau trong 3 giây'], [0.5, RDL_BOT, 'Thanh tạ trượt sát đùi tới giữa ống đồng, căng đùi sau'], [0.62, RDL_BOT, 'Thở ra · siết mông đẩy hông đứng thẳng']] },
    barbell_row: { dur: 3.0, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'barbell_hand', view: { th: 64, ph: 78 },
      kf: [[0, ROW_BOT, 'Gập thân 45°, khóa cứng lưng phẳng'], [0.12, ROW_BOT, 'Thở ra · kéo khuỷu tay về phía hông'], [0.46, ROW_TOP, 'Thanh tạ chạm nhẹ bụng dưới, ép bả vai 1 giây'], [0.6, ROW_TOP, 'Hít vào · hạ tạ chậm có kiểm soát']] },
    lat_pulldown: { dur: 3.2, ground: 'none', prop: 'cable', view: { th: 42, ph: 78 },
      kf: [[0, LAT_TOP, 'Hơi ngả nhẹ 10°, thả vai kéo giãn lưng xô'], [0.12, LAT_TOP, 'Thở ra · kéo khuỷu tay thẳng xuống hông'], [0.46, LAT_BOT, 'Thanh kéo chạm nhẹ ngực trên, siết xô 1 giây'], [0.6, LAT_BOT, 'Hít vào · thả tạ lên chậm 3 giây']] },
    ohp: { dur: 3.2, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'dumbbells', view: { th: 42, ph: 80 },
      kf: [[0, OHP_BOT, 'Tạ ngang tai, khuỷu hơi chếch trước 25°'], [0.12, OHP_BOT, 'Siết bụng & mông · đẩy thẳng tạ lên đầu'], [0.46, OHP_TOP, 'Đẩy thẳng tay trên đỉnh, không ưỡn thắt lưng'], [0.6, OHP_TOP, 'Hít vào · hạ tạ chậm về ngang tai']] },
    lateral_raise: { dur: 3.0, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'dumbbells', view: { th: 16, ph: 80 },
      kf: [[0, RAISE_BOT, 'Vai thả thấp xa tai, khuỷu hơi chùng mềm'], [0.12, RAISE_BOT, 'Thở ra · dang tạ sang hai bên hơi chếch trước'], [0.46, RAISE_TOP, 'Dừng ngang bằng vai 1 giây, không nhún cầu vai'], [0.6, RAISE_TOP, 'Hít vào · hạ chậm 3 giây']] },
    bicep_curl: { dur: 3.0, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'dumbbells', view: { th: 46, ph: 80 },
      kf: [[0, CURL_BOT, 'Khóa chặt khuỷu tay sát sườn, lưng đứng yên'], [0.12, CURL_BOT, 'Thở ra · chỉ gập khuỷu cuốn tạ lên'], [0.46, CURL_TOP, 'Siết cứng bắp tay trước 1 giây ở đỉnh'], [0.6, CURL_TOP, 'Hít vào · hạ tạ chậm 3 giây']] },
    hammer_curl: { dur: 3.0, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'dumbbells', view: { th: 46, ph: 80 },
      kf: [[0, CURL_BOT, 'Lòng bàn tay úp vào nhau như cầm búa'], [0.12, CURL_BOT, 'Thở ra · cuốn tạ lên không vung khuỷu'], [0.46, CURL_TOP, 'Siết tay trước và cẳng tay 1 giây'], [0.6, CURL_TOP, 'Hít vào · hạ chậm có kiểm soát']] },
    tricep_pushdown: { dur: 2.8, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'cable', view: { th: 58, ph: 80 },
      kf: [[0, PUSH_TOP, 'Khuỷu tay ép cố định sát hai bên sườn'], [0.12, PUSH_TOP, 'Thở ra · duỗi thẳng cẳng tay ấn cáp xuống'], [0.46, PUSH_BOT, 'Siết căng cơ tay sau 1 giây ở đáy'], [0.6, PUSH_BOT, 'Hít vào · thả lên chậm tới góc 90°']] },
    leg_press: { dur: 3.4, ground: 'none', view: { th: 68, ph: 78 },
      kf: [[0, LEG_TOP, 'Lưng và mông dán chặt đệm, gối giữ hơi mềm'], [0.14, LEG_TOP, 'Hít vào · hạ bàn đạp chậm 3 giây'], [0.48, LEG_BOT, 'Gối gập ~90°, mông KHÔNG nhấc khỏi ghế'], [0.6, LEG_BOT, 'Thở ra · đạp đều cả bàn chân, không khóa cứng gối']] }
  };

  /* Bộ giải tư thế FK/IK */
  const tv = new T.Vector3(), tv2 = new T.Vector3(), tq = new T.Quaternion();
  const upd = () => root.updateMatrixWorld(true);
  const Y = n => { const m = mk[n]; m.getWorldPosition(tv); return tv.y - m.userData.r; };
  const minY = l => { let v = 1e9; for (const n of l) { const y = Y(n); if (y < v) v = y; } return v; };
  const avgXZ = l => { let x = 0, z = 0; for (const n of l) { mk[n].getWorldPosition(tv); x += tv.x; z += tv.z; } return { x: x / l.length, z: z / l.length }; };
  const LIMB = { la: { a: 'lSh', b: 'lEl', l1: 0.29, l2: 0.25, e: 'lWrP', arm: 1 }, ra: { a: 'rSh', b: 'rEl', l1: 0.29, l2: 0.25, e: 'rWrP', arm: 1 }, ll: { a: 'lHip', b: 'lKnee', l1: 0.43, l2: 0.42, e: 'lAnkP', arm: 0 }, rl: { a: 'rHip', b: 'rKnee', l1: 0.43, l2: 0.42, e: 'rAnkP', arm: 0 } };
  const FJ = { lf: ['lAnk', 1], rf: ['rAnk', 1], lh: ['lWr', 0], rh: ['rWr', 0] };

  function setFK(P) {
    root.position.set(P.px, H0 + P.py, P.pz);
    root.rotation.set(P.rx * R, P.ry * R, P.rz * R);
    M.spine.rotation.set(P.sp * 0.5 * R, P.st * 0.5 * R, P.ss * 0.5 * R);
    M.chest.rotation.set(P.sp * 0.5 * R, P.st * 0.5 * R, P.ss * 0.5 * R);
    M.neck.rotation.set(P.nk * R, 0, 0);
    for (const L of 'lr') {
      M[L + 'Sh'].rotation.set(P[L + 'Sx'] * R, P[L + 'Sy'] * R, P[L + 'Sz'] * R);
      M[L + 'El'].rotation.set(P[L + 'E'] * R, 0, 0);
      M[L + 'Wr'].rotation.set(P[L + 'W'] * R, 0, 0);
      M[L + 'Hip'].rotation.set(P[L + 'Hx'] * R, P[L + 'Hy'] * R, P[L + 'Hz'] * R);
      M[L + 'Knee'].rotation.set(P[L + 'K'] * R, 0, 0);
      M[L + 'Ank'].rotation.set(P[L + 'A'] * R, 0, 0);
    }
  }
  function flats(A) {
    if (!A.flat) return;
    upd();
    for (const k in A.flat) {
      const d = A.flat[k], j = M[FJ[k][0]];
      j.parent.getWorldQuaternion(tq); tq.invert();
      tv2.set(d[0], d[1], d[2]).normalize().applyQuaternion(tq);
      j.rotation.x = FJ[k][1] ? Math.atan2(-tv2.y, tv2.z) : Math.atan2(-tv2.z, -tv2.y);
    }
    upd();
  }
  function ik(L, tgt, w) {
    const j1 = M[L.a], j2 = M[L.b];
    tv.copy(tgt); j1.parent.worldToLocal(tv);
    const dy = tv.y - j1.position.y, dz = tv.z - j1.position.z, a = L.l1, b = L.l2;
    const d = clamp(Math.hypot(dy, dz), Math.abs(a - b) + 1e-3, a + b - 1e-3);
    const th = Math.atan2(-dz, -dy);
    const al = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
    const be = Math.PI - Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1));
    const s1 = L.arm ? th + al : th - al, s2 = L.arm ? -be : be;
    j1.rotation.x += (s1 - j1.rotation.x) * w;
    j2.rotation.x += (s2 - j2.rotation.x) * w;
    j1.updateMatrixWorld(true);
  }
  function pose(A, P, pins) {
    setFK(P); flats(A);
    if (A.ground === 'frame' && A.sup) root.position.y -= minY(A.sup);
    else if (A.ground === 'init') root.position.y += A._dy || 0;
    root.position.y += P.lift;
    if (A._anc) { upd(); const c = avgXZ(A.anc); root.position.x += A._anc.x - c.x; root.position.z += A._anc.z - c.z; }
    upd();
    if (pins && A._pins) {
      for (const k in A._pins) { const w = P['w' + k]; if (w > 0.001) ik(LIMB[k], A._pins[k], w); }
      upd(); flats(A);
    }
    syncDynamicProps(A);
  }

  /* Cập nhật vị trí thanh tạ đòn / cáp theo chuyển động tay */
  function syncDynamicProps(A) {
    if (!A || !A.prop) return;
    if (A.prop === 'barbell_hand' || A.prop === 'bench_barbell') {
      mk.lWrP.getWorldPosition(tv);
      mk.rWrP.getWorldPosition(tv2);
      barbell.position.set((tv.x + tv2.x) / 2, (tv.y + tv2.y) / 2 - 0.03, (tv.z + tv2.z) / 2 + (A.prop === 'bench_barbell' ? 0.02 : 0.04));
    } else if (A.prop === 'barbell_neck') {
      mk.scap.getWorldPosition(tv);
      barbell.position.set(tv.x, tv.y + 0.08, tv.z - 0.08);
    } else if (A.prop === 'bench_hip') {
      mk.pelvis.getWorldPosition(tv);
      barbell.position.set(tv.x, tv.y + 0.09, tv.z + 0.03);
    } else if (A.prop === 'cable') {
      mk.lWrP.getWorldPosition(tv);
      mk.rWrP.getWorldPosition(tv2);
      const cx = (tv.x + tv2.x) / 2, cy = (tv.y + tv2.y) / 2, cz = (tv.z + tv2.z) / 2;
      cBar.position.set(cx, cy, cz);
      const topY = 2.15;
      const len = Math.max(0.05, topY - cy);
      cLine.scale.set(0.005, len, 0.005);
      cLine.position.set(cx, cy + len / 2, cz);
    }
  }

  const OUT = { ...DEF };
  function sample(A, t) {
    const K = A._kf; let i = 0;
    for (let j = 0; j < K.length; j++) if (K[j].t <= t) i = j;
    const a = K[i], b = K[(i + 1) % K.length], tb = i + 1 < K.length ? b.t : 1 + K[0].t;
    let u = clamp((t - a.t) / (tb - a.t), 0, 1); u = u * u * (3 - 2 * u);
    for (const k in DEF) OUT[k] = a.p[k] + (b.p[k] - a.p[k]) * u;
    let c = null; for (let j = i; j >= 0 && c == null; j--) c = K[j].c;
    A._cue = c || '';
    return OUT;
  }
  function helper(A) {
    const bis = (f, lo, hi) => { let fl = f(lo); for (let i = 0; i < 36; i++) { const m = (lo + hi) / 2, fm = f(m); if ((fm > 0) === (fl > 0)) { lo = m; fl = fm; } else hi = m; } return (lo + hi) / 2; };
    return {
      Y, El: () => M.lEl.rotation.x / R,
      level(set, a, b, lo, hi) { set(bis(v => { set(v); setFK(A._kf[0].p); flats(A); return Y(a) - Y(b); }, lo, hi)); },
      solve(ki, set, fn, lo, hi) { set(bis(v => { set(v); pose(A, A._kf[ki].p, true); return fn(); }, lo, hi)); }
    };
  }
  const ALLM = ['lHeel', 'lToe', 'rHeel', 'rToe', 'lKnee', 'rKnee', 'lElb', 'rElb', 'lWrP', 'rWrP', 'pelvis', 'scap', 'head', 'abd'];
  function prep(A) {
    if (A._ok) return;
    A._kf = A.kf.map(([t, p, c]) => ({ t, p: { ...DEF, ...p }, c }));
    A._pins = null; A._anc = null; A._dy = 0;
    const h = helper(A);
    if (A.setup) A.setup(h, A);
    const P0 = A._kf[0].p;
    if (A.ground === 'init' && A.sup) { setFK(P0); flats(A); A._dy = -minY(A.sup); }
    pose(A, P0, false);
    if (A.anc) A._anc = avgXZ(A.anc);
    pose(A, P0, false);
    if (A.pins) { A._pins = {}; for (const k of A.pins) A._pins[k] = mk[LIMB[k].e].getWorldPosition(new T.Vector3()); }
    if (A.post) A.post(h, A);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < 8; i++) {
      pose(A, sample(A, i / 8), true);
      for (const n of ALLM) {
        const m = mk[n]; m.getWorldPosition(tv); const r = m.userData.r;
        x0 = Math.min(x0, tv.x - r); x1 = Math.max(x1, tv.x + r);
        y0 = Math.min(y0, tv.y - r); y1 = Math.max(y1, tv.y + r);
        z0 = Math.min(z0, tv.z - r); z1 = Math.max(z1, tv.z + r);
      }
    }
    A._b = { cx: (x0 + x1) / 2, cy: Math.max(0.45, (Math.max(0, y0) + y1) / 2), cz: (z0 + z1) / 2, dx: x1 - x0, dy: Math.max(0.9, y1 - Math.max(0, y0)), dz: z1 - z0 };
    A._ok = true;
  }

  /* Tô màu cơ (Chính: đỏ cam, Phụ: vàng, Hover: xanh cyan) */
  let A = null, cur = null, hl = true, hoverMuscle = null, focusMuscle = null;
  function paint() {
    const e = EXM[cur];
    for (const k in mm) {
      const m = mm[k];
      if (hoverMuscle === k) {
        m.color.setHex(0x38bdf8); m.emissive.setHex(0x0284c7); m.userData.r = 3;
      } else if (focusMuscle === k) {
        m.color.setHex(0x22d3ee); m.emissive.setHex(0x0891b2); m.userData.r = 3;
      } else {
        const r = hl && e ? (e.pri.includes(k) ? 2 : e.sec.includes(k) ? 1 : 0) : 0;
        m.color.setHex(r === 2 ? 0xff4a2a : r === 1 ? 0xffb21a : 0xcbd4e3);
        m.emissive.setHex(r === 2 ? 0xff2600 : r === 1 ? 0x5c3600 : 0);
        m.userData.r = r;
      }
    }
  }

  /* Camera & Zoom */
  const cam = { th: 50, ph: 80, r: 4, gth: 50, gph: 80, gr: 4, zf: 1, tx: 0, ty: 0.9, tz: 0, gtx: 0, gty: 0.9, gtz: 0 };
  function frameCam(snap) {
    const b = A._b, w = stage.clientWidth || 1, h = stage.clientHeight || 1, asp = w / h;
    const half = Math.max(b.dy * 0.52, Math.max(b.dx, b.dz) * 0.55 / asp) * 1.24;
    cam.gr = clamp(half / Math.tan(15.5 * R) + 0.45, 2.2, 8.2);
    cam.gtx = b.cx; cam.gty = b.cy; cam.gtz = b.cz;
    if (snap) { cam.r = cam.gr * cam.zf; cam.tx = b.cx; cam.ty = b.cy; cam.tz = b.cz; }
  }
  function setView(v) {
    if (!A) return;
    const d = A.view, m = { front: [0, 82], side: [90, 82], back: [180, 82], top: [d.th, 14] }[v] || [d.th, d.ph];
    cam.gth = m[0]; cam.gph = m[1]; cam.zf = 1;
  }
  function camStep(dt) {
    const k = Math.min(1, dt * 5), d = ((cam.gth - cam.th) % 360 + 540) % 360 - 180;
    cam.th += d * k; cam.ph += (cam.gph - cam.ph) * k; cam.r += (cam.gr * cam.zf - cam.r) * k;
    cam.tx += (cam.gtx - cam.tx) * k; cam.ty += (cam.gty - cam.ty) * k; cam.tz += (cam.gtz - cam.tz) * k;
    const t = cam.th * R, p = cam.ph * R;
    camera.position.set(cam.tx + cam.r * Math.sin(p) * Math.sin(t), cam.ty + cam.r * Math.cos(p), cam.tz + cam.r * Math.sin(p) * Math.cos(t));
    camera.lookAt(cam.tx, cam.ty, cam.tz);
  }

  /* Nhãn cơ 2D chiếu từ 3D */
  let LB = [], showLab = true;
  function buildLabels() {
    labs.textContent = ''; LB = [];
    const e = EXM[cur];
    if (e) {
      for (const [arr, r] of [[e.pri, 'p'], [e.sec, 's']]) {
        for (const k of arr) {
          const el = document.createElement('button');
          el.type = 'button';
          el.className = 'ml ' + r;
          el.textContent = MUS[k];
          el.title = `Bấm để xem bài tập gợi ý cho ${MUS[k]}`;
          el.addEventListener('click', ev => { ev.stopPropagation(); api.onMuscleClick && api.onMuscleClick(k); });
          labs.appendChild(el);
          LB.push({ k, r, el, ms: mus.filter(m => m.k === k).map(m => m.o), w: 0 });
        }
      }
    }
    lines.innerHTML = LB.map(o => `<line class="${o.r}"></line><circle class="${o.r}" r="4.5"></circle>`).join('');
    for (const o of LB) o.w = o.el.offsetWidth || 80;
  }
  function placeLabels() {
    const on = showLab && hl && LB.length > 0 && stage.clientHeight >= 380;
    labs.hidden = !on; lines.style.display = on ? '' : 'none';
    if (!on) return;
    const w = stage.clientWidth, h = stage.clientHeight;
    M.chest.getWorldPosition(tv);
    const cd = tv.distanceTo(camera.position);
    tv.project(camera);
    const cx = (tv.x + 1) / 2 * w;
    const Ls = [], Rs = [];
    for (const o of LB) {
      let best = o.ms[0], bd = 1e9;
      for (const m of o.ms) {
        m.getWorldPosition(tv2);
        const d = tv2.distanceTo(camera.position);
        if (d < bd) { bd = d; best = m; }
      }
      best.getWorldPosition(tv2); tv2.project(camera);
      o.x = (tv2.x + 1) / 2 * w; o.y = (1 - tv2.y) / 2 * h;
      o.far = bd > cd + 0.04; o.sd = o.x < cx ? -1 : 1;
      (o.sd < 0 ? Ls : Rs).push(o);
    }
    const lay = arr => {
      if (!arr.length) return;
      arr.sort((a, b) => a.y - b.y);
      let prev = -1e9;
      for (const o of arr) { o.ly = Math.max(o.y, prev + 32, 74); prev = o.ly; }
      const ov = prev - (h - 120);
      if (ov > 0) for (const o of arr) o.ly -= ov;
      const sd = arr[0].sd, ex = sd < 0 ? Math.min(...arr.map(o => o.x)) - 40 : Math.max(...arr.map(o => o.x)) + 40;
      for (const o of arr) o.lx = sd < 0 ? Math.max(ex, o.w + 10) : Math.min(ex, w - o.w - 10);
    };
    lay(Ls); lay(Rs);
    const ln = lines.children;
    LB.forEach((o, i) => {
      o.el.style.transform = `translate(${Math.round(o.sd < 0 ? o.lx - o.w : o.lx)}px,${Math.round(o.ly - 14)}px)`;
      o.el.classList.toggle('far', o.far);
      const L = ln[i * 2], C = ln[i * 2 + 1];
      L.setAttribute('x1', o.x); L.setAttribute('y1', o.y); L.setAttribute('x2', o.lx); L.setAttribute('y2', o.ly);
      C.setAttribute('cx', o.x); C.setAttribute('cy', o.y);
      L.classList.toggle('far', o.far); C.classList.toggle('far', o.far);
    });
  }

  function placeChair(mode) {
    if (mode === 'chair_back') {
      chair.position.set(0, 0, -0.58);
      seat.scale.set(0.46, 0.04, 0.42); seat.position.set(0, 0.44, 0);
      cl.forEach((o, i) => { o.scale.set(0.035, 0.42, 0.035); o.position.set((i % 2 ? -1 : 1) * 0.2, 0.21, i < 2 ? 0.18 : -0.18); });
      cb.scale.set(0.46, 0.22, 0.03); cb.position.set(0, 0.72, -0.2);
      cbp.forEach((o, i) => { o.scale.set(0.03, 0.46, 0.03); o.position.set((i ? -1 : 1) * 0.2, 0.62, -0.2); });
      return;
    }
    const a = A._pins.la, b = A._pins.ra, top = (a.y + b.y) / 2 - 0.03, front = Math.max(a.z, b.z) + 0.05, w = Math.abs(a.x - b.x) + 0.14;
    chair.position.set((a.x + b.x) / 2, 0, front);
    seat.scale.set(w, 0.04, 0.42); seat.position.set(0, top - 0.02, -0.21);
    cl.forEach((o, i) => { o.scale.set(0.035, top - 0.04, 0.035); o.position.set((i % 2 ? -1 : 1) * (w / 2 - 0.03), (top - 0.04) / 2, i < 2 ? -0.03 : -0.39); });
    cb.scale.set(w, 0.22, 0.03); cb.position.set(0, top + 0.33, -0.405);
    cbp.forEach((o, i) => { o.scale.set(0.03, 0.46, 0.03); o.position.set((i ? -1 : 1) * (w / 2 - 0.03), top + 0.21, -0.405); });
  }

  /* Vòng lặp vẽ */
  let clock = 0, loops = 0, playing = true, spd = 1, vis = true, suspended = false, last = 0, tt = 0, lastCue = null;
  function draw(dt) {
    pose(A, sample(A, ((clock % 1) + 1) % 1), true);
    if (A._cue !== lastCue) { lastCue = A._cue; cueEl.textContent = lastCue; }
    tt += dt;
    const pk = 0.34 + 0.26 * Math.sin(tt * 4.2);
    for (const k in mm) {
      const r = mm[k].userData.r;
      mm[k].emissiveIntensity = r === 3 ? 0.85 : r === 2 ? pk : r === 1 ? 0.35 : 0;
    }
    camStep(dt);
    ren.render(scene, camera);
    placeLabels();
  }
  function loop(t) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    if (!vis || suspended || document.hidden || !A) return;
    if (playing) {
      clock += dt * spd / A.dur;
      const l = Math.floor(clock);
      if (l !== loops) { loops = l; if (api.onLoop) api.onLoop(); }
    }
    draw(dt);
  }
  function theme() {
    const c = new T.Color(getComputedStyle(stage).backgroundColor);
    scene.background = c;
    floorM.color.copy(c).multiplyScalar(0.55);
  }
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    ren.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    lines.setAttribute('viewBox', `0 0 ${w} ${h}`);
    if (A) frameCam(false);
  }
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; }).observe(stage);
  theme();
  try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme); } catch (e) {}
  new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* Raycaster bấm & hover trực tiếp vào từng nhóm cơ trên mô hình AI 3D */
  const raycaster = new T.Raycaster();
  const ndc = new T.Vector2();
  function hitMuscle(clientX, clientY) {
    const rect = cv.getBoundingClientRect();
    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(hitMeshes, false);
    return hits.length ? hits[0].object.userData.muscleKey : null;
  }

  /* Xoay, phóng to & Click cơ trên 3D */
  const pts = new Map(); let pinch0 = 0, zf0 = 1, downPos = null, dragged = false;
  cv.addEventListener('pointerdown', e => {
    try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    downPos = { x: e.clientX, y: e.clientY }; dragged = false;
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      pinch0 = Math.hypot(a.x - b.x, a.y - b.y); zf0 = cam.zf;
    }
    stage.classList.add('drag');
  });
  cv.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId);
    if (!p) {
      // Hover nhận diện cơ trên 3D
      const mkKey = hitMuscle(e.clientX, e.clientY);
      if (mkKey !== hoverMuscle) {
        hoverMuscle = mkKey; paint();
      }
      if (mkKey && tipEl) {
        const rect = stage.getBoundingClientRect();
        tipEl.hidden = false;
        tipEl.textContent = `${MUS[mkKey]} · Bấm để gợi ý bài tập`;
        tipEl.style.left = clamp(e.clientX - rect.left + 14, 12, rect.width - 210) + 'px';
        tipEl.style.top = clamp(e.clientY - rect.top - 36, 56, rect.height - 80) + 'px';
        cv.style.cursor = 'pointer';
      } else {
        if (tipEl) tipEl.hidden = true;
        cv.style.cursor = 'grab';
      }
      return;
    }
    if (downPos && Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) dragged = true;
    if (pts.size === 2) {
      p.x = e.clientX; p.y = e.clientY;
      const [a, b] = [...pts.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch0 && d) cam.zf = clamp(zf0 * pinch0 / d, 0.45, 2.2);
      return;
    }
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    cam.th -= dx * 0.45; cam.gth = cam.th;
    cam.ph = clamp(cam.ph - dy * 0.35, 8, 102); cam.gph = cam.ph;
  });
  cv.addEventListener('pointerleave', () => {
    if (hoverMuscle) { hoverMuscle = null; paint(); }
    if (tipEl) tipEl.hidden = true;
  });
  const up = e => {
    pts.delete(e.pointerId);
    if (!dragged && downPos) {
      const mkKey = hitMuscle(e.clientX, e.clientY);
      if (mkKey && api.onMuscleClick) api.onMuscleClick(mkKey);
    }
    if (pts.size < 2) pinch0 = 0;
    if (!pts.size) { stage.classList.remove('drag'); downPos = null; }
  };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    cam.zf = clamp(cam.zf * Math.exp(e.deltaY * 0.01), 0.45, 2.2);
  }, { passive: false });
  cv.addEventListener('dblclick', () => { setView('def'); api.onView && api.onView('def'); });

  api.setEx = (id, o = {}) => {
    A = ANIM[id] || ANIM.stand;
    prep(A);
    cur = id;
    focusMuscle = null;
    paint();
    buildLabels();
    const b = A._b;
    const pr = A.prop || 'none';
    matM.visible = pr === 'mat';
    matM.position.set(b.cx, 0.005, b.cz);
    chair.visible = pr === 'chair' || pr === 'chair_back';
    if (chair.visible) placeChair(pr);
    const hasBarbell = pr === 'barbell_neck' || pr === 'barbell_hand' || pr === 'bench_barbell' || pr === 'bench_hip';
    barbell.visible = hasBarbell;
    const hasDb = pr === 'dumbbells' || pr === 'bench_db';
    dbMeshes.forEach(m => { m.visible = hasDb; });
    pullupBar.visible = pr === 'pullupbar';
    if (pullupBar.visible) pullupBar.position.set(b.cx, 0, b.cz);
    dipBars.visible = pr === 'dipbars';
    if (dipBars.visible) dipBars.position.set(b.cx, 0, b.cz);
    gymBench.visible = pr === 'bench_barbell' || pr === 'bench_db' || pr === 'bench_hip';
    if (gymBench.visible) {
      gymBench.position.set(b.cx, 0, pr === 'bench_hip' ? b.cz - 0.55 : b.cz + 0.15);
      bPad.rotation.x = pr === 'bench_db' ? -0.46 : 0;
    }
    cableTower.visible = pr === 'cable';
    if (cableTower.visible) cableTower.position.set(b.cx, 0, b.cz);

    floorGrp.position.set(b.cx, 0, b.cz);
    key.position.set(b.cx + 2.4, 4.6, b.cz + 3.4);
    key.target.position.set(b.cx, 0, b.cz);
    key.target.updateMatrixWorld();

    setView(o.view || 'def');
    frameCam(!!o.snap);
    if (o.snap) { cam.th = cam.gth; cam.ph = cam.gph; cam.r = cam.gr * cam.zf; }
    clock = o.t || 0; loops = Math.floor(clock);
    draw(0);
  };
  api.focusMuscle = k => {
    focusMuscle = k;
    paint();
    if (k && ['back', 'lowback', 'glutes', 'hams', 'calves', 'triceps'].includes(k)) {
      setView('back'); api.onView && api.onView('back');
    } else if (k) {
      setView('front'); api.onView && api.onView('front');
    }
  };
  api.play = b => { playing = b; };
  api.isPlaying = () => playing;
  api.suspend = b => { suspended = b; };
  api.speed = v => { spd = v; };
  api.view = v => { if (A) setView(v); };
  api.zoom = f => { cam.zf = clamp(cam.zf * f, 0.45, 2.2); };
  api.labels = b => { showLab = b; };
  api.cur = () => cur;
  api.mount = el => { el.appendChild(stage); resize(); if (A) frameCam(true); };
  requestAnimationFrame(loop);
  return api;
};

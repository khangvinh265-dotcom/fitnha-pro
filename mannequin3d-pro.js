/* KKP Fitness Pro — Mô hình AI 3D Giải Phẫu Sắc Nét (Sculpted Parametric Mesh + PBR Studio Environment + 35 Bài Tập + 12 Nhóm Cơ Tương Tác) */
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
  const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.75 : 2));
  ren.shadowMap.enabled = true;
  ren.shadowMap.type = T.PCFSoftShadowMap;
  ren.toneMapping = T.ACESFilmicToneMapping;
  ren.toneMappingExposure = 1.12;
  ren.outputEncoding = T.sRGBEncoding;

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 0.05, 60);

  /* ==================== STUDIO ENVIRONMENT MAP (PBR REFLECTIONS) ==================== */
  (function buildStudioEnv() {
    try {
      const pmrem = new T.PMREMGenerator(ren);
      pmrem.compileEquirectangularShader();
      const envScene = new T.Scene();
      envScene.background = new T.Color(0x0d1f1b);

      const addPanel = (color, pos, scale, rot = [0, 0, 0]) => {
        const m = new T.Mesh(
          new T.PlaneGeometry(scale[0], scale[1]),
          new T.MeshBasicMaterial({ color, side: T.DoubleSide })
        );
        m.position.set(pos[0], pos[1], pos[2]);
        m.rotation.set(rot[0], rot[1], rot[2]);
        envScene.add(m);
      };
      // Softbox chính (ấm, nổi khối cơ)
      addPanel(0xfff6e5, [4, 5, 5], [6, 5], [-0.5, 0.6, 0]);
      // Softbox đỉnh đầu
      addPanel(0xeef6ff, [0, 7, 1], [6, 6], [Math.PI / 2, 0, 0]);
      // Rim light trái (vàng champagne nhẹ)
      addPanel(0xe8d3a0, [-6, 3, -3], [4, 6], [0, 1.1, 0]);
      // Rim light phải (xanh ngọc malachite nhẹ)
      addPanel(0x5eead4, [6, 2.5, -4], [4, 5], [0, -1.0, 0]);
      // Bounce từ sàn
      addPanel(0x163830, [0, -4, 0], [10, 10], [-Math.PI / 2, 0, 0]);

      scene.environment = pmrem.fromScene(envScene, 0.04).texture;
      pmrem.dispose();
    } catch (e) {}
  })();

  /* ==================== ÁNH SÁNG STUDIO 4 ĐIỂM ==================== */
  scene.add(new T.HemisphereLight(0xf6f9ff, 0x102822, 0.68));

  const key = new T.DirectionalLight(0xfff7eb, 1.35);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  const sc = key.shadow.camera;
  sc.left = -2.2; sc.right = 2.2; sc.top = 2.5; sc.bottom = -2.0; sc.near = 0.5; sc.far = 14;
  key.shadow.bias = -0.0003; key.shadow.normalBias = 0.018;
  scene.add(key, key.target);

  const fill = new T.DirectionalLight(0xdbeafe, 0.45);
  fill.position.set(-3.2, 1.8, 2.8);
  scene.add(fill);

  const rimL = new T.DirectionalLight(0xe8d3a0, 0.85);
  rimL.position.set(-3.4, 3.0, -3.4);
  scene.add(rimL);

  const rimR = new T.DirectionalLight(0x38bdf8, 0.62);
  rimR.position.set(3.4, 2.2, -2.8);
  scene.add(rimR);

  /* ==================== SÂN KHẤU STUDIO ==================== */
  const floorGrp = new T.Group();
  scene.add(floorGrp);
  const floorM = new T.MeshStandardMaterial({ roughness: 0.72, metalness: 0.18, envMapIntensity: 0.6 });
  const floor = new T.Mesh(new T.CircleGeometry(3.4, 96), floorM);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floorGrp.add(floor);

  const ring1 = new T.Mesh(new T.RingGeometry(1.12, 1.14, 128), new T.MeshBasicMaterial({ color: 0xe8d3a0, transparent: true, opacity: 0.34 }));
  ring1.rotation.x = -Math.PI / 2; ring1.position.y = 0.004;
  floorGrp.add(ring1);

  const ring2 = new T.Mesh(new T.RingGeometry(1.62, 1.635, 128), new T.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.18 }));
  ring2.rotation.x = -Math.PI / 2; ring2.position.y = 0.004;
  floorGrp.add(ring2);

  const grid = new T.GridHelper(4.8, 16, 0x8fb3a1, 0x2c5c50);
  grid.position.y = 0.003;
  grid.material.transparent = true;
  grid.material.opacity = 0.14;
  floorGrp.add(grid);

  /* ==================== VẬT LIỆU PBR CAO CẤP ==================== */
  const SPH = new T.SphereGeometry(1, 32, 24);
  const CYL = new T.CylinderGeometry(1, 1, 1, 24);
  const BOX = new T.BoxGeometry(1, 1, 1);

  // Da/thân hình tượng điêu khắc màu sứ titan ấm (cực kỳ nổi khối dưới ánh sáng studio)
  const bodyMat = new T.MeshPhysicalMaterial({
    color: 0xd6dce4, roughness: 0.42, metalness: 0.08,
    clearcoat: 0.18, clearcoatRoughness: 0.48, envMapIntensity: 1.05
  });
  const jointMat = new T.MeshPhysicalMaterial({
    color: 0x7c8a9e, roughness: 0.34, metalness: 0.42,
    clearcoat: 0.25, clearcoatRoughness: 0.35, envMapIntensity: 1.1
  });
  const suitMat = new T.MeshStandardMaterial({
    color: 0x161b26, roughness: 0.62, metalness: 0.12, envMapIntensity: 0.8
  });
  const trimGoldMat = new T.MeshStandardMaterial({
    color: 0xc8a45d, roughness: 0.28, metalness: 0.78, envMapIntensity: 1.3
  });
  const visorMat = new T.MeshPhysicalMaterial({
    color: 0x0ea5e9, emissive: 0x06b6d4, emissiveIntensity: 0.9,
    roughness: 0.08, metalness: 0.9, clearcoat: 1.0
  });
  const chromeMat = new T.MeshStandardMaterial({
    color: 0xe6edf5, roughness: 0.14, metalness: 0.94, envMapIntensity: 1.45
  });
  const knurlMat = new T.MeshStandardMaterial({
    color: 0x94a3b8, roughness: 0.48, metalness: 0.82, envMapIntensity: 1.0
  });
  const plateMat = new T.MeshStandardMaterial({
    color: 0x151821, roughness: 0.42, metalness: 0.35, envMapIntensity: 0.9
  });
  const plateRingMat = new T.MeshStandardMaterial({
    color: 0xd9603b, roughness: 0.35, metalness: 0.3, envMapIntensity: 0.9
  });
  const padMat = new T.MeshStandardMaterial({
    color: 0x1c2333, roughness: 0.76, metalness: 0.08, envMapIntensity: 0.6
  });

  const mm = {};
  for (const k in MUS) {
    mm[k] = new T.MeshPhysicalMaterial({
      color: 0xc7d0dc, roughness: 0.38, metalness: 0.10,
      clearcoat: 0.22, clearcoatRoughness: 0.42, envMapIntensity: 1.1
    });
  }

  /* ==================== BỘ TẠO KHỐI ĐIÊU KHẮC GIẢI PHẪU (PARAMETRIC LOFT) ==================== */
  // Tạo khối giải phẫu mượt liên tục từ các lát cắt elip có biến dạng theo góc theta
  function sculptLoft(slices, radialSegs = 28) {
    const verts = [];
    const uvs = [];
    const indices = [];
    const rows = slices.length;

    for (let r = 0; r < rows; r++) {
      const s = slices[r];
      const v = r / (rows - 1);
      for (let c = 0; c <= radialSegs; c++) {
        const u = c / radialSegs;
        const a = u * Math.PI * 2;
        const sinA = Math.sin(a), cosA = Math.cos(a);
        // z hướng về trước (+Z), x hướng sang ngang
        let rx = s.rx;
        let rz = cosA >= 0 ? (s.rzF ?? s.rz) : (s.rzB ?? s.rz);
        // Rãnh giữa ngực/bụng hoặc cột sống (pinch)
        if (s.grooveF && cosA > 0) rz -= s.grooveF * Math.pow(cosA, 6);
        if (s.grooveB && cosA < 0) rz -= s.grooveB * Math.pow(-cosA, 6);
        // Vuốt phẳng nhẹ mặt bên hoặc tạo hõm
        if (s.square) {
          const sq = 1 + s.square * Math.pow(Math.abs(sinA * cosA), 1.5);
          rx *= sq; rz *= sq;
        }
        const x = sinA * rx + (s.ox || 0);
        const y = s.y;
        const z = cosA * rz + (s.oz || 0);
        verts.push(x, y, z);
        uvs.push(u, v);
      }
    }
    const stride = radialSegs + 1;
    const yAsc = slices[rows - 1].y >= slices[0].y;
    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < radialSegs; c++) {
        const i0 = r * stride + c;
        const i1 = i0 + 1;
        const i2 = i0 + stride;
        const i3 = i2 + 1;
        if (yAsc) indices.push(i0, i1, i2, i1, i3, i2);
        else indices.push(i0, i2, i1, i1, i2, i3);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // Tạo miếng cơ điêu khắc dẹt, bo mềm ôm sát bề mặt thân (thay cho hình cầu lồi)
  function musclePlate(w, h, d, curveX = 0.025, taperBot = 0.85, segs = 20) {
    const geo = new T.SphereGeometry(1, segs, segs);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const t = (y + 1) * 0.5; // 0 = đáy, 1 = đỉnh
      const wScale = taperBot + (1 - taperBot) * t;
      // Làm phẳng mặt trong (z < 0) để bám sát thân
      const zMod = z < 0 ? z * 0.35 : z;
      const nx = x * w * wScale;
      const ny = y * h;
      // Uốn cong nhẹ ôm theo lồng ngực / chi
      const nz = zMod * d - curveX * (x * x);
      pos.setXYZ(i, nx, ny, nz);
    }
    geo.computeVertexNormals();
    return geo;
  }

  // Hình khối chi giải phẫu (đùi, cẳng chân, bắp tay, cẳng tay)
  const thighGeo = sculptLoft([
    { y: 0.03, rx: 0.068, rz: 0.068 },
    { y: -0.02, rx: 0.088, rz: 0.092, oz: -0.004 },
    { y: -0.11, rx: 0.086, rz: 0.090, oz: 0.002 },
    { y: -0.22, rx: 0.078, rz: 0.082, oz: 0.005 },
    { y: -0.34, rx: 0.064, rz: 0.066, oz: 0.004 },
    { y: -0.42, rx: 0.053, rz: 0.056 },
    { y: -0.45, rx: 0.036, rz: 0.038 }
  ], 26);

  const shinGeo = sculptLoft([
    { y: 0.02, rx: 0.046, rz: 0.048 },
    { y: -0.03, rx: 0.054, rz: 0.056 },
    { y: -0.11, rx: 0.059, rz: 0.063, oz: -0.010 }, // Bắp chân nổi nhẹ phía sau
    { y: -0.20, rx: 0.052, rz: 0.055, oz: -0.007 },
    { y: -0.32, rx: 0.038, rz: 0.041, oz: -0.002 },
    { y: -0.41, rx: 0.035, rz: 0.038 },
    { y: -0.44, rx: 0.022, rz: 0.024 }
  ], 24);

  const upperArmGeo = sculptLoft([
    { y: 0.03, rx: 0.042, rz: 0.044 },
    { y: -0.02, rx: 0.055, rz: 0.058 },
    { y: -0.11, rx: 0.052, rz: 0.056, oz: 0.002 },
    { y: -0.21, rx: 0.045, rz: 0.047 },
    { y: -0.28, rx: 0.039, rz: 0.040 },
    { y: -0.31, rx: 0.024, rz: 0.025 }
  ], 24);

  const forearmGeo = sculptLoft([
    { y: 0.02, rx: 0.036, rz: 0.038 },
    { y: -0.05, rx: 0.045, rz: 0.046, oz: 0.003 }, // Cơ cẳng tay (brachioradialis)
    { y: -0.14, rx: 0.036, rz: 0.037 },
    { y: -0.24, rx: 0.028, rz: 0.025 },
    { y: -0.26, rx: 0.020, rz: 0.018 }
  ], 22);

  // Thân giữa (Eo - Bụng) điêu khắc gọn
  const waistGeo = sculptLoft([
    { y: -0.02, rx: 0.132, rzF: 0.095, rzB: 0.095, grooveB: 0.008 },
    { y: 0.04, rx: 0.122, rzF: 0.090, rzB: 0.088, grooveF: 0.006, grooveB: 0.010 },
    { y: 0.11, rx: 0.120, rzF: 0.092, rzB: 0.088, grooveF: 0.008, grooveB: 0.012 },
    { y: 0.18, rx: 0.134, rzF: 0.098, rzB: 0.094, grooveF: 0.006, grooveB: 0.012 },
    { y: 0.22, rx: 0.140, rzF: 0.100, rzB: 0.098 }
  ], 32);

  // Lồng ngực V-taper (rộng vai, thắt eo, rãnh ức & rãnh sống lưng)
  const chestGeo = sculptLoft([
    { y: -0.02, rx: 0.132, rzF: 0.095, rzB: 0.094, grooveB: 0.010 },
    { y: 0.05, rx: 0.146, rzF: 0.104, rzB: 0.100, grooveF: 0.008, grooveB: 0.012 },
    { y: 0.13, rx: 0.168, rzF: 0.112, rzB: 0.108, grooveF: 0.012, grooveB: 0.014, square: 0.06 },
    { y: 0.21, rx: 0.186, rzF: 0.106, rzB: 0.104, grooveF: 0.008, grooveB: 0.012, square: 0.08 },
    { y: 0.26, rx: 0.142, rzF: 0.076, rzB: 0.082 },
    { y: 0.29, rx: 0.065, rzF: 0.055, rzB: 0.058 }
  ], 36);

  // Hông & Quần compression điêu khắc
  const pelvisGeo = sculptLoft([
    { y: -0.07, rx: 0.118, rzF: 0.082, rzB: 0.098 },
    { y: -0.01, rx: 0.156, rzF: 0.102, rzB: 0.114, grooveB: 0.014 },
    { y: 0.05, rx: 0.152, rzF: 0.100, rzB: 0.104, grooveB: 0.010 },
    { y: 0.105, rx: 0.134, rzF: 0.094, rzB: 0.094 }
  ], 32);

  // Đầu điêu khắc sắc nét (hàm gọn, gò má, hộp sọ chuẩn tỷ lệ)
  const headGeo = sculptLoft([
    { y: 0.072, rx: 0.036, rzF: 0.052, rzB: 0.038, oz: 0.018 }, // Cằm
    { y: 0.102, rx: 0.066, rzF: 0.082, rzB: 0.068, oz: 0.012 }, // Hàm
    { y: 0.145, rx: 0.084, rzF: 0.096, rzB: 0.094, oz: 0.005 }, // Thái dương / Mắt
    { y: 0.195, rx: 0.088, rzF: 0.096, rzB: 0.102, oz: -0.002 }, // Trán
    { y: 0.242, rx: 0.068, rzF: 0.076, rzB: 0.082, oz: -0.005 },
    { y: 0.268, rx: 0.012, rzF: 0.014, rzB: 0.014, oz: -0.005 }
  ], 32);

  // Cổ giải phẫu (cơ ức đòn chũm nhẹ)
  const neckGeo = sculptLoft([
    { y: -0.01, rx: 0.058, rz: 0.056 },
    { y: 0.035, rx: 0.048, rz: 0.048 },
    { y: 0.085, rx: 0.046, rz: 0.047 }
  ], 22);

  // Các mảng cơ giải phẫu điêu khắc sẵn
  const pecGeo = musclePlate(0.070, 0.052, 0.024, 0.026, 0.78);
  const latGeo = musclePlate(0.068, 0.125, 0.026, 0.024, 0.55);
  const trapGeo = musclePlate(0.068, 0.068, 0.022, 0.018, 0.7);
  const abBlockGeo = musclePlate(0.030, 0.022, 0.014, 0.006, 0.92, 14);
  const obliqueGeo = musclePlate(0.034, 0.088, 0.032, 0.015, 0.85);
  const lowbackGeo = musclePlate(0.034, 0.092, 0.022, 0.008, 0.9);
  const deltGeo = musclePlate(0.058, 0.068, 0.048, 0.018, 0.65);
  const bicepGeo = musclePlate(0.036, 0.095, 0.024, 0.012, 0.78);
  const tricepGeo = musclePlate(0.038, 0.105, 0.026, 0.012, 0.72);
  const gluteGeo = musclePlate(0.072, 0.084, 0.042, 0.022, 0.82);
  const quadMainGeo = musclePlate(0.048, 0.148, 0.028, 0.018, 0.72);
  const quadOutGeo = musclePlate(0.036, 0.135, 0.028, 0.015, 0.76);
  const hamGeo = musclePlate(0.052, 0.146, 0.028, 0.018, 0.74);
  const calfGeo = musclePlate(0.030, 0.098, 0.026, 0.012, 0.52);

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
  const mu = (par, k, geo, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
    const o = add(par, geo, mm[k], x, y, z, sx, sy, sz);
    o.rotation.set(rx, ry, rz);
    o.userData.muscleKey = k;
    mus.push({ k, o });
    hitMeshes.push(o);
    return o;
  };

  /* ==================== CẤU TRÚC GIẢI PHẪU ĐIÊU KHẮC ==================== */
  const H0 = 0.935;
  const root = new T.Group();
  root.rotation.order = 'YXZ';
  M.root = root;
  scene.add(root);

  // Hông & Quần compression ôm sát + Đai lưng vàng đồng
  add(root, pelvisGeo, suitMat, 0, 0, 0);
  add(root, CYL, trimGoldMat, 0, 0.098, 0, 0.136, 0.016, 0.096);
  for (const s of [1, -1]) {
    mu(root, 'glutes', gluteGeo, s * 0.068, -0.008, -0.088, 0.08, Math.PI - s * 0.18, -s * 0.06);
  }
  mark(root, 'pelvis', 0, 0.03, 0, 0.105);

  const SIDES = [['l', 1], ['r', -1]];
  for (const [L, s] of SIDES) {
    const hip = grp(root, L + 'Hip', s * 0.094, 0, 0);
    add(hip, thighGeo, bodyMat);
    // Ống quần compression ôm đùi trên
    add(hip, thighGeo, suitMat, 0, 0.006, 0, 1.035, 0.34, 1.035);
    // Đùi trước (Rectus Femoris + Vastus Lateralis ôm gọn đùi)
    mu(hip, 'quads', quadMainGeo, s * 0.006, -0.22, 0.068, 0.04, s * 0.08, 0);
    mu(hip, 'quads', quadOutGeo, s * 0.056, -0.23, 0.025, 0.02, s * 0.78, -s * 0.05);
    // Đùi sau (Hamstrings)
    mu(hip, 'hams', hamGeo, s * 0.008, -0.225, -0.066, -0.03, Math.PI - s * 0.08, 0);

    const kn = grp(hip, L + 'Knee', 0, -0.43, 0);
    add(kn, SPH, bodyMat, 0, 0, 0.008, 0.049, 0.052, 0.048);
    mark(kn, L + 'Knee', 0, -0.01, 0.015, 0.055);
    add(kn, shinGeo, bodyMat);
    // Bắp chân 2 đầu hình kim cương
    mu(kn, 'calves', calfGeo, -s * 0.016, -0.125, -0.046, 0.04, Math.PI + s * 0.22, s * 0.06);
    mu(kn, 'calves', calfGeo, s * 0.022, -0.132, -0.042, 0.04, Math.PI - s * 0.25, -s * 0.06);

    const an = grp(kn, L + 'Ank', 0, -0.42, 0);
    add(an, SPH, jointMat, 0, 0, 0, 0.036, 0.036, 0.036);
    mark(an, L + 'AnkP', 0, 0, 0, 0.04);

    // Giày thể thao điêu khắc (thân giày + mũi giày + gót + đế nổi khối)
    const shoe = new T.Group();
    const shoeUpper = add(shoe, SPH, suitMat, 0, -0.032, 0.048, 0.042, 0.034, 0.118);
    shoeUpper.rotation.x = 0.04;
    add(shoe, BOX, trimGoldMat, 0, -0.058, 0.046, 0.076, 0.014, 0.225); // Đế giữa vàng đồng
    add(shoe, BOX, plateMat, 0, -0.067, 0.046, 0.078, 0.007, 0.232); // Đế ngoài cao su
    add(shoe, SPH, suitMat, 0, -0.022, -0.042, 0.038, 0.036, 0.042); // Gót giày
    an.add(shoe);
    mark(an, L + 'Heel', 0, -0.04, -0.045, 0.036);
    mark(an, L + 'Toe', 0, -0.045, 0.145, 0.027);
  }

  // Eo & Bụng 6 múi điêu khắc phẳng mịn + Bụng chéo + Lưng dưới
  const spn = grp(root, 'spine', 0, 0.1, 0);
  add(spn, waistGeo, bodyMat);
  for (let row = 0; row < 3; row++) {
    for (const s of [1, -1]) {
      mu(spn, 'abs', abBlockGeo, s * 0.031, 0.158 - row * 0.047, 0.086 - row * 0.003, 0.02, s * 0.16, 0);
    }
  }
  for (const s of [1, -1]) {
    mu(spn, 'obliques', obliqueGeo, s * 0.106, 0.095, 0.028, 0, s * 1.15, -s * 0.08);
    mu(spn, 'lowback', lowbackGeo, s * 0.042, 0.088, -0.076, 0, Math.PI - s * 0.2, 0);
  }
  mark(spn, 'abd', 0, 0.1, 0.005, 0.092);

  // Lồng ngực, Cơ ngực (Pecs), Lưng xô V-taper (Lats) & Cầu vai (Traps)
  const ch = grp(spn, 'chest', 0, 0.2, 0);
  add(ch, chestGeo, bodyMat);
  // Cầu xương đòn + cơ thang nối liền cổ và vai (tránh hở khớp khi giơ tay cao)
  const clav = add(ch, CYL, bodyMat, 0, 0.228, 0.008, 0.044, 0.34, 0.046);
  clav.rotation.z = Math.PI / 2;
  for (const s of [1, -1]) {
    mu(ch, 'chest', pecGeo, s * 0.078, 0.152, 0.096, -0.06, s * 0.26, -s * 0.06);
    mu(ch, 'back', latGeo, s * 0.102, 0.098, -0.076, 0.05, Math.PI - s * 0.42, -s * 0.22);
    mu(ch, 'back', trapGeo, s * 0.062, 0.208, -0.080, -0.12, Math.PI - s * 0.2, s * 0.18);
  }
  // Điểm nhấn biểu tượng AI tinh tế trên ngực
  add(ch, CYL, trimGoldMat, 0, 0.162, 0.108, 0.013, 0.006, 0.013).rotation.x = Math.PI / 2;
  mark(ch, 'scap', 0, 0.15, 0, 0.105);

  // Cổ & Đầu điêu khắc sắc nét
  const nk = grp(ch, 'neck', 0, 0.275, 0);
  add(nk, neckGeo, bodyMat);
  add(nk, headGeo, bodyMat);
  // Tóc/mũ thể thao ôm khít hộp sọ
  const cap = new T.Mesh(new T.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, 1.32), suitMat);
  cap.position.set(0, 0.175, -0.006);
  cap.scale.set(0.092, 0.102, 0.105);
  cap.rotation.x = -0.34;
  cap.castShadow = true;
  nk.add(cap);
  // Kính Visor thanh mảnh hiện đại
  const visor = new T.Mesh(new T.CylinderGeometry(0.089, 0.086, 0.026, 28, 1, true, -Math.PI * 0.34, Math.PI * 0.68), visorMat);
  visor.position.set(0, 0.154, 0.012);
  nk.add(visor);
  for (const s of [1, -1]) {
    add(nk, CYL, suitMat, s * 0.086, 0.154, 0.002, 0.016, 0.012, 0.016).rotation.z = Math.PI / 2;
    add(nk, SPH, trimGoldMat, s * 0.092, 0.154, 0.002, 0.006, 0.006, 0.006);
  }
  mark(nk, 'head', 0, 0.158, 0.012, 0.11);

  // Vai (Deltoid ôm khít), Tay trước, Tay sau, Cẳng tay & Bàn tay điêu khắc + Tạ đơn
  const dbMeshes = [];
  for (const [L, s] of SIDES) {
    const sh = grp(ch, L + 'Sh', s * 0.194, 0.218, 0);
    add(sh, SPH, bodyMat, 0, 0, 0, 0.048, 0.048, 0.048);
    // Cơ vai 3 bó liền mạch ôm đầu cánh tay
    mu(sh, 'shoulders', deltGeo, s * 0.022, -0.018, 0.002, 0, s * Math.PI / 2, -s * 0.14);

    add(sh, upperArmGeo, bodyMat);
    mu(sh, 'biceps', bicepGeo, s * 0.004, -0.142, 0.044, 0, s * 0.12, 0);
    mu(sh, 'triceps', tricepGeo, s * 0.008, -0.132, -0.044, 0, Math.PI - s * 0.14, 0);

    const el = grp(sh, L + 'El', 0, -0.29, 0);
    add(el, SPH, bodyMat, 0, 0, 0, 0.037, 0.037, 0.037);
    mark(el, L + 'Elb', 0, 0, 0, 0.044);
    add(el, forearmGeo, bodyMat);
    // Băng cổ tay thể thao (đen + viền vàng đồng)
    add(el, CYL, suitMat, 0, -0.215, 0, 0.031, 0.044, 0.029);
    add(el, CYL, trimGoldMat, 0, -0.194, 0, 0.032, 0.006, 0.030);

    const wr = grp(el, L + 'Wr', 0, -0.25, 0);
    mark(wr, L + 'WrP', 0, 0, 0, 0.03);
    // Bàn tay điêu khắc (lòng bàn tay + ngón nắm gọn)
    add(wr, SPH, suitMat, 0, -0.034, 0.004, 0.024, 0.038, 0.032);
    add(wr, SPH, bodyMat, 0, -0.068, 0.008, 0.022, 0.026, 0.022);

    // Tạ đơn lục giác chuẩn Gym
    const db = new T.Group();
    db.position.set(0, -0.065, 0);
    const handle = new T.Mesh(CYL, knurlMat);
    handle.scale.set(0.014, 0.16, 0.014); handle.rotation.z = Math.PI / 2;
    db.add(handle);
    for (const dx of [-0.082, 0.082]) {
      const w = new T.Mesh(new T.CylinderGeometry(0.056, 0.056, 0.044, 6), plateMat);
      w.position.x = dx; w.rotation.z = Math.PI / 2; w.castShadow = true;
      db.add(w);
      const rg = new T.Mesh(new T.CylinderGeometry(0.058, 0.058, 0.007, 6), trimGoldMat);
      rg.position.x = dx; rg.rotation.z = Math.PI / 2;
      db.add(rg);
    }
    db.visible = false;
    wr.add(db);
    dbMeshes.push(db);
  }

  /* ==================== ĐẠO CỤ & MÁY TẬP 3D STUDIO (NÉT CĂNG PBR) ==================== */
  const steelDarkMat = new T.MeshStandardMaterial({ color: 0x1a2230, roughness: 0.34, metalness: 0.80, envMapIntensity: 1.25 });
  const steelMidMat = new T.MeshStandardMaterial({ color: 0x334155, roughness: 0.28, metalness: 0.86, envMapIntensity: 1.35 });
  const leatherMat = new T.MeshPhysicalMaterial({ color: 0x151b26, roughness: 0.54, metalness: 0.08, clearcoat: 0.22, clearcoatRoughness: 0.44, envMapIntensity: 0.85 });
  const rubberMat = new T.MeshStandardMaterial({ color: 0x0e1218, roughness: 0.88, metalness: 0.06, envMapIntensity: 0.45 });
  const cableWireMat = new T.MeshStandardMaterial({ color: 0xdbe4f0, roughness: 0.20, metalness: 0.94, envMapIntensity: 1.4 });
  const wallMat = new T.MeshStandardMaterial({ color: 0x162b25, roughness: 0.72, metalness: 0.08, envMapIntensity: 0.65 });
  const wallSlatMat = new T.MeshStandardMaterial({ color: 0x244239, roughness: 0.60, metalness: 0.14, envMapIntensity: 0.8 });

  const cp = (par, m) => { const o = new T.Mesh(BOX, m); o.castShadow = true; o.receiveShadow = true; par.add(o); return o; };
  const cc = (par, m, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(CYL, m); o.rotation.set(rx, ry, rz); o.castShadow = true; o.receiveShadow = true; par.add(o); return o; };
  const addWeightStack = (par, x, y, z, w = 0.24, d = 0.14, count = 9) => {
    const g = new T.Group(); g.position.set(x, y, z);
    for (let i = 0; i < count; i++) {
      const p = cp(g, i % 2 ? steelDarkMat : plateMat);
      p.scale.set(w, 0.052, d); p.position.y = 0.12 + i * 0.062;
    }
    for (const s of [-1, 1]) {
      const rod = cc(g, chromeMat); rod.scale.set(0.011, 1.82, 0.011); rod.position.set(s * (w * 0.36), 0.92, 0);
      const post = cp(g, steelDarkMat); post.scale.set(0.045, 2.05, 0.045); post.position.set(s * (w * 0.58 + 0.03), 1.025, 0);
    }
    const topCap = cp(g, steelDarkMat); topCap.scale.set(w + 0.16, 0.055, d + 0.06); topCap.position.set(0, 2.04, 0);
    const botBase = cp(g, rubberMat); botBase.scale.set(w + 0.18, 0.05, d + 0.12); botBase.position.set(0, 0.025, 0);
    const pin = cc(g, trimGoldMat, Math.PI / 2); pin.scale.set(0.012, 0.06, 0.012); pin.position.set(0, 0.12 + 4 * 0.062, -d / 2 - 0.02);
    par.add(g);
    return g;
  };
  const addPulley = (par, x, y, z, r = 0.055) => {
    const wheel = cc(par, steelMidMat, 0, 0, Math.PI / 2);
    wheel.scale.set(r, 0.024, r); wheel.position.set(x, y, z);
    const hub = cc(par, trimGoldMat, 0, 0, Math.PI / 2);
    hub.scale.set(r * 0.35, 0.032, r * 0.35); hub.position.set(x, y, z);
    return wheel;
  };
  const syncCableSeg = (mesh, ax, ay, az, bx, by, bz, r = 0.0045) => {
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const len = Math.max(0.02, Math.hypot(dx, dy, dz));
    mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
    mesh.scale.set(r, len, r);
    tv.set(dx, dy, dz).normalize();
    mesh.quaternion.setFromUnitVectors(UP_VEC, tv);
  };
  const UP_VEC = new T.Vector3(0, 1, 0);

  // 1. Thảm tập Studio có viền vàng đồng & rãnh chống trượt
  const matM = new T.Group(); scene.add(matM);
  const matBase = cp(matM, new T.MeshStandardMaterial({ color: 0x132822, roughness: 0.88, metalness: 0.06 }));
  matBase.scale.set(0.76, 0.012, 2.02); matBase.position.y = 0.006;
  const matInner = cp(matM, new T.MeshStandardMaterial({ color: 0x19352d, roughness: 0.84, metalness: 0.08 }));
  matInner.scale.set(0.70, 0.014, 1.94); matInner.position.y = 0.0065;
  for (const s of [-1, 1]) {
    const trimZ = cp(matM, trimGoldMat); trimZ.scale.set(0.70, 0.015, 0.008); trimZ.position.set(0, 0.0068, s * 0.965);
    const trimX = cp(matM, trimGoldMat); trimX.scale.set(0.008, 0.015, 1.94); trimX.position.set(s * 0.348, 0.0068, 0);
  }

  // 2. Tường Studio kiến trúc (cho Hít đất tựa tường & Ngồi dựa tường)
  const studioWall = new T.Group(); scene.add(studioWall);
  const wPanel = cp(studioWall, wallMat); wPanel.scale.set(1.75, 2.25, 0.09); wPanel.position.set(0, 1.125, 0);
  const wBase = cp(studioWall, steelDarkMat); wBase.scale.set(1.78, 0.09, 0.11); wBase.position.set(0, 0.045, 0);
  const wTrim = cp(studioWall, trimGoldMat); wTrim.scale.set(1.76, 0.018, 0.105); wTrim.position.set(0, 1.48, 0);
  for (let i = -5; i <= 5; i++) {
    const slat = cp(studioWall, wallSlatMat);
    slat.scale.set(0.06, 2.12, 0.102); slat.position.set(i * 0.145, 1.14, 0);
  }
  studioWall.visible = false;

  // 3. Ghế tập chắc chắn / Bục tập (cho Bench Dip, Bulgarian Split, Incline Push-up)
  const chair = new T.Group(); scene.add(chair);
  const seat = cp(chair, leatherMat);
  const seatTrim = cp(chair, trimGoldMat);
  const cl = [cp(chair, steelDarkMat), cp(chair, steelDarkMat), cp(chair, steelDarkMat), cp(chair, steelDarkMat)];
  const cFeet = [cp(chair, rubberMat), cp(chair, rubberMat), cp(chair, rubberMat), cp(chair, rubberMat)];
  const cb = cp(chair, leatherMat);
  const cbp = [cp(chair, steelDarkMat), cp(chair, steelDarkMat)];
  chair.visible = false;

  // 4. Thanh tạ đòn Olympic chuẩn phòng Gym + Đệm mông Hip Thrust
  const barbell = new T.Group(); scene.add(barbell);
  const barShaft = cc(barbell, chromeMat, 0, 0, Math.PI / 2);
  barShaft.scale.set(0.015, 1.78, 0.015);
  for (const kx of [-0.36, 0.36]) {
    const kn = cc(barbell, knurlMat, 0, 0, Math.PI / 2);
    kn.scale.set(0.016, 0.28, 0.016); kn.position.x = kx;
  }
  const hipPad = cc(barbell, leatherMat, 0, 0, Math.PI / 2);
  hipPad.scale.set(0.044, 0.42, 0.044); hipPad.visible = false;
  for (const s of [-1, 1]) {
    const sleeve = cc(barbell, chromeMat, 0, 0, Math.PI / 2);
    sleeve.scale.set(0.025, 0.26, 0.025); sleeve.position.x = s * 0.69;
    const collar = cc(barbell, trimGoldMat, 0, 0, Math.PI / 2);
    collar.scale.set(0.033, 0.024, 0.033); collar.position.x = s * 0.56;
    const lock = cc(barbell, trimGoldMat, 0, 0, Math.PI / 2);
    lock.scale.set(0.032, 0.022, 0.032); lock.position.x = s * 0.725;
    for (const [off, rad, thick, matP] of [
      [0.62, 0.18, 0.040, plateMat],
      [0.62, 0.182, 0.009, plateRingMat],
      [0.62, 0.062, 0.044, chromeMat],
      [0.678, 0.145, 0.030, plateMat],
      [0.678, 0.147, 0.007, trimGoldMat],
      [0.678, 0.055, 0.034, chromeMat]
    ]) {
      const pl = cc(barbell, matP, 0, 0, Math.PI / 2);
      pl.scale.set(rad, thick, rad); pl.position.x = s * off;
    }
  }
  barbell.visible = false;

  // 5. Khung gánh tạ Power Rack (cho Barbell Back Squat)
  const squatRack = new T.Group(); scene.add(squatRack);
  for (const s of [-1, 1]) {
    const frontPost = cp(squatRack, steelDarkMat); frontPost.scale.set(0.062, 2.22, 0.062); frontPost.position.set(s * 0.58, 1.11, 0.36);
    const backPost = cp(squatRack, steelDarkMat); backPost.scale.set(0.062, 2.22, 0.062); backPost.position.set(s * 0.58, 1.11, -0.44);
    const baseRail = cp(squatRack, steelDarkMat); baseRail.scale.set(0.072, 0.055, 1.02); baseRail.position.set(s * 0.58, 0.028, -0.04);
    const topRail = cp(squatRack, steelDarkMat); topRail.scale.set(0.058, 0.058, 0.86); topRail.position.set(s * 0.58, 2.19, -0.04);
    const spotter = cc(squatRack, chromeMat, Math.PI / 2); spotter.scale.set(0.016, 0.80, 0.016); spotter.position.set(s * 0.58, 0.72, -0.04);
    const jcup = cp(squatRack, trimGoldMat); jcup.scale.set(0.075, 0.09, 0.095); jcup.position.set(s * 0.58, 1.38, 0.31);
  }
  const rackTopBar = cc(squatRack, chromeMat, 0, 0, Math.PI / 2); rackTopBar.scale.set(0.018, 1.18, 0.018); rackTopBar.position.set(0, 2.19, 0.36);
  const rackRearBar = cp(squatRack, steelDarkMat); rackRearBar.scale.set(1.22, 0.06, 0.06); rackRearBar.position.set(0, 2.19, -0.44);
  const rackBotBar = cp(squatRack, steelDarkMat); rackBotBar.scale.set(1.22, 0.055, 0.06); rackBotBar.position.set(0, 0.028, -0.44);
  squatRack.visible = false;

  // 6. Ghế đẩy tạ Gym FID đa năng (Phẳng / Dốc trên 30° / Dốc dưới -16° + Giá đỡ tạ đòn)
  const gymBench = new T.Group(); scene.add(gymBench);
  const bSpine = cp(gymBench, steelDarkMat); bSpine.scale.set(0.08, 0.06, 1.12); bSpine.position.set(0, 0.36, 0);
  const bLeg1 = cp(gymBench, steelDarkMat); bLeg1.scale.set(0.065, 0.36, 0.065); bLeg1.position.set(0, 0.18, 0.48);
  const bLeg2 = cp(gymBench, steelDarkMat); bLeg2.scale.set(0.065, 0.36, 0.065); bLeg2.position.set(0, 0.18, -0.48);
  const bFoot1 = cp(gymBench, steelDarkMat); bFoot1.scale.set(0.46, 0.042, 0.085); bFoot1.position.set(0, 0.022, 0.48);
  const bFoot2 = cp(gymBench, steelDarkMat); bFoot2.scale.set(0.46, 0.042, 0.085); bFoot2.position.set(0, 0.022, -0.48);
  for (const fx of [-0.21, 0.21]) for (const fz of [-0.48, 0.48]) {
    const cap = cp(gymBench, rubberMat); cap.scale.set(0.06, 0.048, 0.095); cap.position.set(fx, 0.024, fz);
  }
  const bSeat = cp(gymBench, leatherMat); bSeat.scale.set(0.34, 0.062, 0.38); bSeat.position.set(0, 0.43, 0.34);
  const bBackPivot = new T.Group(); bBackPivot.position.set(0, 0.41, 0.12); gymBench.add(bBackPivot);
  const bPad = cp(bBackPivot, leatherMat); bPad.scale.set(0.35, 0.066, 0.86); bPad.position.set(0, 0.025, -0.43);
  const bPadTrim = cp(bBackPivot, trimGoldMat); bPadTrim.scale.set(0.356, 0.010, 0.866); bPadTrim.position.set(0, 0.002, -0.43);
  const bLadder = cc(gymBench, chromeMat, 0.55); bLadder.scale.set(0.012, 0.36, 0.012); bLadder.position.set(0, 0.48, -0.26);
  // Con lăn khóa chân cho ghế dốc xuống (Decline)
  const bDeclineLock = new T.Group(); gymBench.add(bDeclineLock);
  const bLockPost = cp(bDeclineLock, steelMidMat); bLockPost.scale.set(0.045, 0.34, 0.045); bLockPost.position.set(0, 0.46, 0.56);
  const bLockBar = cc(bDeclineLock, leatherMat, 0, 0, Math.PI / 2); bLockBar.scale.set(0.045, 0.42, 0.045); bLockBar.position.set(0, 0.60, 0.56);
  bDeclineLock.visible = false;
  // Cặp trụ đỡ thanh tạ đòn cho Bench Press
  const bRackGrp = new T.Group(); gymBench.add(bRackGrp);
  for (const s of [-1, 1]) {
    const up = cp(bRackGrp, steelDarkMat); up.scale.set(0.055, 1.18, 0.055); up.position.set(s * 0.54, 0.59, -0.58);
    const ft = cp(bRackGrp, steelDarkMat); ft.scale.set(0.07, 0.045, 0.56); ft.position.set(s * 0.54, 0.022, -0.46);
    const jc = cp(bRackGrp, trimGoldMat); jc.scale.set(0.068, 0.08, 0.085); jc.position.set(s * 0.54, 1.06, -0.55);
  }
  const bRackCross = cp(bRackGrp, steelDarkMat); bRackCross.scale.set(1.12, 0.05, 0.05); bRackCross.position.set(0, 0.22, -0.58);
  bRackGrp.visible = false;
  gymBench.visible = false;

  // 7. Khung xà đơn Power Tower (Pull-up / Chin-up / Hanging Leg Raise)
  const pullupBar = new T.Group(); scene.add(pullupBar);
  const puTop = cc(pullupBar, chromeMat, 0, 0, Math.PI / 2); puTop.scale.set(0.020, 1.38, 0.020); puTop.position.set(0, 2.22, 0);
  for (const s of [-1, 1]) {
    const grip = cc(pullupBar, rubberMat, 0, 0, Math.PI / 2); grip.scale.set(0.024, 0.24, 0.024); grip.position.set(s * 0.36, 2.22, 0);
    const post = cp(pullupBar, steelDarkMat); post.scale.set(0.062, 2.26, 0.062); post.position.set(s * 0.66, 1.13, 0);
    const foot = cp(pullupBar, steelDarkMat); foot.scale.set(0.085, 0.048, 0.88); foot.position.set(s * 0.66, 0.024, 0);
    const brace = cp(pullupBar, steelMidMat); brace.scale.set(0.04, 0.36, 0.04); brace.rotation.z = s * 0.78; brace.position.set(s * 0.54, 2.08, 0);
    const ring = cp(pullupBar, trimGoldMat); ring.scale.set(0.072, 0.025, 0.072); ring.position.set(s * 0.66, 2.18, 0);
  }
  const puRearCross = cp(pullupBar, steelDarkMat); puRearCross.scale.set(1.36, 0.05, 0.05); puRearCross.position.set(0, 0.06, -0.38);
  pullupBar.visible = false;

  // 8. Khung xà kép Parallel Dip Station
  const dipBars = new T.Group(); scene.add(dipBars);
  for (const s of [-1, 1]) {
    const bar = cc(dipBars, chromeMat, Math.PI / 2); bar.scale.set(0.022, 0.92, 0.022); bar.position.set(s * 0.29, 1.12, 0);
    const grip = cc(dipBars, rubberMat, Math.PI / 2); grip.scale.set(0.026, 0.34, 0.026); grip.position.set(s * 0.29, 1.12, 0);
    const p1 = cp(dipBars, steelDarkMat); p1.scale.set(0.052, 1.12, 0.052); p1.position.set(s * 0.29, 0.56, 0.40);
    const p2 = cp(dipBars, steelDarkMat); p2.scale.set(0.052, 1.12, 0.052); p2.position.set(s * 0.29, 0.56, -0.40);
    const bf = cp(dipBars, steelDarkMat); bf.scale.set(0.085, 0.046, 0.94); bf.position.set(s * 0.29, 0.023, 0);
    const acc = cp(dipBars, trimGoldMat); acc.scale.set(0.06, 0.02, 0.06); acc.position.set(s * 0.29, 1.05, 0.40);
  }
  const dipCross = cp(dipBars, steelDarkMat); dipCross.scale.set(0.62, 0.045, 0.05); dipCross.position.set(0, 0.05, -0.38);
  dipBars.visible = false;

  // 9. Tháp cáp đa năng (Lat Pulldown / Tricep Pushdown / Seated Cable Row)
  const cableTower = new T.Group(); scene.add(cableTower);
  addWeightStack(cableTower, 0, 0, 0.72, 0.28, 0.16, 10);
  const cArm = cp(cableTower, steelDarkMat); cArm.scale.set(0.09, 0.075, 0.76); cArm.position.set(0, 2.08, 0.42);
  addPulley(cableTower, 0, 2.02, 0.08, 0.055);
  addPulley(cableTower, 0, 2.02, 0.72, 0.055);
  const cLowPulley = addPulley(cableTower, 0, 0.48, 0.56, 0.055);
  const cLine = cc(cableTower, cableWireMat);
  const cBar = cc(cableTower, chromeMat, 0, 0, Math.PI / 2); cBar.scale.set(0.016, 0.78, 0.016);
  // Ghế + con lăn khóa đùi cho Lat Pulldown
  const latSeatGrp = new T.Group(); cableTower.add(latSeatGrp);
  const lsPad = cp(latSeatGrp, leatherMat); lsPad.scale.set(0.36, 0.06, 0.42); lsPad.position.set(0, 0.46, 0.0);
  const lsPost = cp(latSeatGrp, steelDarkMat); lsPost.scale.set(0.065, 0.46, 0.065); lsPost.position.set(0, 0.23, 0.0);
  const lsKneePost = cp(latSeatGrp, steelMidMat); lsKneePost.scale.set(0.048, 0.68, 0.048); lsKneePost.position.set(0, 0.34, 0.34);
  const lsKneePad = cc(latSeatGrp, leatherMat, 0, 0, Math.PI / 2); lsKneePad.scale.set(0.055, 0.46, 0.055); lsKneePad.position.set(0, 0.68, 0.28);
  const lsBase = cp(latSeatGrp, steelDarkMat); lsBase.scale.set(0.42, 0.045, 0.92); lsBase.position.set(0, 0.022, 0.34);
  latSeatGrp.visible = false;
  // Ghế dài + bàn đạp chân cho Seated Cable Row
  const rowSeatGrp = new T.Group(); cableTower.add(rowSeatGrp);
  const rsPad = cp(rowSeatGrp, leatherMat); rsPad.scale.set(0.34, 0.065, 0.82); rsPad.position.set(0, 0.44, -0.08);
  const rsLeg = cp(rowSeatGrp, steelDarkMat); rsLeg.scale.set(0.065, 0.44, 0.065); rsLeg.position.set(0, 0.22, -0.36);
  const rsBeam = cp(rowSeatGrp, steelDarkMat); rsBeam.scale.set(0.10, 0.06, 1.18); rsBeam.position.set(0, 0.05, 0.14);
  for (const s of [-1, 1]) {
    const fp = cp(rowSeatGrp, steelMidMat); fp.scale.set(0.14, 0.28, 0.03); fp.rotation.x = -0.35; fp.position.set(s * 0.13, 0.36, 0.50);
  }
  rowSeatGrp.visible = false;
  cableTower.visible = false;

  // 10. Máy kéo cáp đôi (Cable Crossover)
  const cableCrossover = new T.Group(); scene.add(cableCrossover);
  for (const s of [-1, 1]) {
    addWeightStack(cableCrossover, s * 1.08, 0, -0.18, 0.24, 0.14, 9);
    addPulley(cableCrossover, s * 0.92, 1.88, -0.18, 0.052);
  }
  const ccTopBeam = cp(cableCrossover, steelDarkMat); ccTopBeam.scale.set(2.38, 0.075, 0.09); ccTopBeam.position.set(0, 2.08, -0.18);
  const ccLineL = cc(cableCrossover, cableWireMat);
  const ccLineR = cc(cableCrossover, cableWireMat);
  const ccHandL = cc(cableCrossover, chromeMat, 0, 0, Math.PI / 2); ccHandL.scale.set(0.014, 0.12, 0.014);
  const ccHandR = cc(cableCrossover, chromeMat, 0, 0, Math.PI / 2); ccHandR.scale.set(0.014, 0.12, 0.014);
  cableCrossover.visible = false;

  // 11. Máy đạp đùi nghiêng 45° (45° Leg Press & Calf Press)
  const legPressMachine = new T.Group(); scene.add(legPressMachine);
  const lpBase = cp(legPressMachine, steelDarkMat); lpBase.scale.set(0.76, 0.06, 1.72); lpBase.position.set(0, 0.03, 0.12);
  const lpBack = cp(legPressMachine, leatherMat); lpBack.scale.set(0.46, 0.075, 0.84); lpBack.rotation.x = -0.78; lpBack.position.set(0, 0.64, -0.36);
  const lpBackTrim = cp(legPressMachine, trimGoldMat); lpBackTrim.scale.set(0.466, 0.012, 0.846); lpBackTrim.rotation.x = -0.78; lpBackTrim.position.set(0, 0.615, -0.385);
  const lpSeat = cp(legPressMachine, leatherMat); lpSeat.scale.set(0.46, 0.07, 0.34); lpSeat.rotation.x = 0.22; lpSeat.position.set(0, 0.36, 0.02);
  const lpPostBack = cp(legPressMachine, steelDarkMat); lpPostBack.scale.set(0.08, 0.68, 0.08); lpPostBack.position.set(0, 0.34, -0.52);
  const lpPostFront = cp(legPressMachine, steelDarkMat); lpPostFront.scale.set(0.08, 1.56, 0.08); lpPostFront.position.set(0, 0.78, 0.86);
  for (const s of [-1, 1]) {
    const rail = cc(legPressMachine, chromeMat, Math.PI / 4); rail.scale.set(0.022, 1.52, 0.022); rail.position.set(s * 0.26, 0.84, 0.42);
    const grip = cc(legPressMachine, rubberMat, Math.PI / 2); grip.scale.set(0.018, 0.24, 0.018); grip.position.set(s * 0.29, 0.44, -0.02);
  }
  const lpSled = new T.Group(); legPressMachine.add(lpSled);
  const lpPlate = cp(lpSled, steelMidMat); lpPlate.scale.set(0.58, 0.42, 0.045); lpPlate.rotation.x = -0.78;
  const lpPlateTrim = cp(lpSled, trimGoldMat); lpPlateTrim.scale.set(0.59, 0.02, 0.05); lpPlateTrim.rotation.x = -0.78; lpPlateTrim.position.set(0, 0.14, -0.14);
  for (const s of [-1, 1]) {
    const horn = cc(lpSled, chromeMat, 0, 0, Math.PI / 2); horn.scale.set(0.022, 0.24, 0.022); horn.position.set(s * 0.36, 0.06, 0.08);
    const w1 = cc(lpSled, plateMat, 0, 0, Math.PI / 2); w1.scale.set(0.165, 0.042, 0.165); w1.position.set(s * 0.38, 0.06, 0.08);
    const r1 = cc(lpSled, plateRingMat, 0, 0, Math.PI / 2); r1.scale.set(0.168, 0.008, 0.168); r1.position.set(s * 0.38, 0.06, 0.08);
  }
  legPressMachine.visible = false;

  // 12. Máy Gym có ghế ngồi + tạ khối (Chest Press / Pec Deck / Leg Extension / Leg Curl)
  const seatedMachine = new T.Group(); scene.add(seatedMachine);
  addWeightStack(seatedMachine, 0, 0, -0.68, 0.26, 0.15, 9);
  const smBase = cp(seatedMachine, steelDarkMat); smBase.scale.set(0.68, 0.05, 1.38); smBase.position.set(0, 0.025, -0.14);
  const smSeatPost = cp(seatedMachine, steelDarkMat); smSeatPost.scale.set(0.075, 0.48, 0.075); smSeatPost.position.set(0, 0.24, 0.02);
  const smSeat = cp(seatedMachine, leatherMat); smSeat.scale.set(0.42, 0.065, 0.46); smSeat.position.set(0, 0.48, 0.06);
  const smBackPost = cp(seatedMachine, steelDarkMat); smBackPost.scale.set(0.065, 0.86, 0.065); smBackPost.position.set(0, 0.82, -0.22);
  const smBack = cp(seatedMachine, leatherMat); smBack.scale.set(0.38, 0.68, 0.07); smBack.position.set(0, 0.88, -0.17);
  const smBackTrim = cp(seatedMachine, trimGoldMat); smBackTrim.scale.set(0.386, 0.014, 0.074); smBackTrim.position.set(0, 1.21, -0.17);
  for (const s of [-1, 1]) {
    const sideHandle = cc(seatedMachine, rubberMat, Math.PI / 2); sideHandle.scale.set(0.016, 0.22, 0.016); sideHandle.position.set(s * 0.26, 0.48, 0.14);
  }
  // Cụm tay đẩy cho Chest Press
  const smChestGrp = new T.Group(); seatedMachine.add(smChestGrp);
  const smChestBeam = cp(smChestGrp, steelDarkMat); smChestBeam.scale.set(0.76, 0.06, 0.06); smChestBeam.position.set(0, 1.72, -0.34);
  const smChestL = new T.Group(); smChestL.position.set(0.32, 1.72, -0.34); smChestGrp.add(smChestL);
  const smChestR = new T.Group(); smChestR.position.set(-0.32, 1.72, -0.34); smChestGrp.add(smChestR);
  for (const g of [smChestL, smChestR]) {
    const arm = cp(g, steelMidMat); arm.scale.set(0.042, 0.84, 0.042); arm.position.set(0, -0.42, 0);
    const grip = cc(g, rubberMat, 0, 0, Math.PI / 2); grip.scale.set(0.020, 0.16, 0.020); grip.position.set(0, -0.82, 0.06);
  }
  smChestGrp.visible = false;
  // Cụm tay ép cho Pec Deck
  const smPecGrp = new T.Group(); seatedMachine.add(smPecGrp);
  const smPecTop = cp(smPecGrp, steelDarkMat); smPecTop.scale.set(0.92, 0.06, 0.06); smPecTop.position.set(0, 1.66, -0.18);
  const smPecL = new T.Group(); smPecL.position.set(0.42, 1.66, -0.18); smPecGrp.add(smPecL);
  const smPecR = new T.Group(); smPecR.position.set(-0.42, 1.66, -0.18); smPecGrp.add(smPecR);
  for (const [g, s] of [[smPecL, 1], [smPecR, -1]]) {
    const boom = cp(g, steelMidMat); boom.scale.set(0.04, 0.04, 0.44); boom.position.set(0, 0, 0.22);
    const drop = cp(g, steelMidMat); drop.scale.set(0.038, 0.66, 0.038); drop.position.set(0, -0.33, 0.42);
    const pad = cc(g, leatherMat); pad.scale.set(0.042, 0.30, 0.042); pad.position.set(-s * 0.02, -0.56, 0.42);
    const grip = cc(g, trimGoldMat); grip.scale.set(0.016, 0.16, 0.016); grip.position.set(0, -0.72, 0.42);
  }
  smPecGrp.visible = false;
  // Cụm tay đòn chân cho Leg Extension & Leg Curl
  const smLegGrp = new T.Group(); seatedMachine.add(smLegGrp);
  const smLegPivot = new T.Group(); smLegPivot.position.set(0, 0.50, 0.30); smLegGrp.add(smLegPivot);
  const smCam = cc(smLegPivot, trimGoldMat, 0, 0, Math.PI / 2); smCam.scale.set(0.065, 0.04, 0.065); smCam.position.x = 0.24;
  const smLegRod = cp(smLegPivot, steelMidMat); smLegRod.scale.set(0.04, 0.44, 0.04); smLegRod.position.set(0.24, -0.22, 0);
  const smAnkRoller = cc(smLegPivot, leatherMat, 0, 0, Math.PI / 2); smAnkRoller.scale.set(0.056, 0.46, 0.056); smAnkRoller.position.set(0, -0.40, 0.04);
  const smLapPad = cc(smLegGrp, leatherMat, 0, 0, Math.PI / 2); smLapPad.scale.set(0.058, 0.46, 0.058); smLapPad.position.set(0, 0.72, 0.18);
  smLegGrp.visible = false;
  seatedMachine.visible = false;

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
  const RAISE_BOT = { lHz: 5, rHz: -5, rx: 6, sp: 4, lSx: -14, rSx: -14, lSy: 14, rSy: -14, lSz: 14, rSz: -14, lE: -16, rE: -16 };
  const RAISE_TOP = { lHz: 5, rHz: -5, rx: 6, sp: 4, lSx: -20, rSx: -20, lSy: 18, rSy: -18, lSz: 84, rSz: -84, lE: -18, rE: -18 };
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
    squat: { dur: 3.8, ground: 'init', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], pins: ['ll', 'rl'], flat: { lf: F, rf: F }, view: { th: 50, ph: 80 },
      kf: [[0, SQ, 'Chân rộng bằng vai, siết bụng'], [0.08, SQ, 'Hít vào · hạ êm xuống theo hướng mũi chân'], [0.38, SQB, 'Đùi song song sàn, giữ chắc 1 nhịp'], [0.48, SQB, 'Thở ra · đạp chắc lên chậm đều (pha nặng)']] },
    barbell_squat: { dur: 4.0, ground: 'init', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], pins: ['ll', 'rl'], flat: { lf: F, rf: F }, prop: 'barbell_rack', view: { th: 52, ph: 78 },
      kf: [[0, BBSQ, 'Thanh tạ đặt lên cơ cầu vai, gồng cứng bụng'], [0.08, BBSQ, 'Hít sâu · hạ êm thẳng trục bàn chân'], [0.38, BBSQB, 'Đùi song song sàn, lưng giữ chắc'], [0.48, BBSQB, 'Thở ra · đạp mạnh đứng lên chậm chắc (pha nặng)']] },
    pushup: { dur: 3.4, ground: 'frame', sup: ['lToe', 'rToe'], anc: ['lToe', 'rToe'], pins: ['la', 'ra'], flat: { lh: HF, rh: HF }, prop: 'mat', view: { th: 72, ph: 76 },
      kf: [[0, PU, 'Thân thẳng một đường từ đầu đến gót'], [0.08, PU, 'Hít vào · hạ êm ngực xuống'], [0.38, { ...PU, nk: -14 }, 'Ngực sát sàn, khuỷu chếch 45°'], [0.48, { ...PU, nk: -14 }, 'Thở ra · đẩy chậm chắc lên (pha nặng)']],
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
    bench_press: { dur: 3.6, ground: 'none', prop: 'bench_barbell', view: { th: 58, ph: 72 },
      kf: [[0, BENCH_TOP, 'Ép chặt bả vai xuống ghế, mông áp ghế'], [0.08, BENCH_TOP, 'Hít vào · hạ êm thanh tạ về phần dưới ngực'], [0.38, BENCH_BOT, 'Khuỷu chếch 45°, chạm nhẹ ngực'], [0.48, BENCH_BOT, 'Thở ra · đạp chân, đẩy chậm chắc lên (pha nặng)']] },
    incline_db_press: { dur: 3.2, ground: 'none', prop: 'bench_db_incline', view: { th: 52, ph: 74 },
      kf: [[0, INC_TOP, 'Ghế dốc 30°, ép bả vai xuống đệm'], [0.14, INC_TOP, 'Hít vào · hạ tạ đơn chậm 3 giây'], [0.48, INC_BOT, 'Cẳng tay vuông góc sàn, căng ngực trên'], [0.6, INC_BOT, 'Thở ra · đẩy lên hội tụ nhẹ trên ngực']] },
    deadlift: { dur: 3.8, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'barbell_hand', view: { th: 68, ph: 80 },
      kf: [[0, DL_BOT, 'Thanh tạ trên giữa bàn chân, lưng phẳng tuyệt đối'], [0.18, DL_BOT, 'Hít sâu gồng bụng · đạp sàn kéo tạ sát ống đồng'], [0.5, DL_TOP, 'Đứng thẳng khóa hông, siết mông không ưỡn lưng'], [0.64, DL_TOP, 'Đẩy hông ra sau hạ tạ thẳng xuống sàn']] },
    rdl: { dur: 3.6, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'barbell_hand', view: { th: 72, ph: 80 },
      kf: [[0, DL_TOP, 'Gối chùng nhẹ cố định ~15°, siết lưng xô'], [0.12, DL_TOP, 'Hít vào · đẩy hông thẳng ra sau trong 3 giây'], [0.5, RDL_BOT, 'Thanh tạ trượt sát đùi tới giữa ống đồng, căng đùi sau'], [0.62, RDL_BOT, 'Thở ra · siết mông đẩy hông đứng thẳng']] },
    barbell_row: { dur: 3.0, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'barbell_hand', view: { th: 64, ph: 78 },
      kf: [[0, ROW_BOT, 'Gập thân 45°, khóa cứng lưng phẳng'], [0.12, ROW_BOT, 'Thở ra · kéo khuỷu tay về phía hông'], [0.46, ROW_TOP, 'Thanh tạ chạm nhẹ bụng dưới, ép bả vai 1 giây'], [0.6, ROW_TOP, 'Hít vào · hạ tạ chậm có kiểm soát']] },
    lat_pulldown: { dur: 3.2, ground: 'none', prop: 'lat_pulldown', view: { th: 42, ph: 78 },
      kf: [[0, LAT_TOP, 'Hơi ngả nhẹ 10°, thả vai kéo giãn lưng xô'], [0.12, LAT_TOP, 'Thở ra · kéo khuỷu tay thẳng xuống hông'], [0.46, LAT_BOT, 'Thanh kéo chạm nhẹ ngực trên, siết xô 1 giây'], [0.6, LAT_BOT, 'Hít vào · thả tạ lên chậm 3 giây']] },
    ohp: { dur: 3.2, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'dumbbells', view: { th: 42, ph: 80 },
      kf: [[0, OHP_BOT, 'Tạ ngang tai, khuỷu hơi chếch trước 25°'], [0.12, OHP_BOT, 'Siết bụng & mông · đẩy thẳng tạ lên đầu'], [0.46, OHP_TOP, 'Đẩy thẳng tay trên đỉnh, không ưỡn thắt lưng'], [0.6, OHP_TOP, 'Hít vào · hạ tạ chậm về ngang tai']] },
    lateral_raise: { dur: 3.4, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'dumbbells', view: { th: 12, ph: 82 },
      kf: [
        [0, RAISE_BOT, 'Hạ thấp hai vai xa tai · không nhún cầu vai, khuỷu cong mềm 15°'],
        [0.12, RAISE_BOT, 'Thở ra · đẩy tạ vươn rộng ra hai bên (chếch trước 20°)'],
        [0.42, RAISE_TOP, 'Dừng 1 giây ngang vai (85°) · siết vai giữa, vai vẫn hạ thấp'],
        [0.58, RAISE_TOP, 'Hít vào · hạ tạ chậm 3 giây có kiểm soát, không thả rơi']
      ] },
    bicep_curl: { dur: 3.0, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'dumbbells', view: { th: 46, ph: 80 },
      kf: [[0, CURL_BOT, 'Khóa chặt khuỷu tay sát sườn, lưng đứng yên'], [0.12, CURL_BOT, 'Thở ra · chỉ gập khuỷu cuốn tạ lên'], [0.46, CURL_TOP, 'Siết cứng bắp tay trước 1 giây ở đỉnh'], [0.6, CURL_TOP, 'Hít vào · hạ tạ chậm 3 giây']] },
    hammer_curl: { dur: 3.0, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'dumbbells', view: { th: 46, ph: 80 },
      kf: [[0, CURL_BOT, 'Lòng bàn tay úp vào nhau như cầm búa'], [0.12, CURL_BOT, 'Thở ra · cuốn tạ lên không vung khuỷu'], [0.46, CURL_TOP, 'Siết tay trước và cẳng tay 1 giây'], [0.6, CURL_TOP, 'Hít vào · hạ chậm có kiểm soát']] },
    tricep_pushdown: { dur: 2.8, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'cable_pushdown', view: { th: 58, ph: 80 },
      kf: [[0, PUSH_TOP, 'Khuỷu tay ép cố định sát hai bên sườn'], [0.12, PUSH_TOP, 'Thở ra · duỗi thẳng cẳng tay ấn cáp xuống'], [0.46, PUSH_BOT, 'Siết căng cơ tay sau 1 giây ở đáy'], [0.6, PUSH_BOT, 'Hít vào · thả lên chậm tới góc 90°']] },
    leg_press: { dur: 3.4, ground: 'none', prop: 'leg_press', view: { th: 68, ph: 78 },
      kf: [[0, LEG_TOP, 'Lưng và mông dán chặt đệm, gối giữ hơi mềm'], [0.14, LEG_TOP, 'Hít vào · hạ bàn đạp chậm 3 giây'], [0.48, LEG_BOT, 'Gối gập ~90°, mông KHÔNG nhấc khỏi ghế'], [0.6, LEG_BOT, 'Thở ra · đạp đều cả bàn chân, không khóa cứng gối']] },

    /* 15 bài phổ biến cho người mới */
    wall_pushup: { dur: 2.8, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], anc: ['lToe', 'rToe'], pins: ['la', 'ra'], flat: { lf: F, rf: F }, prop: 'wall_front', view: { th: 64, ph: 80 },
      kf: [[0, { rx: 14, lSx: -88, rSx: -88, lSz: 10, rSz: -10, lE: -6, rE: -6 }, 'Đứng nghiêng nhẹ, hai tay ngang ngực'], [0.14, { rx: 14, lSx: -88, rSx: -88, lSz: 10, rSz: -10, lE: -6, rE: -6 }, 'Hít vào · gập khuỷu 45° đưa ngực sát tường'], [0.48, { rx: 28, lSx: -48, rSx: -48, lSz: 32, rSz: -32, lE: -96, rE: -96 }, 'Ngực tiến gần tường, giữ thẳng thân'], [0.6, { rx: 28, lSx: -48, rSx: -48, lSz: 32, rSz: -32, lE: -96, rE: -96 }, 'Thở ra · đẩy mạnh trở lại tư thế thẳng tay']] },
    incline_pushup: { dur: 3.0, ground: 'frame', sup: ['lToe', 'rToe'], anc: ['lToe', 'rToe'], pins: ['la', 'ra'], prop: 'incline_bench', view: { th: 68, ph: 78 },
      kf: [[0, { rx: 46, lSx: -62, rSx: -62, lSz: 10, rSz: -10, lE: -4, rE: -4 }, 'Chống tay lên bàn/ghế chắc chắn, thân thẳng nghiêng'], [0.12, { rx: 46, lSx: -62, rSx: -62, lSz: 10, rSz: -10, lE: -4, rE: -4 }, 'Hít vào · hạ ngực về phía mép ghế'], [0.48, { rx: 58, lSx: -18, rSx: -18, lSz: 36, rSz: -36, lE: -94, rE: -94 }, 'Khuỷu chếch 45°, giữ bụng và mông siết chặt'], [0.6, { rx: 58, lSx: -18, rSx: -18, lSz: 36, rSz: -36, lE: -94, rE: -94 }, 'Thở ra · đẩy thẳng tay về vị trí đầu']] },
    knee_pushup: { dur: 3.0, ground: 'frame', sup: ['lKnee', 'rKnee'], prop: 'mat', view: { th: 68, ph: 76 },
      kf: [[0, { rx: 58, lSx: -58, rSx: -58, lSz: 10, rSz: -10, lE: -4, rE: -4, lK: 86, rK: 86 }, 'Quỳ gối trên thảm, vai – hông – gối thẳng hàng'], [0.12, { rx: 58, lSx: -58, rSx: -58, lSz: 10, rSz: -10, lE: -4, rE: -4, lK: 86, rK: 86 }, 'Hít vào · hạ ngực chậm xuống gần thảm'], [0.48, { rx: 72, lSx: -14, rSx: -14, lSz: 34, rSz: -34, lE: -94, rE: -94, lK: 76, rK: 76 }, 'Khuỷu khép 45°, không chổng mông'], [0.6, { rx: 72, lSx: -14, rSx: -14, lSz: 34, rSz: -34, lE: -94, rE: -94, lK: 76, rK: 76 }, 'Thở ra · đẩy mạnh thẳng tay lên']] },
    wall_sit: { dur: 4.0, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'wall_back', view: { th: 58, ph: 80 },
      kf: [[0, { py: -0.38, lHx: -88, rHx: -88, lK: 90, rK: 90, lHz: 5, rHz: -5, lSz: 10, rSz: -10 }, 'Tựa phẳng lưng vào tường, đùi song song sàn (gối 90°)'], [0.5, { py: -0.38, lHx: -88, rHx: -88, lK: 90, rK: 90, lHz: 5, rHz: -5, lSz: 12, rSz: -12 }, 'Thở đều, không chống tay lên đùi']] },
    reverse_lunge: { dur: 3.4, ground: 'frame', sup: ['lHeel', 'lToe', 'rToe'], flat: { lf: F }, view: { th: 64, ph: 80 },
      kf: [[0, { lHz: 4, rHz: -4 }, 'Đứng thẳng, hai chân rộng bằng hông'], [0.14, { lHz: 4, rHz: -4 }, 'Hít vào · bước lùi một chân ra sau và hạ thẳng người'], [0.48, { py: -0.32, lHx: -74, lK: 84, rHx: 32, rK: 84, lSz: 12, rSz: -12 }, 'Cẳng chân trước gần vuông góc sàn, giữ thân thẳng'], [0.62, { py: -0.32, lHx: -74, lK: 84, rHx: 32, rK: 84, lSz: 12, rSz: -12 }, 'Thở ra · đạp bàn chân trước thu về đứng thẳng']] },
    knee_plank: { dur: 4.0, ground: 'frame', sup: ['lKnee', 'rKnee', 'lElb', 'rElb'], prop: 'mat', view: { th: 74, ph: 76 },
      kf: [[0, { rx: 72, lSx: -72, rSx: -72, lSz: 4, rSz: -4, lE: -90, rE: -90, lK: 82, rK: 82, nk: -6 }, 'Chống cẳng tay dưới vai, quỳ gối thẳng lưng'], [0.5, { rx: 72, lSx: -72, rSx: -72, lSz: 4, rSz: -4, lE: -90, rE: -90, lK: 82, rK: 82, sp: 2, nk: -6 }, 'Siết bụng, thở đều không võng thắt lưng']] },
    dead_bug: { dur: 4.2, ground: 'frame', sup: ['pelvis', 'scap'], prop: 'mat', view: { th: 72, ph: 74 },
      kf: [[0, { rx: -90, lHx: -90, rHx: -90, lK: 90, rK: 90, lSx: -90, rSx: -90, lE: -4, rE: -4 }, 'Nằm ngửa, ép sát lưng dưới xuống thảm'], [0.25, { rx: -90, lHx: -18, lK: 14, rHx: -90, rK: 90, lSx: -90, rSx: -168, lE: -4, rE: -4 }, 'Thở ra · duỗi chậm tay phải và chân trái'], [0.5, { rx: -90, lHx: -90, rHx: -90, lK: 90, rK: 90, lSx: -90, rSx: -90, lE: -4, rE: -4 }, 'Thu về giữa, lưng dưới luôn dán sàn'], [0.75, { rx: -90, rHx: -18, rK: 14, lHx: -90, lK: 90, rSx: -90, lSx: -168, lE: -4, rE: -4 }, 'Đổi bên: duỗi tay trái và chân phải']] },
    cat_cow: { dur: 4.4, ground: 'frame', sup: ['lKnee', 'rKnee'], prop: 'mat', view: { th: 74, ph: 76 },
      kf: [[0, Q, 'Quỳ 4 điểm, cổ tay dưới vai, gối dưới hông'], [0.35, { ...Q, sp: -22, nk: -18 }, 'Hít vào (Bò) · hạ nhẹ bụng, mở ngực nhìn trước'], [0.75, { ...Q, sp: 28, nk: 22 }, 'Thở ra (Mèo) · siết bụng cuộn tròn lưng lên cao']] },
    step_jack: { dur: 1.8, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, view: { th: 16, ph: 80 },
      kf: [[0, {}, 'Đứng thẳng khép chân, thả lỏng vai'], [0.25, { lHz: 22, rHz: -4, lSz: 160, rSz: -160, lE: -8, rE: -8 }, 'Bước chân sang ngang, vung tay qua đầu không nhảy'], [0.5, {}, 'Thu chân về giữa, hạ hai tay'], [0.75, { lHz: 4, rHz: -22, lSz: 160, rSz: -160, lE: -8, rE: -8 }, 'Đổi bên bước chân trái nhịp nhàng']] },
    goblet_squat: { dur: 3.4, ground: 'init', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], pins: ['ll', 'rl'], flat: { lf: F, rf: F }, prop: 'dumbbells', view: { th: 44, ph: 80 },
      kf: [[0, { ...SQ, lSx: -36, rSx: -36, lSz: -10, rSz: 10, lE: -108, rE: -108 }, 'Ôm tạ sát trước ngực, giữ lưng thẳng đứng'], [0.14, { ...SQ, lSx: -36, rSx: -36, lSz: -10, rSz: 10, lE: -108, rE: -108 }, 'Hít sâu · ngồi thẳng xuống giữa hai đùi'], [0.48, { ...SQB, lSx: -48, rSx: -48, lSz: -10, rSz: 10, lE: -110, rE: -110, sp: 16 }, 'Đùi song song sàn, khuỷu chạm nhẹ đùi trong'], [0.6, { ...SQB, lSx: -48, rSx: -48, lSz: -10, rSz: 10, lE: -110, rE: -110, sp: 16 }, 'Thở ra · đạp đều cả bàn chân đứng lên']] },
    db_bench_press: { dur: 3.2, ground: 'none', prop: 'bench_db_flat', view: { th: 56, ph: 72 },
      kf: [[0, BENCH_TOP, 'Nằm ghế phẳng, ép bả vai xuống đệm'], [0.14, BENCH_TOP, 'Hít vào · hạ tạ đơn chậm với khuỷu chếch 45°'], [0.48, BENCH_BOT, 'Tạ ngang tầm ngực, căng cơ ngực'], [0.6, BENCH_BOT, 'Thở ra · đẩy thẳng lên không đập tạ vào nhau']] },
    chest_press_machine: { dur: 3.0, ground: 'none', prop: 'chest_press', view: { th: 56, ph: 80 },
      kf: [[0, { py: -0.32, lHx: -86, rHx: -86, lK: 90, rK: 90, lSx: -28, rSx: -28, lSz: 42, rSz: -42, lE: -98, rE: -98 }, 'Áp sát lưng và vai vào đệm máy, tay ngang giữa ngực'], [0.14, { py: -0.32, lHx: -86, rHx: -86, lK: 90, rK: 90, lSx: -28, rSx: -28, lSz: 42, rSz: -42, lE: -98, rE: -98 }, 'Thở ra · đẩy thẳng tay cầm về trước'], [0.48, { py: -0.32, lHx: -86, rHx: -86, lK: 90, rK: 90, lSx: -88, rSx: -88, lSz: 14, rSz: -14, lE: -10, rE: -10 }, 'Không khóa giật khuỷu, giữ bả vai dán đệm'], [0.62, { py: -0.32, lHx: -86, rHx: -86, lK: 90, rK: 90, lSx: -88, rSx: -88, lSz: 14, rSz: -14, lE: -10, rE: -10 }, 'Hít vào · thu về chậm 2–3 giây']] },
    db_row: { dur: 3.0, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'dumbbells', view: { th: 66, ph: 78 },
      kf: [[0, { ...ROW_BOT, rSx: -58, rE: -6 }, 'Giữ lưng phẳng song song sàn, thả vai giãn xô'], [0.14, { ...ROW_BOT, rSx: -58, rE: -6 }, 'Thở ra · kéo khuỷu tay sát sườn hướng về hông'], [0.48, { ...ROW_BOT, rSx: 24, rSz: -18, rE: -96 }, 'Siết lưng xô 1 giây ở đỉnh, không xoay vai'], [0.62, { ...ROW_BOT, rSx: 24, rSz: -18, rE: -96 }, 'Hít vào · hạ tạ chậm có kiểm soát']] },
    seated_cable_row: { dur: 3.0, ground: 'none', prop: 'seated_row', view: { th: 60, ph: 80 },
      kf: [[0, { py: -0.32, lHx: -82, rHx: -82, lK: 28, rK: 28, lSx: -86, rSx: -86, lSz: 8, rSz: -8, lE: -10, rE: -10 }, 'Ngồi thẳng lưng, gối chùng nhẹ, duỗi tay về trước'], [0.14, { py: -0.32, lHx: -82, rHx: -82, lK: 28, rK: 28, lSx: -86, rSx: -86, lSz: 8, rSz: -8, lE: -10, rE: -10 }, 'Thở ra · kéo tay cầm về phía rốn'], [0.48, { py: -0.32, lHx: -82, rHx: -82, lK: 28, rK: 28, lSx: 22, rSx: 22, lSz: 16, rSz: -16, lE: -96, rE: -96 }, 'Ép chặt hai bả vai 1 giây, giữ thân đứng yên'], [0.62, { py: -0.32, lHx: -82, rHx: -82, lK: 28, rK: 28, lSx: 22, rSx: 22, lSz: 16, rSz: -16, lE: -96, rE: -96 }, 'Hít vào · thả cáp về chậm']] },
    leg_curl: { dur: 3.0, ground: 'none', prop: 'leg_curl', view: { th: 74, ph: 80 },
      kf: [[0, { py: -0.32, lHx: -86, rHx: -86, lK: 14, rK: 14, lSz: 12, rSz: -12 }, 'Khóa chắc đệm đùi, mông dán sát ghế'], [0.14, { py: -0.32, lHx: -86, rHx: -86, lK: 14, rK: 14, lSz: 12, rSz: -12 }, 'Thở ra · siết đùi sau gập cẳng chân về sau'], [0.48, { py: -0.32, lHx: -86, rHx: -86, lK: 112, rK: 112, lSz: 12, rSz: -12 }, 'Giữ 1 giây ở điểm co chặt nhất'], [0.62, { py: -0.32, lHx: -86, rHx: -86, lK: 112, rK: 112, lSz: 12, rSz: -12 }, 'Hít vào · duỗi chân ra chậm trong 3 giây']] },

    /* 8 bài Gym chuẩn bổ sung */
    decline_press: { dur: 3.2, ground: 'none', prop: 'bench_decline', view: { th: 58, ph: 72 },
      kf: [[0, { ...BENCH_TOP, rx: -104 }, 'Nằm ghế dốc xuống 15°–30°, ép bả vai xuống đệm'], [0.14, { ...BENCH_TOP, rx: -104 }, 'Hít vào · hạ tạ chậm về vùng ngực dưới'], [0.48, { ...BENCH_BOT, rx: -104 }, 'Khuỷu khép 45°, chạm nhẹ phần chân ngực'], [0.6, { ...BENCH_BOT, rx: -104 }, 'Thở ra · đẩy thẳng lên siết ngực dưới']] },
    cable_crossover: { dur: 3.0, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'cable_crossover', view: { th: 24, ph: 80 },
      kf: [[0, { rx: 14, lHx: -12, rHx: 14, lK: 16, rK: 12, lSx: -28, rSx: -28, lSz: 76, rSz: -76, lE: -24, rE: -24 }, 'Thân hơi nghiêng 15°, mở rộng tay ngang ngực'], [0.14, { rx: 14, lHx: -12, rHx: 14, lK: 16, rK: 12, lSx: -28, rSx: -28, lSz: 76, rSz: -76, lE: -24, rE: -24 }, 'Thở ra · ép hai tay vòng cung về trước bụng'], [0.48, { rx: 16, lHx: -12, rHx: 14, lK: 16, rK: 12, lSx: -58, rSx: -58, lSz: -8, rSz: 8, lE: -28, rE: -28 }, 'Siết chặt hai bên ngực 1 giây ở điểm hội tụ'], [0.62, { rx: 16, lHx: -12, rHx: 14, lK: 16, rK: 12, lSx: -58, rSx: -58, lSz: -8, rSz: 8, lE: -28, rE: -28 }, 'Hít vào · mở tay chậm có kiểm soát']] },
    pec_deck: { dur: 3.0, ground: 'none', prop: 'pec_deck', view: { th: 24, ph: 78 },
      kf: [[0, { py: -0.32, lHx: -86, rHx: -86, lK: 90, rK: 90, lSx: -14, rSx: -14, lSz: 84, rSz: -84, lE: -26, rE: -26 }, 'Tựa phẳng lưng vào đệm, tay cầm ngang giữa ngực'], [0.14, { py: -0.32, lHx: -86, rHx: -86, lK: 90, rK: 90, lSx: -14, rSx: -14, lSz: 84, rSz: -84, lE: -26, rE: -26 }, 'Thở ra · ép hai cánh tay khép trước ngực'], [0.48, { py: -0.32, lHx: -86, rHx: -86, lK: 90, rK: 90, lSx: -84, rSx: -84, lSz: -6, rSz: 6, lE: -24, rE: -24 }, 'Siết ngực 1 giây, không nhún vai lên tai'], [0.62, { py: -0.32, lHx: -86, rHx: -86, lK: 90, rK: 90, lSx: -84, rSx: -84, lSz: -6, rSz: 6, lE: -24, rE: -24 }, 'Hít vào · mở chậm về vị trí căng ngực']] },
    barbell_curl: { dur: 3.0, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'barbell_hand', view: { th: 44, ph: 80 },
      kf: [[0, CURL_BOT, 'Nắm ngửa thanh tạ rộng bằng vai, khuỷu sát sườn'], [0.14, CURL_BOT, 'Thở ra · cuốn thanh tạ lên, thân đứng yên'], [0.48, CURL_TOP, 'Siết cứng bắp tay trước 1 giây ở đỉnh'], [0.62, CURL_TOP, 'Hít vào · hạ tạ chậm 3 giây']] },
    overhead_tricep_ext: { dur: 3.0, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'dumbbells', view: { th: 58, ph: 80 },
      kf: [[0, { lHz: 5, rHz: -5, lSx: -172, rSx: -172, lSz: -6, rSz: 6, lE: -10, rE: -10 }, 'Đưa tạ thẳng lên qua đầu, cánh tay sát gần tai'], [0.14, { lHz: 5, rHz: -5, lSx: -172, rSx: -172, lSz: -6, rSz: 6, lE: -10, rE: -10 }, 'Hít vào · giữ yên bắp tay, hạ tạ ra sau đầu'], [0.48, { lHz: 5, rHz: -5, lSx: -172, rSx: -172, lSz: -4, rSz: 4, lE: -124, rE: -124 }, 'Căng sâu cơ tay sau, không bè khuỷu quá rộng'], [0.62, { lHz: 5, rHz: -5, lSx: -172, rSx: -172, lSz: -4, rSz: 4, lE: -124, rE: -124 }, 'Thở ra · duỗi thẳng tay đẩy tạ lên đỉnh']] },
    close_grip_bench: { dur: 3.2, ground: 'none', prop: 'bench_barbell', view: { th: 52, ph: 72 },
      kf: [[0, { ...BENCH_TOP, lSz: 8, rSz: -8 }, 'Nắm thanh tạ rộng đúng bằng vai, bả vai áp đệm'], [0.14, { ...BENCH_TOP, lSz: 8, rSz: -8 }, 'Hít vào · hạ tạ chậm, khuỷu ép gần sườn'], [0.48, { ...BENCH_BOT, lSz: 14, rSz: -14 }, 'Chạm nhẹ ngực dưới, cổ tay thẳng trục'], [0.6, { ...BENCH_BOT, lSz: 14, rSz: -14 }, 'Thở ra · siết mạnh tay sau đẩy thẳng lên']] },
    leg_extension: { dur: 3.0, ground: 'none', prop: 'leg_ext', view: { th: 68, ph: 80 },
      kf: [[0, { py: -0.32, lHx: -86, rHx: -86, lK: 94, rK: 94, lSz: 12, rSz: -12 }, 'Lưng áp đệm, hõm gối sát mép ghế'], [0.14, { py: -0.32, lHx: -86, rHx: -86, lK: 94, rK: 94, lSz: 12, rSz: -12 }, 'Thở ra · siết đùi trước đá thẳng chân lên'], [0.48, { py: -0.32, lHx: -86, rHx: -86, lK: 6, rK: 6, lSz: 12, rSz: -12 }, 'Giữ siết đùi trước 1 giây trên đỉnh'], [0.62, { py: -0.32, lHx: -86, rHx: -86, lK: 6, rK: 6, lSz: 12, rSz: -12 }, 'Hít vào · hạ chậm 3 giây có kiểm soát']] },
    calf_press: { dur: 2.6, ground: 'none', prop: 'leg_press', view: { th: 70, ph: 78 },
      kf: [[0, { py: -0.28, rx: -45, lHx: -45, rHx: -45, lK: 10, rK: 10, lA: -18, rA: -18, lSz: 16, rSz: -16 }, 'Đặt ức mũi chân lên mép bàn đạp, gối hơi mềm'], [0.14, { py: -0.28, rx: -45, lHx: -45, rHx: -45, lK: 10, rK: 10, lA: -18, rA: -18, lSz: 16, rSz: -16 }, 'Thở ra · đạp mạnh mũi chân đẩy bàn đạp ra xa'], [0.46, { py: -0.28, rx: -45, lHx: -45, rHx: -45, lK: 10, rK: 10, lA: 34, rA: 34, lSz: 16, rSz: -16 }, 'Giữ siết bắp chân 1–2 giây ở điểm căng nhất'], [0.62, { py: -0.28, rx: -45, lHx: -45, rHx: -45, lK: 10, rK: 10, lA: 34, rA: 34, lSz: 16, rSz: -16 }, 'Hít vào · hạ gót chậm giãn sâu bắp chân']] }
  };

  /* ==================== BỘ GIẢI TƯ THẾ FK/IK ==================== */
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

  function syncDynamicProps(A) {
    if (!A || !A.prop) return;
    const pr = A.prop;
    if (pr === 'barbell_hand' || pr === 'bench_barbell' || pr === 'bench_decline') {
      mk.lWrP.getWorldPosition(tv);
      mk.rWrP.getWorldPosition(tv2);
      barbell.position.set((tv.x + tv2.x) / 2, (tv.y + tv2.y) / 2 - 0.03, (tv.z + tv2.z) / 2 + (pr === 'barbell_hand' ? 0.04 : 0.02));
    } else if (pr === 'barbell_rack' || pr === 'barbell_neck') {
      mk.scap.getWorldPosition(tv);
      barbell.position.set(tv.x, tv.y + 0.08, tv.z - 0.085);
    } else if (pr === 'bench_hip') {
      mk.pelvis.getWorldPosition(tv);
      barbell.position.set(tv.x, tv.y + 0.09, tv.z + 0.03);
    } else if (pr === 'lat_pulldown' || pr === 'cable_pushdown' || pr === 'seated_row' || pr === 'cable') {
      mk.lWrP.getWorldPosition(tv);
      mk.rWrP.getWorldPosition(tv2);
      const lx = (tv.x + tv2.x) / 2 - cableTower.position.x;
      const ly = (tv.y + tv2.y) / 2 - cableTower.position.y;
      const lz = (tv.z + tv2.z) / 2 - cableTower.position.z;
      cBar.position.set(lx, ly, lz);
      if (pr === 'seated_row') {
        syncCableSeg(cLine, 0, 0.48, 0.56, lx, ly, lz);
      } else {
        syncCableSeg(cLine, 0, 2.02, 0.08, lx, ly, lz);
      }
    } else if (pr === 'cable_crossover') {
      mk.lWrP.getWorldPosition(tv);
      mk.rWrP.getWorldPosition(tv2);
      const lx = tv.x - cableCrossover.position.x, ly = tv.y - cableCrossover.position.y, lz = tv.z - cableCrossover.position.z;
      const rx = tv2.x - cableCrossover.position.x, ry = tv2.y - cableCrossover.position.y, rz = tv2.z - cableCrossover.position.z;
      ccHandL.position.set(lx, ly, lz);
      ccHandR.position.set(rx, ry, rz);
      syncCableSeg(ccLineL, 0.92, 1.88, -0.18, lx, ly, lz);
      syncCableSeg(ccLineR, -0.92, 1.88, -0.18, rx, ry, rz);
    } else if (pr === 'leg_press') {
      mk.lToe.getWorldPosition(tv);
      mk.rToe.getWorldPosition(tv2);
      const fy = (tv.y + tv2.y) / 2 - legPressMachine.position.y;
      const fz = (tv.z + tv2.z) / 2 - legPressMachine.position.z;
      lpSled.position.set(0, fy + 0.02, fz + 0.08);
    } else if (pr === 'chest_press') {
      mk.lWrP.getWorldPosition(tv);
      mk.rWrP.getWorldPosition(tv2);
      const ly = (tv.y + tv2.y) / 2 - seatedMachine.position.y;
      const lz = (tv.z + tv2.z) / 2 - seatedMachine.position.z;
      const ang = -Math.atan2(Math.max(0.06, lz + 0.34), Math.max(0.15, 1.72 - ly));
      smChestL.rotation.x = ang;
      smChestR.rotation.x = ang;
    } else if (pr === 'pec_deck') {
      mk.lWrP.getWorldPosition(tv);
      mk.rWrP.getWorldPosition(tv2);
      const lx = tv.x - seatedMachine.position.x, lz = tv.z - seatedMachine.position.z;
      const rx = tv2.x - seatedMachine.position.x, rz = tv2.z - seatedMachine.position.z;
      smPecL.rotation.y = Math.atan2(lx - 0.42, Math.max(0.12, lz + 0.18));
      smPecR.rotation.y = Math.atan2(rx + 0.42, Math.max(0.12, rz + 0.18));
    } else if (pr === 'leg_ext' || pr === 'leg_curl') {
      mk.lAnkP.getWorldPosition(tv);
      mk.rAnkP.getWorldPosition(tv2);
      const ly = (tv.y + tv2.y) / 2 - seatedMachine.position.y;
      const lz = (tv.z + tv2.z) / 2 - seatedMachine.position.z;
      smLegPivot.rotation.x = -Math.atan2(lz - 0.30, -(ly - 0.50));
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

  /* Tô màu cơ theo bảng màu cao cấp + 3 chế độ chất liệu (Sứ Titan / Đồng KKP / Carbon) */
  const SKINS = {
    porcelain: { body: 0xd6dce4, bodyRough: 0.42, bodyMetal: 0.08, restMus: 0xc7d0dc, joint: 0x7c8a9e, suit: 0x161b26 },
    bronze:    { body: 0xc99c58, bodyRough: 0.34, bodyMetal: 0.58, restMus: 0xb98b48, joint: 0x7a5b2b, suit: 0x111f1b },
    carbon:    { body: 0x2a3140, bodyRough: 0.46, bodyMetal: 0.36, restMus: 0x353e52, joint: 0x64748b, suit: 0x0f1219 }
  };
  let curSkin = 'porcelain';
  let A = null, cur = null, hl = true, hoverMuscle = null, focusMuscle = null;
  function paint() {
    const e = EXM[cur];
    const sk = SKINS[curSkin] || SKINS.porcelain;
    bodyMat.color.setHex(sk.body);
    bodyMat.roughness = sk.bodyRough;
    bodyMat.metalness = sk.bodyMetal;
    jointMat.color.setHex(sk.joint);
    suitMat.color.setHex(sk.suit);
    for (const k in mm) {
      const m = mm[k];
      if (hoverMuscle === k) {
        m.color.setHex(0x38bdf8); m.emissive.setHex(0x0369a1); m.userData.r = 3;
      } else if (focusMuscle === k) {
        m.color.setHex(0x22d3ee); m.emissive.setHex(0x0e7490); m.userData.r = 3;
      } else {
        const r = hl && e ? (e.pri.includes(k) ? 2 : e.sec.includes(k) ? 1 : 0) : 0;
        m.color.setHex(r === 2 ? 0xe84d2a : r === 1 ? 0xdba948 : sk.restMus);
        m.emissive.setHex(r === 2 ? 0xb82008 : r === 1 ? 0x6b4506 : 0);
        m.roughness = r ? 0.36 : sk.bodyRough;
        m.metalness = r ? 0.14 : sk.bodyMetal;
        m.userData.r = r;
      }
    }
  }

  const cam = { th: 50, ph: 80, r: 4, gth: 50, gph: 80, gr: 4, zf: 1, tx: 0, ty: 0.9, tz: 0, gtx: 0, gty: 0.9, gtz: 0 };
  function frameCam(snap) {
    const b = A._b, w = stage.clientWidth || 1, h = stage.clientHeight || 1, asp = w / h;
    const pr = A.prop || 'none';
    const big = ['cable_crossover', 'leg_press', 'lat_pulldown', 'seated_row', 'barbell_rack', 'chest_press', 'pec_deck', 'leg_ext', 'leg_curl', 'pullupbar'].includes(pr);
    const pad = big ? 1.44 : 1.24;
    const half = Math.max(b.dy * 0.52, Math.max(b.dx, b.dz) * 0.55 / asp) * pad;
    cam.gr = clamp(half / Math.tan(15.0 * R) + (big ? 0.65 : 0.45), 2.2, 8.8);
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
      seat.scale.set(0.50, 0.055, 0.44); seat.position.set(0, 0.44, 0);
      seatTrim.scale.set(0.506, 0.01, 0.446); seatTrim.position.set(0, 0.418, 0);
      cl.forEach((o, i) => { o.scale.set(0.042, 0.42, 0.042); o.position.set((i % 2 ? -1 : 1) * 0.21, 0.21, i < 2 ? 0.18 : -0.18); });
      cFeet.forEach((o, i) => { o.scale.set(0.056, 0.025, 0.056); o.position.set((i % 2 ? -1 : 1) * 0.21, 0.012, i < 2 ? 0.18 : -0.18); });
      cb.visible = true; cbp.forEach(o => { o.visible = true; });
      cb.scale.set(0.48, 0.24, 0.04); cb.position.set(0, 0.74, -0.20);
      cbp.forEach((o, i) => { o.scale.set(0.036, 0.46, 0.036); o.position.set((i ? -1 : 1) * 0.20, 0.62, -0.20); });
      return;
    }
    if (mode === 'incline_bench') {
      const a = A._pins.la, b = A._pins.ra;
      const top = Math.max(0.28, (a.y + b.y) / 2 - 0.045);
      const edgeZ = (a.z + b.z) / 2 - 0.06;
      const w = Math.max(0.68, Math.abs(a.x - b.x) + 0.26);
      chair.position.set((a.x + b.x) / 2, 0, edgeZ);
      seat.scale.set(w, 0.06, 0.46); seat.position.set(0, top - 0.03, 0.23);
      seatTrim.scale.set(w + 0.008, 0.012, 0.468); seatTrim.position.set(0, top - 0.055, 0.23);
      cl.forEach((o, i) => { o.scale.set(0.048, top - 0.06, 0.048); o.position.set((i % 2 ? -1 : 1) * (w / 2 - 0.05), (top - 0.06) / 2, i < 2 ? 0.05 : 0.41); });
      cFeet.forEach((o, i) => { o.scale.set(0.062, 0.026, 0.062); o.position.set((i % 2 ? -1 : 1) * (w / 2 - 0.05), 0.013, i < 2 ? 0.05 : 0.41); });
      cb.visible = false; cbp.forEach(o => { o.visible = false; });
      return;
    }
    const a = A._pins.la, b = A._pins.ra, top = (a.y + b.y) / 2 - 0.035, front = Math.max(a.z, b.z) + 0.05, w = Math.abs(a.x - b.x) + 0.18;
    chair.position.set((a.x + b.x) / 2, 0, front);
    seat.scale.set(w, 0.055, 0.44); seat.position.set(0, top - 0.025, -0.22);
    seatTrim.scale.set(w + 0.006, 0.01, 0.446); seatTrim.position.set(0, top - 0.05, -0.22);
    cl.forEach((o, i) => { o.scale.set(0.042, top - 0.05, 0.042); o.position.set((i % 2 ? -1 : 1) * (w / 2 - 0.04), (top - 0.05) / 2, i < 2 ? -0.04 : -0.40); });
    cFeet.forEach((o, i) => { o.scale.set(0.056, 0.024, 0.056); o.position.set((i % 2 ? -1 : 1) * (w / 2 - 0.04), 0.012, i < 2 ? -0.04 : -0.40); });
    cb.visible = true; cbp.forEach(o => { o.visible = true; });
    cb.scale.set(w, 0.24, 0.04); cb.position.set(0, top + 0.33, -0.41);
    cbp.forEach((o, i) => { o.scale.set(0.036, 0.46, 0.036); o.position.set((i ? -1 : 1) * (w / 2 - 0.04), top + 0.21, -0.41); });
  }

  let clock = 0, loops = 0, playing = true, spd = 1, vis = true, suspended = false, last = 0, tt = 0, lastCue = null;
  function draw(dt) {
    pose(A, sample(A, ((clock % 1) + 1) % 1), true);
    if (A._cue !== lastCue) { lastCue = A._cue; cueEl.textContent = lastCue; }
    tt += dt;
    const pk = 0.28 + 0.22 * Math.sin(tt * 4.0);
    for (const k in mm) {
      const r = mm[k].userData.r;
      mm[k].emissiveIntensity = r === 3 ? 0.75 : r === 2 ? pk : r === 1 ? 0.28 : 0;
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
    floorM.color.copy(c).multiplyScalar(0.62);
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
      const mkKey = hitMuscle(e.clientX, e.clientY);
      if (mkKey !== hoverMuscle) { hoverMuscle = mkKey; paint(); }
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
    matM.visible = pr === 'mat' || pr === 'incline_bench';
    matM.position.set(b.cx, 0, b.cz);

    studioWall.visible = pr === 'wall_front' || pr === 'wall_back';
    if (studioWall.visible) {
      pose(A, A._kf[0].p, false);
      if (pr === 'wall_front') {
        mk.lWrP.getWorldPosition(tv);
        studioWall.position.set(b.cx, 0, tv.z + 0.075);
      } else {
        mk.scap.getWorldPosition(tv);
        studioWall.position.set(b.cx, 0, tv.z - 0.13);
      }
    }

    chair.visible = pr === 'chair' || pr === 'chair_back' || pr === 'incline_bench';
    if (chair.visible) placeChair(pr);

    const hasBarbell = pr === 'barbell_rack' || pr === 'barbell_neck' || pr === 'barbell_hand' || pr === 'bench_barbell' || pr === 'bench_decline' || pr === 'bench_hip';
    barbell.visible = hasBarbell;
    hipPad.visible = pr === 'bench_hip';
    squatRack.visible = pr === 'barbell_rack';
    if (squatRack.visible) squatRack.position.set(b.cx, 0, b.cz);

    const hasDb = pr === 'dumbbells' || pr === 'bench_db_flat' || pr === 'bench_db_incline' || pr === 'bench_db';
    dbMeshes.forEach(m => { m.visible = hasDb; });

    pullupBar.visible = pr === 'pullupbar';
    if (pullupBar.visible) pullupBar.position.set(b.cx, 0, b.cz);

    dipBars.visible = pr === 'dipbars';
    if (dipBars.visible) dipBars.position.set(b.cx, 0, b.cz);

    gymBench.visible = pr === 'bench_barbell' || pr === 'bench_decline' || pr === 'bench_db_flat' || pr === 'bench_db_incline' || pr === 'bench_db' || pr === 'bench_hip';
    if (gymBench.visible) {
      gymBench.position.set(b.cx, 0, pr === 'bench_hip' ? b.cz - 0.56 : b.cz + 0.12);
      bBackPivot.rotation.x = pr === 'bench_db_incline' ? 0.52 : pr === 'bench_decline' ? -0.26 : 0;
      bDeclineLock.visible = pr === 'bench_decline';
      bRackGrp.visible = pr === 'bench_barbell' || pr === 'bench_decline';
    }

    cableTower.visible = pr === 'lat_pulldown' || pr === 'cable_pushdown' || pr === 'seated_row' || pr === 'cable';
    if (cableTower.visible) {
      cableTower.position.set(b.cx, 0, b.cz);
      latSeatGrp.visible = pr === 'lat_pulldown';
      rowSeatGrp.visible = pr === 'seated_row';
      cBar.scale.set(0.016, pr === 'seated_row' ? 0.28 : pr === 'cable_pushdown' ? 0.44 : 0.84, 0.016);
    }

    cableCrossover.visible = pr === 'cable_crossover';
    if (cableCrossover.visible) cableCrossover.position.set(b.cx, 0, b.cz);

    legPressMachine.visible = pr === 'leg_press';
    if (legPressMachine.visible) legPressMachine.position.set(b.cx, 0, b.cz);

    seatedMachine.visible = pr === 'chest_press' || pr === 'pec_deck' || pr === 'leg_ext' || pr === 'leg_curl';
    if (seatedMachine.visible) {
      seatedMachine.position.set(b.cx, 0, b.cz);
      smChestGrp.visible = pr === 'chest_press';
      smPecGrp.visible = pr === 'pec_deck';
      smLegGrp.visible = pr === 'leg_ext' || pr === 'leg_curl';
      smLapPad.visible = pr === 'leg_curl';
    }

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
  api.setSkin = name => { if (SKINS[name]) { curSkin = name; paint(); } };
  api.getSkin = () => curSkin;
  api.cur = () => cur;
  api.resize = resize;
  api.mount = el => { el.appendChild(stage); resize(); if (A) frameCam(true); };
  requestAnimationFrame(loop);
  return api;
};

/* DK Fitness — Mô hình AI 3D Giải Phẫu Sắc Nét (Sculpted Parametric Mesh + PBR Studio Environment + 158 Bài Tập + 12 Nhóm Cơ Tương Tác) */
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
  ren.toneMappingExposure = 0.63;
  ren.outputEncoding = T.sRGBEncoding;

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 0.05, 60);

  /* ==================== STUDIO ENVIRONMENT MAP (PBR REFLECTIONS) ==================== */
  let darkEnv = null, clayEnv = null;
  (function buildStudioEnv() {
    try {
      const pmrem = new T.PMREMGenerator(ren);
      pmrem.compileEquirectangularShader();
      const makeEnv = (bg, panels) => {
        const envScene = new T.Scene();
        envScene.background = new T.Color(bg);
        for (const [color, pos, scale, rot = [0, 0, 0]] of panels) {
          const m = new T.Mesh(
            new T.PlaneGeometry(scale[0], scale[1]),
            new T.MeshBasicMaterial({ color, side: T.DoubleSide })
          );
          m.position.set(pos[0], pos[1], pos[2]);
          m.rotation.set(rot[0], rot[1], rot[2]);
          envScene.add(m);
        }
        return pmrem.fromScene(envScene, 0.04).texture;
      };
      darkEnv = makeEnv(0x0b0b0b, [
        [0xffffff, [4, 5, 5], [6, 5], [-0.5, 0.6, 0]],
        [0xffffff, [0, 7, 1], [6, 6], [Math.PI / 2, 0, 0]],
        [0xffffff, [-6, 3, -3], [4, 6], [0, 1.1, 0]],
        [0xffffff, [6, 2.5, -4], [4, 5], [0, -1.0, 0]],
        [0x141414, [0, -4, 0], [10, 10], [-Math.PI / 2, 0, 0]]
      ]);
      clayEnv = makeEnv(0x686a66, [
        [0xf0f0ea, [0, 7, 1], [9, 9], [Math.PI / 2, 0, 0]],
        [0xffffff, [4, 4.5, 5], [7, 6], [-0.5, 0.6, 0]],
        [0x9fa3a0, [-5.5, 3, 2], [6, 6], [0, 1.0, 0]],
        [0x4c4f4c, [0, -4, 0], [12, 12], [-Math.PI / 2, 0, 0]]
      ]);
      scene.environment = clayEnv;
      pmrem.dispose();
    } catch (e) {}
  })();

  /* ==================== ÁNH SÁNG STUDIO 4 ĐIỂM ==================== */
  const sky = new T.HemisphereLight(0xf6f9ff, 0x141414, 0.38);
  scene.add(sky);

  const key = new T.DirectionalLight(0xffffff, 1.35);
  key.castShadow = true;
  const shadowSize = coarse ? 1024 : 2048;
  key.shadow.mapSize.set(shadowSize, shadowSize);
  const sc = key.shadow.camera;
  sc.left = -2.2; sc.right = 2.2; sc.top = 2.5; sc.bottom = -2.0; sc.near = 0.5; sc.far = 14;
  key.shadow.bias = -0.0003; key.shadow.normalBias = 0.018;
  scene.add(key, key.target);

  const fill = new T.DirectionalLight(0xffffff, 0.26);
  fill.position.set(-3.2, 1.8, 2.8);
  scene.add(fill);

  const rimL = new T.DirectionalLight(0xffffff, 1.52);
  rimL.position.set(-3.4, 3.0, -3.4);
  scene.add(rimL);

  const rimR = new T.DirectionalLight(0xffeef1, 1.12);
  rimR.position.set(3.4, 2.2, -2.8);
  scene.add(rimR);

  /* ==================== SÂN KHẤU STUDIO ==================== */
  const floorGrp = new T.Group();
  scene.add(floorGrp);
  const floorM = new T.MeshStandardMaterial({ roughness: 0.95, metalness: 0, envMapIntensity: 0.08 });
  const floor = new T.Mesh(new T.CircleGeometry(3.4, 96), floorM);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floorGrp.add(floor);

  const ring1 = new T.Mesh(new T.RingGeometry(1.12, 1.14, 128), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.34 }));
  ring1.rotation.x = -Math.PI / 2; ring1.position.y = 0.004;
  floorGrp.add(ring1);

  const ring2 = new T.Mesh(new T.RingGeometry(1.62, 1.635, 128), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18 }));
  ring2.rotation.x = -Math.PI / 2; ring2.position.y = 0.004;
  floorGrp.add(ring2);

  const grid = new T.GridHelper(4.8, 16, 0x8a8a8a, 0x3a3a3a);
  grid.position.y = 0.003;
  grid.material.transparent = true;
  grid.material.opacity = 0.14;
  floorGrp.add(grid);
  // Low-frequency ambient contact beneath the apparatus and foot contacts.
  const stamp=document.createElement('canvas');stamp.width=stamp.height=96;
  const scx=stamp.getContext('2d'),fade=scx.createRadialGradient(48,48,0,48,48,48);
  fade.addColorStop(0,'rgba(0,0,0,.78)');fade.addColorStop(.5,'rgba(0,0,0,.38)');fade.addColorStop(1,'rgba(0,0,0,0)');
  scx.fillStyle=fade;scx.fillRect(0,0,96,96);
  const smudge=new T.MeshBasicMaterial({map:new T.CanvasTexture(stamp),transparent:true,depthWrite:false});
  const patch=new T.PlaneGeometry(1,1);
  const contactShadows=[0,1,2].map(i=>{const m=new T.Mesh(patch,smudge);m.rotation.x=-Math.PI/2;
    m.scale.set(i?.28:2.5,i?.49:1.83,1);scene.add(m);return m});
  const shadowFloor = new T.ShadowMaterial({ color: 0x010205, opacity: 0.32 });

  /* ==================== VẬT LIỆU PBR CAO CẤP ==================== */
  const SPH = new T.SphereGeometry(1, 32, 24);
  const CYL = new T.CylinderGeometry(1, 1, 1, 24);
  const BOX = new T.BoxGeometry(1, 1, 1);

  // Da/thân hình tượng điêu khắc màu sứ titan ấm (cực kỳ nổi khối dưới ánh sáng studio)
  const bodyMat = new T.MeshPhysicalMaterial({
    color: 0xd6dce4, roughness: 0.42, metalness: 0.08,
    clearcoat: 0.07, clearcoatRoughness: 0.65, envMapIntensity: 0.48
  });
  const jointMat = new T.MeshPhysicalMaterial({
    color: 0x8a8a8a, roughness: 0.34, metalness: 0.42,
    clearcoat: 0.25, clearcoatRoughness: 0.35, envMapIntensity: 1.1
  });
  const suitMat = new T.MeshStandardMaterial({
    color: 0x161616, roughness: 0.62, metalness: 0.12, envMapIntensity: 0.8
  });
  const trimGoldMat = new T.MeshStandardMaterial({
    color: 0xc4c4c4, roughness: 0.28, metalness: 0.78, envMapIntensity: 1.3
  });
  const chromeMat = new T.MeshStandardMaterial({
    color: 0xe6edf5, roughness: 0.14, metalness: 0.94, envMapIntensity: 1.45
  });
  const knurlMat = new T.MeshStandardMaterial({
    color: 0x9c9c9c, roughness: 0.48, metalness: 0.82, envMapIntensity: 1.0
  });
  const plateMat = new T.MeshStandardMaterial({
    color: 0x292c30, roughness: 0.39, metalness: 0.35, envMapIntensity: 0.9
  });
  const plateRingMat = new T.MeshStandardMaterial({
    color: 0xc8102e, roughness: 0.35, metalness: 0.3, envMapIntensity: 0.9
  });
  const padMat = new T.MeshStandardMaterial({
    color: 0x1c1c1c, roughness: 0.76, metalness: 0.08, envMapIntensity: 0.6
  });

  const mm = {};
  // A shared greyscale fibre texture follows the length of each muscle.
  // Mipmaps soften the lines as the viewer zooms out.
  function fibreTexture() {
    const size = 128, pixels = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y++) {
      const v = y / (size - 1) * 2 - 1;
      for (let x = 0; x < size; x++) {
        const u = x / (size - 1) * 2 - 1;
        const phase = (u * (1 + .22 * v * v) + .04 * Math.sin(v * 3)) * 43;
        const grain = 22 * Math.sin(phase) + 11 * Math.sin(phase * 1.85);
        const value = Math.max(0, Math.min(255, Math.round(228 + grain - 58 * u * u - 34 * v * v)));
        const i = (y * size + x) * 4;
        pixels[i] = pixels[i + 1] = pixels[i + 2] = value;
        pixels[i + 3] = 255;
      }
    }
    const texture = new T.DataTexture(pixels, size, size);
    texture.generateMipmaps = true;
    texture.magFilter = T.LinearFilter;
    texture.minFilter = T.LinearMipmapLinearFilter;
    const maxAniso = ren.capabilities?.getMaxAnisotropy?.();
    if (maxAniso) texture.anisotropy = Math.min(4, maxAniso);
    texture.needsUpdate = true;
    return texture;
  }
  const fibres = fibreTexture();
  for (const k in MUS) {
    mm[k] = new T.MeshPhysicalMaterial({
      color: 0xc7d0dc, roughness: 0.38, metalness: 0.10,
      clearcoat: 0.06, clearcoatRoughness: 0.56, envMapIntensity: 0.45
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
      geo.attributes.uv.setXY(i, ((w > h ? y : x) + 1) / 2, ((w > h ? x : y) + 1) / 2);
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

  // Closed hip shell and overlapping leg openings use the same opaque cloth.
  const pelvisGeo = sculptLoft([
    {y:-0.104, rx:0.001, rz:0.001},
    {y:-0.092, rx:0.109, rz:0.08},
    {y:-0.067, rx:0.174, rzF:0.105, rzB:0.13, square:0.32},
    {y:-0.018, rx:0.186, rzF:0.111, rzB:0.141, square:0.34},
    {y:0.049, rx:0.174, rzF:0.108, rzB:0.132, square:0.29},
    {y:0.102, rx:0.146, rz:0.107},
    {y:0.114, rx:0.137, rz:0.101},
    {y:0.115, rx:0.001, rz:0.001}
  ],40);
  const shortsGeo = sculptLoft([
    {y:0.087, rx:0.001, rz:0.001},
    {y:0.066, rx:0.065, rz:0.076},
    {y:0.018, rx:0.097, rz:0.114},
    {y:-0.055, rx:0.101, rz:0.116, square:0.12},
    {y:-0.143, rx:0.098, rz:0.112},
    {y:-0.219, rx:0.094, rz:0.106},
    {y:-0.251, rx:0.097, rz:0.107},
    {y:-0.256, rx:0.096, rz:0.106},
    {y:-0.257, rx:0.072, rz:0.073}
  ],32);
  const kit = (color) => new T.MeshStandardMaterial({
    color, metalness:0, roughness:0.82, envMapIntensity:0.32
  });
  const shortsMat = kit(0x111111), jerseyMat = kit(0x1a1a1a);
  const edgeMat = kit(0xc8102e), sockMat = kit(0xe6e9e4), hairMat = kit(0x211a19);
  const panelMat = kit(0x222222);
  const aqua = kit(0xc8102e);
  const band = (parent, material, y, height, width, depth) =>
    add(parent, CYL, material, 0,y,0,width,height,depth);

  // Đầu điêu khắc sắc nét (hàm gọn, gò má, hộp sọ chuẩn tỷ lệ)
  const headGeo = sculptLoft([
    { y: 0.067, rx: 0.034, rzF: 0.052, rzB: 0.038, oz: 0.018 }, // Cằm
    { y: 0.102, rx: 0.066, rzF: 0.082, rzB: 0.068, oz: 0.012 }, // Hàm
    { y: 0.145, rx: 0.084, rzF: 0.096, rzB: 0.094, oz: 0.005 }, // Thái dương / Mắt
    { y: 0.195, rx: 0.088, rzF: 0.096, rzB: 0.102, oz: -0.002 }, // Trán
    { y: 0.222, rx: 0.082, rzF: 0.09, rzB: 0.099, oz: -0.004 },
    { y: 0.246, rx: 0.067, rzF: 0.076, rzB: 0.082, oz: -0.005 },
    { y: 0.263, rx: 0.044, rzF: 0.05, rzB: 0.054, oz: -0.005 },
    { y: 0.272, rx: 0.022, rz: 0.025, oz: -0.005 },
    { y: 0.275, rx: 0, rz: 0, oz: -0.005 }
  ], 32);

  // Cổ giải phẫu (cơ ức đòn chũm nhẹ)
  const neckGeo = sculptLoft([
    { y: -0.01, rx: 0.058, rz: 0.056 },
    { y: 0.035, rx: 0.048, rz: 0.048 },
    { y: 0.082, rx: 0.046, rz: 0.049 },
    { y: 0.128, rx: 0.051, rz: 0.057 }
  ], 22);

  // Các mảng cơ giải phẫu điêu khắc sẵn
  const pecGeo = musclePlate(0.089, 0.072, 0.033, 0.014, 0.94);
  const latGeo = musclePlate(0.077, 0.132, 0.034, 0.018, 0.60);
  const trapGeo = musclePlate(0.068, 0.068, 0.022, 0.018, 0.7);
  const abBlockGeo = musclePlate(0.033, 0.024, 0.012, 0.004, 0.94, 14);
  const obliqueGeo = musclePlate(0.034, 0.088, 0.032, 0.015, 0.85);
  const lowbackGeo = musclePlate(0.034, 0.092, 0.022, 0.008, 0.9);
  const deltGeo = musclePlate(0.067, 0.077, 0.052, 0.012, 0.78);
  const bicepGeo = musclePlate(0.036, 0.095, 0.024, 0.012, 0.78);
  const tricepGeo = musclePlate(0.038, 0.105, 0.026, 0.012, 0.72);

  const quadMainGeo = musclePlate(0.059, 0.164, 0.036, 0.018, 0.76);
  const quadOutGeo = musclePlate(0.044, 0.145, 0.034, 0.012, 0.78);
  const hamGeo = musclePlate(0.064, 0.153, 0.032, 0.016, 0.78);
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
    g.name = n;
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

  // Each style shares one animated skeleton. Only clothing and surface details change.
  const apparel = [], anatomy = [];
  add(root,pelvisGeo,shortsMat);
  mark(root, 'pelvis', 0, 0.03, 0, 0.105);
  const yoke = sculptLoft([
    {y:0.04,rx:0.178,rzF:0.105,rzB:0.138,square:0.30},
    {y:0.065,rx:0.172,rzF:0.101,rzB:0.132,square:0.28},
    {y:0.083,rx:0.165,rzF:0.098,rzB:0.123,square:0.20}
  ],40);
  mu(root,'glutes',yoke,0,0,0);
  band(root,shortsMat,0.099,0.039,0.155,0.116);
  band(root,edgeMat,0.113,0.005,0.156,0.117);

  const SIDES = [['l', 1], ['r', -1]];
  for (const [L, s] of SIDES) {
    const hip = grp(root, L + 'Hip', s * 0.094, 0, 0);
    add(hip, thighGeo, bodyMat);
    add(hip,shortsGeo,shortsMat);
    band(hip,panelMat,-0.244,0.019,0.098,0.108);
    band(hip,edgeMat,-0.252,0.004,0.0985,0.109);
    // Piping stays on the outer seam as the thigh flexes.
    const seam = add(hip,BOX,edgeMat,s*0.098,-0.149,0.002,0.005,0.17,0.011);
    seam.rotation.z = -s*0.032;
    mu(hip,'quads',quadMainGeo,s*.007,-.321,.059,.15,s*.08,0,.94,.41,.61);
    mu(hip,'quads',quadOutGeo,s*.047,-.318,.030,.10,s*.77,0,.9,.42,.62);
    mu(hip,'hams',hamGeo,s*.006,-.321,-.054,-.14,Math.PI-s*.08,0,.92,.43,.64);

    const kn = grp(hip, L + 'Knee', 0, -0.43, 0);
    add(kn, SPH, bodyMat, 0, 0, 0.008, 0.049, 0.052, 0.048);
    mark(kn, L + 'Knee', 0, -0.01, 0.015, 0.055);
    add(kn, shinGeo, bodyMat);
    // Bắp chân 2 đầu hình kim cương
    mu(kn, 'calves', calfGeo, -s * 0.016, -0.125, -0.046, 0.04, Math.PI + s * 0.22, s * 0.06);
    mu(kn, 'calves', calfGeo, s * 0.022, -0.132, -0.042, 0.04, Math.PI - s * 0.25, -s * 0.06);

    band(kn,sockMat,-0.35,0.149,0.039,0.041);
    band(kn,panelMat,-0.291,0.009,0.040,0.042);
    band(kn,jerseyMat,-0.306,0.006,0.040,0.042);
    const an = grp(kn, L + 'Ank', 0, -0.42, 0);
    add(an, SPH, sockMat, 0, 0, 0, 0.036, 0.036, 0.036);
    mark(an, L + 'AnkP', 0, 0, 0, 0.04);

    // Giày thể thao điêu khắc (thân giày + mũi giày + gót + đế nổi khối)
    const shoe = new T.Group();
    const shoeUpper = add(shoe, SPH, suitMat, 0, -0.032, 0.048, 0.042, 0.034, 0.118);
    shoeUpper.rotation.x = 0.04;
    add(shoe, BOX, trimGoldMat, 0, -0.058, 0.046, 0.076, 0.014, 0.225); // Đế giữa vàng đồng
    add(shoe, BOX, plateMat, 0, -0.067, 0.046, 0.078, 0.007, 0.232); // Đế ngoài cao su
    add(shoe, SPH, suitMat, 0, -0.022, -0.042, 0.038, 0.036, 0.042); // Gót giày
    for (const offset of [-1,1]) {
      add(shoe,BOX,edgeMat,offset*0.039,-0.031,0.037,0.004,0.011,0.078).rotation.x = 0.38;
    }
    for (let i=0; i<3; i++) add(shoe,BOX,sockMat,0,0.001-i*0.002,0.037+i*0.017,0.052,0.004,0.006);
    an.add(shoe);
    apparel.push(shoe);
    const foot = new T.Group();
    an.add(foot);
    anatomy.push(foot);
    const instep = sculptLoft([
      {y:-.078,rx:.003,rz:.008,oz:.034},{y:-.066,rx:.027,rz:.03,oz:.04},
      {y:-.037,rx:.037,rz:.045,oz:.026},{y:0,rx:.036,rz:.048,oz:.019},
      {y:.036,rx:.037,rz:.032,oz:.03},{y:.079,rx:.041,rz:.025,oz:.043},
      {y:.107,rx:.047,rz:.024,oz:.047},{y:.133,rx:.043,rz:.019,oz:.051},
      {y:.151,rx:.029,rz:.011,oz:.055},{y:.157,rx:0,rz:0,oz:.055}
    ],24);
    add(foot,instep,bodyMat).rotation.x=Math.PI/2;
    for(let i=0;i<5;i++) {
      const radius=.011-.001*i;
      add(foot,SPH,bodyMat,s*(-.032+.017*i),-.059,.151-.004*i,radius,radius,.024-.0015*i);
    }
    mark(an, L + 'Heel', 0, -0.04, -0.045, 0.036);
    mark(an, L + 'Toe', 0, -0.045, 0.145, 0.027);
  }

  // Eo & Bụng 6 múi điêu khắc phẳng mịn + Bụng chéo + Lưng dưới
  const spn = grp(root, 'spine', 0, 0.1, 0);
  add(spn, waistGeo, jerseyMat, 0,0,0,1.07,1,1.07);
  for (let row = 0; row < 3; row++) {
    for (const s of [1, -1]) {
      mu(spn, 'abs', abBlockGeo, s * 0.031, 0.158 - row * 0.047, 0.089 - row * 0.003, 0.02, s * 0.16, 0);
    }
  }
  for (const s of [1, -1]) {
    mu(spn, 'obliques', obliqueGeo, s * 0.106, 0.095, 0.028, 0, s * 1.15, -s * 0.08);
    mu(spn, 'lowback', lowbackGeo, s * 0.042, 0.088, -0.076, 0, Math.PI - s * 0.2, 0);
  }
  mark(spn, 'abd', 0, 0.1, 0.005, 0.092);

  // Lồng ngực, Cơ ngực (Pecs), Lưng xô V-taper (Lats) & Cầu vai (Traps)
  const ch = grp(spn, 'chest', 0, 0.2, 0);
  add(ch, chestGeo, jerseyMat, 0,0,0,1.06,1,1.06);
  // Cầu xương đòn + cơ thang nối liền cổ và vai (tránh hở khớp khi giơ tay cao)
  const clav = add(ch, CYL, jerseyMat, 0, 0.228, 0.008, 0.044, 0.34, 0.046);
  clav.rotation.z = Math.PI / 2;
  for (const s of [1, -1]) {
    mu(ch, 'chest', pecGeo, s * 0.076, 0.154, 0.092, -0.06, s * 0.26, -s * 0.06);
    mu(ch, 'back', latGeo, s * 0.102, 0.098, -0.076, 0.05, Math.PI - s * 0.42, -s * 0.22);
    mu(ch, 'back', trapGeo, s * 0.062, 0.208, -0.080, -0.12, Math.PI - s * 0.2, s * 0.18);
  }
  // Athletic singlet with a contrast collar and a small geometric chest crest.
  band(ch,panelMat,0.268,0.024,0.129,0.084);
  band(ch,edgeMat,0.28,0.006,0.108,0.079);
  for (const sign of [-1,1]) {
    const shoulderPanel = add(ch,SPH,jerseyMat,sign*0.149,0.219,0,0.061,0.060,0.079);
    shoulderPanel.rotation.z = -sign * 0.22;
    add(ch,BOX,edgeMat,sign*0.114,0.226,0.089,0.066,0.008,0.009).rotation.z = -sign*0.32;
    add(ch,BOX,edgeMat,sign*0.114,0.226,-0.088,0.066,0.008,0.009).rotation.z = -sign*0.32;
    add(spn,SPH,panelMat,sign*0.128,0.105,0.007,0.017,0.113,0.047);
  }
  for (let i=0; i<3; i++) {
    add(ch, BOX, edgeMat, 0.065+i*0.012, 0.176, 0.122-i*0.002, 0.007, 0.019+i*0.006, 0.004).rotation.z = -0.4;
  }
  mark(ch, 'scap', 0, 0.15, 0, 0.105);

  // Cổ & Đầu điêu khắc sắc nét
  const nk = grp(ch, 'neck', 0, 0.275, 0);
  add(nk, neckGeo, bodyMat);
  add(nk, headGeo, bodyMat);
  // Tapered hairline, swept crown, ears, brow and jaw give the profile direction.
  add(nk,SPH,hairMat,0,0.194,-0.035,0.091,0.086,0.082);
  add(nk,SPH,hairMat,0,0.234,0.004,0.091,0.062,0.103).rotation.x = -0.12;
  for (let i=-2;i<=2;i++) {
    const lock = add(nk,SPH,hairMat,i*0.026,0.245-0.005*Math.abs(i),0.043,0.035,0.040,0.067);
    lock.rotation.set(0.26,0.34,-0.28);
  }
  const lipMat = kit(0x773c30);
  const nose = add(nk,SPH,bodyMat,0,0.132,0.099,0.012,0.022,0.013);
  nose.rotation.x = -0.25;
  apparel.push(nose);
  add(nk,SPH,lipMat,0,0.108,0.096,0.021,0.0025,0.004);
  for (const sign of [-1,1]) {
    apparel.push(add(nk,SPH,bodyMat,sign*0.082,0.141,-0.005,0.012,0.023,0.014));
    add(nk,SPH,hairMat,sign*0.079,0.184,-0.004,0.014,0.038,0.041);
    add(nk,SPH,hairMat,sign*0.034,0.146,0.093,0.013,0.0035,0.004).rotation.y = sign*0.4;
    const brow = add(nk,SPH,hairMat,sign*0.035,0.160,0.093,0.021,0.004,0.005);
    brow.rotation.set(0,sign*0.39,sign*0.11);
  }
  mark(nk, 'head', 0, 0.158, 0.012, 0.11);

  // Vai (Deltoid ôm khít), Tay trước, Tay sau, Cẳng tay & Bàn tay điêu khắc + Tạ đơn
  const dbMeshes = [], hands = [];
  // Handle frame: X along the shaft, Y towards the forearm, Z towards
  // the finger pads. The knuckles, finger joints and thumb scale to the grip.
  function grasp(parent,s,r,name){
    const hand=new T.Group();
    parent.add(hand);
    hand.name=name;
    const skin=(x,y,z,w,h,d)=>add(hand,SPH,bodyMat,x,y,z,w,h,d);
    // Palm cross-sections blend the wrist into a broad metacarpal arch.
    const palmSections=[
      [.078,.008,.007,0], [.068,.025,.019,-.001], [.052,.031,.023,-.004],
      [.039,.036,.021,-.009], [.026,.041,.016,-r-.003],
      [.008,.043,.013,-r-.012],[-.006,.042,.012,-r-.012],[-.014,.032,.007,-r-.011]
    ];
    const verts=[],idx=[],N=48;
    palmSections.forEach(([y,w,h,cz],j)=>{
      for(let k=0;k<N;k++) {
        const t=2*Math.PI*k/N, x=Math.cos(t);
        const dorsal=Math.max(0,-Math.sin(t));
         const ridge=.00125*Math.cos((w*x-.01)*314)*dorsal*dorsal;
         const arch=(1-x*x)*.0015;
         verts.push(w*x, y+.003*s*x, cz+h*Math.sin(t)+.003*x*x-arch-ridge);
        if(j){
          const a=(j-1)*N+k,b=(j-1)*N+(k+1)%N;
          idx.push(a,b,a+N,b,b+N,a+N);
        }
      }
    });
    const shell=new T.BufferGeometry();
    shell.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    shell.setIndex(idx);shell.computeVertexNormals();
    add(hand,shell,bodyMat);
    skin(0,.054,-.002,.028,.026,.024);
    skin(s*.02,.032,-.007,.021,.021,.016).rotation.z=s*.3;
    // Vary the radius at each joint, tapering to a rounded fingertip.
    function digit(points,radii,label){
      const path=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x*s,y,z)));
      const n=(points.length-1)*6, sides=14;
      const geo=new T.TubeGeometry(path,n,1,sides,false);
      const v=geo.attributes.position,p=new T.Vector3(),q=new T.Vector3();
      for(let i=0;i<=n;i++){
        const f=i/n*(radii.length-1),j=Math.min(radii.length-2,Math.floor(f));
        const u=i/n;
         const crease=Math.exp(-((u-.43)**2)/.00065)+.7*Math.exp(-((u-.72)**2)/.00065);
         const radius=T.MathUtils.lerp(radii[j],radii[j+1],f-j)*(1-.076*crease);
        path.getPointAt(i/n,p);
        for(let k=0;k<=sides;k++){
          const index=i*(sides+1)+k;
          q.fromBufferAttribute(v,index).sub(p).multiplyScalar(radius).add(p);
          v.setXYZ(index,q.x,q.y,q.z);
        }
      }
      geo.computeVertexNormals();
      const mesh=add(hand,geo,bodyMat);
      mesh.name=name+' '+label;
      const last=path.points.at(-1),a=radii.at(-1);
      skin(last.x,last.y,last.z,a,a,a);
    }
    if(name.endsWith('Cradle')){
      // Local -Y follows the shaft towards the upper end, and X is mirrored per hand.
      for(const child of hand.children)child.visible=false;
      skin(0,.038,0,.027,.036,.023);
      skin(-s*.002,.003,0,.032,.021,.039).rotation.z=s*.14;
      for(let i=0;i<4;i++){
        const z=(i-1.5)*.019, r=.0103-.00055*i;
        const edge=Math.sqrt(.102**2-z*z)-.059;
        digit([[.003,.002,z],[.02,-.009,z],[edge-.004,-.016,z],[edge,-.032,z],[edge,-.050+i*.002,z],[edge-.001,-.066+.005*i,z]],
          [1.16,1.1,1.04,1,.92,.76].map(a=>a*r),'support'+i);
      }
      digit([[0,.025,.011],[-.017,.009,.028],[-.032,-.006,.032],[-.047,-.011,.027]],
        [.016,.015,.012,.009],'thumb');
      return hand;
    }
    const fingers=['index','middle','ring','little'];
    for(let i=0;i<4;i++){
      const x=[.0305,.009,-.011,-.0295][i],a=[.0108,.0107,.0099,.0089][i];
      const h=r+a*.86, bend=[.008,.012,.010,.004][i];
      skin(s*x,-.005,-h,a*1.07,.013,a*1.05);
      digit([[x,.009,-h],[x,-.008,-h],[x,-h*.86,-h*.64],[x,-h*(1.07-.03*i),.001],
        [x,-h*.76,h*.79],[x*.98,-.004,h],[x*.94,bend,h*.94]],
        [1.05,1.03,.96,1,.93,.87,.75].map(v=>v*a),fingers[i]);

    }
    digit([[.014,.048,-.006],[.031,.037,.001],[.042,r+.009,.01],
      [.037,r+.002,r+.012],[.026,.009,r+.026],[.009,.004,r+.028]],
      [.016,.015,.013,.012,.011,.0098],'thumb');
    return hand;
  }
  const dbEnd=new T.LatheGeometry([
    [0,.057],[.047,.057],[.059,.060],[.068,.066],[.071,.075],
    [.071,.101],[.065,.109],[.055,.112],[.050,.111],[.047,.108],[0,.108]
  ].map(([radius,x])=>new T.Vector2(radius,x)),12);
  const dbRim=new T.TorusGeometry(.051,.0028,8,48);
  const dbHub=new T.TorusGeometry(.020,.002,8,32);
  function makeWeight(wr,hand,L,s){
    const db=new T.Group();
    db.name=L+'Dumbbell';
    db.position.set(0,-.054,0);
    hand.fist=grasp(db,s,.014,L+'DumbbellGrip');
    const shaft=(m,x,r,length)=>{const part=add(db,CYL,m,x,0,0,r,length,r);part.rotation.z=Math.PI/2;};
    shaft(knurlMat,0,.014,.132);
    for(const end of [-1,1]){
      shaft(chromeMat,end*.053,.018,.012);
      shaft(plateMat,end*.064,.029,.009);
      add(db,dbEnd,plateMat).rotation.z=-end*Math.PI/2;
      add(db,dbRim,trimGoldMat,end*.111,0,0).rotation.y=Math.PI/2;
      shaft(suitMat,end*.109,.045,.006);
      add(db,dbHub,chromeMat,end*.113,0,0).rotation.y=Math.PI/2;
      shaft(steelCap,end*.113,.0165,.005);
      shaft(knurlMat,end*.116,.007,.003);
    }
    db.visible=false;
    wr.add(db);
    dbMeshes.push(db);
  }
  const steelCap=new T.MeshStandardMaterial({color:0x596064,roughness:.43,metalness:.62});


  for (const [L, s] of SIDES) {
    const sh = grp(ch, L + 'Sh', s * 0.194, 0.218, 0);
    add(sh, SPH, bodyMat, 0, -0.012, 0, 0.065, 0.072, 0.065);
    // Cơ vai 3 bó liền mạch ôm đầu cánh tay
    mu(sh, 'shoulders', deltGeo, s * 0.022, -0.018, 0.002, 0, s * Math.PI / 2, -s * 0.14);

    add(sh, upperArmGeo, bodyMat);
    mu(sh, 'biceps', bicepGeo, s * 0.004, -0.142, 0.044, 0, s * 0.12, 0);
    mu(sh, 'triceps', tricepGeo, s * 0.008, -0.132, -0.044, 0, Math.PI - s * 0.14, 0);

    const el = grp(sh, L + 'El', 0, -0.29, 0);
    add(el, SPH, bodyMat, 0, 0, 0, 0.042, 0.043, 0.042);
    mark(el, L + 'Elb', 0, 0, 0, 0.044);
    add(el, forearmGeo, bodyMat);
    // Băng cổ tay thể thao (đen + viền vàng đồng)
    add(el, CYL, suitMat, 0, -.215, 0, .031, .044, .029);
    add(el, CYL, trimGoldMat, 0, -.194, 0, .032, .006, .030);

    const wr = grp(el, L + 'Wr', 0, -0.25, 0);
    mark(wr, L + 'WrP', 0, 0, 0, 0.03);
    // Bàn tay điêu khắc (lòng bàn tay + ngón nắm gọn)
    add(wr, SPH, suitMat, 0, -0.034, 0.004, 0.024, 0.038, 0.032);
    for (let finger = 0; finger < 4; finger++) {
      add(wr, SPH, bodyMat, 0, -0.069, (finger - 1.5) * 0.015 + 0.005, 0.022, 0.023, 0.009);
    }
    add(wr, SPH, bodyMat, -s * 0.019, -0.045, 0.025, 0.012, 0.022, 0.012).rotation.x = -0.42;
    const closed = wr.children.filter(o => o.isMesh);
    const palm = new T.Group();
    palm.visible = false;
    wr.add(palm);
    const hand={wr, closed, palm, s};
    hands.push(hand);
    add(palm,SPH,bodyMat,0,0,0,.029,.027,.029);
    add(palm,SPH,bodyMat,0,-.013,.039,.043,.021,.061);
    for (let i=0; i<4; i++) {
      const x = s*(i-1.5);
      const length = [.04,.043,.04,.033][i];
      add(palm,SPH,bodyMat,x*.021,-.023,.063+length,.009,.009,length+.012).rotation.y=x*.11;
    }
    add(palm,SPH,bodyMat,-s*.041,-.018,.048,.012,.013,.036).rotation.y=-s*.65;

    makeWeight(wr,hand,L,s);
    hand.pressGrip=grasp(wr,s,.016,L+'PressGrip');
    hand.pressGrip.position.y=-.048;hand.pressGrip.visible=false;
    hand.barGrip=grasp(wr,s,.023,L+'BarGrip');
    hand.machineGrip=grasp(wr,s,.018,L+'MachineGrip');
    hand.barGrip.position.y=hand.machineGrip.position.y=-.054;
    hand.cradle=grasp(wr,s,.016,L+'Cradle');
    hand.cradle.position.y=-.054;hand.cradle.visible=false;
    hand.barGrip.visible=hand.machineGrip.visible=false;
  }

  /* ==================== ĐẠO CỤ & MÁY TẬP 3D STUDIO (NÉT CĂNG PBR) ==================== */
  const steelDarkMat = new T.MeshStandardMaterial({ color: 0x454950, roughness: 0.31, metalness: 0.80, envMapIntensity: 1.25 });
  const steelMidMat = new T.MeshStandardMaterial({ color: 0x3a3a3a, roughness: 0.28, metalness: 0.86, envMapIntensity: 1.35 });
  const leatherMat = new T.MeshPhysicalMaterial({ color: 0x25282e, roughness: 0.56, metalness: 0.08, clearcoat: 0.22, clearcoatRoughness: 0.44, envMapIntensity: 0.85 });
  const rubberMat = new T.MeshStandardMaterial({ color: 0x101010, roughness: 0.88, metalness: 0.06, envMapIntensity: 0.45 });
  const cableWireMat = new T.MeshStandardMaterial({ color: 0xdbe4f0, roughness: 0.20, metalness: 0.94, envMapIntensity: 1.4 });
  const wallMat = new T.MeshStandardMaterial({ color: 0x1c1c1c, roughness: 0.72, metalness: 0.08, envMapIntensity: 0.65 });
  const wallSlatMat = new T.MeshStandardMaterial({ color: 0x2e2e2e, roughness: 0.60, metalness: 0.14, envMapIntensity: 0.8 });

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
  const matBase = cp(matM, new T.MeshStandardMaterial({ color: 0x181818, roughness: 0.88, metalness: 0.06 }));
  matBase.scale.set(0.76, 0.012, 2.02); matBase.position.y = 0.006;
  const matInner = cp(matM, new T.MeshStandardMaterial({ color: 0x222222, roughness: 0.84, metalness: 0.08 }));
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
  const pullPath = { barZ: 0.119, halfGrip: 0.268, gripDrop: 0.054, radius: 0.225 };
  const bumperPlates = [];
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
    for(const r of [.083,.129]){
      const ridge=add(barbell,new T.TorusGeometry(r,.003,7,56),r>.1?plateRingMat:knurlMat,s*.694,0,0,1,1,1);
      ridge.rotation.y=Math.PI/2;
    }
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
      if (rad === 0.18 || rad === 0.182) bumperPlates.push({mesh: pl, radius: rad});
      pl.scale.set(rad, thick, rad); pl.position.x = s * off;
    }
  }
  barbell.visible = false;

  // The shaft, grips and plates share one floor pivot. Hand targets are
  // measured on that rotating assembly, including the palm offset.
  const landmine = new T.Group(), lever = new T.Group();
  scene.add(landmine);
  landmine.add(lever);
  landmine.visible = false;
  lever.position.set(0,0.065,-1.15);
  const foot = cp(landmine,steelDarkMat);
  foot.scale.set(0.34,0.054,0.27); foot.position.set(0,0.027,-1.15);
  const pivot = cc(landmine,trimGoldMat,0,0,Math.PI/2);
  pivot.scale.set(0.052,0.14,0.052); pivot.position.copy(lever.position);
  const shaft = cc(lever,chromeMat,Math.PI/2);
  shaft.position.z = 1; shaft.scale.set(0.017,2,0.017);
  for (const [z,r,len,mat] of [[1.82,0.029,0.36,steelMidMat],[1.81,0.142,0.052,plateMat],
      [1.84,0.143,0.01,trimGoldMat],[1.873,0.142,0.05,plateMat],[1.915,0.042,0.032,chromeMat]]) {
    const disk = cc(lever,mat,Math.PI/2);
    disk.scale.set(r,len,r); disk.position.z = z;
  }
  const handles = {};
  for (const [side,sign] of SIDES) {
    const grip = handles[side] = cc(lever,knurlMat,Math.PI/2);
    grip.position.set(sign*0.135,0.077,1.57); grip.scale.set(0.016,0.2,0.016);
    for (const z of [1.48,1.66]) {
      const brace = cc(lever,steelMidMat,0,0,-Math.atan2(grip.position.x,grip.position.y));
      brace.scale.set(0.013,Math.hypot(grip.position.x,grip.position.y),0.013);
      brace.position.set(grip.position.x/2,grip.position.y/2,z);
    }
  }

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
  const bFoot1 = cp(gymBench, steelDarkMat); bFoot1.scale.set(0.235, 0.042, 0.085); bFoot1.position.set(0, 0.022, 0.48);
  const bFoot2 = cp(gymBench, steelDarkMat); bFoot2.scale.set(0.46, 0.042, 0.085); bFoot2.position.set(0, 0.022, -0.48);
  for (const fx of [-0.21, 0.21]) for (const fz of [-0.48, 0.48]) {
    const cap = cp(gymBench, rubberMat); cap.scale.set(0.06, 0.048, 0.095); cap.position.set(fz>0?fx*.44:fx, 0.024, fz);
  }
  const bSeat = cp(gymBench, leatherMat); bSeat.scale.set(0.34, 0.062, 0.38); bSeat.position.set(0, 0.43, 0.34);
  const bBackPivot = new T.Group(); bBackPivot.position.set(0, 0.41, 0.12); gymBench.add(bBackPivot);
  const bPad = cp(bBackPivot, leatherMat); bPad.scale.set(0.35, 0.066, 0.86); bPad.position.set(0, 0.025, -0.43);
  const bPadTrim = cp(bBackPivot, trimGoldMat); bPadTrim.scale.set(0.356, 0.010, 0.866); bPadTrim.position.set(0, 0.002, -0.43);
  for(const s of [-1,1]){
      const welt=cp(bBackPivot,plateRingMat);welt.scale.set(.004,.006,.845);welt.position.set(s*.175,.021,-.43);
      const edge=cp(gymBench,plateRingMat);edge.scale.set(.004,.006,.37);edge.position.set(s*.17,.423,.34);
    }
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
    for(let k=0;k<8;k++){
      const plug=cc(bRackGrp,rubberMat,Math.PI/2);plug.position.set(s*.54,.61+k*.057,-.551);plug.scale.set(.009,.004,.009);
    }
    const cap=cp(bRackGrp,plateRingMat);cap.scale.set(.058,.022,.058);cap.position.set(s*.54,1.178,-.58);
    const jc = cp(bRackGrp, trimGoldMat); jc.scale.set(0.068, 0.08, 0.085); jc.position.set(s * 0.54, 1.06, -0.55);
  }
  const bRackCross = cp(bRackGrp, steelDarkMat); bRackCross.scale.set(1.12, 0.05, 0.05); bRackCross.position.set(0, 0.22, -0.58);
  bRackGrp.visible = false;
  gymBench.visible = false;

  // 7. Khung xà đơn Power Tower (Pull-up / Chin-up / Hanging Leg Raise)
  const pullupBar = new T.Group(); scene.add(pullupBar);
  // Bar centre, overhand grip and palm-to-wrist offset for the strict pull-up.
  const strictBar = { y:2.054, z:.135, halfGrip:.255, palm:.054 };
  // In the goblet hold the shaft is vertical (local X), with both palms
  // cupping the underside of the same upper plate.
  const cup=new T.Group();
  cup.name='Goblet grip';
  dbMeshes[1].add(cup);
  for(const [,s] of SIDES){
    add(cup,SPH,bodyMat,.035,-s*.073,-.014,.026,.029,.028);
    add(cup,SPH,bodyMat,.044,-s*.05,0,.019,.036,.036);
    for(let i=0;i<4;i++){
      const z=(i-1.5)*.017;
      const curve=new T.CatmullRomCurve3([[.042,.045],[.049,.065],[.068,.077],[.087,.075]]
        .map(([x,y])=>new T.Vector3(x,-s*(y-z*z*6),z)));
      add(cup,new T.TubeGeometry(curve,10,.0086,8),bodyMat);
      add(cup,SPH,bodyMat,...curve.points[3].toArray(),.0086,.0086,.0086);
    }
    add(cup,SPH,bodyMat,.046,-s*.029,-.036,.012,.03,.013).rotation.x=s*.5;
  }
  const barGrips = [], barSides = [];
  const puTop = cc(pullupBar, chromeMat, 0, 0, Math.PI / 2); puTop.scale.set(0.020, 1.38, 0.020); puTop.position.set(0, 2.22, 0);
  puTop.name = 'Pull-up bar';
  for (const s of [-1, 1]) {
    const grip = cc(pullupBar, rubberMat, 0, 0, Math.PI / 2); grip.scale.set(0.024, 0.24, 0.024); grip.position.set(s * 0.36, 2.22, 0);
    const post = cp(pullupBar, steelDarkMat); post.scale.set(0.062, 2.26, 0.062); post.position.set(s * 0.66, 1.13, 0);
    const foot = cp(pullupBar, steelDarkMat); foot.scale.set(0.085, 0.048, 0.88); foot.position.set(s * 0.66, 0.024, 0);
    const brace = cp(pullupBar, steelMidMat); brace.scale.set(0.04, 0.36, 0.04); brace.rotation.z = s * 0.78; brace.position.set(s * 0.54, 2.08, 0);
    const ring = cp(pullupBar, trimGoldMat); ring.scale.set(0.072, 0.025, 0.072); ring.position.set(s * 0.66, 2.18, 0);
    barGrips.push({grip,s});
    barSides.push({s,parts:[post,brace,ring]});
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
  const cLowPulley = addPulley(cableTower, 0, 0.80, 0.60, 0.055);
  const cLine = cc(cableTower, cableWireMat);
  const cBar = cc(cableTower, chromeMat, 0, 0, Math.PI / 2); cBar.scale.set(0.016, 0.78, 0.016);
  // Ghế dài + bàn đạp chân cho Seated Cable Row (ròng rọc kéo ngang ngang tầm bụng)
  const rowSeatGrp = new T.Group(); cableTower.add(rowSeatGrp);
  const rsPad = cp(rowSeatGrp, leatherMat); rsPad.scale.set(0.34, 0.065, 0.86); rsPad.position.set(0, 0.44, -0.34);
  const rsLeg = cp(rowSeatGrp, steelDarkMat); rsLeg.scale.set(0.065, 0.44, 0.065); rsLeg.position.set(0, 0.22, -0.62);
  const rsBeam = cp(rowSeatGrp, steelDarkMat); rsBeam.scale.set(0.10, 0.06, 1.38); rsBeam.position.set(0, 0.05, -0.02);
  for (const s of [-1, 1]) {
    const fp = cp(rowSeatGrp, steelMidMat); fp.scale.set(0.14, 0.28, 0.03); fp.rotation.x = -0.35; fp.position.set(s * 0.13, 0.34, 0.46);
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
  const ccHandL = cc(cableCrossover, rubberMat); ccHandL.scale.set(0.015, 0.135, 0.015); ccHandL.name = 'lCableHandle';
  const ccHandR = cc(cableCrossover, rubberMat); ccHandR.scale.set(0.015, 0.135, 0.015); ccHandR.name = 'rCableHandle';
  const ccStrapL1 = cc(cableCrossover, rubberMat);
  const ccStrapL2 = cc(cableCrossover, rubberMat);
  const ccStrapR1 = cc(cableCrossover, rubberMat);
  const ccStrapR2 = cc(cableCrossover, rubberMat);
  cableCrossover.visible = false;

  // 11. Máy đạp đùi nghiêng 45° (45° Leg Press & Calf Press)
  const stations = window.createDKStations(T,scene,{chromeMat,rubberMat,trimGoldMat,syncCableSeg});
  const ankleTarget = new T.Vector3(), gripTarget = new T.Vector3();

  /* ==================== ĐỘNG HỌC & KEYFRAMES CHO 35 BÀI ==================== */
  const F = [0, 0, 1], HF = [0, 0, 1], BF = [0, -0.35, -0.94];
  const DEF = { depth: 0, px: 0, py: 0, pz: 0, rx: 0, ry: 0, rz: 0, sp: 0, st: 0, ss: 0, nk: 0, lSx: 0, lSy: 0, lSz: 7, lE: -8, lW: 0, rSx: 0, rSy: 0, rSz: -7, rE: -8, rW: 0, lHx: 0, lHy: 0, lHz: 2, lK: 2, lA: 0, rHx: 0, rHy: 0, rHz: -2, rK: 2, rA: 0, lift: 0, wla: 1, wra: 1, wll: 1, wrl: 1 };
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
  const BENCH_TOP = { py: -0.34, rx: -90, lHx: -44, rHx: -44, lK: 95, rK: 95, lSx: -90, rSx: -90, lSz: 8, rSz: -8, lE: -6, rE: -6 };
  const BENCH_BOT = { ...BENCH_TOP, lSx: -18, rSx: -18, lSz: 38, rSz: -38, lE: -96, rE: -96 };
  const DB_BENCH_TOP = { ...BENCH_TOP, lSz: -5, rSz: 5, lE: -6, rE: -6 };
  const DB_BENCH_BOT = { ...BENCH_TOP, lSx: -18, rSx: -18, lSz: 32, rSz: -32, lE: -92, rE: -92 };
  const INC_TOP = { py: -0.22, rx: -58, lHx: -32, rHx: -32, lK: 86, rK: 86, lSx: -118, rSx: -118, lSz: -5, rSz: 5, lE: -8, rE: -8 };
  const INC_BOT = { ...INC_TOP, lSx: -52, rSx: -52, lSz: 32, rSz: -32, lE: -92, rE: -92 };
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
  const rowSet = { ...ROW_BOT, rx:50, sp:0, nk:-10, lHx:-76, rHx:-76, lK:34, rK:34, lHz:9, rHz:-9 };
  const seatCurl = { py:0.559-H0, rx:-45, nk:8, lHx:-45, rHx:-45, lK:88, rK:88,
    lSx:45, rSx:45, lSz:13, rSz:-13, lE:-10, rE:-10 };
  const curlPeak = { ...seatCurl, lE:-127, rE:-127 };
  const iliacReach = { py:0.587-H0, rx:5, nk:-4, lHx:-95, rHx:-95, lK:90, rK:90,
    lSx:-154, lSz:4, lE:-12, rSx:-16, rSz:9, rE:-32 };
  const iliacFinish = { ...iliacReach, lSx:-11, lSz:5, lE:-105 };
  const flyStart = { ...rowSet, rx:54, lHx:-80, rHx:-80, lSx:-54, rSx:-54, lSz:-5, rSz:5, lE:-16, rE:-16 };
  const flyOpen = { ...flyStart, lSz:85, rSz:-85 };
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
      post(h, A) { h.solve(2, v => { A._kf[2].p.rx = A._kf[3].p.rx = v; }, () => h.Y('scap') - 0.115, A._kf[0].p.rx, 89.5); } },
    diamond_pushup: { dur: 3, ground: 'frame', sup: ['lToe', 'rToe'], anc: ['lToe', 'rToe'], pins: ['la', 'ra'], flat: { lh: HF, rh: HF }, prop: 'mat', view: { th: 56, ph: 74 },
      kf: [[0, DPU, 'Hai tay khép hình kim cương dưới giữa ngực'], [0.1, DPU, 'Hít vào · khuỷu ép sát sườn hạ xuống'], [0.46, { ...DPU, nk: -14 }, 'Ngực gần chạm mu bàn tay'], [0.56, { ...DPU, nk: -14 }, 'Thở ra · siết tay sau đẩy thẳng lên']],
      setup(h, A) { h.level(v => allKf(A, p => { p.rx = v; p.lSx = p.rSx = -v; }), 'lWrP', 'lToe', 45, 88); },
      post(h, A) { h.solve(2, v => { A._kf[2].p.rx = A._kf[3].p.rx = v; }, () => h.Y('scap') - 0.12, A._kf[0].p.rx, 89.5); } },
    pike_pushup: { dur: 3.2, ground: 'frame', sup: ['lToe', 'rToe', 'lWrP', 'rWrP'], prop: 'mat', view: { th: 68, ph: 76 },
      kf: [[0, PIKE, 'Đẩy hông cao thành chữ V ngược'], [0.14, PIKE, 'Hít vào · đưa đỉnh đầu hướng chếch về trước'], [0.48, { ...PIKE, lE: -88, rE: -88, lSx: -120, rSx: -120, py: -0.12 }, 'Gập khuỷu 90°, vai chịu tải chính'], [0.6, { ...PIKE, lE: -88, rE: -88, lSx: -120, rSx: -120, py: -0.12 }, 'Thở ra · đẩy mạnh vai trở lại chữ V']] },
    pullup: { dur: 7.47, ground: 'none', prop: 'pullupbar', view: { th: 220, ph: 93 },
      kf: [[0, {}, 'Nắm sấp · duỗi dài hai tay'], [.45/7.47, {}, 'Thở ra · kéo khuỷu tay xuống sát sườn'],
           [3.45/7.47, {depth:1}, 'Cằm qua xà · giữ cổ tự nhiên'], [3.55/7.47, {depth:1}, 'Hít vào · hạ người chậm, duỗi dần hai tay']] },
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
    deadlift: { dur: 3.8, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'barbell_hand', view: { th: 54, ph: 78 },
      kf: [[0, DL_BOT, 'Thanh tạ trên giữa bàn chân, lưng phẳng tuyệt đối'], [0.18, DL_BOT, 'Hít sâu gồng bụng · đạp sàn kéo tạ sát ống đồng'], [0.5, DL_TOP, 'Đứng thẳng khóa hông, siết mông không ưỡn lưng'], [0.64, DL_TOP, 'Đẩy hông ra sau hạ tạ thẳng xuống sàn']] },
    rdl: { dur: 3.6, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'barbell_hand', view: { th: 72, ph: 80 },
      kf: [[0, DL_TOP, 'Gối chùng nhẹ cố định ~15°, siết lưng xô'], [0.12, DL_TOP, 'Hít vào · đẩy hông thẳng ra sau trong 3 giây'], [0.5, RDL_BOT, 'Thanh tạ trượt sát đùi tới giữa ống đồng, căng đùi sau'], [0.62, RDL_BOT, 'Thở ra · siết mông đẩy hông đứng thẳng']] },
    t_bar_row: { ground:'frame', sup:['lHeel','lToe','rHeel','rToe'], flat:{lf:F,rf:F}, prop:'landmine', view:{th:62,ph:75},
      kf:[[0,rowSet,'Gập hông, hai chân đứng hai bên đòn'],[0.2,rowSet,'Thở ra · kéo khuỷu về sau, giữ thân ổn định'],
          [0.4,rowSet,'Dừng một nhịp khi tay cầm gần bụng'],[0.6,rowSet,'Hít vào · hạ tạ theo cung đòn']] },
    iliac_lat_pulldown: { ground:'none', pins:['ll','rl'], flat:{lf:F,rf:F}, prop:'iliac_cable', view:{th:67,ph:79},
      kf:[[0,iliacReach,'Ngồi vững, vươn một tay theo cáp'],[0.16,iliacReach,'Thở ra · kéo khuỷu về hông cùng bên'],
          [0.33,iliacFinish,'Dừng khi cánh tay sát thân, tránh xoay người'],[0.5,iliacFinish,'Hít vào · trở về chậm, đổi bên sau hiệp']] },
    incline_bicep_curl: { ground:'none', pins:['ll','rl'], flat:{lf:F,rf:F}, prop:'incline_curl', view:{th:53,ph:76},
      kf:[[0,seatCurl,'Ghế 45° · tựa lưng, thả tay hai bên'],[0.16,seatCurl,'Thở ra · cuốn tạ, giữ cánh tay trên ổn định'],
          [0.33,curlPeak,'Giữ cổ tay thẳng, vai tựa đệm'],[0.5,curlPeak,'Hít vào · hạ tạ chậm trong 3 giây']] },
    rear_delt_fly: { ground:'frame', sup:['lHeel','lToe','rHeel','rToe'], flat:{lf:F,rf:F}, prop:'dumbbells', view:{th:146,ph:58},
      kf:[[0,flyStart,'Gập hông, hai tay dưới vai, khuỷu hơi cong'],[0.2,flyStart,'Thở ra · mở hai tay đều sang hai bên'],
          [0.4,flyOpen,'Dừng gần ngang vai, giữ góc cúi'],[0.6,flyOpen,'Hít vào · khép tay chậm dưới ngực']] },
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
    bicep_curl: { dur: 3.0, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'dumbbells', view: { th: 20, ph: 76 },
      kf: [[0, CURL_BOT, 'Khóa chặt khuỷu tay sát sườn, lưng đứng yên'], [0.12, CURL_BOT, 'Thở ra · chỉ gập khuỷu cuốn tạ lên'], [0.46, CURL_TOP, 'Siết cứng bắp tay trước 1 giây ở đỉnh'], [0.6, CURL_TOP, 'Hít vào · hạ tạ chậm 3 giây']] },
    hammer_curl: { dur: 3.0, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'dumbbells', view: { th: 46, ph: 80 },
      kf: [[0, CURL_BOT, 'Lòng bàn tay úp vào nhau như cầm búa'], [0.12, CURL_BOT, 'Thở ra · cuốn tạ lên không vung khuỷu'], [0.46, CURL_TOP, 'Siết tay trước và cẳng tay 1 giây'], [0.6, CURL_TOP, 'Hít vào · hạ chậm có kiểm soát']] },
    tricep_pushdown: { dur: 2.8, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'cable_pushdown', view: { th: 58, ph: 80 },
      kf: [[0, PUSH_TOP, 'Khuỷu tay ép cố định sát hai bên sườn'], [0.12, PUSH_TOP, 'Thở ra · duỗi thẳng cẳng tay ấn cáp xuống'], [0.46, PUSH_BOT, 'Siết căng cơ tay sau 1 giây ở đáy'], [0.6, PUSH_BOT, 'Hít vào · thả lên chậm tới góc 90°']] },
    leg_press: { dur: 3.4, ground: 'none', prop: 'leg_press', view: { th: 68, ph: 78 },
      kf: [[0, LEG_TOP, 'Lưng và mông dán chặt đệm, gối giữ hơi mềm'], [0.14, LEG_TOP, 'Hít vào · hạ bàn đạp chậm 3 giây'], [0.48, LEG_BOT, 'Gối gập ~90°, mông KHÔNG nhấc khỏi ghế'], [0.6, LEG_BOT, 'Thở ra · đạp đều cả bàn chân, không khóa cứng gối']] },

    /* 15 bài phổ biến cho người mới */
    wall_pushup: { dur: 2.8, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], anc: ['lToe', 'rToe'], pins: ['la', 'ra'], flat: { lf: F, rf: F }, prop: 'wall_front', view: { th: 108, ph: 80 },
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
      kf: [[0, DB_BENCH_TOP, 'Nằm ghế phẳng, ép bả vai xuống đệm, đẩy thẳng lên trên ngực'], [0.14, DB_BENCH_TOP, 'Hít vào · hạ tạ đơn chậm với khuỷu chếch 45°'], [0.48, DB_BENCH_BOT, 'Tạ ngang tầm ngực, cẳng tay vuông góc sàn'], [0.6, DB_BENCH_BOT, 'Thở ra · đẩy thẳng lên hội tụ nhẹ trên ngực, không đập tạ']] },
    chest_press_machine: { dur: 3.0, ground: 'none', prop: 'chest_press', view: { th: 56, ph: 80 },
      kf: [[0, { py: -0.32, lHx: -86, rHx: -86, lK: 90, rK: 90, lSx: -28, rSx: -28, lSz: 42, rSz: -42, lE: -98, rE: -98 }, 'Áp sát lưng và vai vào đệm máy, tay ngang giữa ngực'], [0.14, { py: -0.32, lHx: -86, rHx: -86, lK: 90, rK: 90, lSx: -28, rSx: -28, lSz: 42, rSz: -42, lE: -98, rE: -98 }, 'Thở ra · đẩy thẳng tay cầm về trước'], [0.48, { py: -0.32, lHx: -86, rHx: -86, lK: 90, rK: 90, lSx: -88, rSx: -88, lSz: 14, rSz: -14, lE: -10, rE: -10 }, 'Không khóa giật khuỷu, giữ bả vai dán đệm'], [0.62, { py: -0.32, lHx: -86, rHx: -86, lK: 90, rK: 90, lSx: -88, rSx: -88, lSz: 14, rSz: -14, lE: -10, rE: -10 }, 'Hít vào · thu về chậm 2–3 giây']] },
    db_row: { dur: 3.0, ground: 'frame', sup: ['lHeel', 'lToe', 'rHeel', 'rToe'], flat: { lf: F, rf: F }, prop: 'dumbbells', view: { th: 66, ph: 78 },
      kf: [[0, { ...ROW_BOT, rSx: -58, rE: -6 }, 'Giữ lưng phẳng song song sàn, thả vai giãn xô'], [0.14, { ...ROW_BOT, rSx: -58, rE: -6 }, 'Thở ra · kéo khuỷu tay sát sườn hướng về hông'], [0.48, { ...ROW_BOT, rSx: 24, rSz: -18, rE: -96 }, 'Siết lưng xô 1 giây ở đỉnh, không xoay vai'], [0.62, { ...ROW_BOT, rSx: 24, rSz: -18, rE: -96 }, 'Hít vào · hạ tạ chậm có kiểm soát']] },
    seated_cable_row: { dur: 3.0, ground: 'none', prop: 'seated_row', view: { th: 64, ph: 80 },
      kf: [[0, { py: -0.32, sp: 6, lHx: -82, rHx: -82, lK: 32, rK: 32, lSx: -54, rSx: -54, lSz: 6, rSz: -6, lE: -8, rE: -8 }, 'Ngồi thẳng lưng, gối chùng nhẹ, duỗi tay ngang tầm bụng'], [0.14, { py: -0.32, sp: 6, lHx: -82, rHx: -82, lK: 32, rK: 32, lSx: -54, rSx: -54, lSz: 6, rSz: -6, lE: -8, rE: -8 }, 'Thở ra · kéo cáp ngang thẳng về phía rốn'], [0.48, { py: -0.32, sp: -4, lHx: -82, rHx: -82, lK: 32, rK: 32, lSx: 26, rSx: 26, lSz: 14, rSz: -14, lE: -104, rE: -104 }, 'Ép chặt hai bả vai 1 giây, khuỷu đi sát sườn'], [0.62, { py: -0.32, sp: -4, lHx: -82, rHx: -82, lK: 32, rK: 32, lSx: 26, rSx: 26, lSz: 14, rSz: -14, lE: -104, rE: -104 }, 'Hít vào · trả tay ngang chậm có kiểm soát']] },
    leg_curl: { dur: 3.0, ground: 'none', prop: 'leg_curl', view: { th: 74, ph: 80 },
      kf: [[0, { py: -0.32, lHx: -86, rHx: -86, lK: 14, rK: 14, lSz: 12, rSz: -12 }, 'Khóa chắc đệm đùi, mông dán sát ghế'], [0.14, { py: -0.32, lHx: -86, rHx: -86, lK: 14, rK: 14, lSz: 12, rSz: -12 }, 'Thở ra · siết đùi sau gập cẳng chân về sau'], [0.48, { py: -0.32, lHx: -86, rHx: -86, lK: 112, rK: 112, lSz: 12, rSz: -12 }, 'Giữ 1 giây ở điểm co chặt nhất'], [0.62, { py: -0.32, lHx: -86, rHx: -86, lK: 112, rK: 112, lSz: 12, rSz: -12 }, 'Hít vào · duỗi chân ra chậm trong 3 giây']] },

    /* 8 bài Gym chuẩn bổ sung */
    decline_press: { dur: 3.2, ground: 'none', prop: 'bench_decline', view: { th: 58, ph: 72 },
      kf: [[0, { ...BENCH_TOP, rx: -104 }, 'Nằm ghế dốc xuống 15°–30°, ép bả vai xuống đệm'], [0.14, { ...BENCH_TOP, rx: -104 }, 'Hít vào · hạ tạ chậm về vùng ngực dưới'], [0.48, { ...BENCH_BOT, rx: -104 }, 'Khuỷu khép 45°, chạm nhẹ phần chân ngực'], [0.6, { ...BENCH_BOT, rx: -104 }, 'Thở ra · đẩy thẳng lên siết ngực dưới']] },
    cable_crossover: { dur: 3.0, ground: 'none', flat: { lf: F, rf: F }, prop: 'cable_crossover', view: { th: 26, ph: 78 },
      kf: [[0, { py: 0.855 - H0, pz: 0.08, rx: 19, sp: -4, nk: -10, lHz: 4, rHz: -4 }, 'Thân nghiêng ~20°, mở tay ngang ngực (khuỷu dưới tầm vai), tránh nâng cao vào vai'], [0.14, { py: 0.855 - H0, pz: 0.08, rx: 19, sp: -4, nk: -10, lHz: 4, rHz: -4 }, 'Thở ra · giữ vai hạ thấp và khuỷu cong mềm ~30°, ép vòng cung xuống trước bụng dưới'], [0.48, { py: 0.855 - H0, pz: 0.08, rx: 21, sp: -2, nk: -11, lHz: 4, rHz: -4 }, 'Siết chặt ngực dưới 1 giây · khuỷu mở nhẹ ra ngoài, không co gập'], [0.62, { py: 0.855 - H0, pz: 0.08, rx: 21, sp: -2, nk: -11, lHz: 4, rHz: -4 }, 'Hít vào · mở tay chậm về ngang ngực có kiểm soát, không nhún vai']] },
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
  // Mesh transforms are updated once by the renderer. Solvers only need the joint hierarchy.
  const joints = [root, ...Object.values(M)];
  const upd = () => { for (const joint of joints) joint.updateWorldMatrix(false, false); };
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
  // Solve in world space. A pole vector fixes the bend plane even for a wide stance.
  const direction = new T.Vector3(), pole = new T.Vector3(), axisX = new T.Vector3();
  const axisY = new T.Vector3(), axisZ = new T.Vector3(), basis = new T.Matrix4();
  const jointQ = new T.Quaternion(), parentQ = new T.Quaternion(), target = new T.Vector3();
  function ik(L, tgt, w, flare = 0, down = 0, forward = L.arm ? -1 : 1) {
    const proximal = M[L.a], distal = M[L.b], side = L.a[0] === 'l' ? 1 : -1;
    proximal.getWorldPosition(direction).sub(tgt).negate();
    const a = L.l1, b = L.l2;
    const distance = clamp(direction.length(), Math.abs(a - b) + 0.0001, a + b - 0.00001);
    direction.normalize();
    pole.set(side * flare, down, forward).projectOnPlane(direction);
    if (pole.lengthSq() < 1e-7) pole.set(0, -1, 0).projectOnPlane(direction);
    pole.normalize();
    const cos = clamp((a*a + distance*distance - b*b) / (2*a*distance), -1, 1);
    const sin = Math.sqrt(1 - cos*cos);
    axisY.copy(direction).multiplyScalar(-cos).addScaledVector(pole, -sin);
    axisZ.copy(direction).multiplyScalar(sin).addScaledVector(pole, -cos);
    if (!L.arm) axisZ.negate();
    axisX.crossVectors(axisY, axisZ).normalize();
    basis.makeBasis(axisX, axisY, axisZ);
    proximal.parent.getWorldQuaternion(parentQ).invert();
    jointQ.setFromRotationMatrix(basis).premultiply(parentQ);
    proximal.quaternion.slerp(jointQ, w);
    const bend = Math.acos(clamp((distance*distance - a*a - b*b) / (2*a*b), -1, 1));
    distal.rotation.x += ((L.arm ? -bend : bend) - distal.rotation.x) * w;
  }

  // Solve from the planted ankle up. Let the knees clear the vertical bar path
  // before the hips come forward. Interpolating hip positions in a straight line
  // would push the knees out through the shaft in the middle of the lift.
  function hingePose(p, fromFloor) {
    const flex = fromFloor ? 1 - p.depth : p.depth;
    const kneeZ = (fromFloor ? 0.054 : 0.014) * flex * flex;
    const kneeY = 0.076 + Math.sqrt(0.42 ** 2 - kneeZ ** 2 - 0.029 ** 2);
    const hipY = 0.922 - (fromFloor ? 0.3893 : 0.096) * flex;
    const thighZ = Math.sqrt(Math.max(0, 0.43 ** 2 - (hipY - kneeY) ** 2 - 0.037 ** 2));
    p.py = hipY - H0;
    p.pz = kneeZ - thighZ;
    p.rx = (fromFloor ? 57.5 : 65) * Math.sqrt(flex * (1.35 - 0.35 * flex));
    p.sp = 0;
    p.nk = -p.rx * 0.22;
  }

  // Move the shoulder girdle first, then flex the elbows.  The hip follows a
  // shallow arc so the face clears the bar without projecting the chin forward.
  const pullEase = v => { const x=clamp(v,0,1); return x*x*(3-2*x); };
  function barPose(A,p) {
    const bar=A.bar;
    // Isolate scapular depression or hip flexion from elbow flexion.
    const fixedArms=A.scap || A.raise;
    const drive=p.depth;
    const set=A.scap ? drive : A.raise ? 1 : pullEase(drive/.22);
    const lift=fixedArms ? 0 : pullEase((drive-.103)/.897);
    const arc=Math.sin(Math.PI*lift);
    const pitch=-6-4*lift-5*arc;
    p.rx=pitch;
    p.sp=A.raise ? 6*drive : -4*lift;
    p.nk=3+lift;
    if (A.raise) {
      p.lHz=-2; p.rHz=2;
      p.lA=p.rA=18;
    } else {
      p.lHx=p.rHx=-pitch-5-7*lift;
      p.lK=p.rK=6-2*lift;
      p.lHz=-3; p.rHz=3;
      p.lA=p.rA=-1+34*pullEase((drive-.13)/.25);
    }
    if (A.id==='chinup' || A.neutral) {
      p.lK=p.rK=A.neutral ? 55 : 39;
      p.lHx=p.rHx=-pitch-9;
      p.lA=p.rA=22;
    }
    for(const [side] of SIDES) {
      const shoulder=M[side+'Sh'];
      shoulder.position.y=.218+.032*(1-set)-.012*lift-(A.scap ? .016*set : 0);
      shoulder.position.z=-.014*lift;
    }
    setFK(p);
    M.lSh.getWorldPosition(target);
    const gap=.046+.107*lift+.09*arc;
    const reach=Math.sqrt(.5397**2-(bar.halfGrip-target.x)**2-gap**2);
    const drop=reach*(1-lift)+.037*lift;
    root.position.y+=bar.y-strictBar.palm-drop-target.y;
    root.position.z+=bar.z-gap-target.z;
  }

  const machineNormal=new T.Vector3(), overheadCenter=new T.Vector3();
  const ccU0=new T.Vector3(0.90,-0.18,0.40).normalize(), ccU1=new T.Vector3(-0.21,-0.79,0.58).normalize(), ccDir=new T.Vector3();
   function overheadExtension(depth){
     // Both wrists cup a single plate. Solve the forearm arc from fixed elbows.
     const angle=(11+102*depth)*R;
     const elbowX=.161, elbowZ=-.034;
     M.lSh.getWorldPosition(tv);
     const dy=Math.sqrt(.29**2-(tv.x-elbowX)**2-elbowZ**2);
     const length=Math.sqrt(.25**2-(elbowX-.073)**2);
     overheadCenter.set(0,tv.y+dy+length*Math.cos(angle)-.035,
       tv.z+elbowZ-length*Math.sin(angle)+.014);
     for (const [side,s] of SIDES) {
       target.copy(overheadCenter);
       target.x=s*.073; target.y+=.035; target.z-=.014;
       ik(LIMB[side+'a'],target,1,elbowX-tv.x,dy,elbowZ);
     }
   }
  function contacts(A, P) {
    const id = A.id, depth = P.depth;
    if(A.rig15 && A.rig15!=='pull')return solve15(A,P);
    if (id==='overhead_tricep_ext') return overheadExtension(depth);
     if (A.legUnit) {
       for(const [side,sign] of SIDES){
         stations.seatedGrip(A.prop,depth,sign,target,machineNormal);
         ik(LIMB[side+'a'],target.addScaledVector(machineNormal,-.054),1,.33,.28,1);
         M[side+'El'].getWorldQuaternion(parentQ).invert();
         M[side+'Wr'].quaternion.copy(parentQ).multiply(jointQ.setFromAxisAngle(axisY.set(0,1,0),-sign*Math.PI/2));
       }
       return;
     }
     if (A.chestUnit) {
       const fly=A.prop==='pec_deck';
      for(const [side,sign] of SIDES) {
        ik(LIMB[side+'l'],target.set(sign*.156,.071,.523),1,.25,1,.65);
        stations.seatedGrip(A.prop,depth,sign,target,machineNormal);
        target.addScaledVector(machineNormal,-.054);
        if (fly) ik(LIMB[side+'a'],target,1,machineNormal.z,-.46,-sign*machineNormal.x);
        else ik(LIMB[side+'a'],target,1,1,-.59,-.32);
        // Local -Y points from the wrist through the centre of the handle.
        axisX.set(fly ? 0 : 1,fly ? sign : 0,0);
        axisY.copy(machineNormal).negate();
        axisZ.crossVectors(axisX,axisY);
        jointQ.setFromRotationMatrix(basis.makeBasis(axisX,axisY,axisZ));
        M[side+'El'].getWorldQuaternion(parentQ).invert();
        M[side+'Wr'].quaternion.copy(parentQ).multiply(jointQ);
      }
      return;
    }
    if (id==='ohp') {
      // Lift in the scapular plane, bringing the weights closer overhead.
      const reach=.249-.195*depth+.06*Math.sin(Math.PI*depth);
      for(const [side,s] of SIDES){
        M[side+'Sh'].getWorldPosition(target);
        target.x+=s*reach;
        target.z+=.42*reach;
        target.y+=.144+.39*depth;
        ik(LIMB[side+'a'],target,1,1,-.35,.42);
      }
      return;
    }
    if (A.bar) {
      // The bend plane turns with the shoulder-to-grip line. Measure the
      // lateral component in this plane rather than in world coordinates.
      for (const [side,sign] of SIDES) {
        const {halfGrip,y,z}=A.bar;
        target.set(sign*halfGrip,y-strictBar.palm,z);
        M[side+'Sh'].getWorldPosition(direction);
        direction.subVectors(target,direction);
        const span=Math.hypot(direction.y,direction.z);
        const outward=id==='chinup' ? .045 : A.neutral ? .088 : .16;
        const bend=outward*(1-.59*pullEase(depth));
        ik(LIMB[side+'a'],target,1,bend,-direction.z/span,direction.y/span);
      }
      if (A.negative) {
        // Lift the foot clear of the front edge before moving onto the step.
        const w=P.wll;
        const reach=pullEase((w-.4)/.6);
         if(w>0){
           M.lAnk.getWorldPosition(target);
           target.x+=(.38-target.x)*reach;
           target.y+=(.771-target.y)*Math.min(1,w/.6)+.12*Math.sin(Math.PI*w);
           target.z+=(.26-target.z)*reach;
           ik(LIMB.ll,target,1,.12+.24*reach,0,1);
         }
       }
      return;
    }
    if (id === 'squat') {
      // Keep hands just in front of the sternum throughout the descent.
      for (const [side,sign] of SIDES) {
        target.set(sign*.064,.175,.206+.034*depth).applyMatrix4(ch.matrixWorld);
        ik(LIMB[side+'a'],target,1,.37,-1,.28);
      }
      return;
    }
    if (A.prop === 'leg_press') {
      const angle = stations.pressPose(id === 'calf_press',depth,ankleTarget);
      for (const [side, sign] of SIDES) {
        target.copy(ankleTarget);
        target.x *= sign;
        ik(LIMB[side+'l'],target,1,.18,1,-1);
        M[side+'Knee'].getWorldQuaternion(parentQ).invert();
        M[side+'Ank'].quaternion.copy(parentQ).multiply(jointQ.setFromAxisAngle(axisX.set(1,0,0),angle));
        ik(LIMB[side+'a'],target.set(sign*.257,.495,.008),1,.36,-1,-.65);
      }
      return;
    }
    if (A.prop === 'lat_pulldown' || A.prop === 'iliac_cable') {
      stations.barPose(depth,gripTarget);
      for (const [side, sign] of SIDES) {
        ik(LIMB[side+'l'],target.set(sign*.145,.071,.475),1,.12,1,.6);
        if (A.prop === 'lat_pulldown') {
          target.copy(gripTarget);
          target.x = sign*(A.rig15?.115:.35);
          target.y -= .054;
          ik(LIMB[side+'a'],target,1,1.06,-1-.68*depth,-.46);
        } else if (sign<0) {
          ik(LIMB.ra,target.set(-.145,.649,.212),1,.27,-.65,-1);
        }
      }
      return;
    }
    if (id === 'cable_crossover') {
      ik(LIMB.ll, target.set(0.16, 0.076, 0.25), 1, 0.08, 0, 1);
      ik(LIMB.rl, target.set(-0.16, 0.076, -0.17), 1, 0.08, 0, 1);
      const omega = Math.acos(clamp(ccU0.dot(ccU1), -1, 1));
      const sinO = Math.sin(omega);
      const s0 = Math.sin((1 - depth) * omega) / sinO;
      const s1 = Math.sin(depth * omega) / sinO;
      const flare = 0.60 + 0.40 * depth;
      const poleY = -0.35 + 0.05 * depth;
      const poleZ = -0.95 + 0.50 * depth;
      for (const [side, sign] of SIDES) {
        M[side + 'Sh'].getWorldPosition(target);
        ccDir.set(sign * (s0 * ccU0.x + s1 * ccU1.x), s0 * ccU0.y + s1 * ccU1.y, s0 * ccU0.z + s1 * ccU1.z).normalize();
        target.addScaledVector(ccDir, 0.518);
        ik(LIMB[side + 'a'], target, 1, flare, poleY, poleZ);
        M[side + 'Wr'].rotation.set(0, 0, 0);
      }
      return;
    }
    if (id === 't_bar_row') {
      lever.rotation.x = -(0.313 + 0.174*depth);
      lever.updateMatrixWorld(true);
      for (const [side] of SIDES) {
        handles[side].getWorldPosition(target);
        target.y += 0.054;
        ik(LIMB[side+'a'],target,1,0.24,0,-1);
      }
      return;
    }
    for (const [side, sign] of SIDES) {
      const arm = LIMB[side + 'a'], leg = LIMB[side + 'l'];
      if (A.hand || A.foot) {
        if (A.hand) {
          const [x,y,z] = A.hand;
          const row = A.prop === 'lowBar';
          ik(arm,target.set(sign*x,y,z+sign*(A.stagger||0)),1,A.flare||.65,row ? -1 : 0,row ? 1 : -1);
        }
        if (A.foot && (!A.one || sign===1)) {
          const [x,y,z] = A.foot;
          ik(leg,target.set(sign*x,y,z-(A.slide ? .3*depth : 0)),1,id==='cossack_squat' ? .32 : 0,A.slide||id==='single_leg_bridge'?1:0);
        }
        if (A.prop==='step' && sign===-1)
          ik(leg,target.set(-.125,.076+.25*depth+.11*Math.sin(Math.PI*depth),.39*depth),1);
      } else if (id === 'climber') {
        const drive = clamp(-P[side+'Hx'] / 129, 0, 1);
        ik(leg, target.set(sign*0.122,0.18 + 0.09 * Math.sin(Math.PI*drive), -0.82 + 0.76 * drive), 1, 1.02 * Math.sin(Math.PI * drive), -1, 0.34);
      } else if (id === 'dips') {
        ik(arm, target.set(sign * 0.29, 1.17, 0), 1, 0.18);
      } else if (id === 'barbell_squat') {
        target.set(sign * 0.385, 0.203, -0.112).applyMatrix4(ch.matrixWorld);
        ik(arm, target, 1, 0.42, -1, -0.45);
      } else if (id === 'goblet_squat') {
        target.set(sign * .073, .100, .195).applyMatrix4(ch.matrixWorld);
        ik(arm, target, 1, 0.25, -1, 0.15);
      } else if (id === 'hip_thrust') {
        ik(arm, target.set(sign * 0.245, root.position.y + 0.11, root.position.z), 1, 1, -0.5);
      } else if (id === 'reverse_lunge' && side === 'r') {
        ik(leg, target.set(-0.15, 0.076 + 0.101 * depth + 0.09 * Math.sin(Math.PI * depth), -0.01 - 0.76 * Math.sqrt(depth)), 1);
      } else if (A.floorPull) {
        const shoulder = M[arm.a].getWorldPosition(target);
        const dx = sign * pullPath.halfGrip - shoulder.x;
        const dz = pullPath.barZ - shoulder.z;
        const reach = arm.l1 + arm.l2 - 0.00005;
        const wristY = shoulder.y - Math.sqrt(Math.max(0, reach*reach - dx*dx - dz*dz));
        target.set(sign * pullPath.halfGrip, wristY, pullPath.barZ);
        ik(arm, target, 1, 0.15);
      } else if (A.bench && !A.rig15) {
        const width = id === 'close_grip_bench' ? .215 : A.prop.startsWith('bench_db') ? .15 + depth * .235 : .34;
        M[arm.a].getWorldPosition(target);
        target.x = sign * width;
        target.y += .526 - .33 * depth;
        target.z += .12 * depth;
        ik(arm,target,1,id === 'close_grip_bench' ? .15 : 1.25,-.4,.85);
      }
    }
  }
  function orientHands(A) {
    if (A.handAxis == null) return;
    for (const [side] of SIDES) {
      const wrist = M[side + 'Wr'];
      wrist.parent.getWorldQuaternion(parentQ).invert();
      jointQ.setFromAxisAngle(axisX.set(1, 0, 0), A.handAxis * R);
      wrist.quaternion.copy(parentQ).multiply(jointQ);
    }
  }
  function pose(A, P, pins) {
    for (const [side] of SIDES) {
      M[side+'Sh'].position.y = .218 - (A.scap && !A.hand ? .05*P.depth : 0);
      M[side+'Sh'].position.z = A.scap && A.hand ? .07*(P.depth-.5)+.015 : 0;
    }
    if (A.id==='bicep_curl' || A.id==='hammer_curl') {
      // Keep the upper arms quiet as the forearms lift the weights.
      P.lSx=P.rSx=1-4*P.depth;
      P.lSz=7; P.rSz=-7;
      P.lE=P.rE=-10-(A.id==='hammer_curl'?113:104)*P.depth;
    }
    // Keep the Smith sleeve and the landmine pivots fixed in world space.
    if(A.rig15==='leg'){
      const angle=P.rx*R,cs=Math.cos(angle),sn=Math.sin(angle);
      if(A.id.startsWith('smith_'))P.pz=-.503*sn+.112*(cs-1);
      if(A.id==='landmine_squat'){
        const h=H0+P.py+.437*cs-.222*sn-.067;
        P.pz=1.95-Math.sqrt(1.73**2+1.28**2-h*h)-.437*sn-.222*cs;
      }
      if(A.id==='landmine_hack_squat'){
        const h=H0+P.py+.59-.068;
        P.pz=Math.sqrt(1.54**2+1.388**2-h*h)-1.54;
      }
    }
    if (A.bar) barPose(A,P);
    else setFK(P);
    flats(A);
    if(A.id==='farmer_march'||A.id==='standing_hip_abduction'){
      // Counterbalance over the supporting foot, correcting drift in the frontal plane.
      const side=P.px<0?'r':'l';
      upd();
      // Keep the sole of the stance foot level. Release the raised foot gradually.
      for(const k of ['l','r']){
        const ankleJoint=M[k+'Ank'];
        ankleJoint.parent.getWorldQuaternion(tq).invert();
        ankleJoint.quaternion.slerp(tq,k===side?1:1-pullEase(Math.abs(P.px)/.08));
      }
      const ankle=M[side+'Ank'].getWorldPosition(tv);
      const s=side==='l'?1:-1;
      if(!A.stance175)A.stance175={x:Math.abs(ankle.x),z:ankle.z};
      root.position.x+=s*A.stance175.x-ankle.x;
      root.position.z+=A.stance175.z-ankle.z;
    }
    if (A.ground === 'frame' && A.sup) root.position.y -= minY(A.sup);
    else if (A.ground === 'init') root.position.y += A._dy || 0;
    root.position.y += P.lift + (A.support || 0);
    if (A._anc) { upd(); const c = avgXZ(A.anc); root.position.x += A._anc.x - c.x; root.position.z += A._anc.z - c.z; }
    upd();
    if (pins && A._pins) {
      for (const k in A._pins) {
        const weight = P['w' + k];
        if (weight <= 0.001) continue;
        const leg = !LIMB[k].arm;
        const flare = leg ? A.kneeOut : A.flare;
        const bentKnee = leg && (A.id === 'bridge' || A.id === 'hip_thrust' || A.bench);
        const vertical = A.id === 'wall_pushup' ? -1 : Number(bentKnee);
        ik(LIMB[k], A._pins[k], weight, flare || 0, vertical);
      }
      upd(); flats(A);
    }
    contacts(A, P);
    if (A.id === 'reverse_lunge') {
      M.rKnee.getWorldQuaternion(parentQ).invert();
      M.rAnk.quaternion.copy(parentQ).multiply(jointQ.setFromAxisAngle(axisX.set(1,0,0), 1.1 * P.depth));
    }
    if (A.contact) { upd(); flats(A); }
     if (A.negative) {
       // Both feet relax together once clear of the step.
       M.lAnk.parent.getWorldQuaternion(parentQ).invert();
       M.lAnk.rotation.set(P.lA*R,0,0);
       M.lAnk.quaternion.slerp(parentQ,pullEase(P.wll/.4));
     }
    orientHands(A);
    if(A.rig15)finish15(A,P.depth);
    if(A.rig15&&A===current15)hardware15(A,P.depth);
    if(!A.rig15||A.rig15==='pull')syncDynamicProps(A,P.depth);
  }

  function syncDynamicProps(A,depth) {
    if (!A || !A.prop) return;
    const pr = A.prop;
    if (A.band || A.slide) {
      for (const [side,sign] of SIDES) {
        const i = sign===1?0:1;
        if (A.slide) {
          mk[side+'Heel'].getWorldPosition(discs[i].position);
          discs[i].position.y=.007;
        } else {
          const dip = pr==='dipbars';
          if (!dip) {
             // Wrap the loop under the moving sole rather than behind the heel.
             bandEnd.set(0,-.077,.085).applyMatrix4(M.lAnk.matrixWorld);
             syncCableSeg(bands[i],.135+sign*.023,A.bar.y,A.bar.z,
               bandEnd.x+sign*.049,bandEnd.y,bandEnd.z,.010);
             if(sign===1) syncCableSeg(loopBand,bandEnd.x-.049,bandEnd.y,bandEnd.z,
               bandEnd.x+.049,bandEnd.y,bandEnd.z,.010);
             continue;
           }
           mk[side+'Knee'].getWorldPosition(bandEnd);
          syncCableSeg(bands[i],sign*.29,1.12,0,
            bandEnd.x+sign*.026,bandEnd.y-.046,bandEnd.z,.013);
          if (sign===1) tv2.copy(bandEnd);
          else syncCableSeg(loopBand,bandEnd.x-.026,bandEnd.y-.046,bandEnd.z,tv2.x+.026,tv2.y-.046,tv2.z,.013);
        }
      }
    } else if (pr === 'barbell_hand' || pr === 'bench_barbell' || pr === 'bench_decline') {
      mk.lWrP.getWorldPosition(tv);
      mk.rWrP.getWorldPosition(tv2);
      // The shaft centre is inside the closed palms, measured from the wrist.
      const grip = A.floorPull ? -pullPath.gripDrop : A.bench ? 0.048 : -0.046;
      barbell.position.set((tv.x + tv2.x) / 2, (tv.y + tv2.y) / 2 + grip, (tv.z + tv2.z) / 2);
    } else if (A.id==='overhead_tricep_ext') {
       const dumbbell=dbMeshes[1];
       M.rWr.getWorldQuaternion(parentQ).invert();
       dumbbell.quaternion.copy(parentQ).multiply(tq.setFromAxisAngle(axisZ.set(0,0,1), Math.PI/2));
       dumbbell.position.copy(M.rWr.worldToLocal(target.copy(overheadCenter)));
     } else if (A.id === 'goblet_squat') {
       const dumbbell = dbMeshes[1];
      M.rWr.getWorldQuaternion(parentQ).invert();
      dumbbell.quaternion.copy(parentQ).multiply(ch.getWorldQuaternion(jointQ)).multiply(tq.setFromAxisAngle(axisZ.set(0,0,1), Math.PI/2));
      target.set(0,0.065,0.209).applyMatrix4(ch.matrixWorld);
      dumbbell.position.copy(M.rWr.worldToLocal(target));
    } else if (pr === 'barbell_rack' || pr === 'barbell_neck') {
      barbell.position.set(0, 0.203, -0.112).applyMatrix4(ch.matrixWorld);
    } else if (pr === 'bench_hip') {
      mk.pelvis.getWorldPosition(tv);
      barbell.position.set(tv.x, tv.y + 0.09, tv.z + 0.03);
    } else if (pr === 'lat_pulldown') {
      stations.pull(false,gripTarget,depth,A.rig15==='pull');
    } else if (pr === 'iliac_cable') {
      stations.pull(true,gripTarget.set(0,-.054,.005).applyMatrix4(M.lWr.matrixWorld),depth);
    } else if (pr === 'cable_pushdown' || pr === 'seated_row' || pr === 'cable') {
      mk.lWrP.getWorldPosition(tv);
      mk.rWrP.getWorldPosition(tv2);
      const lx = (tv.x + tv2.x) / 2 - cableTower.position.x;
      const ly = (tv.y + tv2.y) / 2 - cableTower.position.y;
      const lz = (tv.z + tv2.z) / 2 - cableTower.position.z;
      cBar.position.set(lx, ly, lz);
      if (pr === 'seated_row') {
        syncCableSeg(cLine, 0, 0.80, 0.60, lx, ly, lz);
      } else {
        syncCableSeg(cLine, 0, 2.02, 0.08, lx, ly, lz);
      }
    } else if (pr === 'cable_crossover') {
      const px = cableCrossover.position.x, py = cableCrossover.position.y, pz = cableCrossover.position.z;
      for (const [side, sign] of SIDES) {
        tv.set(0, -0.054, 0).applyMatrix4(M[side + 'Wr'].matrixWorld);
        const lx = tv.x - px, ly = tv.y - py, lz = tv.z - pz;
        tv2.set(1, 0, 0).transformDirection(M[side + 'Wr'].matrixWorld).normalize();
        const gx = tv2.x, gy = tv2.y, gz = tv2.z;
        const handMesh = sign === 1 ? ccHandL : ccHandR;
        handMesh.position.set(lx, ly, lz);
        handMesh.quaternion.setFromUnitVectors(UP_VEC, tv2);
        const pulX = sign * 0.92, pulY = 1.88, pulZ = -0.18;
        let dx = pulX - lx, dy = pulY - ly, dz = pulZ - lz;
        const dl = Math.hypot(dx, dy, dz) || 1;
        dx /= dl; dy /= dl; dz /= dl;
        const hx = lx + 0.068 * dx, hy = ly + 0.068 * dy, hz = lz + 0.068 * dz;
        const s1 = sign === 1 ? ccStrapL1 : ccStrapR1;
        const s2 = sign === 1 ? ccStrapL2 : ccStrapR2;
        const line = sign === 1 ? ccLineL : ccLineR;
        syncCableSeg(s1, lx - 0.062 * gx, ly - 0.062 * gy, lz - 0.062 * gz, hx, hy, hz, 0.004);
        syncCableSeg(s2, lx + 0.062 * gx, ly + 0.062 * gy, lz + 0.062 * gz, hx, hy, hz, 0.004);
        syncCableSeg(line, pulX, pulY, pulZ, hx, hy, hz, 0.0045);
      }
    } else if (A.chestUnit || A.legUnit) {
       let angle=0;
       if(A.legUnit){
         M.lAnk.getWorldPosition(tv).sub(M.lKnee.getWorldPosition(tv2));
         angle=-Math.atan2(tv.z,-tv.y);
       }
       stations.seatedPose(pr,depth,angle);
    }
  }

  // Seconds, joint drive and its slope. The first and last pauses straddle
  // the loop boundary. Use Hermite segments to keep velocity continuous.
  const pullKeys=[[0,0,0],[.45,0,0],[.65,.105,.62],[1,.325,.31],
    [1.5,.42,.16],[2,.49,.124],[2.5,.56,.19],[3,.73,.52],
    [3.45,1,0],[3.55,1,0],[4,.72,-.4],[4.5,.59,-.19],[5,.5,-.16],
    [5.5,.43,-.14],[6,.35,-.2],[6.5,.25,-.24],[7,0,0],[7.47,0,0]];
  function pullDrive(seconds){
    let j=1;
    while(j<pullKeys.length-1 && seconds>pullKeys[j][0]) j++;
    const [a,x,dx]=pullKeys[j-1], [b,y,dy]=pullKeys[j];
    const span=b-a, u=clamp((seconds-a)/span,0,1);
    return x+(y-x)*pullEase(u)+span*u*(1-u)*((1-u)*dx-u*dy);
  }
  const OUT = { ...DEF };
  function sample(A, t) {
    const K = A._kf; let i = 0;
    for (let j = 0; j < K.length; j++) if (K[j].t <= t) i = j;
    const a = K[i], b = K[(i + 1) % K.length], tb = i + 1 < K.length ? b.t : 1 + K[0].t;
    const phase = clamp((t - a.t) / (tb - a.t), 0, 1);
    const u = phase ** 3 * (10 + phase * (-15 + 6 * phase));
    for (const k in DEF) OUT[k] = a.p[k] + (b.p[k] - a.p[k]) * u;
    if(A.id==='dumbbell_pullover'||A.id==='machine_pullover'){
      const machine=A.id==='machine_pullover',end=machine?.42:.56;
      const v=t<end?t/end:(1-t)/(1-end);
      OUT.depth=.5-.5*Math.cos(Math.PI*v);
      A._cue=machine?(t<end?'Kéo khuỷu xuống · giữ lưng tựa đệm':'Trả chậm · giữ khuỷu trên đệm'):(t<end?'Hạ tạ chậm sau đầu · giữ sườn ổn định':'Kéo tạ về trên ngực · giữ khuỷu hơi cong');
      return OUT;
    }
    if (A.id==='pullup') {
      OUT.depth = pullDrive(t*A.dur);
      A._cue = !OUT.depth ? K[0].c : OUT.depth < .16 ? (i===1 ? 'Hạ bả vai trước · giữ tay dài' : 'Duỗi tay về tư thế treo') : a.c;
      return OUT;
    }

    if (A.bar && !A.raise && !A.scap)
      OUT.depth=a.p.depth+(b.p.depth-a.p.depth)*phase;
    if(A.id==='db_rdl'){
      hingePose(OUT,false);
      OUT.lSx=OUT.rSx=-OUT.rx-1+15*OUT.depth;
    }
    if (A.floorPull) hingePose(OUT, A.id === 'deadlift');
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
  // Calisthenics. Distances in metres, +Z forward. Pin hands and feet to the
  // apparatus while interpolating the pelvis and trunk independently.
  const hips = (y,z,rx=0) => ({py:y-H0,pz:z,rx});
  const legs = (h,k) => ({lHx:h,rHx:h,lK:k,rK:k});
  const arms = (x,z=8,e=-4) => ({lSx:x,rSx:x,lSz:z,rSz:-z,lE:e,rE:e});
  const feet = {lf:F,rf:F}, palms = {lh:HF,rh:HF};
  function variation(id,a,b,options={}) {
    const [setup,move] = EXM[id].steps;
    ANIM[id] = {dur:5,ground:'none',view:{th:68,ph:76},prop:'mat',
      kf:[[0,a,setup],[.09,a,move],[.44,b,move],[.56,b,setup]],...options};
  }
  function alternate(id,mid,left,right,options) {
    const [setup,move] = EXM[id].steps;
    variation(id,mid,left,{...options,alternating:true,dur:10,kf:[[0,mid,setup],[.2,left,move],[.3,left],[.5,mid,'Đổi bên'],[.7,right,move],[.8,right]]});
  }
  const toes = {ground:'frame',sup:['lToe','rToe'],anc:['lToe','rToe'],flat:palms};
  const plankAt = rx => ({...PU,rx});
  variation('feet_elevated_pushup',plankAt(86),plankAt(99),{...toes,hand:[.25,.032,.51],support:.29});
  variation('staggered_pushup',plankAt(74),plankAt(88),{...toes,hand:[.25,.032,.50],stagger:.115});
  const wide = { ...plankAt(76),lHz:12,rHz:-12 };
  alternate('archer_pushup',wide,{...wide,rx:85,px:.171},{...wide,rx:85,px:-.171},
    {...toes,anc:null,hand:[.485,.032,.5],flare:.23,view:{th:32,ph:64}});
  variation('scapular_pushup',plankAt(73.5),plankAt(70.5),
    {...toes,hand:[.2,.032,.50],scap:true});
  variation('incline_pike_pushup',{...PIKE,rx:108,...legs(-79,5)},{...PIKE,rx:127,...legs(-90,5)},
    {...toes,hand:[.24,.312,.805],supportHands:true});
  variation('chest_dip_assisted',{...DIPTOP,...hips(1.17,-.12,14)},{...DIPBOT,...hips(.96,-.18,25)},
    {prop:'dipbars',hand:[.29,1.17,0],band:true});
  const hang = {prop:'pullupbar',view:{th:144,ph:85}};
  variation('band_assisted_pullup',HANG,PULLTOP,{...hang,band:true});
  variation('neutral_grip_pullup',HANG,PULLTOP,{...hang,neutral:true});
  variation('negative_pullup',PULLTOP,HANG,{...hang,view:{th:42,ph:82},dur:6,negative:true,kf:[
    [0,{...PULLTOP,depth:1},'Bước lên bục, cằm ngang xà'],[.1,{...PULLTOP,depth:1,wll:0},'Hạ chậm trong 4 giây'],
    [.77,{...HANG,wll:0},'Duỗi tay có kiểm soát'],[.88,HANG,'Dùng bục để lên lại'],[.98,{...PULLTOP,depth:1}]]});
  variation('scapular_pullup',HANG,{...HANG,nk:-4},{...hang,scap:true});
  variation('hanging_knee_raise',HANG,{...HANG,...legs(-116,96),sp:6},{...hang,view:{th:48,ph:82}});
  for (const high of [false,true]) {
    variation(high?'high_inverted_row':'inverted_row',
      {...hips(.407,.298,-75),...legs(-16,95)},{...hips(.55,.24,-54),...legs(-14,95)},
      {prop:'lowBar',hand:[high ? .32 : .24,high?1.031:1.045,-.035],flare:high ? .24 : .085,
       flat:feet,foot:[.135,.076,.92],handAxis:180,view:{th:63,ph:78}});
  }
  for (const y of [false,true]) {
    const prone = { ...hips(.115,0,90),...legs(0,3),lA:-70,rA:-70,nk:-6 };
    const reach = angle => ({...prone,...arms(y?angle:-90,y?34:angle,0)});
    variation(y?'prone_y_raise':'prone_t_raise',reach(y?-170:82),reach(y?-186:95),{view:{th:28,ph:36}});
  }
  const supine = {...hips(.11,0,-90),...arms(6,16,0)};
  // Studio 17.5. Free weights follow each hand. Keep planted feet fixed.
  const planted175={ground:'frame',sup:['lHeel','rHeel','lToe','rToe'],flat:feet,prop:'dumbbells',view:{th:42,ph:78}};
  const ready175={lHz:4,rHz:-4,...arms(0,11,-8)};
  variation('db_front_raise',ready175,{...ready175,...arms(-82,6,-12)},planted175);
  variation('alternating_hammer_curl',ready175,ready175,
    {...planted175,alternating:true,dur:6,kf:[[0,ready175,'Giữ khuỷu gần sườn'],[.21,{...ready175,lE:-123,lSx:-4},'Hạ tay trái'],[.46,ready175,'Đổi tay'],[.5,ready175],[.71,{...ready175,rE:-123,rSx:-4},'Hạ tay phải'],[.96,ready175]]});
  const row175={...ROW_BOT,...legs(-70,25),...arms(-49,10,-5)};
  variation('db_bent_row',row175,{...row175,...arms(26,19,-87)},{...planted175,view:{th:65,ph:71}});
  variation('db_rdl',{...ready175,...arms(-1,12,-4)},{...ready175,...arms(-65,12,-4)},
    {...planted175,ground:'init',pins:['ll','rl'],view:{th:57,ph:78}});
  const side175={...ready175,...arms(-45,4,-60),lSy:-21,rSy:21};
  alternate('standing_hip_abduction',side175,{...side175,lHz:36,rHz:-12,px:-.12},
    {...side175,rHz:-36,lHz:12,px:.12},{...planted175,prop:null,view:{th:13,ph:82}});
  alternate('farmer_march',ready175,{...ready175,lHx:-74,lK:78,rHz:-10,px:-.09},
    {...ready175,rHx:-74,rK:78,lHz:10,px:.09},planted175);
  variation('lying_leg_raise',{...supine,...legs(-25,7)},{...supine,...legs(-91,7)},{view:{th:65,ph:65}});
  const flutter175={...supine,...legs(-20,6)};
  variation('flutter_kick',{...flutter175,lHx:-39},{...flutter175,rHx:-39},
    {dur:1.45,view:{th:61,ph:63},kf:[[0,{...flutter175,lHx:-39},'Đổi chân · giữ hông yên'],[.5,{...flutter175,rHx:-39},'Đá nhẹ từ hông']]});
  const hollow = {...supine,rx:-77,nk:24,...legs(-30,4),...arms(-12,9,0)};
  variation('hollow_hold',hollow,{...hollow,sp:1});
  variation('reverse_crunch',{...supine,...legs(-90,90)},{...supine,...hips(.19,0,-103),...legs(-109,90),sp:7,nk:10});
  const sit = {...hips(.36,0),...legs(-129,81)};
  variation('tuck_l_sit',sit,{...sit,nk:2},{prop:'lowDip',hand:[.29,.354,0]});
  const bridge = { ...supine,lHx:-50,lK:100 };
  const arch = {...bridge,...hips(.32,-.05,-117),nk:43,...arms(28,12,0)};
  variation('single_leg_bridge',{...bridge,rHx:-75,rK:12},{...arch,rHx:-75,rK:12},
    {foot:[.14,.076,.51],one:true,flat:{lf:F}});
  variation('sliding_leg_curl',{...arch,...hips(.213,-.015,-103),nk:18,...arms(14,12,0)},arch,
    {foot:[.14,.076,.81],slide:true,flat:feet});
  const stride = {...hips(.88,0),...arms(-22,10,-55)};
  variation('bodyweight_stepup',stride,{...stride,...hips(1.166,.39),rHx:8,rK:23},
    {prop:'step',foot:[.125,.326,.39],one:true,flat:feet,view:{th:58,ph:80}});
  variation('assisted_pistol',{...stride,...hips(.924,0),rHx:-49,rK:5},{...stride,...hips(.49,-.23,33),rHx:-111,rK:5},
    {prop:'rail',foot:[.095,.076,0],one:true,flat:{lf:F},hand:[.19,1.1,.415]});
  variation('single_leg_calf_raise',{...stride,rK:55},{...stride,...hips(.98,-.055),lA:38,rK:55},
    {prop:'rail',ground:'frame',sup:['lToe'],anc:['lToe'],hand:[.19,1.34,.43]});
  const center = {...hips(.79,0),...arms(-48,14,-56)};
  const shift = px => ({...center,...hips(.477,-.13,16),px});
  alternate('cossack_squat',center,shift(.33),shift(-.33),{prop:null,foot:[.49,.076,0],flat:feet,view:{th:14,ph:80}});

  // Studio 15. Distances in metres. +Z faces forward, +X is the athlete's left.
  // Shared hardware is updated from solved contacts, never from the camera demo.
  let current15;
  const station15=new T.Group();
  station15.name='DK15'; scene.add(station15);
  const palette15=[0x292f36,0xc6ced7,0xcd122c,0x20242a].map(color=>new T.MeshStandardMaterial({color,roughness:color===0x20242a?.78:.37,metalness:color===0x20242a?.05:.56}));
  const shapes15=[new T.BoxGeometry(),new T.CylinderGeometry(1,1,1,48),new T.SphereGeometry(1,20,14)];
  const up15=new T.Vector3(0,1,0);
  let count15=0;
  function part15(type,color,x,y,z,w,h,d,tilt=0){
    let m=station15.children[count15++];
    if(!m){m=new T.Mesh(shapes15[type],palette15[color]);station15.add(m)}
    m.name='';m.castShadow=(w>.035&&h>.035&&d>.035);m.receiveShadow=type===0;m.geometry=shapes15[type];m.material=palette15[color];m.visible=true;
    m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(tilt,0,0);return m;
  }
  const pad15=(x,y,z,w,h,d,tilt=0,c=3)=>part15(0,c,x,y,z,w,h,d,tilt);
  function rod15(a,b,r=.022,c=1){
    const v=b.clone().sub(a),m=part15(1,c,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,r,Math.max(.0001,v.length()),r);
    if(v.lengthSq())m.quaternion.setFromUnitVectors(up15,v.normalize());return m;
  }
  const v15=(x,y,z)=>new T.Vector3(x,y,z);
  const joint15=k=>M[k].getWorldPosition(new T.Vector3());
  const chest15=(x,y,z)=>v15(x,y,z).applyMatrix4(ch.matrixWorld);
  const palm15=k=>v15(0,-.054,0).applyMatrix4(M[k+'Wr'].matrixWorld);
  function bell15(center,axis,r=.087){
    const end=t=>center.clone().addScaledVector(axis,t);
    const shaft=rod15(end(-.157),end(.157),.016);
    for(const s of [-1,1]){
      rod15(end(s*.078),end(s*.147),r,3);
      rod15(end(s*.12),end(s*.132),r+.002,2);
    }
    return shaft;
  }
  function bar15(c,smith=false){
    const at=x=>c.clone().add(v15(x,0,0));
    rod15(at(-1.04),at(1.04),.017);
    for(const s of [-1,1]){
      rod15(at(.81*s),at(.91*s),.17,3);rod15(at(.91*s),at(.92*s),.115,2);
      if(smith){
        const x=.71*s,z=c.z;
        pad15(x,.035,z,.1,.07,1.12,0,0);rod15(v15(x,.05,z),v15(x,2.03,z),.026);
        pad15(x,c.y,z,.09,.15,.09,0,2);
        pad15(x,1,z-.24,.075,2,.08,0,0);
      }
    }
    if(smith)pad15(0,2.02,c.z,1.51,.065,.56,0,0);
  }
  function pulley15(x,y,z,grip,d){
    pad15(x,1,z,.067,2,.08,0,0);pad15(x,.035,z,.28,.07,.54);
    pad15(x,.22+.15*d,z-.09,.2,.34,.13,0,0);
    for(const side of [-1,1]){
      rod15(v15(x+side*.073,.06,z-.09),v15(x+side*.073,1.88,z-.09),.009,1);
    }
    pad15(x,.394+.15*d,z-.09,.202,.022,.132,0,2);
    pad15(x,1.9,z-.05,.23,.066,.185,0,0);
    rod15(v15(x-.045,y,z),v15(x+.045,y,z),.064,2);
    rod15(v15(x,y,z),grip,.008,1);
    rod15(grip.clone().add(v15(0,-.082,0)),grip.clone().add(v15(0,.082,0)),.018,3);
  }
  function seat15(angle=0){
    pad15(0,.435,0,.39,.08,.45);
    pad15(0,.392,0,.36,.028,.415,0,0);
    pad15(0,.868,-.216,.083,.8,.047,angle,0);
    for(const z of [-.38,.38])pad15(0,.034,z,.715,.068,.117,0,3);
    pad15(0,.21,0,.11,.42,.11,0,0);pad15(0,.04,0,.63,.08,.92,0,0);
    pad15(0,.88,-.15,.32,.82,.085,angle);
  }
  function register15(ids,kind,a,b,prop='dk15',th=43,ph=76){
    for(const id of ids.split(' ')){
      if(!EXM[id])continue;
      variation(id,a,b,{prop,view:{th,ph},rig15:kind,flat:feet});
    }
  }
  const stand15=hips(.91,0),seated15=hips(.555,0,-5);
  for(const [ids,pose15,prop] of [
    ['pause_bench_press larsen_press reverse_grip_bench_press dumbbell_fly smith_bench_press single_arm_db_bench_press alternating_db_bench_press neutral_grip_db_press dumbbell_squeeze_press dumbbell_pullover',BENCH_TOP,'bench_db_flat'],
    ['incline_barbell_press incline_dumbbell_fly smith_incline_press incline_cable_fly',INC_TOP,'bench_db_incline'],
    ['decline_db_press smith_decline_press',{...BENCH_TOP,rx:-104},'bench_decline'],
    ['barbell_floor_press db_floor_press',hips(.117,0,-90),'mat']
  ])register15(ids,'bench',pose15,pose15,prop,51,64);
  if(ANIM.alternating_db_bench_press){
    const alt=ANIM.alternating_db_bench_press;
    alt.dur=8;alt.alternating=true;
    alt.kf=[[0,BENCH_TOP,'Giữ hai tạ trên ngực'],[.23,{...BENCH_TOP,depth:1},'Đẩy tay trái lên'],[.5,BENCH_TOP,'Đổi tay'],[.73,{...BENCH_TOP,depth:-1},'Đẩy tay phải lên']];
  }
  register15('incline_chest_press_machine shoulder_press_machine decline_chest_press_machine machine_pullover reverse_pec_deck machine_low_row','machine',seated15,seated15);
  register15('close_grip_lat_pulldown','pull',ANIM.lat_pulldown.kf[0][1],ANIM.lat_pulldown.kf[2][1],'lat_pulldown',135);
  register15('chest_supported_tbar_row incline_db_y_raise','prone',hips(.76,0,53),hips(.76,0,53),'dk15',65);
  register15('cable_overhead_triceps cable_fly low_to_high_cable_fly single_arm_cable_fly cable_crossover_horizontal cable_internal_rotation single_arm_landmine_press landmine_chest_press','stand',stand15,stand15,'dk15',32);
  register15('weighted_chest_dip machine_assisted_dip','dip',hips(1.15,-.1,12),hips(.94,-.16,22),'dipbars',66);
  register15('wide_grip_pushup plyometric_pushup','push',hips(.39,0,74),hips(.183,0,86),'mat',48,60);
  register15('burpee','burpee',stand15,stand15,'mat',70);
  if(ANIM.burpee){
    const crouch=hips(.34,-.09,70),plank=hips(.394,-.34,74);
    Object.assign(ANIM.burpee,{dur:5,kf:[[0,stand15,'Đứng thẳng'],[.19,{...crouch,depth:1},'Chống tay'],[.34,{...plank,depth:2},'Giữ thân thẳng'],[.47,{...hips(.19,-.34,87),depth:3},'Đẩy lên'],[.59,{...plank,depth:2}],[.74,{...crouch,depth:1},'Thu chân'],[.88,{...hips(1.09,0),depth:-1},'Bật lên'],[.98,stand15]]});
  }
  register15('vertical_hack_squat front_squat walking_lunge forward_lunge smith_reverse_lunge curtsy_lunge front_foot_elevated_split_squat barbell_bulgarian_split_squat smith_bulgarian_split_squat lateral_lunge dumbbell_sumo_squat barbell_sumo_squat kettlebell_goblet_squat box_squat pause_squat safety_bar_squat zercher_squat overhead_squat landmine_squat landmine_hack_squat belt_squat','leg',stand15,hips(.485,-.187,24),'dk15',48,80);
  for(const [id,a] of Object.entries(ANIM))if(a.rig15==='leg'){
    const split=id.includes('split'),lunge=id.includes('lunge'),hack=id.includes('hack'),wide=id.includes('sumo');
    const high=split?.787:hack?.866:wide?.865:.91;
    const low=hack?.508:split||lunge?.478:wide?.455:.486;
    const tilt=hack?0:id==='overhead_squat'?13:split||lunge?14:wide?18:24;
    for(const [i,k] of a.kf.entries()){
      const d=i>1?1:0;
      const z=hack?0:split?-.06:id==='lateral_lunge'?-.145*d:lunge?(/forward|walking/.test(id)?.315:-.266)*d:-.187*d;
      Object.assign(k[1]={...k[1]},hips(d?low:high,z,d?tilt:0));
      if(id==='lateral_lunge')k[1].px=.47*d;
    }
    if(id==='walking_lunge'){
      const down=a.kf[2][1];
      a.dur=6;a.kf=[[0,stand15,'Bước lên'],[.25,{...down,depth:1}],[.5,{...stand15,pz:.635,depth:2},'Đổi chân'],[.75,{...down,pz:.95,depth:3}],[.999,{...stand15,pz:1.27,depth:4}]];
    }
  }
  // Fixed pivot shared by the hand solver and plate-loaded machine.
  function pressArm176(id,d,sh,s){
    const upper=id==='incline_chest_press_machine';
    const a0=upper?.24:-.59,a=a0+.445*d,r=.70;
    const pivot=v15(s*.493,sh.y+(upper?.01:-.09)+r*Math.cos(a0),sh.z+.163-r*Math.sin(a0));
    const wrist=v15(s*.302,pivot.y-r*Math.cos(a),pivot.z+r*Math.sin(a));
    return {pivot,wrist,a};
  }
  function solve15(A,P){
    const id=A.id,d=P.depth,kind=A.rig15;
    const single=id.startsWith('single_arm'),smith=id.startsWith('smith'),fly=id.includes('fly');
    for(const [k,s] of SIDES){
      const sh=joint15(k+'Sh'),arm=LIMB[k+'a'],leg=LIMB[k+'l'];
      const hand=(p,f=.38,y=-1,z=-.42)=>ik(arm,p,1,f,y,z);
      const foot=(x,y,z,f=.15,u=0)=>ik(leg,v15(x,y,z),1,f,u,1);
      const relative=(x,y,z,...args)=>hand(sh.clone().add(v15(s*x,y,z)),...args);
      if(kind==='bench'){
        const floor=id.includes('floor'),larsen=id==='larsen_press';
        if(larsen)foot(.12*s,.53,.837,0,1);
        else foot(.2*s,.076,floor?.64:.47,.18,1);
        if(single&&s<0){relative(.034,.015,.48);continue}
        if(id==='dumbbell_pullover'){
          const t=1.29*d-.095;
          hand(v15(s*.059,sh.y+.502*Math.cos(t),sh.z-.502*Math.sin(t)),1.25,-.54*Math.sin(t),-.54*Math.cos(t));
        }else if(fly){
          const t=-.167+1.62*d;
          relative(.514*Math.sin(t),.514*Math.cos(t),.04*d,.3,-.4,1);
        }else{
          const alt=id==='alternating_db_bench_press',q=alt?Math.max(0,s*d):d;
          const reverse=id==='reverse_grip_bench_press',squeeze=id==='dumbbell_squeeze_press';
          const db=id.includes('_db_')||id.startsWith('db_')||id.includes('cable');
          const width=squeeze?.088:db?.155+.206*q:reverse?.274:.342;
          const dz=smith?.061:reverse?.168*q:id==='incline_barbell_press'?.067*q:id==='decline_db_press'?.15*q:.109*q;
          hand(v15(s*width,sh.y+.511-(floor?.265:.317)*q,sh.z+dz),squeeze||reverse?.24:1.16,-.25,1);
        }
      }else if(kind==='leg'){
        const split=id.includes('split'),rear=id.includes('bulgarian'),hack=id.includes('hack'),sumo=id.includes('sumo');
        const hop=.123*Math.sin(Math.PI*d);
        if(id==='walking_lunge'){
          const t=clamp(d-(s===1?0:1),0,s===1?1:2);
          const advance=s===1?Math.max(0,d-3):0;
          foot(s*.135,.076+.112*(Math.sin(Math.PI*t/(s===1?1:2))+Math.sin(Math.PI*advance)),.635*(t+advance),.08);
        }else if(split)foot(s*.147,s===1?(rear?.076:.179):(rear?.444:.154),s===1?.29:-.469,.07);
        else if(id==='forward_lunge')foot(s*.132,.076+(s===1?hop:0),s===1?.62*d:0);
        else if(id==='lateral_lunge')foot(s===1?.13+.676*d:-.13,.076+(s===1?hop:0),0,.32);
        else if(id.endsWith('lunge'))foot(s===1?.13:-.13+(id==='curtsy_lunge'?.414*d:0),.076+(s===1?0:hop+.065*d),s===1?0:-.626*d);
        else foot(s*(sumo?.36:.187),id==='vertical_hack_squat'?.147:.076,id==='landmine_hack_squat'?.385:hack?.239:0,sumo?.68:.22);
        if(id==='overhead_squat')hand(v15(s*.515,sh.y+.407,0),1,-.25,.2);
        else if(id==='zercher_squat')hand(chest15(.087*s,.182,.267),.4,-1,.5);
        else if(id==='front_squat')hand(chest15(s*.202,.204,.165),.02,-.21,1);
        else if(id==='landmine_hack_squat')hand(chest15(.163+s*.052,.225,.048),.38,-1,.42);
        else if(id==='safety_bar_squat'||hack)hand(chest15(s*.21,.102,.24),.4,-1,.12);
        else if(id==='dumbbell_sumo_squat')hand(v15(.05*s,sh.y-.495,sh.z+.08),.25,-1,0);
        else if(id==='belt_squat')hand(v15(.26*s,1.03,.436));
        else if(id==='landmine_squat'||id==='kettlebell_goblet_squat')hand(chest15(s*.09,.137,.222));
        else if(smith||id.startsWith('barbell')||['box_squat','pause_squat'].includes(id))hand(chest15(s*.365,.156,-.087),.46,-1,-.52);
        else if(id==='walking_lunge')relative(0,-.42,-.24*Math.sin(d*Math.PI/2));
        else hand(chest15(.059*s,.155,.24));
      }else if(kind==='push'){
        const wide=id==='wide_grip_pushup';
        hand(v15(s*(wide?.377:.25),.032,.496),1,0,-1);
      }else if(kind==='burpee'){
        const q=clamp(d,0,1),r=clamp(d-1,0,1);
        foot(.147*s,.076+.123*Math.max(0,-d)+.16*Math.sin(Math.PI*r),-.112*q-1.04*r);
        if(d<0)relative(.082,-.51*Math.cos(-d*3.07),.51*Math.sin(-d*3.07));
        else hand(v15(s*.245,sh.y*(1-q)-.51*(1-q)+.035*q,.207*q),.76,0,-1);
      }else if(kind==='dip'){
        hand(v15(.29*s,1.17,0),.23,0,-1);
      }else if(kind==='prone'){
        foot(.145*s,.076,-.466);
        if(id==='incline_db_y_raise'){
          const t=2.09*d;
          relative(.24*d,-(.525-.057*d)*Math.cos(t),(.525-.057*d)*Math.sin(t),1,-.2,-.15);
        }else hand(v15(.20*s,.58+.278*d,.415-.24*d),.32,1,-1);
      }else if(kind==='machine'){
        foot(.16*s,.076,.49,.14,1);
        if(id==='machine_pullover'){
          const a=.52+2.38*d,b=a-1.42;
          relative(0,.29*Math.cos(a)+.25*Math.cos(b),.29*Math.sin(a)+.25*Math.sin(b),0,Math.cos(a),Math.sin(a));
        }else if(id==='reverse_pec_deck'){
          const t=1.53*d;
          relative(.493*Math.sin(t),-.04,.493*Math.cos(t),.3,-1,.4);
        }else if(id==='shoulder_press_machine')relative(.24-.17*d,.101+.416*d,.105-.06*d,1,-1,.2);
        else if(id==='machine_low_row')relative(.04+.03*d,.04-.26*d,.47-.39*d,.16,-.6,-1);
        else{
          const {wrist}=pressArm176(id,d,sh,s);
          hand(wrist,1,-.6,-.4);
        }
      }else if(kind==='stand'){
        foot(.166*s,.076,.125*s);
        if(single&&s<0)relative(.09,-.515,.04);
        else if(id==='cable_internal_rotation'){
          const t=1.69*d-.58;
          relative(.04-.244*Math.sin(t),-.284,.244*Math.cos(t),.11,-1,-1);
        }else if(id==='cable_overhead_triceps'){
          const t=-1.62+1.88*d;
          relative(-.064,.274+.244*Math.cos(t),.061+.244*Math.sin(t),.1,1,.4);
        }else if(id.includes('landmine')){
          const y=1.339+.364*d;
          hand(v15(single?.187:s*.058,y,2.214-Math.sqrt(1.949**2+1.289**2-(y-.05)**2)),.25,-1,.28);
        }else {
          const low=id.startsWith('low'),t=(id.endsWith('horizontal')?2.116:1.809)*d;
          const angle=low?-.91+1.172*d:-.122,r=.517*Math.cos(angle);
          relative(r*Math.cos(t),.517*Math.sin(angle)+(id.endsWith('horizontal')?.059*s*d:0),r*Math.sin(t),.57,-1,-.48);
        }
      }
    }
  }
  function finish15(A,d){
    const id=A.id;
    for(const [k,s] of SIDES){
      let angle=null;
      if(A.rig15==='bench'||id==='overhead_squat'||A.rig15==='pull')angle=Math.PI;
      if(A.rig15==='push'||A.rig15==='burpee'&&d>=1)angle=0;
      if(A.rig15==='leg'&&/^(smith_|barbell_|box_squat|pause_squat|front_squat)/.test(id)){
        const front=id==='front_squat';
        const dst=chest15(s*(front?.202:.365),front?.238:.203,front?.124:-.112);
        const j=M[k+'Wr'],to=dst.sub(joint15(k+'Wr')).normalize();
        j.quaternion.copy(j.parent.getWorldQuaternion(parentQ).invert()).multiply(jointQ.setFromUnitVectors(v15(0,-1,0),to));
      }
      if(A.id.endsWith('_chest_press_machine'))angle=-Math.PI/2-pressArm176(id,d,joint15(k+'Sh'),s).a;
      if(id==='machine_pullover')angle=Math.PI+.52+2.38*d-1.42;
      if(id==='dumbbell_pullover')angle=Math.PI-.36*d;
      if(angle!==null){
        const j=M[k+'Wr'];
        j.quaternion.copy(j.parent.getWorldQuaternion(parentQ).invert()).multiply(jointQ.setFromEuler(new T.Euler(angle,id.startsWith('reverse_grip')?Math.PI:0,0)));
      }
      if(A.rig15==='leg'&&s<0&&(/split|curtsy|smith_reverse/.test(id))){
        const j=M.rAnk;
        j.quaternion.copy(j.parent.getWorldQuaternion(parentQ).invert()).multiply(jointQ.setFromAxisAngle(axisX.set(1,0,0),id.includes('split')?1.29:1.02*d));
      }
    }
    upd();
  }
  // Coaxial levers. The elbow support follows the same hinge as the arm,
  // with a constant offset normal to the upper arm, on the loaded side.
  function pulloverUnit(d,l,r){
    const a=.52+2.38*d,uy=Math.cos(a),uz=Math.sin(a);
    const pivot=joint15('lSh'),y=pivot.y,z=pivot.z;
    const shaft=(x,y,z,w,r,c)=>rod15(v15(x-w/2,y,z),v15(x+w/2,y,z),r,c);
    const back=-.565,lift=.22*d;
    pad15(0,.045,-.175,1.12,.09,.117,0,0);
    pad15(0,.047,back,.87,.094,.15,0,0);
    pad15(0,.22,-.035,.12,.4,.11,0,0);
    pad15(0,.397,.028,.36,.052,.417,0,0);
    pad15(0,.435,.028,.39,.071,.445,0,3);
    pad15(0,.861,-.158,.30,.73,.078,-.087,3);
    pad15(0,1.235,-.19,.223,.174,.075,-.087,3);
    pad15(0,.884,-.216,.082,.86,.054,-.087,0);
    shaft(0,.666,.26,.373,.049,3);
    for(const [k,s] of SIDES){
      const x=.414*s,grip=s===1?l:r,el=joint15(k+'El');
      const hub=v15(x,y,z),point=v15(x,el.y-.056*uz,el.z+.056*uy);
      const tip=v15(x,grip.y,grip.z);
      pad15(x,.041,.005,.107,.082,1.25,0,0);
      for(const t of [-1,1])pad15(x,.022,.555*t,.14,.044,.159,0,3);
      pad15(x,y/2,-.275,.078,y,.105,0,0);
      rod15(v15(x,y-.32,-.275),hub,.038,0);
      rod15(v15(x,y,-.275),hub,.043,0);
      rod15(hub,point,.033,0);rod15(point,tip,.026,0);
      shaft(x,y,z,.098,.087,3);shaft(x+.052*s,y,z,.016,.069,2);
      shaft(x+.065*s,y,z,.014,.033,1);
      shaft((x+el.x)/2,point.y,point.z,Math.abs(x-el.x),.019,1);
      shaft(el.x,point.y,point.z,.157,.046,3).name=k+' pullover support';
      shaft(el.x+.077*s,point.y,point.z,.009,.042,2);
      shaft(.326*s,grip.y,grip.z,.19,.017,1);
      shaft(grip.x,grip.y,grip.z,.154,.019,3);
      shaft(.41*s,.666,.26,.064,.041,2);
      rod15(v15(x,.08,.26),v15(x,.666,.26),.02,0);
      shaft(.276*s,.666,.26,.29,.015,1);
      pad15(.22*s,.8,back,.05,1.58,.076,0,0);
      rod15(v15(.127*s,.08,back),v15(.127*s,1.54,back),.012,1);
    }
    rod15(l,r,.014,1).name='Pullover crossbar';
    pad15(0,1.565,back,.495,.062,.109,0,0);
    for(let j=0;j<8;j++)pad15(0,.113+.048*j,.001+back,.35,.044,.152,0,3);
    pad15(0,.501+lift,back,.352,.066,.154,0,0);
    pad15(0,.501+lift,back+.08,.061,.018,.014,0,2);
    shaft(.046,1.465,back,.06,.066,3);
    shaft(.185,1.464,back,.473,.015,1);
    pad15(.301,1.55,back,.233,.05,.114,0,0);
    shaft(.339,1.465,back,.06,.066,3);
    const cable=(a,b)=>rod15(a,b,.006,3);
    cable(v15(0,.534+lift,back),v15(0,1.51,back));
    cable(v15(0,1.51,back),v15(.356,1.51,back));
    cable(v15(.356,1.51,back),v15(.356,y+.092,z));
    shaft(.356,y,z,.037,.092,0);
    shaft(.379,y,z,.009,.071,2);
    rod15(v15(.386,y,z),v15(.386,y+.056*uy,z+.056*uz),.009,1);
  }
  function pulloverBell(mid,d){
    const a=.36*d,axis=v15(0,Math.cos(a),-Math.sin(a));
    const at=u=>mid.clone().addScaledVector(axis,u);
    const section=(a,b,r,c)=>rod15(at(a),at(b),r,c);
    section(-.213,.044,.015,1).name='Pullover handle';
    for(const [base,sign] of [[.024,1],[-.144,-1]]){
      const band=(a,b,r,c)=>section(base+a*sign,base+b*sign,r,c);
      band(-.012,.01,.033,1);band(0,.063,.092,3);
      band(.046,.054,.093,2);band(.063,.069,.066,0);
      band(.069,.073,.022,1);
    }
  }
  function hardware15(A,d){
    const id=A.id,kind=A.rig15,smith=id.startsWith('smith'),single=id.startsWith('single_arm');
    const l=palm15('l'),r=palm15('r'),mid=l.clone().lerp(r,.5);
    const xAxis=v15(1,0,0),neutral=v15(0,0,1);
    count15=0;
    const disc=(c,r=.118)=>part15(2,2,c.x,c.y,c.z,r,r,r);
    const mine=(grip,base)=>{
      pad15(base.x,.045,base.z,.29,.09,.32);
      const delta=base.clone().sub(grip).normalize(),at=n=>grip.clone().addScaledVector(delta,n);
      rod15(base,at(-.11),.023);rod15(at(.18),at(.257),.157,3);rod15(at(.16),at(.178),.096,2);
    };
    if(kind==='pull'){
      for(const p of [l,r]){
        rod15(p.clone().add(v15(0,0,-.097)),p.clone().add(v15(0,0,.097)),.019,3);
        rod15(mid,p,.016);
      }
    }
    if(kind==='bench'){
      if(id.includes('cable')){
        for(const s of [-1,1])pulley15(s*1.01,.123,-.56,s===1?l:r,d);
      }else if(id==='dumbbell_pullover')pulloverBell(mid,d);
      else if(id.includes('db_')||id.includes('dumbbell')){
        const axis=id.includes('neutral')||id.includes('fly')||id.includes('squeeze')?neutral:xAxis;
        bell15(l,axis);if(!single)bell15(r,axis);
      }else bar15(mid,smith);
    }
    if(kind==='leg'){
      if(id.includes('bulgarian'))pad15(0,.30,-.53,.68,.079,.3);
      if(id.includes('bulgarian'))pad15(0,.133,-.53,.42,.266,.2,0,0);
      if(id.startsWith('front_foot'))pad15(.147,.05,.343,.411,.1,.4);
      if(id==='box_squat')pad15(0,.188,-.324,.545,.376,.365);
      if(id==='kettlebell_goblet_squat'){
        disc(mid.clone().add(v15(0,-.143,0)),.097);
        rod15(l,r,.017,3);
        for(const p of [l,r])rod15(p,mid.clone().add(v15(0,-.135,0)),.017,3);
      }else if(id==='dumbbell_sumo_squat')bell15(mid.clone().add(v15(0,-.066,0)),up15);
      else if(id==='vertical_hack_squat'){
        pad15(0,.036,-.065,1.12,.072,1.25);
        pad15(0,root.position.y+.189,-.146,.442,.596,.092);
        for(const s of [-1,1]){
          pad15(.41*s,.969,-.162,.065,1.94,.081,0,0);
          pad15(.212*s,root.position.y+.485,.032,.143,.08,.354);
          rod15(s===1?l:r,chest15(s*.21,.27,.15),.02);
          rod15(chest15(s*.18,.221,-.127),chest15(s*.58,.221,-.127),.035);
          rod15(chest15(s*.47,.221,-.127),chest15(s*.54,.221,-.127),.153,3);
        }
      }else if(id==='belt_squat'){
        part15(1,2,0,root.position.y,root.position.z,.185,.102,.148);
        rod15(root.position,v15(0,.077,0),.016);pad15(0,.035,0,.22,.07,.23);
        for(const p of [l,r]){
          rod15(v15(p.x,0,.436),v15(p.x,1.128,.436),.022,0);
          pad15(p.x,.025,.436,.154,.05,.39);
        }
      }else if(id.includes('landmine')){
        if(id.includes('hack')){
          const p=chest15(.183,.29,-.07);
          mine(p,v15(.183,.068,-1.61));rod15(l,r,.018);
          for(const g of [l,r])rod15(g,p,.024,3);
        }else mine(mid,v15(0,.067,1.95));
      }else if(id==='front_squat')bar15(chest15(0,.238,.124));
      else if(id==='zercher_squat')bar15(joint15('lEl').lerp(joint15('rEl'),.5).add(v15(0,.03,.008)));
      else if(id==='overhead_squat')bar15(mid);
      else if(id==='safety_bar_squat'){
        bar15(chest15(0,.225,-.115));
        for(const s of [-1,1]){
          const a=chest15(.21*s,.225,-.115),b=chest15(.21*s,.298,.095);
          rod15(a,b,.053,3);rod15(b,s===1?l:r,.024,0);
        }
      }else if(smith||id.startsWith('barbell')||id==='box_squat'||id==='pause_squat')bar15(chest15(0,.203,-.112),smith);
    }
    if(kind==='prone'){
      pad15(0,.855,.234,.327,.73,.089,.925);rod15(v15(0,0,.23),v15(0,.848,.23),.063,0);
      pad15(0,.037,.03,.581,.074,1.21);
      if(id.includes('tbar')){
        mine(mid,v15(0,.056,-.867));rod15(l,r,.021,0);
      }else{
        for(const [k,p] of [['l',l],['r',r]]){
          bell15(p,v15(1,0,0).transformDirection(M[k+'Wr'].matrixWorld).normalize(),.06).name=k+'YRaiseBell';
        }
      }
    }
    if(id==='machine_pullover')pulloverUnit(d,l,r);
    else if(id.endsWith('_chest_press_machine')){
      seat15(-.088);
      const upper=id.startsWith('incline');
      pad15(0,.053,-.31,1.18,.098,.14,0,0);
      pad15(0,1.251,-.184,.235,.16,.085,-.088);
      for(const [k,s] of SIDES){
        const {pivot:p,a}=pressArm176(id,d,joint15(k+'Sh'),s);
        const x=p.x,grip=s===1?l:r,tip=v15(x,grip.y,grip.z);
        const axle=(at,u,v,r,c)=>rod15(v15(x+u*s,at.y,at.z),v15(x+v*s,at.y,at.z),r,c);
        pad15(x,.05,.12,.122,.1,1.1,0,0);
        for(const z of [-.39,.62])pad15(x,.028,z,.152,.056,.17,0,3);
        const top=v15(x,p.y,-.34);
        pad15(x,p.y/2,-.34,.087,p.y,.09,0,0);
        rod15(top,p,.044,0);
        if(!upper)rod15(v15(x,p.y-.59,-.34),v15(x,p.y,.30),.032,0);
        rod15(p,tip,.034,0).name=k+' press arm';
        axle(p,-.052,.052,.074,3);axle(p,.052,.062,.056,2);axle(p,.062,.077,.026,1);
        axle(tip,-.28,.022,.015,1);
        rod15(grip.clone().add(v15(-.082,0,0)),grip.clone().add(v15(.082,0,0)),.02,3).name=k+' press handle';
        const t=a+(upper?.16:.71);
        const horn=v15(x,p.y-.54*Math.cos(t),p.z+.54*Math.sin(t));
        rod15(p,horn,.034,0);axle(horn,0,.194,.021,1);
        axle(horn,.038,.112,.151,3);axle(horn,.11,.12,.117,2);axle(horn,.12,.135,.051,1);
      }
      pad15(0,1.39,-.34,1.075,.081,.08,0,0);
    }
    else if(id==='machine_low_row'){
      pad15(0,.435,0,.38,.08,.44);
      pad15(0,.392,0,.35,.028,.41,0,0);
      pad15(0,.20,0,.10,.40,.10,0,0);
      pad15(0,.04,.30,.11,.08,1.02,0,0);
      pad15(0,.04,-.20,.74,.08,.11,0,0);
      pad15(0,.04,.74,1.06,.08,.12,0,0);
      pad15(0,.96,.185,.26,.30,.072,.08);
      pad15(0,.96,.225,.08,.23,.035,.08,0);
      rod15(v15(0,.06,.32),v15(0,.94,.22),.036,0);
      for(const s of [-1,1]){
        const x=s*.46,grip=s===1?l:r,tip=v15(s*.44,grip.y,grip.z);
        const p=v15(x,1.42,.72);
        pad15(x,.04,.28,.09,.08,.96,0,0);
        pad15(s*.18,.025,.50,.16,.05,.24,0,3);
        pad15(x,.79,.74,.078,1.52,.085,0,0);
        rod15(v15(s*.40,p.y,p.z),v15(s*.52,p.y,p.z),.074,3);
        rod15(v15(s*.52,p.y,p.z),v15(s*.535,p.y,p.z),.054,2);
        rod15(v15(s*.535,p.y,p.z),v15(s*.548,p.y,p.z),.022,1);
        rod15(p,tip,.032,0);
        rod15(tip,grip,.022,1);
        rod15(grip.clone().add(v15(0,-.095,0)),grip.clone().add(v15(0,.095,0)),.020,3);
        const ang=Math.atan2(p.y-tip.y,p.z-tip.z);
        const horn=v15(x,p.y-.28*Math.sin(ang-.55),p.z+.28*Math.cos(ang-.55));
        rod15(p,horn,.030,0);
        rod15(horn,horn.clone().add(v15(s*.17,0,0)),.021,1);
        rod15(horn.clone().add(v15(s*.038,0,0)),horn.clone().add(v15(s*.105,0,0)),.145,3);
        rod15(horn.clone().add(v15(s*.103,0,0)),horn.clone().add(v15(s*.113,0,0)),.112,2);
        rod15(horn.clone().add(v15(s*.113,0,0)),horn.clone().add(v15(s*.126,0,0)),.046,1);
      }
      pad15(0,1.53,.74,.96,.072,.085,0,0);
    }
    else if(kind==='machine'){
      const rear=id==='reverse_pec_deck';
      seat15(-.088);
      for(const s of [-1,1]){
        const grip=s===1?l:r,x=s*.506;
        const anchor=rear?v15(.15*s,1.61,.019):v15(x,.529,-.238);
        pad15(x,anchor.y/2,-.353,.069,anchor.y,.08,0,0);
        rod15(v15(x,anchor.y,-.353),anchor,.039,0);
        const tip=grip.clone().add(rear?v15(0,.164,0):v15(.132*s,0,0));
        rod15(anchor,tip,.029,0);rod15(tip,grip,.016,2);
        rod15(anchor,anchor.clone().add(v15(s*.041,0,0)),.065,2);
        pad15(x,.047,-.133,.13,.094,.84);
      }

      if(rear)pad15(0,.811,.118,.282,.36,.071);
      pad15(0,.044,-.38,1.12,.088,.13,0,0);
    }
    if(kind==='dip'){
      if(id==='weighted_chest_dip'){
        part15(1,3,0,root.position.y,root.position.z,.176,.077,.151);
        const hub=root.position.clone().add(v15(0,-.294,.15));
        rod15(hub.clone().add(v15(-.03,0,0)),hub.clone().add(v15(.03,0,0)),.124,2);
        for(const s of [-1,1])rod15(hub,root.position.clone().add(v15(.155*s,0,0)),.008);
      }else{
        const knee=joint15('lKnee');
        pad15(0,knee.y-.085,knee.z,.458,.093,.409);
        pad15(0,.82,-.542,.142,1.64,.096,0,0);
        rod15(v15(0,knee.y-.09,-.542),v15(0,knee.y-.09,knee.z),.048);
      }
    }
    if(kind==='stand'){
      if(id.includes('landmine'))mine(single?l:mid,v15(single?.187:0,.05,2.214));
      else if(id==='cable_overhead_triceps'){
        const join=mid.clone().add(v15(0,-.123,-.183));
        pulley15(0,.428,-.744,join,d);rod15(join,l,.017,3);rod15(join,r,.017,3);
      }else if(id==='cable_internal_rotation')pulley15(.898,1.054,.122,l,d);
      else for(const s of single?[1]:[-1,1])pulley15(s*.986,id.startsWith('low')?.113:1.243,-.387,s===1?l:r,d);
    }
    for(let i=count15;i<station15.children.length;i++)station15.children[i].visible=false;
  }

  for (const [id, clip] of Object.entries(ANIM)) clip.id = id;

  function configureMotion(A) {
    const id = A.id, frames = A._kf;
    const tempo = EXM[id]?.tempo.match(/^(\d+)-(\d+)-(\d+)-(\d+)$/);
    if (frames.length === 4 && tempo && id !== 'dead_bug') {
      const [, move, pause, back, rest] = tempo.map(Number);
      A.dur = move + pause + back + rest;
      frames[1].t = rest / A.dur;
      frames[2].t = (rest + move) / A.dur;
      frames[3].t = (rest + move + pause) / A.dur;
      frames[2].p.depth = frames[3].p.depth = 1;
    }
    if (A.prop==='pullupbar') {
      A.raise=id==='hanging_leg_raise' || id==='hanging_knee_raise';
      A.bar=id==='pullup' ? strictBar : {
        y:A.negative ? 2.12 : 2.22, z:strictBar.z, halfGrip:id==='chinup' ? .205 : A.neutral ? .22 : strictBar.halfGrip
      };
    }
    A.bench = ['bench_barbell','bench_decline','bench_db_flat','bench_db_incline'].includes(A.prop);
    A.contact = A.hand || A.foot || A.bench || A.prop === 'pullupbar' || ['goblet_squat','barbell_squat','dips','hip_thrust','reverse_lunge','deadlift','rdl','chest_press_machine','cable_crossover'].includes(id);
    if (A.bench || id === 'ohp' || A.bar) A.handAxis = 180;
    A.chestUnit=A.prop==='chest_press' || A.prop==='pec_deck';
     A.legUnit=A.prop==='leg_ext' || A.prop==='leg_curl';
     if(A.legUnit) { A.contact=true; A.view={th:58,ph:80}; }
    if (A.chestUnit) {
      A.contact=true;
      A.flat={lf:F,rf:F};
      A.view={th:A.prop==='pec_deck' ? -34 : 44, ph:81};
    }
    if (A.bench || id === 'hip_thrust') {
      A.ground = 'none';
      A.pins = ['ll','rl'];
      A.flat = {lf:F,rf:F};
    }
    if (id === 't_bar_row') { A.contact = true; A.handAxis = 0; }
    if (A.prop === 'leg_press') { A.contact = true; A.handAxis = 0; }
    if (id === 'squat') A.contact = true;
    if (A.prop === 'lat_pulldown' || A.prop === 'iliac_cable') {
      A.contact = true;
      A.pins = null;
      A.flat = {lf:F,rf:F};
      if (A.prop === 'lat_pulldown') A.handAxis = 180;
    }
    if (id.includes('squat')) A.kneeOut = 0.18;
    if (id === 'bulgarian_split') {
      A.pins = ['ll','rl'];
      A.flat.rf = [0, -0.1, -1];
    }
    if (id === 'reverse_lunge') {
      A.ground = 'init';
      A.pins = ['ll'];
    }
    if (id === 'pike_pushup' || id === 'knee_pushup' || id === 'cat_cow') {
      A.sup = id === 'pike_pushup' ? ['lToe','rToe'] : ['lKnee','rKnee'];
      A.anc = A.sup;
      A.pins = ['la','ra'];
      A.flat = {lh:HF,rh:HF};
    }
    if (id === 'incline_pushup') A.flat = {lh:HF,rh:HF};
    if (id === 'wall_pushup') { A.handAxis = 180; A.flare = 0.64; }
    if (id === 'pike_pushup') A.flare = 0.38;
    if (id === 'pushup' || id === 'incline_pushup' || id === 'knee_pushup') A.flare = 0.95;
    if(id==='db_rdl'){
      A.kneeOut=.08;
      for(const {p} of frames)hingePose(p,false);
    }
    if (id === 'deadlift' || id === 'rdl') {
      A.ground = 'init';
      A.pins = ['ll','rl'];
      A.floorPull = true;
      for (const {p} of frames) hingePose(p, id === 'deadlift');
      A.handAxis = 0;
      A.kneeOut = 0.08;
    }
    if (id === 'diamond_pushup') A.flare = 0.35;
    if (id === 'side_plank') A.sup = ['rElb','rAnkP','rHeel','rToe'];
    if (id === 'hip_thrust') A.anc = null;
    if (id === 'bridge') A.sup = ['scap','head'];
    if (id === 'superman') A.sup = ['abd','pelvis','head','lWrP','rWrP'];
    if (id === 'birddog' || id === 'dead_bug') {
      A.dur = 12;
      if (id === 'dead_bug') {
        const [start,left,center,right] = frames;
        frames.splice(0,4,start,{...left,t:3/12},{...left,t:4/12},center,{...right,t:9/12},{...right,t:10/12});
      } else {
        const times = [0,0,2/12,4/12,6/12,8/12,10/12];
        frames.forEach((frame,index) => { frame.t = times[index]; });
      }
    }
    if (['barbell_squat','squat','goblet_squat'].includes(id)) {
      for (const {p} of frames) {
        const depth = p.depth;
        p.rx = (id === 'goblet_squat' ? 19 : 27) * depth;
        p.sp = 5 * depth;
        p.nk = -13 * depth;
        p.py = -0.421 * depth;
      }
    }
    if(A.rig15){
      if(id==='machine_pullover'||id==='dumbbell_pullover')A.dur=4.6;
      if(id==='plyometric_pushup'){
        A.dur=2.6;
        frames[1].t=.08;frames[2].t=.53;frames[3].t=.57;
        frames[2].p.depth=frames[3].p.depth=1;
      }
      A.contact=true;A.pins=null;
      if(A.rig15==='push'){
        A.flat=palms;
        for(const {p} of frames){
          p.lA=p.rA=-7;
          if(id==='plyometric_pushup')p.rx-=6*(1-p.depth);
          p.py=.39-H0-.207*p.depth;
        }
        A.ground='frame';A.sup=['lToe','rToe'];A.anc=A.sup;
      }
      if(A.rig15==='dip')for(const {p} of frames){
        p.lK=p.rK=id==='machine_assisted_dip'?91:35;
        if(id==='machine_assisted_dip'){p.rx=4;p.pz=-.026}
      }
      if(id.startsWith('pause_')){frames[2].t=.36;frames[3].t=.64}
    }
    for (const {p} of frames) {
      const d = p.depth;
      if (A.bench) p.py = 0.566 - H0;
      if(A.legUnit){
         p.py=.55-H0;
         p.rx=-8; p.nk=8;
         p.lHx=p.rHx=-78;
         p.lHz=p.rHz=2;
       }
       if (A.chestUnit) {
         p.py=.55-H0;
        p.rx=A.prop==='pec_deck' ? -3 : -8;
        p.nk=-p.rx;
      }
      if (id === 'dips') { p.py = 1.18 - H0 - 0.236 * d; p.pz = -0.08; }
      if (id === 'diamond_pushup') { p.lSz = -15; p.rSz = 15; }
      if (id === 'side_plank') {
        Object.assign(p, {rz:73, rSz:-73, rE:-90, lSz:12, lE:-8, lHz:0, rHz:0});
      }
      if (id === 'bridge') { p.rx = -90 - 27 * d; p.nk = 42 * d; p.lSx = p.rSx = 3 + 26 * d; }
      if (id === 'hip_thrust') {
        p.py = 0.238 + 0.258 * d - H0;
        p.pz = -0.055 * (1 - d);
      }
      if (id === 'pike_pushup') {
        p.rx = 125 + 13 * d;
        p.lHx = p.rHx = 40 + 8 * d - p.rx;
        p.lSx = p.rSx = -158;
        p.lE = p.rE = -4;
        p.nk = 5;
      }
      if (id === 'knee_pushup') { p.rx = 58 + 22 * d; p.lSx = p.rSx = -58; }
      if (id === 'cat_cow') { A.flat.lf = A.flat.rf = BF; p.rx = 82 - p.sp * 0.625; p.lHx = p.rHx = -p.rx; p.lSx = p.rSx = -82; p.lE = p.rE = -14; p.lA = p.rA = 0; }
      if (id === 'climber') {
        const leg = p.lK > 90 ? 'l' : 'r';
        p[leg+'Hx'] = -129;
        p[leg+'A'] = -6;
      }
      if (id === 'reverse_lunge') { p.py = -0.35 * d; p.pz = -0.31 * d; }
      if (id === 'reverse_lunge') { p.rA = -40 * d; }
      if (id === 'barbell_row' || id === 'db_row') p.lHx = p.rHx = -72;
      if (A.prop === 'leg_press') Object.assign(p,{py:.5-H0,rx:-40,nk:4});
      if (id === 'lat_pulldown'||A.rig15==='pull') Object.assign(p,{py:.595-H0,rx:-8-6*d,nk:7});
      if (id === 'seated_cable_row') p.lHx = p.rHx = -87;
    }
  }
  const ALLM = ['lHeel', 'lToe', 'rHeel', 'rToe', 'lKnee', 'rKnee', 'lElb', 'rElb', 'lWrP', 'rWrP', 'pelvis', 'scap', 'head', 'abd'];
  function prep(A) {
    if (A._ok) return;
    A._kf = A.kf.map(([t, p, c]) => ({ t, p: { ...DEF, ...p }, c }));
    configureMotion(A);
    A._pins = null; A._anc = null; A._dy = 0;
    const h = helper(A);
    if (A.setup) A.setup(h, A);
    const P0 = A._kf[0].p;
    if (A.ground === 'init' && A.sup && !['deadlift','rdl','db_rdl'].includes(A.id)) { setFK(P0); flats(A); A._dy = -minY(A.sup); }
    pose(A, P0, false);
    if (A.anc) A._anc = avgXZ(A.anc);
    pose(A, P0, false);
    if (A.pins) { A._pins = {}; for (const k of A.pins) A._pins[k] = mk[LIMB[k].e].getWorldPosition(new T.Vector3()); }
    if (A.id === 'rdl' || A.id === 'db_rdl' || A.id === 'deadlift') {
      for (const [side, sign] of SIDES) A._pins[side+'l'].set(sign*0.16,0.076,0);
    }
    if (A.bench && !A.rig15) {
      for (const [side, sign] of SIDES) A._pins[side + 'l'].set(sign * 0.21, 0.076, 0.47);
    }
    if (A.id === 'incline_bicep_curl') {
      for (const [side,sign] of SIDES) A._pins[side+'l'].set(sign*0.177,0.076,0.53);
    }
    if (A.id === 'bulgarian_split') A._pins.rl.set(-0.14, 0.51, -0.68);
    if (A.id === 'hip_thrust') {
      for (const [side, sign] of SIDES) A._pins[side + 'l'].set(sign * 0.135, 0.076, 0.428);
    }
    if (A.post) A.post(h, A);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < 16; i++) {
      pose(A, sample(A, i / 16), true);
      for (const n of ALLM) {
        const m = mk[n]; m.getWorldPosition(tv); const r = m.userData.r;
        x0 = Math.min(x0, tv.x - r); x1 = Math.max(x1, tv.x + r);
        y0 = Math.min(y0, tv.y - r); y1 = Math.max(y1, tv.y + r);
        z0 = Math.min(z0, tv.z - r); z1 = Math.max(z1, tv.z + r);
      }
    }
    if(A.legUnit){ x0=-.84;x1=.58;y0=0;y1=1.49;z0=-.64;z1=1.08; }
     if (A.chestUnit) {
       x0=A.prop==='pec_deck' ? -.88 : -.84; x1=A.prop==='pec_deck' ? .88 : .6;
      y0=0; y1=A.prop==='pec_deck' ? 1.81 : 1.54; z0=-.665; z1=.72;
    }
    if (A.prop === 'landmine') { z0 = -1.30; z1 = 0.85; }
    if (A.bar) { y0=0; y1=A.bar.y+.265; x0=-.72; x1=.72; z0=-.32; z1=A.raise ? 1.15 : A.negative ? .85 : .57; }
    if (A.prop === 'leg_press') { y0=0; y1=1.54; z0=-.83; z1=1.12; x0=-.7; x1=.7; }
    if (A.prop === 'lat_pulldown' || A.prop === 'iliac_cable') {
      y0=0; y1=2.14; z0=-.38; z1=1; x0=-.56; x1=.56;
    }
    if (A.prop === 'cable_crossover') {
      x0=Math.min(x0,-1.16); x1=Math.max(x1,1.16); y0=0; y1=Math.max(y1,2.12); z0=Math.min(z0,-.26);
    }
    if(A.rig15){
      const steel=/smith|barbell|pause_|larsen|reverse_grip|front_squat|box_squat|overhead_squat|safety_bar|zercher/.test(A.id);
      if(steel||A.id.includes('cable')){x0=-1.05;x1=1.05}
      if(A.id.includes('cable')||A.id.includes('smith'))y1=Math.max(y1,2.05);
      if(A.id.includes('landmine')){if(A.id.includes('hack'))z0=-1.65;else z1=2.24;}
      if(A.rig15==='machine'){z0=-.46;x0=-.72;x1=.72;y1=Math.max(y1,1.66)}
      if(A.id==='machine_low_row'){z0=-.32;z1=1.24;y1=1.74;x0=-.86;x1=.86}
      if(A.id==='vertical_hack_squat')y1=2;
      if(A.id.endsWith('_chest_press_machine')){z1=A.id.startsWith('decline')?1.14:.81;y1=1.97;x0=-.78;x1=.78}
      if(A.id==='machine_pullover'){z0=-.68;z1=.68;y1=1.69}
      if(A.id==='dumbbell_pullover'){z0=-1.19;z1=.78;y1=1.32}
      y0=0;
    }
    if (A.prop === 'incline_curl') z0 = -0.76;
    A._b = { cx: (x0 + x1) / 2, cy: Math.max(0.45, (Math.max(0, y0) + y1) / 2), cz: (z0 + z1) / 2, dx: x1 - x0, dy: Math.max(0.9, y1 - Math.max(0, y0)), dz: z1 - z0 };
    A._ok = true;
  }

  // Keep equipment, joints and contact points unchanged across styles.
  // Keep the original clothing and body meshes for the four alternate styles.
  for (const joint of [root,spn,ch,M.lHip,M.rHip,M.lKnee,M.rKnee,M.lSh,M.rSh,M.lEl,M.rEl]) {
    for (const child of joint.children) if (child.isMesh) apparel.push(child);
  }
  for (const child of nk.children) {
    if (child.material === hairMat || child.material === lipMat) apparel.push(child);
  }
  const surface = window.createDKAnatomy(T,M,mm,fibres,coarse);
  const mkLook = (color, roughness, metalness, envMapIntensity, clearcoat) => ({ color, roughness, metalness, envMapIntensity, clearcoat });
  const clayPropLight = mkLook(0x686c6f, .66, .08, .22, 0);
  const clayPropMid   = mkLook(0x4d5155, .74, .04, .18, 0);
  const clayPropDark  = mkLook(0x3a3e42, .78, .04, .16, 0);
  const clayPropPad   = mkLook(0x303438, .86, 0,   .12, 0);
  const equipMats = [
    [chromeMat, clayPropLight], [knurlMat, clayPropLight], [trimGoldMat, clayPropLight], [steelCap, clayPropLight], [palette15[1], clayPropLight],
    [steelDarkMat, clayPropMid], [steelMidMat, clayPropMid], [palette15[0], clayPropMid],
    [plateMat, clayPropDark], [plateRingMat, clayPropDark], [cableWireMat, clayPropDark], [palette15[2], clayPropDark], [aqua, clayPropDark],
    [padMat, clayPropPad], [leatherMat, clayPropPad], [rubberMat, clayPropPad], [palette15[3], clayPropPad],
    [wallMat, mkLook(0x9fa39e, .88, 0, .14, 0)], [wallSlatMat, mkLook(0x858984, .88, 0, .14, 0)]
  ].map(([m, clay]) => [m, mkLook(m.color.getHex(), m.roughness, m.metalness, m.envMapIntensity ?? 1, m.clearcoat), clay]);
  function applyEquipmentLook(studio) {
    for (const [m, orig, clay] of equipMats) {
      const look = studio ? clay : orig;
      m.color.setHex(look.color);
      m.roughness = look.roughness;
      m.metalness = look.metalness;
      m.envMapIntensity = look.envMapIntensity;
      if (typeof m.clearcoat === 'number' && typeof look.clearcoat === 'number') m.clearcoat = look.clearcoat;
    }
    stations.setClay(studio);
  }
  function styleScene() {
    const studio = curSkin === 'anatomy';
    stage.dataset.skin = curSkin;
    for (const mesh of apparel) mesh.visible = !studio;
    for (const mesh of anatomy) mesh.visible = studio;
    surface.show(studio);
    applyEquipmentLook(studio);
    bodyMat.clearcoat = studio ? 0 : 0.07;
    bodyMat.envMapIntensity = studio ? 0.22 : 0.48;
    suitMat.roughness = studio ? 0.78 : 0.62;
    suitMat.metalness = studio ? 0 : 0.12;
    suitMat.envMapIntensity = studio ? 0.22 : 0.8;
    sockMat.color.setHex(studio ? 0x565a5e : 0xe6e9e4);
    sockMat.roughness = studio ? 0.78 : 0.84;
    sockMat.metalness = 0;
    floor.material = studio ? shadowFloor : floorM;
    grid.visible = ring1.visible = ring2.visible = !studio;
    updateMat();
    scene.environment = studio ? clayEnv : darkEnv;
    sky.color.setHex(studio ? 0xdce0dd : 0xf6f9ff);
    sky.groundColor.setHex(studio ? 0x3b3e42 : 0x141414);
    sky.intensity = studio ? 0.42 : 0.38;
    key.color.setHex(studio ? 0xfffdf8 : 0xffffff);
    key.intensity = studio ? 1.05 : 1.35;
    key.shadow.radius = studio ? 5 : 1;
    fill.color.setHex(studio ? 0xe6e9ec : 0xffffff);
    fill.intensity = studio ? 0.22 : 0.26;
    rimL.color.setHex(studio ? 0xf4f6f8 : 0xffffff);
    rimL.intensity = studio ? 0.42 : 1.52;
    rimR.color.setHex(studio ? 0xf2f0ec : 0xffeef1);
    rimR.intensity = studio ? 0.30 : 1.12;
    ren.shadowMap.type = studio ? T.PCFShadowMap : T.PCFSoftShadowMap;
    ren.toneMappingExposure = studio ? 0.62 : 0.63;
    shadowFloor.color.setHex(studio ? 0x22252a : 0x010205);
    shadowFloor.opacity = studio ? 0.16 : 0.32;
    smudge.opacity = studio ? 0.14 : 1.0;
    theme();
  }
  function updateMat() {
    matM.visible = curSkin !== 'anatomy' && ['mat','incline_bench'].includes(A?.prop);
  }
  const jerseyZones = new Set(['abs','obliques','chest','lowback','back']);
  const SKINS = {
    anatomy: { body:0x565a5e,bodyRough:.78,bodyMetal:0,restMus:0x565a5e,joint:0x45494d,suit:0x565a5e },
    athlete: { body:0xbb7957,bodyRough:0.68,bodyMetal:0,restMus:0xbb7957,joint:0x995940,suit:0x141414 },
    porcelain: { body: 0xd6dce4, bodyRough: 0.42, bodyMetal: 0.08, restMus: 0xc7d0dc, joint: 0x8a8a8a, suit: 0x161616 },
    bronze:    { body: 0xc99c58, bodyRough: 0.34, bodyMetal: 0.58, restMus: 0xb98b48, joint: 0x7a5b2b, suit: 0x111f1b },
    carbon:    { body: 0x2a3140, bodyRough: 0.46, bodyMetal: 0.36, restMus: 0x353e52, joint: 0x64748b, suit: 0x0f1219 }
  };
  let curSkin = 'anatomy';
  let A = null, cur = null, hl = true, hoverMuscle = null, focusMuscle = null;
  function paint() {
    invalidate();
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
        m.color.setHex(curSkin === 'anatomy' ? 0xf02418 : 0xffffff);
        m.emissive.setHex(curSkin === 'anatomy' ? 0x260402 : 0x555555);
        m.userData.r = 3;
      } else if (focusMuscle === k) {
        m.color.setHex(curSkin === 'anatomy' ? 0xf02418 : 0xffffff);
        m.emissive.setHex(curSkin === 'anatomy' ? 0x260402 : 0x666666);
        m.userData.r = 3;
      } else {
        const r = hl && e ? (e.pri.includes(k) ? 2 : e.sec.includes(k) ? 1 : 0) : 0;
        if (curSkin === 'anatomy') {
          m.color.setHex(r === 2 ? 0xd61912 : r === 1 ? 0xb84238 : sk.restMus);
          m.emissive.setHex(r === 2 ? 0x220302 : 0);
          m.roughness = .78;
          m.metalness = 0;
          m.envMapIntensity = .22;
          m.userData.r = r;
          continue;
        }
        const plain = jerseyZones.has(k) ? 0x1a1a1a : k === 'glutes' ? 0x222222 : sk.restMus;
        const highlight = r === 2 ? 0xe84d2a : 0xd98a94;
        m.color.setHex(k === 'glutes' ? 0x2a2a2a : r ? highlight : plain);
        m.emissive.setHex(r === 2 ? 0xb82008 : r === 1 ? 0x3a0a10 : 0);
        m.roughness = r ? 0.36 : sk.bodyRough;
        m.metalness = r ? 0.14 : sk.bodyMetal;
        if (!r && jerseyZones.has(k)) {
          m.envMapIntensity = 0.32;
          m.roughness = 0.82;
          m.metalness = 0;
        } else m.envMapIntensity = 0.45;
        if (k === 'glutes') m.emissive.setHex(0);
        m.userData.r = r;
      }
    }
    if (curSkin === 'anatomy') surface.paint();
  }

  const cam = { th: 50, ph: 80, r: 4, gth: 50, gph: 80, gr: 4, zf: 1, tx: 0, ty: 0.9, tz: 0, gtx: 0, gty: 0.9, gtz: 0 };
  function frameCam(snap) {
    const b = A._b, w = stage.clientWidth || 1, h = (cv.clientHeight || stage.clientHeight) || 1, asp = w / h;
    const pr = A.prop || 'none';
    const big = ['cable_crossover', 'leg_press', 'lat_pulldown', 'seated_row', 'barbell_rack', 'chest_press', 'pec_deck', 'leg_ext', 'leg_curl', 'pullupbar'].includes(pr);
    const horizontal = b.dz > b.dy;
    const floorPose = curSkin === 'anatomy' && horizontal && pr === 'mat';
    const pad = floorPose ? 1.06 : pr === 'landmine' ? 1.055 : big || horizontal ? 1.30 : 1.13;
    const height = floorPose && cam.gph < 45 ? b.dz * .57 : b.dy * 0.52 + (horizontal ? 0.10 : 0);
    const half = Math.max(height, Math.max(b.dx, b.dz) * 0.55 / asp) * pad;
    cam.gr = clamp(half / Math.tan(15.0 * R) + (big ? 0.65 : 0.45), 2.2, 8.8);
    if (A.chestUnit) {
      cam.gr=A.prop==='pec_deck' ? Math.max(4.33,3.76/asp) : Math.max(3.96,3.54/asp);
      if (asp<1) cam.gr*=1.08;
    }
    if(A.legUnit) cam.gr=Math.max(4.98,4.49/asp);
     if (A.chestUnit) cam.gr*=asp<1 ? 1.13 : 1.246;
     if (A.bar) cam.gr=A.bar.y/strictBar.y*Math.max(asp<1 ? 6.56 : 5.79,3.44/asp);
    if (pr === 'leg_press') {
      // Allow the full sled stroke, including the outside collars, in portrait.
      cam.gr = Math.max(cam.gph < 45 ? 5.26 : 4.33,4.74/asp);
    } else if (pr === 'lat_pulldown' || pr === 'iliac_cable') {
      cam.gr = Math.max(asp<1 ? 6.26 : 5.48,3.58/asp);
    }
    if (floorPose && cam.gph >= 45 && asp < 1.25) cam.gr *= .9;
    if(A.rig15){
      const width=Math.abs(Math.cos(cam.gth*R))*b.dx+Math.abs(Math.sin(cam.gth*R))*b.dz;
      const margin=cam.gph<40?Math.max(b.dz,b.dy):b.dy;
      cam.gr=Math.max(cam.gr*.95,Math.max(b.dx,b.dz)*2.17/asp,margin*2.3);
      if(A.id.includes('smith')||A.id.includes('cable'))cam.gr=Math.max(cam.gr,1.87*width/asp+.3);
    }
    if(A.id==='machine_pullover')cam.gr=Math.max(4.12,3.33/asp);
    if(A.id==='dumbbell_pullover')cam.gr=Math.max(cam.gph<45?4.1:3.35,4.01/asp);
    if(pr==='cable_pushdown')cam.gr=Math.max(5.2,4.2/asp);
    if(A.id==='bench_press')cam.gr=Math.max(4.16,4.64/asp);
    if(A.id==='pec_deck')cam.gr=Math.max(4.45,3.92/asp);
    if(A.id==='pullup')cam.gr=Math.max(5.62,3.88/asp);
    if(A.id==='squat')cam.gr=Math.max(4.13,2.39/asp);
    if (cam.detail) cam.gr=Math.max(.89,.78/asp);
     cam.gtx = b.cx; cam.gty = floorPose ? b.cy - .072 : A.chestUnit ? b.cy-.086 : b.cy; cam.gtz = b.cz;
    if(pr==='cable_pushdown'){cam.gtz=.48;cam.gty=1.04;}
    if (snap) { cam.r = cam.gr * cam.zf; cam.tx = b.cx; cam.ty = cam.gty; cam.tz = cam.gtz; }
  }
  // Straight handle geometry is shared only with lifts that put the shaft through the palms.
  function benchGrip(clip) {
    return clip.rig15==='bench' ? !clip.id.includes('cable') && clip.id!=='dumbbell_pullover'
      : clip.prop==='bench_barbell'||clip.prop==='bench_decline';
  }
  function setView(v) {
    if (!A) return;
    const d = A.view;
    const studioAngles = { machine_low_row:[128,74],decline_chest_press_machine:[19,80],incline_chest_press_machine:[24,79],decline_db_press:[55,68],incline_barbell_press:[62,71],bench_press:[41,61],pec_deck:[32,77], machine_pullover:[61,78],dumbbell_pullover:[68,66],squat: [34, 82], pushup: [56, 84],
      leg_press:[119,80], calf_press:[94,82], lat_pulldown:[141,83], iliac_lat_pulldown:[127,81] };
    if (A.bar && !A.raise && !A.negative) {
       studioAngles[cur]=cur==='chinup' ? [205,91] : A.neutral ? [149,86] : [158,91];
     }
     const preset = curSkin === 'anatomy' && studioAngles[cur];
    const detailButton=$('#vw [data-v="hands"]');
     const available=!!(benchGrip(A)||A.id.endsWith('_chest_press_machine')||A.id.endsWith("pullover") || A.bar || A.chestUnit || A.legUnit || A.prop==='lowBar' || dbMeshes.some(m=>m.visible));
     if(detailButton) detailButton.hidden=!available;
     cam.detail=v==='hands' && available;
     const gripView=A.id.endsWith('pullover')?[55,62]:A.bar || A.prop==='lowBar' ? [155,72] :
       A.id==='hammer_curl' || A.id==='db_row' || A.id==='lateral_raise' ? [A.id==='db_row'?-70:67,70] :
       A.id==='pec_deck' ? [37,72] : A.legUnit ? [73,69] : [14,68];
     const m = {hands:gripView, front: [0, 82], side: [90, 82], back: [180, 82], top: [d.th, 14] }[v] || preset || [d.th, d.ph];
    cam.gth = m[0]; cam.gph = m[1]; cam.zf = 1;
  }
  function camStep(dt) {
    const k = 1-Math.exp(-dt*6), d = ((cam.gth - cam.th) % 360 + 540) % 360 - 180;
    cam.th += d * k; cam.ph += (cam.gph - cam.ph) * k; cam.r += (cam.gr * cam.zf - cam.r) * k;
    cam.tx += (cam.gtx - cam.tx) * k; cam.ty += (cam.gty - cam.ty) * k; cam.tz += (cam.gtz - cam.tz) * k;
    const t = cam.th * R, p = cam.ph * R;
    camera.position.set(cam.tx + cam.r * Math.sin(p) * Math.sin(t), cam.ty + cam.r * Math.cos(p), cam.tz + cam.r * Math.sin(p) * Math.cos(t));
    camera.lookAt(cam.tx, cam.ty, cam.tz);
  }

  let LB = [], showLab = false, labelledEx = null, labelsShown = null;
  function buildLabels() {
    labelledEx = cur;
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
    const on = showLab && hl && !!EXM[cur] && (cv.clientHeight || stage.clientHeight) >= 320;
    if (on !== labelsShown) {
      labs.hidden = !on; lines.style.display = on ? '' : 'none';
      labelsShown = on;
    }
    if (!on) return;
    if (labelledEx !== cur) buildLabels();
    const w = stage.clientWidth, h = (cv.clientHeight || stage.clientHeight);
    M.chest.getWorldPosition(tv);
    const cd = tv.distanceTo(camera.position);
    tv.project(camera);
    const cx = (tv.x + 1) / 2 * w;
    const Ls = [], Rs = [];
    for (const o of LB) {
      let bd = 1e9;
      for (const m of o.ms) {
        // The renderer already updated all world matrices, including hidden anchors.
        tv.setFromMatrixPosition(m.matrixWorld);
        const d = tv.distanceToSquared(camera.position);
        if (d < bd) { bd = d; tv2.copy(tv); }
      }
      tv2.project(camera);
      o.x = (tv2.x + 1) / 2 * w; o.y = (1 - tv2.y) / 2 * h;
      o.far = bd > (cd + 0.04) ** 2; o.sd = o.x < cx ? -1 : 1;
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

  let dirty = true, frame = null;
  let clock = 0, loops = 0, playing = true, spd = 1, vis = true, suspended = false, last = 0, lastCue = null;
  function draw(dt) {
    const phase = clock % 1;
    pose(A, sample(A, phase), true);
    if (api.onProgress) api.onProgress(phase,A.dur);
    if (curSkin === 'anatomy') surface.update();
    const supporting = curSkin === 'anatomy' && A.flat?.lh === HF;
    for (const {wr,closed,palm,barGrip,machineGrip,pressGrip,fist,s,cradle} of hands) {
      pressGrip.visible=benchGrip(A) && !(A.id==='single_arm_db_bench_press' && s<0);
      if(pressGrip.visible && A.rig15){
        // The equipment is centred on palm15; wrist roll already includes reverse grip.
        pressGrip.position.set(0,-.054,0);
        pressGrip.rotation.set(0,/neutral|squeeze|fly/.test(A.id)?-s*Math.PI/2:0,0);
      }else if(pressGrip.visible){
        wr.getWorldPosition(tv);
        tv.y=barbell.position.y;tv.z=barbell.position.z;
        pressGrip.position.copy(wr.worldToLocal(tv));
        wr.getWorldQuaternion(pressGrip.quaternion).invert().multiply(tq.setFromAxisAngle(axisZ.set(1,0,0),Math.PI));
      }
      barGrip.visible=!!A.bar || A.prop==='lowBar';
      if (barGrip.visible)
        barGrip.rotation.y=A.id==='chinup' ? 0 : A.neutral ? s*Math.PI/2 : Math.PI;
      machineGrip.visible=!!(A.chestUnit || A.legUnit || A.prop==='cable_crossover' || A.id==='incline_db_y_raise' || A.id.endsWith('_chest_press_machine') || A.id==='machine_pullover');
      cradle.visible=A.id==='dumbbell_pullover';
       machineGrip.rotation.y=A.prop==='chest_press' ? Math.PI : 0;
      const free=!pressGrip.visible && !cradle.visible && !supporting && !barGrip.visible && !machineGrip.visible && !cup.visible && !(fist.visible && fist.parent.visible);
      for(const part of closed) part.visible=free;
      palm.visible = !!supporting;
      if (supporting) wr.getWorldQuaternion(palm.quaternion).invert();
    }
    if (A._cue !== lastCue) { lastCue = A._cue; cueEl.textContent = lastCue; }
    const pk = 0.27 + 0.12 * Math.sin(clock * Math.PI * 2 - Math.PI / 2);
    for (const k in mm) {
      const r = mm[k].userData.r;
      mm[k].emissiveIntensity = r === 3 ? 0.75 : r === 2 ? pk : r === 1 ? 0.28 : 0;
    }
    if(cam.detail) {
       // Track a real grip, including the single right-hand row, on every frame.
       const obj=A.id==='dumbbell_pullover'?hands[0].cradle:benchGrip(A)?hands.find(h=>h.pressGrip.visible).pressGrip:cup.visible ? cup : dbMeshes[1].visible && !dbMeshes[0].visible ? dbMeshes[1] :
         dbMeshes[0].visible ? dbMeshes[0] : hands[0].barGrip.visible ? hands[0].barGrip : hands[0].machineGrip;
       obj.getWorldPosition(tv);
       cam.gtx=tv.x; cam.gty=tv.y; cam.gtz=tv.z;
       if(!dt || cam.r<1.4) {cam.tx=tv.x;cam.ty=tv.y;cam.tz=tv.z;}
     }
     camStep(dt);
    if (pullupBar.visible) {
      // Cut away only the near upright when it would hide the arm in profile.
      for (const {s,parts} of barSides) {
        const occluded=!!A.bar && s*Math.sin(cam.th*R)>.933;
        for(const part of parts) part.visible=!occluded;
      }
    }
    contactShadows[0].position.set(A._b.cx,.001,A._b.cz);
    for(let i=1;i<=2;i++){
      const m=contactShadows[i],side=i===1?'l':'r';
      mk[side+'Heel'].getWorldPosition(m.position);
      mk[side+'Toe'].getWorldPosition(tv);m.position.lerp(tv,.5);
      m.visible=m.position.y<.095;m.position.y=.002;
    }
    ren.render(scene, camera);
    placeLabels();
  }
  // Keep a single pending frame. Hidden and settled scenes sleep until invalidated.
  function visible() { return !!A && vis && !suspended && !document.hidden; }
  function schedule() {
    if (!visible()) {
      if (frame != null) cancelAnimationFrame(frame);
      frame = null; last = 0;
    } else if (frame == null) {
      frame = requestAnimationFrame(loop);
    }
  }
  function invalidate() { dirty = true; schedule(); }
  function loop(t) {
    frame = null;
    if (!visible()) { last = 0; return; }
    if (!playing && !dirty && Math.abs(((cam.th-cam.gth)%360+540)%360-180) < 0.02 &&
        Math.abs(cam.ph-cam.gph) < 0.02 && Math.abs(cam.r-cam.gr*cam.zf) < 0.001 &&
        Math.abs(cam.tx-cam.gtx)+Math.abs(cam.ty-cam.gty)+Math.abs(cam.tz-cam.gtz) < 0.001) {
      last = 0;
      return;
    }
    const dt = Math.min(0.15, (t - (last || t)) / 1000); last = t;
    dirty = false;
    if (playing) {
      clock += dt * spd / A.dur;
      const l = Math.floor(clock * (A.alternating ? 2 : 1));
      if (l !== loops) { loops = l; if (api.onLoop) api.onLoop(); }
    }
    draw(dt);
    schedule();
  }
  function theme() {
    invalidate();
    const c = new T.Color(getComputedStyle(stage).backgroundColor);
    scene.background = c;
    if(curSkin==='anatomy'){
      // A single soft cyclorama texture, independent of orbit and viewport.
      if(!theme.backdrop){
        const bg=document.createElement('canvas');bg.width=bg.height=512;
        const ctx=bg.getContext('2d'),g=ctx.createRadialGradient(256,211,2,256,222,355);
        g.addColorStop(0,'#f6f7f3');g.addColorStop(.66,'#eff0ec');g.addColorStop(1,'#e5e7e1');
        ctx.fillStyle=g;ctx.fillRect(0,0,512,512);
        theme.backdrop=new T.CanvasTexture(bg);theme.backdrop.encoding=T.sRGBEncoding;
      }
      scene.background=theme.backdrop;
    }
    floorM.color.copy(c).multiplyScalar(0.36);
  }
  let stageWidth = 0, stageHeight = 0;
  function resize() {
    const w = stage.clientWidth, h = (cv.clientHeight || stage.clientHeight);
    if (!w || !h || (stageWidth === w && stageHeight === h)) return;
    stageWidth = w; stageHeight = h;
    invalidate();
    ren.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    lines.setAttribute('viewBox', `0 0 ${w} ${h}`);
    if (A) frameCam(false);
  }
  const dimensions=new ResizeObserver(resize); dimensions.observe(stage); dimensions.observe(cv);
  new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; invalidate(); }).observe(stage);
  document.addEventListener?.('visibilitychange', invalidate);
  styleScene();
  try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme); } catch (e) {}
  new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  const raycaster = new T.Raycaster();
  const ndc = new T.Vector2();
  function hitMuscle(clientX, clientY) {
    const rect = cv.getBoundingClientRect();
    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    if (curSkin === 'anatomy') return surface.hit(raycaster);
    const hits = raycaster.intersectObjects(hitMeshes, false);
    return hits.find(hit => hit.object.visible)?.object.userData.muscleKey || null;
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
        const rect = cv.getBoundingClientRect();
        tipEl.hidden = false;
        const text = `${MUS[mkKey]} · Bấm để gợi ý bài tập`;
        if (tipEl.textContent !== text) tipEl.textContent = text;
        tipEl.style.left = clamp(e.clientX - rect.left + 14, 12, rect.width - 210) + 'px';
        tipEl.style.top = clamp(e.clientY - rect.top - 36, 56, rect.height - 80) + 'px';
        cv.style.cursor = 'pointer';
      } else {
        if (tipEl) tipEl.hidden = true;
        cv.style.cursor = 'grab';
      }
      return;
    }
    invalidate();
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
    invalidate();
    pts.delete(e.pointerId);
    if (e.type === 'pointerup' && !dragged && downPos) {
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
    invalidate();
  }, { passive: false });
  cv.addEventListener('dblclick', () => { api.view('def'); api.onView && api.onView('def'); });

  const loopBand=cc(scene,aqua), bandEnd=new T.Vector3();
  const bands = [cc(scene,aqua),cc(scene,aqua)], discs = [cc(scene,aqua),cc(scene,aqua)];
  const platform = cp(scene,steelMidMat), tread = cp(scene,aqua);
  const grips = [-1,1].map(sign=>{
    const bar = cc(scene,rubberMat,Math.PI/2);
    bar.scale.set(.025,.39,.025);
    bar.position.set(sign*.22,2.22,strictBar.z);
    bar.name=sign===1 ? 'Left parallel grip' : 'Right parallel grip';
    return bar;
  });
  const rails = [-1,1].map(sign=>{
    const rail = cc(scene,steelMidMat);
    rail.scale.set(.025,1.58,.025);
    rail.position.set(sign*.19,.79,.43);
    return rail;
  });
  function accessories(clip) {
    loopBand.visible=!!clip.band;
    for (const item of bands) item.visible=!!clip.band;
    for (const item of discs) { item.visible=!!clip.slide; item.scale.set(.09,.014,.09); }
    for (const item of grips) item.visible=!!clip.neutral;
    for (const item of rails) item.visible=clip.prop==='rail';
    const h=clip.support || (clip.supportHands ? .28 : clip.negative ? .70 : clip.prop==='step' ? .25 : 0);
    platform.visible=tread.visible=!!h;
    if (!h) return;
    pose(clip,clip._kf[0].p,true);
    mk.lToe.getWorldPosition(tv);
    const z=clip.support?tv.z:clip.supportHands ? .81 : clip.negative ? .31 : .44;
    platform.scale.set(clip.negative ? .30 : .84,h-.015,.40);
    platform.position.set(clip.negative ? .38 : 0,(h-.015)/2,z);
    tread.scale.set(clip.negative ? .31 : .85,.015,.41);
    tread.position.set(platform.position.x,h-.0075,z);
  }
  api.setEx = (id, o = {}) => {
    current15=null;
    A = ANIM[id] || ANIM.stand;
    prep(A);
    cur = id;
    focusMuscle = null;
    paint();
    const b = A._b;
    const pr = A.prop || 'none';
    updateMat();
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
    landmine.visible = pr === 'landmine';
    for (const {mesh, radius} of bumperPlates) {
      const size = A.floorPull ? radius * pullPath.radius / 0.182 : radius;
      mesh.scale.x = mesh.scale.z = size;
    }
    hipPad.visible = pr === 'bench_hip';
    squatRack.visible = pr === 'barbell_rack';
    if (squatRack.visible) squatRack.position.set(b.cx, 0, b.cz);

    const hasDb = pr === 'incline_curl' || pr === 'dumbbells' || pr === 'bench_db_flat' || pr === 'bench_db_incline' || pr === 'bench_db';
    cup.visible=id==='goblet_squat' || id==='overhead_tricep_ext';
    const neutral=['db_rdl','db_front_raise','db_bent_row','farmer_march','alternating_hammer_curl','hammer_curl','lateral_raise','rear_delt_fly','db_row','overhead_tricep_ext'].includes(id);
    const pressAngle=id==='ohp' ? .35 : A.bench ? .45 : 0;
    dbMeshes.forEach((m, idx) => {
      const {s,fist}=hands[idx];
      m.visible=hasDb && !(idx===0 && (id==='db_row' || cup.visible));
      // Goblet squat supports one end plate with both hands.
      fist.visible=!cup.visible;
      m.position.set(0,-.054,0);
      m.rotation.set(0,neutral ? -s*Math.PI/2 : pressAngle ? s*(Math.PI-pressAngle) : 0,0);
    });

    accessories(A);
    pullupBar.visible = pr === 'pullupbar' || pr === 'lowBar';
    pullupBar.scale.y = pr==='lowBar' ? (A.hand[1]+strictBar.palm)/2.22 : A.bar ? A.bar.y/2.22 : 1;
    if (pullupBar.visible) {
      pullupBar.position.set(0,0,pr==='lowBar' ? A.hand[2] : A.bar.z+(A.neutral ? .17 : 0));
      for(const {grip,s} of barGrips) {
        grip.visible=!A.neutral;
        grip.position.x=s*(A.bar ? A.bar.halfGrip : A.hand[0]);
      }
    }

    dipBars.visible = pr === 'dipbars' || pr==='lowDip';
    dipBars.scale.y = pr==='lowDip' ? .27 : 1;
    if (dipBars.visible) dipBars.position.set(0, 0, 0);

    const curlBench = pr === 'incline_curl';
    gymBench.visible = curlBench || pr === 'bench_barbell' || pr === 'bench_decline' || pr === 'bench_db_flat' || pr === 'bench_db_incline' || pr === 'bench_db' || pr === 'bench_hip';
    if (gymBench.visible) {
      const across = pr === 'bench_hip';
      gymBench.rotation.y = across ? Math.PI / 2 : 0;
      gymBench.scale.y = across ? 0.85 : 1;
      gymBench.position.set(across ? 0.10 : 0, 0, across ? -0.586 : -0.12);
      bLadder.visible = curlBench || pr === 'bench_db_incline';
      if (curlBench) gymBench.position.z = -0.19;
      bLadder.scale.y = curlBench ? 0.45 : 0.36;
      bLadder.position.y = curlBench ? 0.557 : 0.48;
      bBackPivot.rotation.x = curlBench ? Math.PI/4 : pr === 'bench_db_incline' ? 0.52 : pr === 'bench_decline' ? -0.26 : 0;
      bDeclineLock.visible = pr === 'bench_decline';
      bRackGrp.visible = pr === 'bench_barbell' || pr === 'bench_decline';
    }

    stations.select(pr);
    cableTower.visible = pr === 'cable_pushdown' || pr === 'seated_row' || pr === 'cable';
    if (cableTower.visible) {
      cableTower.position.set(b.cx, 0, pr === 'seated_row' ? .38 : .42);
      rowSeatGrp.visible = pr === 'seated_row';
      cLowPulley.visible = pr === 'seated_row';
      cBar.scale.set(0.016, pr === 'seated_row' ? 0.26 : pr === 'cable_pushdown' ? 0.44 : 0.84, 0.016);
    }

    cableCrossover.visible = pr === 'cable_crossover';
    if (cableCrossover.visible) cableCrossover.position.set(0, 0, 0.02);


    floorGrp.position.set(b.cx, 0, b.cz);
    key.position.set(b.cx + 3.1, 4.1, b.cz + 2.1);
    key.target.position.set(b.cx, 0, b.cz);
    key.target.updateMatrixWorld();

    setView(o.view || 'def');
    frameCam(!!o.snap);
    if (o.snap) { cam.th = cam.gth; cam.ph = cam.gph; cam.r = cam.gr * cam.zf; }
    clock = o.t || 0; loops = Math.floor(clock * (A.alternating ? 2 : 1));
    station15.visible=!!A.rig15;
    current15=A;
    bRackGrp.scale.y=id==='incline_barbell_press'?1.22:1;
    if(A.rig15){barbell.visible=false;bRackGrp.visible=id==='incline_barbell_press';for(const m of dbMeshes)m.visible=false}
    if (visible()) draw(0);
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
  api.play = b => { playing = b; schedule(); };
  api.seek = fraction => {
    if (!A || !Number.isFinite(fraction)) return;
    clock = Math.floor(clock) + clamp(fraction,0,1-1e-7);
    loops = Math.floor(clock * (A.alternating ? 2 : 1));
    invalidate();
  };
  api.isPlaying = () => playing;
  api.suspend = b => { suspended = b; invalidate(); };
  api.speed = v => { spd = v; };
  api.view = v => { if (A) { setView(v); frameCam(false); invalidate(); } };
  api.zoom = f => { cam.zf = clamp(cam.zf * f, 0.35, 2.2); invalidate(); };
  api.labels = b => { showLab = b; paint(); };
  api.setSkin = name => {
    if (!Object.hasOwn(SKINS, name)) return;
    curSkin = name;
    styleScene();
    if (A) frameCam(false);
    paint();
  };
  api.getSkin = () => curSkin;
  // Project the same calibrated skeleton into the camera demo. No rendered frame is read back.
  api.motion = (id, front) => {
    const clip = ANIM[id];
    prep(clip);
    const bounds = clip._b;
    const angle = front ? Math.PI/2 : ({
      archer_pushup:41,prone_y_raise:32,prone_t_raise:40,band_assisted_pullup:35,
      negative_pullup:72,high_inverted_row:18
    }[id] || 0)*R;
    const sin=Math.sin(angle), cos=Math.cos(angle);
    const span = Math.max(bounds.dy + 0.28, (sin*bounds.dx+cos*bounds.dz) * 0.85 + 0.24);
    const points = new Array(33);
    const project = (i, joint) => {
      joint.getWorldPosition(tv);
      const pt = points[i] ||= {};
      pt.x = 0.5 + 0.75 * (sin*(tv.x-bounds.cx)+cos*(tv.z-bounds.cz)) / span;
      pt.y = 0.5 - (tv.y - bounds.cy) / span;
      pt.visibility = id === 'db_row' && i % 2 ? 0.8 : 1;
    };
    return seconds => {
      pose(clip, sample(clip, (seconds / clip.dur) % 1), true);
      project(0, mk.head);
      for (const [side, sign] of SIDES) {
        const i = sign === 1 ? 0 : 1;
        project(7+i, mk.head);
        project(11+i, M[side+'Sh']);
        project(13+i, M[side+'El']);
        project(15+i, M[side+'Wr']);
        project(23+i, M[side+'Hip']);
        project(25+i, M[side+'Knee']);
        project(27+i, M[side+'Ank']);
        project(29+i, mk[side+'Heel']);
        project(31+i, mk[side+'Toe']);
      }
      return points;
    };
  };
  api.cur = () => cur;
  api.resize = resize;
  api.mount = el => {
    el.appendChild(stage);
    (el.id === 'stageHome' ? el : stage).appendChild(cueEl);
    resize();
    if (A) frameCam(true);
    invalidate();
  };
  return api;
};

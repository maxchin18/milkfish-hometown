// 立體虱目魚 3D 摺紙教學：畫面完全由時間 t 決定（可以算成影片，也可以在網頁上拖拉、旋轉）。
import * as THREE from 'three';
import { P, ASM, PARTS, skin, eye as drawEye, clipHalf, grow } from './geom.js';

export const DURATION = 138;
export const STEPS = [   // no, 標題, 開始, 結束
  { no: '', title: '準備材料', a: 6, b: 14 },
  { no: '1', title: '魚身', a: 14, b: 31 },
  { no: '2', title: '魚頭', a: 31, b: 46 },
  { no: '3', title: '尾鰭', a: 46, b: 61 },
  { no: '4', title: '背鰭', a: 61, b: 74 },
  { no: '5', title: '小零件', a: 74, b: 84 },
  { no: '6', title: '組合', a: 84, b: 105 },
  { no: '7', title: '惜食標籤', a: 105, b: 117 },
  { no: '', title: '完成', a: 117, b: 131 },
];
export const CAPTIONS = [ // 開始, 結束, 編號, 標題, 說明
  [0, 6, '', '立體虱目魚', '摺一摺、剪一剪、貼一貼，做一尾家鄉的虱目魚'],
  [6, 14, '', '準備材料', 'A4 紙型一張、剪刀、口紅膠、泡棉膠'],
  [14, 17.4, '1', '魚身', '沿紅色虛線往後對摺，有圖的一面朝外'],
  [17.4, 24.6, '1', '魚身', '兩層一起，沿著黑線剪下來'],
  [24.6, 31, '1', '魚身', '打開一點，讓中間的摺線凸起來'],
  [31, 34.2, '2', '魚頭', '做法一樣：先往後對摺'],
  [34.2, 39.3, '2', '魚頭', '兩層一起，沿著黑線剪下來'],
  [39.3, 46, '2', '魚頭', '打開後，剪一個小缺口當嘴巴\n虱目魚的嘴巴小小的，沒有牙齒'],
  [46, 48.9, '3', '尾鰭', '一樣往後對摺'],
  [48.9, 54.5, '3', '尾鰭', '沿著黑線剪，尾巴又大又深叉'],
  [54.5, 61, '3', '尾鰭', '打開後，沿兩條藍色虛線各捏出一條凸起的稜線'],
  [61, 67.2, '4', '背鰭', '虱目魚的背鰭只有一片，剪下外形'],
  [67.2, 74, '4', '背鰭', '沿虛線一正一反摺成扇子，再拉開'],
  [74, 84, '5', '小零件', '腹鰭、臀鰭一樣摺成扇子；胸鰭沿虛線往上摺\n再剪下眼睛'],
  [84, 88.3, '6', '組合', '尾鰭的小方塊，貼在魚身後面'],
  [88.3, 94.3, '6', '組合', '背鰭貼在背上中間，腹鰭、臀鰭貼在肚子這一側'],
  [94.3, 97.8, '6', '組合', '魚頭蓋在魚身最前面，中線對齊'],
  [97.8, 105, '6', '組合', '最後貼上胸鰭和大大的眼睛'],
  [105, 117, '7', '惜食標籤', '想一想：每個部位可以做成什麼料理？\n寫在標籤上，貼到魚的旁邊'],
  [117, 124, '', '完成', '背面貼泡棉膠墊高，貼到魚塭底卡上\n寫下長輩的故事和你的惜食約定'],
  [124, 131, '', '一魚一約定', '全班的虱目魚游在一起，就是我們的家鄉味魚塭'],
  [131, 138, '', '全魚不浪費，家鄉味傳下去', '虱目家鄉味｜臺南市安南區土城國民小學'],
];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const E = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const S = (t, a, b) => E((t - a) / (b - a));
const back = x => { x = clamp(x); const c = 1.4; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const PPC = 90, RID = 0.56;                       // 貼圖每公分像素；稜線打開後每側傾斜角（弧度）

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function texOf(key, opt) {
  const [x0, y0, x1, y1] = P[key].rect; const c = canvas(Math.round((x1 - x0) * PPC), Math.round((y1 - y0) * PPC)), g = c.getContext('2d');
  g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, c.width, c.height);
  g.scale(PPC, -PPC); g.translate(-x0, -y1); skin(g, key, opt);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// 一片紙：多個平面小片，各自套變形函式
class Paper {
  constructor(key, polys, tex, texBack) {
    this.key = key; const [x0, y0, x1, y1] = P[key].rect; this.src = []; const pos = [], uv = [], idx = [];
    polys.forEach(({ pts, id, hole }) => {
      const v = pts.map(p => new THREE.Vector2(p[0], p[1])); let holes = [];
      if (THREE.ShapeUtils.isClockWise(v)) v.reverse();
      if (hole) { const h = hole.map(p => new THREE.Vector2(p[0], p[1])); if (!THREE.ShapeUtils.isClockWise(h)) h.reverse(); holes = [h]; }
      const f = THREE.ShapeUtils.triangulateShape(v, holes), all = v.concat(...holes), base = this.src.length;
      all.forEach(p => { this.src.push([p.x, p.y, id]); pos.push(p.x, p.y, 0); uv.push((p.x - x0) / (x1 - x0), (p.y - y0) / (y1 - y0)); });
      f.forEach(q => idx.push(base + q[0], base + q[1], base + q[2]));
    });
    const g = this.geo = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    g.computeVertexNormals();
    const mk = (m, side) => new THREE.MeshStandardMaterial({ map: m, side, roughness: 0.82, metalness: 0, transparent: true, color: 0xffffff });
    this.mats = [mk(tex, THREE.FrontSide), new THREE.MeshStandardMaterial({ side: THREE.BackSide, color: 0xe9eef0, roughness: 0.9, transparent: true })];
    this.obj = new THREE.Group();
    this.meshes = this.mats.map(m => { const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; this.obj.add(q); return q; });
    this.meshes[0].material.shadowSide = THREE.DoubleSide;
  }
  bend(f) { const a = this.geo.attributes.position; this.src.forEach((s, i) => { const p = f(s[0], s[1], s[2]); a.setXYZ(i, p[0], p[1], p[2]); }); a.needsUpdate = true; this.geo.computeVertexNormals(); }
  show(on, alpha = 1) { this.obj.visible = on && alpha > 0.01; this.mats.forEach(m => m.opacity = alpha); this.meshes.forEach(m => m.castShadow = alpha > 0.5); }
}
const foldF = (H, au, al, lift = 0) => (x, y) => { const a = y >= 0 ? au : al, v = Math.abs(y); return [x, y * Math.cos(a), lift + H - v * Math.sin(a)]; };
const rectPoly = r => [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]];
const halves = (poly, id = 0) => [{ pts: clipHalf(poly, 0, 1, 0), id }, { pts: clipHalf(poly, 0, -1, 0), id: id + 1 }];

export class FishScene {
  constructor(cv, w, h, { shadow = 2048, assets = '' } = {}) {
    const r = this.r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NoToneMapping;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(26, w / h, 1, 300);
    this.orbit = { yaw: 0, pitch: 0, zoom: 1 };
    const sc = this.scene; sc.add(new THREE.HemisphereLight(0xffffff, 0xf2f7f8, 1.8)); const fill = new THREE.DirectionalLight(0xffffff, 0.85); fill.position.set(5, -22, 20); sc.add(fill);
    const L = this.sun = new THREE.DirectionalLight(0xfff6e6, 1.95); L.position.set(-14, 17, 30); L.castShadow = true;
    L.shadow.mapSize.set(shadow, shadow); Object.assign(L.shadow.camera, { left: -26, right: 26, top: 20, bottom: -20, near: 5, far: 80 }); L.shadow.radius = 7; L.shadow.blurSamples = 16; L.shadow.bias = -0.0006; L.shadow.normalBias = 0.03; sc.add(L);
    this.floor(); this.build(); this.resize(w, h); this.assets = assets; this.tags = [];
  }
  resize(w, h) { this.w = w; this.h = h; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  floor() {
    const c = canvas(1024, 640), g = c.getContext('2d'); const q = g.createRadialGradient(470, 260, 40, 512, 320, 720);
    q.addColorStop(0, '#78bccb'); q.addColorStop(0.55, '#5aa6ba'); q.addColorStop(1, '#3f8ba4'); g.fillStyle = q; g.fillRect(0, 0, 1024, 640);
    let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 5200; i++) { g.fillStyle = R() > 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(10,60,80,.03)'; g.fillRect(R() * 1024, R() * 640, 1 + R() * 3, 1 + R() * 2); }
    g.strokeStyle = 'rgba(255,255,255,.10)'; g.lineWidth = 2.2;           // 淡淡水波
    for (let i = 0; i < 26; i++) { const x = R() * 1024, y = R() * 640, l = 30 + R() * 90; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 4, y - 7, x + l / 2, y); g.quadraticCurveTo(x + l * 0.75, y + 7, x + l, y); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(130, 82), new THREE.MeshStandardMaterial({ map: t, roughness: 1 })); m.receiveShadow = true; this.scene.add(m);
  }
  build() {
    const sc = this.scene, W = this.W = {};
    for (const k of ['body', 'head', 'tail', 'dorsal', 'pelvic', 'anal', 'pectoral']) {
      const printed = texOf(k, { lines: true, folds: true }), clean = texOf(k, { lines: false, folds: false }), p = P[k], o = W[k] = {};
      const rp = rectPoly(p.rect);
      if (p.kind === 'fold') {
        o.sheet = new Paper(k, halves(rp), printed);
        const top = clipHalf(rp, 0, 1, 0);
        o.scrap = new Paper(k, [{ pts: [[p.rect[0], 0], ...p.half, [p.rect[2], 0], [p.rect[2], p.rect[3]], [p.rect[0], p.rect[3]]], id: 0 }], printed);
      } else { o.sheet = new Paper(k, [{ pts: rp, id: 0 }], printed); o.scrap = new Paper(k, [{ pts: rp, id: 0, hole: p.outline }], printed); }
      let polys;
      if (k === 'tail') {
        const [a, b] = p.ridge, nx = -(b[1] - a[1]), ny = b[0] - a[0], c0 = nx * a[0] + ny * a[1]; polys = [];
        halves(p.outline).forEach(({ pts, id }) => { const s = id ? -1 : 1; polys.push({ pts: clipHalf(pts, nx, ny * s, c0), id: id * 2 }, { pts: clipHalf(pts, -nx, -ny * s, -c0), id: id * 2 + 1 }); });
      } else if (p.kind === 'fold') polys = halves(p.outline);
      else if (p.kind === 'pleat') polys = [...Array(p.pleats)].map((_, i) => ({ pts: clipHalf(clipHalf(p.outline, 1, 0, p.x0 + i * p.w), -1, 0, -(p.x0 + (i + 1) * p.w)), id: i }));
      else polys = [{ pts: clipHalf(p.outline, -1, 0, -p.foldX), id: 0 }, { pts: clipHalf(p.outline, 1, 0, p.foldX), id: 1 }];
      if (k === 'head') {                         // 剪嘴巴前後兩種外形
        const [a, b, c] = p.mouth; const lo = halves(p.outline)[1].pts, tri = [[7, -0.16], b, [7, -1.32]];
        o.notch = new Paper(k, [{ pts: [[6.27, -0.33], b, [5.98, -0.72], [6.14, -0.52]], id: 1 }], clean);
        const cut = lo.filter(q => !(q[1] < -0.3 && q[1] > -0.76 && q[0] > 5.8)); let i = cut.findIndex(q => q[1] >= -0.76 && q[0] > 5.5 && q[1] < 0);
        // 在缺口位置插入三角形頂點
        const ring = []; let done = false; const src = lo; const n = src.length;
        const start = src.findIndex(q => Math.abs(q[1]) < 1e-6 && q[0] > 6); // 吻端
        for (let j = 0; j < n; j++) { const q = src[(start + j) % n]; const inside = q[1] < -0.3 && q[1] > -0.76 && q[0] > 5.7; if (!inside) ring.push(q); else if (!done) { ring.push([6.27, -0.33], b, [5.98, -0.72]); done = true; } }
        o.mouthed = new Paper(k, [halves(p.outline)[0], { pts: ring, id: 1 }], clean);
        sc.add(o.notch.obj, o.mouthed.obj);
      }
      o.piece = new Paper(k, polys, clean);
      sc.add(o.sheet.obj, o.scrap.obj, o.piece.obj);
    }
    // 眼睛
    const ec = canvas(256, 256), eg = ec.getContext('2d'); eg.scale(128 / 0.7, -128 / 0.7); eg.translate(0.7, -0.7); drawEye(eg, 0, 0); const et = new THREE.CanvasTexture(ec); et.colorSpace = THREE.SRGBColorSpace;
    const em = new THREE.Mesh(new THREE.CylinderGeometry(P.eye.r, P.eye.r, 0.05, 48).rotateX(Math.PI / 2), [new THREE.MeshStandardMaterial({ color: 0xd9cfa6 }), null, null]);
    const face = new THREE.Mesh(new THREE.CircleGeometry(P.eye.r, 48), new THREE.MeshStandardMaterial({ map: et, roughness: 0.35 })); face.position.z = 0.03; const eu = face.geometry.attributes.uv; for (let i = 0; i < eu.count; i++) eu.setXY(i, 0.5 + (eu.getX(i) - 0.5) * P.eye.r / 0.7, 0.5 + (eu.getY(i) - 0.5) * P.eye.r / 0.7);
    this.eye = new THREE.Group(); const rim = new THREE.Mesh(new THREE.CylinderGeometry(P.eye.r, P.eye.r, 0.05, 48).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xd9cfa6 })); rim.castShadow = true; this.eye.add(rim, face); sc.add(this.eye);
    // 剪刀
    this.sciss = new THREE.Group(); const blade = s => { const g = new THREE.Group(); const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(3.3, 0.02); sh.lineTo(0.2, 0.34); sh.lineTo(-1.3, 0.2); sh.lineTo(-1.3, -0.1); sh.closePath();
      const b = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0xdfe6ea, roughness: 0.35, metalness: 0.35 })); b.position.x = -0.9; b.castShadow = true;
      const h = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.17, 12, 32), new THREE.MeshStandardMaterial({ color: 0xef7d3a, roughness: 0.55 })); h.scale.set(1.25, 0.85, 1); h.position.set(-2.85, 0.1, 0.05); h.castShadow = true; g.add(b, h); g.scale.y = s; return g; };
    this.bl = [blade(1), blade(-1)]; this.sciss.add(...this.bl); sc.add(this.sciss);
    // 剪線（紅色進度線）
    this.red = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xe0452f, side: THREE.DoubleSide })); this.red.frustumCulled = false; sc.add(this.red);
    // 材料頁：整張紙型
    this.sheetTex = this.templateTex(); this.sheet = new THREE.Mesh(new THREE.PlaneGeometry(29.7, 21), new THREE.MeshStandardMaterial({ map: this.sheetTex, roughness: 0.9, transparent: true })); this.sheet.castShadow = this.sheet.receiveShadow = true; sc.add(this.sheet);
    this.glue = new THREE.Group(); const gb = new THREE.Mesh(new THREE.CapsuleGeometry(0.95, 4.6, 8, 24), new THREE.MeshStandardMaterial({ color: 0xf6f3ea, roughness: 0.5 })), gc = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 2, 28), new THREE.MeshStandardMaterial({ color: 0x3f8fb5, roughness: 0.5 })); gc.position.y = 2.4; gb.castShadow = gc.castShadow = true; this.glue.add(gb, gc); this.glue.position.z = 1; sc.add(this.glue);
    this.pads = new THREE.Group(); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 0.45), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 })); m.position.set((i % 2) * 1.9, -(i >> 1) * 1.9, 0.25); m.castShadow = true; this.pads.add(m); } sc.add(this.pads);
    this.fish = new THREE.Group(); sc.add(this.fish);
    this.cards = []; this.school = [];
  }
  templateTex() {
    const K = 60, c = canvas(29.7 * K, 21 * K), g = c.getContext('2d'); g.fillStyle = '#fdfcf8'; g.fillRect(0, 0, c.width, c.height); g.scale(K, K);
    const put = (key, X, Y, rot) => { const [x0, y0, x1, y1] = P[key].rect; g.save(); if (rot) { g.translate(X - y0, Y + x1); g.rotate(-Math.PI / 2); g.scale(1, -1); } else { g.translate(X - x0, Y + y1); g.scale(1, -1); } g.strokeStyle = '#16323f'; g.lineWidth = 0.05; g.strokeRect(x0, y0, x1 - x0, y1 - y0); skin(g, key, {}); g.restore(); };
    put('body', 0.9, 1.9); put('head', 18.4, 1.9); put('tail', 0.9, 10.35, true); put('dorsal', 12.4, 10.35); put('pelvic', 17.1, 10.35); put('anal', 19.7, 10.35); put('pectoral', 17.1, 14.1);
    g.save(); g.translate(23.4, 11.4); g.scale(1, -1); drawEye(g, 0, 0); g.restore();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  async loadCard(url) {
    const im = await new THREE.ImageLoader().loadAsync(url); const mk = (pw, ph, draw) => { const c = canvas(pw, ph), g = c.getContext('2d'); draw(g, c); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
    const cover = (g, c) => { const k = Math.max(c.width / im.width, c.height / im.height); g.drawImage(im, (c.width - im.width * k) / 2, (c.height - im.height * k) / 2, im.width * k, im.height * k); };
    const t1 = mk(1782, 1260, (g, c) => { cover(g, c); cardText(g, c.width / 29.7); });
    this.card = new THREE.Mesh(new THREE.PlaneGeometry(29.7, 21), new THREE.MeshStandardMaterial({ map: t1, roughness: 0.95, transparent: true })); this.card.castShadow = this.card.receiveShadow = true; this.scene.add(this.card);
    const t2 = mk(2048, 1100, (g, c) => { const h = im.width * c.height / c.width; g.drawImage(im, 0, 0, im.width, h, 0, 0, c.width, c.height); }); this.wall = new THREE.Mesh(new THREE.PlaneGeometry(52, 27.9), new THREE.MeshStandardMaterial({ map: t2, roughness: 1, transparent: true })); this.wall.receiveShadow = true; this.scene.add(this.wall);
  }
  redLine(pts, k, z) {                            // 沿 pts 畫到比例 k，回傳目前位置與方向
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const D = L[L.length - 1] * k, v = []; let p = pts[0], d = [1, 0];
    const w = 0.055; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b0 = pts[i], seg = L[i] - L[i - 1]; if (seg < 1e-6) continue; const m = Math.min(1, (D - L[i - 1]) / seg); if (m <= 0) break; const b = [a[0] + (b0[0] - a[0]) * m, a[1] + (b0[1] - a[1]) * m], dx = (b0[0] - a[0]) / seg, dy = (b0[1] - a[1]) / seg; v.push(a[0] - dy * w, a[1] + dx * w, z, a[0] + dy * w, a[1] - dx * w, z, b[0] - dy * w, b[1] + dx * w, z, b[0] - dy * w, b[1] + dx * w, z, a[0] + dy * w, a[1] - dx * w, z, b[0] + dy * w, b[1] - dx * w, z); p = b; d = [dx, dy]; }
    this.red.geometry.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); return [p, d];
  }
  cutting(t, a, b, pts, z, off) {                 // 剪刀沿線前進
    const k = clamp((t - a) / (b - a)); this.red.visible = this.sciss.visible = t > a - 0.5 && t < b + 0.35; if (!this.sciss.visible) return;
    const [p] = this.redLine(pts, Math.max(k, 0.0001), z + 0.03); const [q] = [this.at(pts, clamp(k + 0.035))]; const r0 = this.at(pts, clamp(k - 0.035));
    const ang = Math.atan2(q[1] - r0[1], q[0] - r0[0]); this.red.position.set(...off, 0);
    const inn = S(t, a - 0.5, a), out = 1 - S(t, b, b + 0.35); this.sciss.position.set(off[0] + p[0] - Math.cos(ang) * (2.2 * (1 - inn)), off[1] + p[1] - Math.sin(ang) * (2.2 * (1 - inn)), z + 0.35 + (1 - out) * 3);
    this.sciss.rotation.z = ang; this.sciss.scale.setScalar(0.85 * Math.max(0.01, Math.min(inn, out))); const o = 0.13 + 0.15 * Math.abs(Math.sin(t * 5.2)); this.bl[0].rotation.z = o; this.bl[1].rotation.z = -o;
  }
  at(pts, k) { let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; } let D = L * k; for (let i = 0; i < seg.length; i++) { if (D <= seg[i] || i === seg.length - 1) { const m = seg[i] ? Math.min(1, D / seg[i]) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * m, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * m]; } D -= seg[i]; } }
  tag(p, text, alpha = 1, opt = {}) { if (alpha > 0.02) this.tags.push({ p, text, alpha, ...opt }); }

  // 對摺類零件（魚身、魚頭、尾鰭）的共同動作
  foldStep(k, t, T, H, exit) {
    const o = this.W[k], R = P[k].rect, cx = -(R[0] + R[2]) / 2, inn = back((t - T.in) / 0.8), out = S(t, exit, exit + 0.9);
    if (t < T.in || t > exit + 0.95) return null;
    const X = cx + (1 - inn) * 34 - out * 40 + (T.dx || 0), fa = S(t, T.fold, T.fold + 2) * (Math.PI - 0.03), after = t >= T.cut1;
    const flip = S(t, T.fold, T.fold + 2) * (1 - S(t, T.open, T.open + 1.8));  // 對摺時移到畫面中間
    const oy = -R[3] / 2 * flip;
    const lift = Math.sin(Math.min(fa, Math.PI)) * R[3] * 0.98 + 0.08;
    for (const q of [o.sheet, o.scrap, o.piece]) q.obj.position.set(X, oy, 0);
    o.sheet.show(!after); if (!after) o.sheet.bend(foldF(lift, 0, fa));
    this.cutting(t, T.cut0, T.cut1, P[k].half, 0.12, [X, oy]);
    if (after) {
      const g = S(t, T.cut1, T.cut1 + 0.9); o.scrap.show(g < 1, 1 - g); o.scrap.bend((x, y) => [x + g * 1.5, y + g * 5, 0.1 + g * 2.5]);
      const op = S(t, T.open, T.open + 1.8), au = lerp(0, T.ang ?? RID, op), al = lerp(Math.PI - 0.03, T.ang ?? RID, op);
      const lf = Math.sin(op * Math.PI) * 1.2 + Math.max(H * Math.sin(al), H * Math.sin(au), 0) + 0.06; o.piece.show(true);
      return { X, oy, op, au, al, lf };
    }
    return { X, oy };
  }
  pleatF(k, a, z = 0) { const p = P[k], c = Math.cos(a), s = Math.sin(a), mid = p.pleats * p.w / 2; return (x, y, id) => { const u = x - p.x0, i = id, f = u - i * p.w; return [mid + (u - mid) * c, y, z + (i % 2 ? (p.w - f) : f) * s + 0.05]; }; }
  tailF(z, ridge, spread) {                       // 展開後沿兩條稜線捏起
    const [a, b] = P.tail.ridge, L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
    return (x, y) => { const d = Math.abs((x - a[0]) * nx + (Math.abs(y) - a[1]) * ny); const c = Math.cos(ridge), s = Math.sin(ridge), q = (x - a[0]) * nx + (Math.abs(y) - a[1]) * ny; const sy = y < 0 ? -1 : 1; return [x - nx * q * (1 - c), y - sy * ny * q * (1 - c), z - d * s]; };
  }
  hideAll() { for (const k in this.W) { const o = this.W[k]; for (const n of ['sheet', 'scrap', 'piece', 'notch', 'mouthed']) o[n]?.show(false); for (const n of ['piece', 'mouthed']) if (o[n]) { o[n].obj.rotation.set(0, 0, 0); o[n].obj.scale.setScalar(1); } } this.eye.visible = this.sciss.visible = this.red.visible = this.sheet.visible = this.glue.visible = this.pads.visible = false; if (this.card) this.card.visible = this.wall.visible = false; this.school.forEach(s => s.visible = false); this.tags = []; this.eye.scale.setScalar(1); this.eye.rotation.set(0, 0, 0); }

  // 完整的魚：d[key] = 0（在外面）→1（就定位）；M = 中心、旋轉、縮放
  assembled(d, M = { x: 0, y: 0, r: 0, s: 1, z: 0 }) {
    const c = Math.cos(M.r), s = Math.sin(M.r), HB = 2.76 * Math.sin(RID), ox = -7.2;
    const put = (obj, x, y, z, from, k) => { const X = (x + ox) * M.s, Y = y * M.s; const e = 1 - k; obj.position.set(M.x + X * c - Y * s + from[0] * e, M.y + X * s + Y * c + from[1] * e, M.z + z * M.s + from[2] * e + Math.sin(k * Math.PI) * 1.4); obj.rotation.z = M.r + e * (from[3] || 0); obj.scale.setScalar(M.s); };
    const W = this.W;
    if (d.body > 0) { W.body.piece.show(true); W.body.piece.bend(foldF(HB, RID, RID)); put(W.body.piece.obj, 0, 0, 0.1, [0, 0, 8], d.body); }
    if (d.tail > 0) { W.tail.piece.show(true); W.tail.piece.bend(this.tailF(0.95, 0.42)); put(W.tail.piece.obj, ASM.tail[0], 0, 0.05, [-16, 2, 3, 0.5], d.tail); }
    for (const [k, fr] of [['dorsal', [4, 13, 5, -0.5]], ['pelvic', [6, -12, 5, 0.5]], ['anal', [-8, -11, 5, -0.4]]]) if (d[k] > 0) { W[k].piece.show(true); W[k].piece.bend(this.pleatF(k, 0.62)); put(W[k].piece.obj, ASM[k][0], ASM[k][1], 0.12, fr, d[k]); }
    if (d.head > 0) { const h = W.head.mouthed; h.show(true); h.bend(foldF(2.76 * Math.sin(RID), RID, RID)); put(h.obj, ASM.head[0], 0, 0.3, [17, 1, 4, -0.3], d.head); }
    if (d.pectoral > 0) { W.pectoral.piece.show(true); const yy = ASM.pectoral[1], z0 = HB + 0.1 - Math.abs(yy) / Math.cos(RID) * Math.sin(RID) + 0.1; W.pectoral.piece.bend(this.pecF(0.55, true)); put(W.pectoral.piece.obj, ASM.pectoral[0], yy, z0, [6, -11, 5, 0.6], d.pectoral); }
    if (d.eye > 0) { this.eye.visible = true; const y = ASM.eye[1] * Math.cos(RID), z = 0.3 + HB - ASM.eye[1] * Math.sin(RID) + 0.1; put(this.eye, ASM.eye[0], y, z, [6, 9, 6], d.eye); this.eye.rotation.set(-RID * d.eye, 0, 0); this.eye.rotation.z = 0; if (M.r) { this.eye.rotation.set(0, 0, 0); this.eye.rotateZ(M.r); this.eye.rotateX(-RID); } }
  }
  pecF(a, onBody) { const fx = P.pectoral.foldX, c = Math.cos(a), s = Math.sin(a), tl = onBody ? RID : 0; return (x, y) => { let X = x, Z = 0; if (x < fx) { X = fx - (fx - x) * c; Z = (fx - x) * s; } return [X, y * Math.cos(tl), Z + (y) * Math.sin(tl)]; }; }

  setTime(t) {
    this.hideAll(); this.t = t; const W = this.W; let camZ = 47, camY = -13, look = [0, -0.2, 0];
    const all = v => ({ body: v, tail: v, dorsal: v, pelvic: v, anal: v, head: v, pectoral: v, eye: v });
    if (t < 6.6) {                                 // 片頭
      const o = S(t, 5.7, 6.6); this.assembled(all(1), { x: -o * 44, y: 0.4 + Math.sin(t * 1.1) * 0.25, r: 0.07 + Math.sin(t * 0.9) * 0.05, s: 1.12, z: 1.1 + Math.sin(t * 1.1) * 0.3 }); camZ = lerp(43, 47, S(t, 0, 6));
    }
    if (t > 5.9 && t < 14.8) {                     // 材料
      const i = back((t - 5.9) / 0.9), o = S(t, 13.6, 14.6); this.sheet.visible = true; this.sheet.position.set(-5 + (1 - i) * 40 - o * 46, 0.2, 0.08); this.sheet.rotation.z = 0.02; this.sheet.scale.setScalar(0.86);
      const u = back((t - 8.2) / 0.7) , v = back((t - 9.2) / 0.7), x = back((t - 10.2) / 0.7);
      if (t > 8.2) { this.sciss.visible = true; this.sciss.scale.setScalar(1.15); this.sciss.position.set(15.5 + o * 30, 5.6 + (1 - u) * 14, 0.4); this.sciss.rotation.z = 2.5; this.bl[0].rotation.z = 0.2; this.bl[1].rotation.z = -0.2; this.tag([15 + o * 30, 2.6, 0], '剪刀', S(t, 8.6, 9) * (1 - o)); }
      if (t > 9.2) { this.glue.visible = true; this.glue.position.set(12.6 + o * 30, -2.6 + (1 - v) * -16, 1); this.glue.rotation.z = -0.35; this.tag([12.7 + o * 30, -6.9, 0], '口紅膠', S(t, 9.6, 10) * (1 - o)); }
      if (t > 10.2) { this.pads.visible = true; this.pads.position.set(16.6 + o * 30, -2 + (1 - x) * -16, 0); this.tag([17.8 + o * 30, -6.0, 0], '泡棉膠', S(t, 10.6, 11) * (1 - o)); }
      const g = S(t, 7.2, 7.7) * (1 - o), sx = -5 - o * 46, L = (X, Y, s) => this.tag([sx + (X - 14.85) * 0.86, 0.2 + (10.5 - Y) * 0.86, 0.1], s, g, { small: true });
      L(9.4, 8.7, '魚身'); L(21.9, 8.7, '魚頭'); L(6.4, 16.6, '尾鰭'); L(14.5, 15.9, '背鰭'); L(18.2, 13.4, '腹鰭'); L(20.8, 12.9, '臀鰭'); L(19, 16.6, '胸鰭'); L(23.4, 12.9, '眼睛'); camZ = 50;
    }
    // ① 魚身
    let q = this.foldStep('body', t, { in: 13.9, fold: 15, cut0: 17.9, cut1: 23.6, open: 25 }, 2.76, 30.2);
    if (q?.lf) { W.body.piece.bend(foldF(q.lf, q.au, q.al)); this.tag([q.X + 8.4, 0.2, 2.2], '中線凸起來', S(t, 27.2, 27.7) * (1 - S(t, 29.8, 30.2))); }
    if (q && t < 17.4) this.arrow = [t, 15]; if (q && t > 14.6 && t < 17.6) this.tag([q.X + 16.2 + 2.2, q.oy + 1.8, 0], '往後摺', S(t, 14.7, 15.1) * (1 - S(t, 17, 17.4)), { arrow: true });
    // ② 魚頭
    q = this.foldStep('head', t, { in: 30.9, fold: 32, cut0: 34.6, cut1: 38.6, open: 39.7 }, 2.76, 45.2);
    if (q?.lf) {
      const m = S(t, 44.0, 44.1), f = foldF(q.lf, q.au, q.al); W.head.piece.show(m < 1 && t < 42.9); W.head.mouthed.show(t >= 42.9); W.head.piece.bend(f); W.head.mouthed.bend(f); W.head.mouthed.obj.position.copy(W.head.piece.obj.position);
      const n = S(t, 43.2, 44.2); W.head.notch.show(t >= 42.9 && n < 1, 1 - n); W.head.notch.obj.position.copy(W.head.piece.obj.position); W.head.notch.bend((x, y, i) => { const p = f(x, y); return [p[0] + n * 2.2, p[1] - n * 1.2, p[2] + n * 0.4 + 0.02]; });
      if (t > 41.6 && t < 43.4) { this.sciss.visible = true; const k = S(t, 41.6, 42.4); this.sciss.position.set(q.X + 6.6 + (1 - k) * 6, -0.45, 1.6); this.sciss.rotation.z = Math.PI + 0.12; this.sciss.scale.setScalar(0.6); const o = 0.1 + 0.16 * Math.abs(Math.sin(t * 5)); this.bl[0].rotation.z = o; this.bl[1].rotation.z = -o; }
      this.tag([q.X + 8.6, -1.3, 0.5], '小嘴巴', S(t, 44, 44.4) * (1 - S(t, 45, 45.3)));
    }
    if (t > 31.8 && t < 34.4) this.tag([4.6, 0.4, 0], '往後摺', S(t, 31.9, 32.3) * (1 - S(t, 34, 34.3)), { arrow: true });
    // ③ 尾鰭
    q = this.foldStep('tail', t, { in: 45.9, fold: 47, cut0: 49.3, cut1: 53.8, open: 54.9, ang: 0.0 }, 5.05, 60.2);
    if (q?.lf) { const r = S(t, 57, 58.9) * 0.42; if (q.op < 0.999) W.tail.piece.bend(foldF(q.lf, q.au, q.al)); else W.tail.piece.bend(this.tailF(0.1 + 1.6 * Math.sin(r), r)); this.tag([q.X + 6.6, 3.4, 1], '兩條稜線往上凸', S(t, 58, 58.5) * (1 - S(t, 59.8, 60.2)));
      if (t > 56.3 && t < 59.4) { const al = S(t, 56.3, 56.8) * (1 - S(t, 58.9, 59.4)); this.dash([[6, 0], [0.6, 5.05]], [q.X, 0], al); } }
    // ④ 背鰭
    if (t > 60.9 && t < 74) {
      const o = W.dorsal, i = back((t - 60.9) / 0.8), out = S(t, 73.1, 74), sc = 2.1, X = -1.8 * sc + (1 - i) * 34 - out * 40, Y = -1.4 * sc, cut = t >= 66.4;
      for (const z of [o.sheet, o.scrap, o.piece]) { z.obj.scale.setScalar(sc); z.obj.position.set(X, Y, 0); }
      o.sheet.show(!cut); o.sheet.bend((x, y) => [x, y, 0.05]);
      const pts = P.dorsal.outline.slice(2).concat(P.dorsal.outline.slice(0, 3)); this.cutting(t, 62, 66.4, pts.map(p => [p[0] * sc, p[1] * sc]), 0.12, [X, Y]);
      if (cut) { const g = S(t, 66.4, 67.3); o.scrap.show(g < 1, 1 - g); o.scrap.bend((x, y) => [x + g * 2, y + g * 1.5, 0.08 + g * 1.5]); o.piece.show(true); const a = S(t, 67.6, 70.2) * 1.35 - S(t, 70.9, 72.4) * 0.73; o.piece.bend(this.pleatF('dorsal', a)); }
    }
    // ⑤ 小零件
    if (t > 73.8 && t < 84.2) {
      const sc = 2, o = S(t, 83.2, 84.1);
      [['pelvic', -13.5, 1.2, 74], ['anal', -7.4, 1.0, 74.4]].forEach(([k, x, y, t0]) => { if (t < t0) return; const p = W[k].piece; p.show(true); p.obj.scale.setScalar(sc); p.obj.position.set(x - 0.75 * sc - o * 40, y + (1 - back((t - t0) / 0.8)) * 16, 0); p.bend(this.pleatF(k, S(t, t0 + 1.2, t0 + 2.8) * 1.3 - S(t, t0 + 3.2, t0 + 4.4) * 0.68)); });
      if (t > 76) { const p = W.pectoral.piece; p.show(true); p.obj.scale.setScalar(sc); p.obj.position.set(0 - o * 40, 0.6 + (1 - back((t - 76) / 0.8)) * 16, 0.05); p.bend(this.pecF(S(t, 77.4, 79) * 0.75)); }
      if (t > 78.4) { this.eye.visible = true; this.eye.scale.setScalar(sc); this.eye.position.set(13 - o * 40, 0.6 + (1 - back((t - 78.4) / 0.8)) * 16, 0.1); }
      const f = 1 - o; this.tag([-13.4 - o * 40, -4.8, 0], '腹鰭', S(t, 75, 75.4) * f); this.tag([-7.4 - o * 40, -4.8, 0], '臀鰭', S(t, 75.4, 75.8) * f); this.tag([3.6 - o * 40, -4.8, 0], '胸鰭：小方塊留著貼膠', S(t, 77, 77.4) * f); this.tag([13 - o * 40, -4.8, 0], '眼睛', S(t, 79, 79.4) * f);
    }
    // ⑥ 組合、⑦ 標籤、完成
    if (t >= 84) {
      const k = (a, b) => t < a ? 0 : Math.max(0.001, S(t, a, b)), d = { body: k(84, 85.2), tail: k(85.8, 87.4), dorsal: k(88.6, 90.2), pelvic: k(90.6, 92), anal: k(92.2, 93.6), head: k(94.6, 96.4), pectoral: k(98, 99.6), eye: k(100.2, 101.6) };
      const card = S(t, 117.2, 118.8), wall = S(t, 124.2, 125.6), sway = S(t, 102, 104) * (1 - S(t, 104.4, 105.4)); const sc = lerp(lerp(1.12, 0.97, S(t, 105, 106.4)), 1.0, card);
      if (this.card && t > 117 && wall < 1) { this.card.visible = true; this.card.position.set(0, 0.3 + (1 - card) * -34, 0.05); this.card.castShadow = wall < 0.4; }
      if (wall > 0) { this.wall.visible = true; this.wall.material.opacity = wall; this.wall.position.set(0, -0.9, 0.09); }
      const end = S(t, 131, 132.2);
      if (t < 124.6) this.assembled(d, { x: 0, y: lerp(0.35, 1.3, card), r: Math.sin(t * 1.6) * 0.05 * sway, s: sc * lerp(1, 0.9, card), z: lerp(0, 0.5, card) + sway * 0.8 });
      if (t >= 105 && t < 117.6) this.labels(t, sc);
      if (t >= 124.6) this.swim(t);
      camZ = lerp(lerp(42, 46, S(t, 104.6, 106.2)), 53.5, S(t, 117.2, 119)); camZ = lerp(camZ, 47, wall); if (end) camZ = lerp(camZ, 45, end);
    }
    if (t > 13 && t < 87) { const K = [[13.6, 47], [15, 35], [30.2, 35], [31.6, 25], [45.2, 25], [46.6, 33], [60.2, 33], [61.4, 30], [73, 30], [74.4, 43], [83.4, 43], [85, 42]]; let i = 0; while (i < K.length - 1 && t > K[i + 1][0]) i++; camZ = t <= K[0][0] ? 50 : i === K.length - 1 ? 42 : lerp(i ? K[i][1] : 50, K[i + 1][1], S(t, K[i][0], K[i + 1][0])); camY = -13 * camZ / 47; look[1] = camZ < 40 ? 0.35 : 0; }
    const o = this.orbit, dist = camZ * o.zoom, basePitch = Math.atan2(-camY, camZ), pit = clamp(basePitch + o.pitch, -0.2, 1.35), asp = Math.max(1, 1.55 / this.cam.aspect);
    this.cam.position.set(look[0] + Math.sin(o.yaw) * Math.cos(pit) * dist * asp, look[1] - Math.sin(pit) * dist * asp * Math.cos(o.yaw * 0.3), Math.cos(pit) * Math.cos(o.yaw) * dist * asp); this.cam.up.set(0, 1, 0); this.cam.lookAt(look[0], look[1] - 1.1, 0); this.cam.updateMatrixWorld();
  }
  dash(line, off, al) { this.tag([0, 0, 0], '', al, { line: line.map(p => [p[0] + off[0], p[1] + off[1], 0.3]), mirror: true }); }
  labels(t, sc) {
    const at = [[16.6, 1.9, 13, 6.6], [4.8, 1.6, -11.2, 6.6], [9.2, -2.0, -1.4, -6.2], [9.6, 1.4, 4.9, 6.7], [11.4, -1.4, 6.0, -6.2], [6.2, 0, -8.8, -6.2], [3.0, 0.4, -3.2, 6.8], [17.6, -1.2, 13.4, -6.2]];
    PARTS.forEach(([n, dish], i) => { const a = back((t - 106.2 - i * 0.95) / 0.5) * (1 - S(t, 116.8, 117.4)); if (t < 106.2 + i * 0.95) return; const [fx, fy, x, y] = at[i]; this.tag([x, y, 0.2], n, clamp(a), { card: dish, from: [(fx - 7.2) * sc, fy * Math.cos(RID) * sc + 0.35, 1.2], pop: a }); });
  }
  swim(t) {                                        // 全班的魚
    const spec = [[-12.6, 3.9, 0.42, 0.06], [1.4, 4.7, 0.38, -0.05], [14.4, 2.6, 0.42, 0.07], [-5.4, -0.9, 0.52, 0.03], [8.4, -2.2, 0.5, -0.04], [-15.4, -4.3, 0.4, 0.05], [0.6, -6.3, 0.44, 0.02], [15.6, -6.6, 0.4, -0.05]];
    const say = ['魚頭煮湯', '飯菜吃光光', '魚骨熬湯', '一魚一約定', '在地當季', '魚鬆分享', '全魚利用', '陪阿嬤煮飯'];
    if (!this.school.length) { this.assembled({ body: 1, tail: 1, dorsal: 1, pelvic: 1, anal: 1, head: 1, pectoral: 1, eye: 1 }); const src = [this.W.body.piece.obj, this.W.tail.piece.obj, this.W.dorsal.piece.obj, this.W.pelvic.piece.obj, this.W.anal.piece.obj, this.W.head.mouthed.obj, this.W.pectoral.piece.obj, this.eye];
      spec.forEach((s, i) => { const g = new THREE.Group(); src.forEach(o => { const c = o.clone(true); c.traverse(m => { if (m.isMesh) { m.visible = true; m.castShadow = true; m.geometry = m.geometry.clone(); m.material = Array.isArray(m.material) ? m.material : m.material.clone(); m.material.opacity = 1; if (m.material.map) m.material.color.setHSL([0.55, 0.12, 0.5, 0.55, 0.45, 0.58, 0.08, 0.5][i], [0, 0.5, 0.35, 0, 0.3, 0.35, 0.4, 0.2][i], [1, 0.93, 0.93, 1, 0.94, 0.94, 0.94, 0.96][i]); } }); c.visible = true; g.add(c); }); this.scene.add(g); this.school.push(g); });
      for (const k in this.W) { this.W[k].piece.show(false); this.W[k].mouthed?.show(false); } this.eye.visible = false; }
    const end = S(t, 131, 132.2);
    this.school.forEach((g, i) => { const [x, y, s, r] = spec[i], e = back((t - 124.7 - i * 0.28) / 1.1); g.visible = t > 124.7 + i * 0.28; g.scale.setScalar(s); g.position.set(x - (1 - e) * 40 + Math.sin(t * 0.9 + i) * 0.25, y + Math.sin(t * 1.3 + i * 1.7) * 0.22, 0.5); g.rotation.z = r + Math.sin(t * 1.3 + i) * 0.02; this.tag([x + 0.2, y - 2.55 * s - 1.1, 0.5], say[i], S(t, 127.2 + i * 0.12, 127.7 + i * 0.12) * (1 - end), { small: true, paper: true }); });
  }
  render() { this.r.render(this.scene, this.cam); }
  project(p) { const v = new THREE.Vector3(...p).project(this.cam); return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h]; }
  // 在 2D 畫布上畫標籤（影片與網頁共用）；k＝字級倍率
  overlay(g, k = 1) {
    g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const q of this.tags) {
      g.globalAlpha = clamp(q.alpha);
      if (q.line) { g.strokeStyle = '#ffffff'; g.lineWidth = 5 * k; g.setLineDash([14 * k, 10 * k]); for (const s of [1, -1]) { g.beginPath(); q.line.forEach((p, i) => { const [x, y] = this.project([p[0], p[1] * s, p[2]]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); } g.setLineDash([]); continue; }
      const [x, y] = this.project(q.p);
      if (q.arrow) { g.strokeStyle = '#e0452f'; g.lineWidth = 7 * k; g.beginPath(); g.arc(x - 44 * k, y, 92 * k, 0.95, -0.95, true); g.stroke(); const a = -0.95, X = x - 44 * k + 92 * k * Math.cos(a), Y = y + 92 * k * Math.sin(a); g.fillStyle = '#e0452f'; g.beginPath(); g.moveTo(X - 22 * k, Y - 14 * k); g.lineTo(X + 14 * k, Y - 4 * k); g.lineTo(X - 6 * k, Y + 24 * k); g.closePath(); g.fill(); }
      if (q.card) {
        const s = clamp(q.pop, 0, 1.15), W = 300 * k * s, H = 118 * k * s; if (q.from) { const [fx, fy] = this.project(q.from); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 3.5 * k; g.beginPath(); g.moveTo(x, y); g.lineTo(fx, fy); g.stroke(); g.fillStyle = '#e8a13a'; g.beginPath(); g.arc(fx, fy, 8 * k, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.5 * k; g.stroke(); }
        g.shadowColor = 'rgba(10,50,70,.35)'; g.shadowBlur = 14 * k; g.shadowOffsetY = 5 * k; g.fillStyle = '#fffdf6'; rr(g, x - W / 2, y - H / 2, W, H, 16 * k); g.fill(); g.shadowColor = 'transparent';
        g.fillStyle = '#e8a13a'; rr(g, x - W / 2, y - H / 2, 12 * k * s, H, 6 * k); g.fill(); g.fillStyle = '#1d4a63'; g.font = `700 ${41 * k * s}px ${FONT}`; g.fillText(q.text, x + 5 * k, y - 24 * k * s); g.fillStyle = '#a2591a'; g.font = `400 ${31 * k * s}px ${FONT}`; g.fillText(q.card, x + 5 * k, y + 26 * k * s); continue;
      }
      const fs = (q.small ? 27 : 34) * k; g.font = `700 ${fs}px ${FONT}`; const w = g.measureText(q.text).width + fs * 1.1, h = fs * 1.62;
      g.shadowColor = 'rgba(10,50,70,.28)'; g.shadowBlur = 10 * k; g.shadowOffsetY = 3 * k; g.fillStyle = q.paper ? '#fff6dc' : 'rgba(255,253,246,.96)'; rr(g, x - w / 2, y - h / 2, w, h, h * 0.32); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = q.paper ? '#8a4c12' : '#1d3b4a'; g.fillText(q.text, x, y + fs * 0.05);
    }
    g.restore();
  }
}
export const FONT = '"LXGW WenKai TC","DFKai-SB","標楷體","BiauKai",serif';
export function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, Math.max(0, r)); }
// 魚塭底卡上的欄位（單位公分；紙型 PDF 與影片共用）
export function cardText(g, K, font = FONT) {
  g.save(); g.scale(K, K); g.textBaseline = 'middle';
  const box = (x, y, w, h, t) => { g.fillStyle = 'rgba(255,253,246,.88)'; rr(g, x, y, w, h, 0.45); g.fill(); g.strokeStyle = '#8db8c6'; g.lineWidth = 0.05; g.stroke(); g.fillStyle = '#1d4a63'; g.font = `700 0.62px ${font}`; g.textAlign = 'left'; g.fillText(t, x + 0.4, y + 0.62); };
  box(8.0, 0.8, 13.7, 1.6, ''); g.textAlign = 'left'; g.font = `700 0.8px ${font}`; g.fillText('我的家鄉味：', 8.5, 1.65); g.strokeStyle = '#1d4a63'; g.lineWidth = 0.035; g.beginPath(); g.moveTo(13.4, 2.02); g.lineTo(21.1, 2.02); g.stroke();
  box(0.9, 15.3, 9.0, 4.9, '長輩的故事'); box(10.35, 15.3, 9.0, 4.9, '全魚惜食小撇步'); box(19.8, 15.3, 9.0, 4.9, '我的惜食約定');
  g.strokeStyle = '#b9d3da'; g.lineWidth = 0.03; for (const x of [0.9, 10.35, 19.8]) for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + 0.4, 17.4 + i * 1.05); g.lineTo(x + 8.6, 17.4 + i * 1.05); g.stroke(); }
  g.restore();
}

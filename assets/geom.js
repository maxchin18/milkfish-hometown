// 立體虱目魚：紙型幾何（單位：公分）。A4 紙型、3D 動畫、網頁互動教學共用這一份，尺寸才會一致。
// 每片零件都有自己的座標：x 向右、y 向上；魚頭朝右。

export function spline(pts, n = 14) {            // Catmull-Rom 平滑曲線
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(d => 0.5 * ((2 * p1[d]) + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3)));
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
const mirror = h => [...h, ...h.slice().reverse().filter(p => Math.abs(p[1]) > 1e-6).map(p => [p[0], -p[1]])];

// ① 魚身：沿 y=0 往後對摺，剪上半邊的線
const bodyTop = spline([[1.0, 0.85], [3.4, 1.4], [6.3, 2.3], [9.4, 2.76], [12.4, 2.72], [15.2, 2.42]]);
const bodyHalf = [[1.0, 0], ...bodyTop, [15.2, 0]];
// ② 魚頭：後緣是圓弧形鰓蓋，前端是小而圓的嘴
const headRear = spline([[0.75, 0], [0.98, 1.1], [1.45, 2.05], [2.2, 2.74]]);
const headTop = spline([[2.2, 2.74], [3.5, 2.42], [4.8, 1.75], [5.8, 0.95], [6.2, 0.42], [6.3, 0]]);
const headHalf = [...headRear, ...headTop.slice(1)];
// ③ 尾鰭：又大又深叉
const tailOuter = spline([[6.0, 0.62], [4.75, 1.62], [2.9, 3.35], [0.6, 5.05]]);
const tailInner = spline([[0.6, 5.05], [2.35, 3.0], [3.65, 1.35], [4.25, 0]]);
const tailHalf = [[7.3, 0], [7.3, 0.62], ...tailOuter, ...tailInner.slice(1)];

export const P = {
  body: { name: '① 魚身', rect: [0, -4, 17, 4], half: bodyHalf, outline: mirror(bodyHalf), kind: 'fold' },
  head: { name: '② 魚頭', rect: [0, -4, 7, 4], half: headHalf, outline: mirror(headHalf), kind: 'fold',
          mouth: [[6.45, -0.28], [5.55, -0.5], [6.1, -0.78]], eye: [4.35, 0.62] },
  tail: { name: '③ 尾鰭', rect: [0, -5.5, 7.6, 5.5], half: tailHalf, outline: mirror(tailHalf), kind: 'fold',
          ridge: [[6.0, 0.0], [0.6, 5.05]] },
  dorsal: { name: '④ 背鰭', rect: [-0.3, -1.0, 3.9, 3.8], kind: 'pleat', pleats: 6, x0: 0, w: 0.6,
            outline: [[0, -0.7], [3.6, -0.7], [3.6, 0.35], ...spline([[3.6, 0.35], [3.2, 2.0], [2.55, 3.45]]).slice(1), ...spline([[2.55, 3.45], [2.05, 2.2], [1.3, 1.3], [0, 0.72]]).slice(1)] },
  pelvic: { name: '⑤ 腹鰭', rect: [-0.3, -2.4, 1.8, 0.8], kind: 'pleat', pleats: 3, x0: 0, w: 0.5,
            outline: [[0, 0.55], [1.5, 0.55], [1.5, -0.3], ...spline([[1.5, -0.3], [1.25, -1.2], [0.72, -2.1]]).slice(1), ...spline([[0.72, -2.1], [0.4, -1.25], [0, -0.55]]).slice(1)] },
  anal: { name: '⑤ 臀鰭', rect: [-0.3, -1.8, 1.8, 0.8], kind: 'pleat', pleats: 3, x0: 0, w: 0.5,
          outline: [[0, 0.55], [1.5, 0.55], [1.5, -0.25], ...spline([[1.5, -0.25], [1.3, -0.9], [0.95, -1.45]]).slice(1), ...spline([[0.95, -1.45], [0.6, -0.85], [0, -0.45]]).slice(1)] },
  pectoral: { name: '⑤ 胸鰭', rect: [-0.25, -0.9, 3.75, 0.9], kind: 'tab', foldX: 2.9,
              outline: [...spline([[0, -0.1], [0.7, 0.38], [1.7, 0.56], [2.9, 0.34]]), [3.5, 0.34], [3.5, -0.36], ...spline([[2.9, -0.36], [1.7, -0.52], [0.7, -0.42], [0, -0.1]]).slice(0, -1)] },
  eye: { name: '眼睛', r: 0.62 },
};

// 完成後各零件在魚身座標裡的位置（魚身 x 1.0～15.2）
export const ASM = {
  body: [0, 0], head: [12.75, 0], tail: [-5.15, 0], dorsal: [6.7, 2.45], pelvic: [7.0, -2.2], anal: [3.2, -1.15],
  pectoral: [9.9, -1.15], eye: [12.75 + 4.35, 0.62],
};
export const PARTS = [   // 全魚惜食標籤：部位、料理、惜食重點（與學習單三、九宮格網頁一致）
  ['魚頭', '魚頭湯', '湯頭鮮甜，不丟棄'],
  ['魚皮', '魚皮湯', '帶點魚肉，口感Q彈'],
  ['魚肚', '煎魚肚、魚肚粥', '油脂多，小火慢煎'],
  ['魚柳', '魚丸、魚鬆', '吃不完炒成魚鬆保存'],
  ['魚腸', '煎魚腸', '要很新鮮，現撈現煮'],
  ['魚骨', '熬高湯', '取肉後的骨頭再利用'],
  ['魚鱗', '魚鱗凍', '洗淨熬煮，放涼成凍'],
  ['魚下巴', '滷魚下巴', '肉少味香，慢慢品嘗'],
];

// ---------- 魚皮花紋（紙型與 3D 貼圖共用） ----------
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const path = (c, pts, close = true) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (close) c.closePath(); };
export function grow(pts, d) {                    // 往外擴 d 公分（出血）
  const n = pts.length; let a = 0;
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; }
  const s = a > 0 ? 1 : -1;
  return pts.map((p, i) => {
    const o = pts[(i + n - 1) % n], q = pts[(i + 1) % n];
    let nx = (q[1] - o[1]) * s, ny = -(q[0] - o[0]) * s; const L = Math.hypot(nx, ny) || 1;
    return [p[0] + nx / L * d, p[1] + ny / L * d];
  });
}
// c：已經換成「公分、y 向上」座標的 2D context
export function skin(c, key, { color = true, lines = true, bleed = 0.22, folds = true } = {}) {
  const p = P[key];
  if (key === 'eye') return eye(c, 0, 0, color);
  if (color) {
    c.save(); path(c, grow(p.outline, bleed)); c.clip();
    if (key === 'body' || key === 'head') {
      const g = c.createLinearGradient(0, 2.95, 0, -2.95);
      [[0, '#1f5c74'], [0.12, '#2f7289'], [0.27, '#6aa5b6'], [0.42, '#b9d3da'], [0.5, '#e3edef'], [0.62, '#eef3f3'], [0.85, '#f7f8f5'], [1, '#fbf8ef']].forEach(([o, k]) => g.addColorStop(o, k));
      c.fillStyle = g; c.fillRect(-1, -5, 20, 10);
    } else {
      const [x0, y0, x1, y1] = p.rect;
      const g = key === 'tail' ? c.createLinearGradient(7.3, 0, 0.4, 0) : (key === 'dorsal' ? c.createLinearGradient(0, -0.6, 0, 3.5) : key === 'pectoral' ? c.createLinearGradient(3.5, 0, 0, 0) : c.createLinearGradient(0, 0.5, 0, -2.1));
      [[0, '#c4d5da'], [0.3, '#96b2bd'], [0.7, '#648897'], [1, '#456a7b']].forEach(([o, k]) => g.addColorStop(o, k));
      c.fillStyle = g; c.fillRect(x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2);
    }
    const r = rng(key.length * 97 + 11);           // 水彩斑點
    for (let i = 0; i < 420; i++) {
      const [x0, y0, x1, y1] = p.rect; const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), s = 0.02 + r() * 0.09;
      c.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.09)' : 'rgba(20,70,95,.045)'; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill();
    }
    c.restore();
  }
  c.save(); path(c, p.outline); c.clip();
  c.lineCap = 'round';
  if (key === 'body') {                            // 魚鱗
    for (let row = -7; row <= 7; row++) for (let i = 0; i < 40; i++) {
      const x = 0.6 + i * 0.44 + (row & 1 ? 0.22 : 0), y = row * 0.37;
      if (x > 14.6) continue;
      c.strokeStyle = color ? (y > 0.7 ? 'rgba(12,60,82,.34)' : 'rgba(90,128,142,.30)') : 'rgba(120,130,136,.32)';
      c.lineWidth = 0.022; c.beginPath(); c.arc(x, y, 0.235, Math.PI * 0.62, Math.PI * 1.38); c.stroke();
    }
  }
  if (key === 'head') {
    c.strokeStyle = color ? 'rgba(40,84,102,.55)' : 'rgba(110,120,126,.6)'; c.lineWidth = 0.035;
    for (const s of [1, -1]) { path(c, spline([[1.75, 0], [1.95, 0.95 * s], [2.5, 1.75 * s], [3.1, 2.15 * s]]), false); c.stroke(); }
    if (color) { const g = c.createRadialGradient(3.2, -1.0, 0.1, 3.2, -1.0, 1.1); g.addColorStop(0, 'rgba(240,196,170,.35)'); g.addColorStop(1, 'rgba(240,196,170,0)'); c.fillStyle = g; c.fillRect(1.5, -3, 4, 4); }
  }
  if (key === 'tail') {
    c.strokeStyle = color ? 'rgba(28,62,80,.35)' : 'rgba(120,130,136,.35)'; c.lineWidth = 0.022;
    const [A, B] = P.tail.ridge, pick = (L, u) => L[Math.min(L.length - 1, Math.round(u * (L.length - 1)))], inn = tailInner.slice().reverse();
    for (const s of [1, -1]) for (let i = 0; i < 17; i++) {        // 鰭條：從稜線往兩側斜斜散開
      const u = i / 17, x = A[0] + (B[0] - A[0]) * u, y = A[1] + (B[1] - A[1]) * u;
      for (const L of [tailOuter, inn]) { const q = pick(L, Math.min(1, u + 0.17)); c.beginPath(); c.moveTo(x, y * s); c.lineTo(q[0], q[1] * s); c.stroke(); }
    }
  }
  if (key === 'pectoral') {
    c.strokeStyle = color ? 'rgba(28,62,80,.35)' : 'rgba(120,130,136,.4)'; c.lineWidth = 0.022;
    for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(2.9, i * 0.1); c.quadraticCurveTo(1.5, i * 0.17, 0.2, -0.1 + i * 0.05); c.stroke(); }
  }
  c.restore();
  if (lines) {
    c.strokeStyle = '#16323f'; c.lineWidth = 0.05; c.lineJoin = 'round';
    if (p.half) { path(c, p.half, false); c.stroke(); } else { path(c, p.outline); c.stroke(); }
  }
  if (folds) foldLines(c, key);
}
export function foldLines(c, key, col = '#d8402a') {
  const p = P[key]; c.save(); c.strokeStyle = col; c.lineWidth = 0.045; c.setLineDash([0.2, 0.13]);
  const ln = (a, b) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); };
  if (p.kind === 'fold') ln([p.rect[0], 0], [p.rect[2], 0]);
  if (key === 'tail') { c.strokeStyle = '#2b6cb0'; const [a, b] = p.ridge; ln(a, b); ln([a[0], -a[1]], [b[0], -b[1]]); }
  if (p.kind === 'tab') { c.strokeStyle = '#2b6cb0'; ln([p.foldX, 0.34], [p.foldX, -0.36]); }
  if (p.kind === 'pleat') for (let i = 1; i < p.pleats; i++) {
    const x = p.x0 + i * p.w, ys = cross(p.outline, x); c.strokeStyle = i % 2 ? col : '#2b6cb0'; ln([x, ys[0]], [x, ys[1]]);
  }
  c.restore();
}
function cross(poly, x) {                          // 垂直線 x 與外形的上下交點
  const ys = [];
  poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length]; if ((p[0] - x) * (q[0] - x) < 0) ys.push(p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0])); else if (p[0] === x) ys.push(p[1]); });
  return [Math.min(...ys), Math.max(...ys)];
}
export function eye(c, x, y, color = true) {
  const r = P.eye.r; c.save(); c.translate(x, y);
  c.fillStyle = color ? '#e9dfb4' : '#fff'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
  c.strokeStyle = '#33515f'; c.lineWidth = 0.05; c.stroke();
  c.fillStyle = '#16242d'; c.beginPath(); c.arc(0.03, 0, r * 0.62, 0, 7); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(0.14, 0.15, r * 0.17, 0, 7); c.fill(); c.restore();
}
// 把外形切成平面小片（上半／下半、稜線兩側、每一摺）
export function clipHalf(poly, a, b, c0) {         // 保留 a*x+b*y >= c0
  const out = []; const d = p => a * p[0] + b * p[1] - c0;
  poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], dp = d(p), dq = d(q); if (dp >= 0) out.push(p); if (dp * dq < 0) { const t = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } });
  return out;
}

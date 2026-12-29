// 立體虱目魚 3D 逐步教學（畫面與教學影片共用 fish3d.js）
import { FishScene, STEPS, CAPTIONS, FONT, DURATION } from './fish3d.js';
const $ = s => document.querySelector(s), cv = $('.cv'), gl = $('#gl'), hud = $('#hud'), g = hud.getContext('2d'); let s, t = 14, play = false, last = 0, dirty = true, until = null, visible = true;
const go = (x, stop = null) => { t = Math.max(6.7, Math.min(DURATION - .1, x)); until = stop; dirty = true; };
const setPlay = v => { play = v; $('#play').textContent = v ? '❚❚ 暫停' : '▶ 播放'; last = performance.now(); if (v) dirty = true; };
function size() { const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1.6 : 2); s.resize(Math.round(w * d), Math.round(h * d)); hud.width = Math.round(w * d); hud.height = Math.round(h * d); dirty = true; }
function draw() {
  s.setTime(t); s.render(); g.clearRect(0, 0, hud.width, hud.height); s.overlay(g, Math.max(hud.height / 900, hud.width / 1750));
  const c = CAPTIONS.find(c => t >= c[0] && t < c[1]) || CAPTIONS[CAPTIONS.length - 1]; $('#cn').textContent = c[2]; $('#cn').hidden = !c[2]; $('#ct').textContent = c[3]; $('#cd').textContent = c[4];
  if (document.activeElement !== $('#seek') || play) $('#seek').value = t; const k = STEPS.findIndex(q => t >= q.a && t < q.b); document.querySelectorAll('.chips button').forEach((b, i) => b.classList.toggle('on', i === k));
}
function loop(now) { if (play) { t += Math.min(.1, (now - last) / 1000) * +$('#spd').value; if (until !== null && t >= until) { t = until - .02; until = null; setPlay(false); } if (t >= DURATION - .1) { t = DURATION - .1; setPlay(false); } dirty = true; } last = now; if (dirty && visible) { dirty = false; draw(); } requestAnimationFrame(loop); }
const caps = CAPTIONS.filter(c => c[0] >= 6 && c[0] < 131), at = () => { let k = 0; caps.forEach((c, i) => { if (t >= c[0] - .01) k = i; }); return k; };
const goCap = k => { k = Math.max(0, Math.min(caps.length - 1, k)); go(caps[k][0] + .02, caps[k][1]); setPlay(true); };
(async () => {
  try {
    const txt = CAPTIONS.map(c => c[3] + c[4]).join('') + '魚身頭尾背腹臀胸鰭眼睛剪刀口紅膠泡棉紙型往後摺中線凸起來小嘴巴兩條稜上方塊留著貼的家鄉味故事惜食撇步約定座號姓名煮湯飯菜吃光一當季在地陪阿嬤鬆分享全利用皮柳骨鱗腸下肚滷煎熬高凍丸粥';
    await Promise.race([Promise.all([document.fonts.load(`700 40px ${FONT}`, txt), document.fonts.load(`400 40px ${FONT}`, txt)]), new Promise(r => setTimeout(r, 5000))]);
    s = new FishScene(gl, 960, 540, { shadow: innerWidth < 700 ? 1024 : 2048 }); try { await s.loadCard('papercraft/card.jpg'); } catch (e) { console.warn(e); }
    STEPS.forEach(q => { const b = document.createElement('button'); b.textContent = (q.no ? q.no + ' ' : '') + q.title; b.onclick = () => { go(q.a + .02, q.b); setPlay(true); }; $('.chips').appendChild(b); });
    new ResizeObserver(size).observe(cv); new IntersectionObserver(e => { visible = e[0].isIntersecting; dirty = true; }).observe(cv); size(); $('.loading').hidden = true;
    const m = location.hash.match(/^#t(\d+)$/); go(m ? +m[1] : 104); requestAnimationFrame(loop); window.READY3D = true;
  } catch (e) { console.error(e); $('.loading').innerHTML = '這台裝置無法顯示 3D 畫面，<br>請改看上面的影片或下面的步驟圖。'; }
})();
$('#play').onclick = () => { until = null; if (t >= DURATION - .2) go(6.7); setPlay(!play); }; $('#pv').onclick = () => goCap(t - caps[at()][0] > 1.5 ? at() : at() - 1); $('#nx').onclick = () => goCap(at() + 1);
$('#seek').oninput = e => { setPlay(false); go(+e.target.value); };
const zoom = k => { if (!s) return; s.orbit.zoom = Math.max(.45, Math.min(1.6, s.orbit.zoom * k)); dirty = true; };
$('#zi').onclick = () => zoom(.85); $('#zo').onclick = () => zoom(1 / .85); $('#rs').onclick = () => { if (s) { Object.assign(s.orbit, { yaw: 0, pitch: 0, zoom: 1 }); dirty = true; } };
const turn = d => { if (!s) return; s.orbit.yaw = Math.max(-1.3, Math.min(1.3, s.orbit.yaw + d)); dirty = true; }; $('#tl').onclick = () => turn(.25); $('#tr').onclick = () => turn(-.25);
let p = null; hud.addEventListener('pointerdown', e => { p = [e.clientX, e.clientY]; hud.setPointerCapture(e.pointerId); });
hud.addEventListener('pointermove', e => { if (!p || !s) return; const o = s.orbit; o.yaw = Math.max(-1.3, Math.min(1.3, o.yaw - (e.clientX - p[0]) * .008)); o.pitch = Math.max(-.6, Math.min(.95, o.pitch + (e.clientY - p[1]) * .006)); p = [e.clientX, e.clientY]; dirty = true; });
['pointerup', 'pointercancel'].forEach(n => hud.addEventListener(n, () => p = null));

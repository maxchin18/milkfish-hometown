// 全魚九宮格：隨機抽部位、倒數計時、小組計分
const N = window.NINE, $ = s => document.querySelector(s), g = $('#nine'), opened = new Set(); let cur = null, tm = null, left = 30, rolling = false;
N.forEach((p, i) => {
  if (!p) { const d = document.createElement('div'); d.className = 'cell mid'; d.innerHTML = '<img src="img/fish.png" alt="虱目魚"><b>虱目魚</b>'; g.appendChild(d); return; }
  const b = document.createElement('button'); b.className = 'cell'; p.el = b; front(p); b.onclick = () => { if (rolling) return; if (cur !== p && !opened.has(p)) pick(p); else flip(p); }; g.appendChild(b);
});
function nm(p) { return p.n.replace(/（.*）/, m => `<small>${m}</small>`); }
function front(p) { p.el.innerHTML = `<b>${nm(p)}</b><span class="fishp"><img src="img/fish.png" alt=""><span class="ring" style="left:${p.at[0]}%;top:${p.at[1]}%;width:${p.at[2]}%;height:${p.at[3]}%"></span></span>`; }
function flip(p) { if (opened.has(p)) { opened.delete(p); p.el.classList.remove('open'); front(p); } else { opened.add(p); p.el.classList.add('open'); p.el.innerHTML = `<b>${nm(p)}</b><img class="dish" src="img/${p.img}.webp" alt="${p.d}"><small>${p.d}</small>`; if (cur === p) { stop(); show(p, true); } } count(); }
function show(p, ans) { $('#ttl').textContent = p.n; $('#msg').innerHTML = ans ? `<b>可以做成：</b>${p.d}<br><b>不浪費妙招：</b>${p.t}` : '說出一道料理得 1 分；再說出「不浪費」的方法，多 1 分！'; $('#flip').disabled = false; $('#flip').textContent = ans ? '蓋回去' : '看答案'; }
function pick(p) { N.forEach(q => q && q.el.classList.remove('hot')); cur = p; p.el.classList.add('hot'); if (opened.has(p)) flip(p); show(p, false); start(); }
function count() { const n = N.filter(Boolean).length; $('#done').textContent = `已翻開 ${opened.size}／${n} 格`; }
$('#draw').onclick = () => { if (rolling) return; let pool = N.filter(p => p && !opened.has(p)); if (!pool.length) { reset(); pool = N.filter(Boolean); } rolling = true; stop(); let k = 0; const goal = pool[Math.floor(Math.random() * pool.length)], n = pool.length < 2 ? 1 : 14;
  (function step() { N.forEach(q => q && q.el.classList.remove('hot')); const p = ++k >= n ? goal : pool[k % pool.length]; p.el.classList.add('hot'); if (k >= n) { rolling = false; pick(goal); } else setTimeout(step, 60 + k * 14); })(); };
$('#flip').onclick = () => cur && flip(cur);
function start() { stop(); left = +$('#sec').value; tick(); tm = setInterval(() => { left--; tick(); if (left <= 0) { stop(); $('#msg').innerHTML = '時間到！換下一組回答，或是看答案。'; } }, 1000); }
function stop() { clearInterval(tm); tm = null; }
function tick() { const c = $('#clock'); c.textContent = left; c.classList.toggle('low', left <= 5); }
$('#sec').onchange = () => { left = +$('#sec').value; tick(); };
function reset() { stop(); opened.clear(); cur = null; N.forEach(p => { if (p) { p.el.className = 'cell'; front(p); } }); $('#ttl').textContent = '準備好了嗎？'; $('#msg').textContent = '按「抽一格」，看看抽到哪個部位。'; $('#flip').disabled = true; $('#flip').textContent = '看答案'; left = +$('#sec').value; tick(); count(); }
let teams = []; const box = $('#teams');
function draw() { box.innerHTML = ''; teams.forEach((s, i) => { const d = document.createElement('div'); d.className = 'team'; d.innerHTML = `<span>第 ${i + 1} 組</span><span class="sc">${s}</span><button aria-label="第${i + 1}組說出料理加1分">料理 +1</button><button class="k" aria-label="第${i + 1}組說出不浪費方法加1分">惜食 +1</button>`; const [a, b] = d.querySelectorAll('button'); a.onclick = b.onclick = () => { teams[i]++; draw(); }; d.querySelector('.sc').ondblclick = () => { teams[i] = Math.max(0, teams[i] - 1); draw(); }; box.appendChild(d); }); }
$('#num').onchange = e => { const n = +e.target.value; teams = Array.from({ length: n }, (_, i) => teams[i] || 0); draw(); };
$('#minus').onclick = () => { teams = teams.map(() => 0); draw(); }; $('#again').onclick = reset;
teams = Array(+$('#num').value).fill(0); draw(); reset();

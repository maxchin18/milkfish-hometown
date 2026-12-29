// 線上魚塭走讀：8 個位置＋水溫小實驗
const S = window.POND, $ = s => document.querySelector(s), seen = new Set(); let cur = -1;
const box = $('#pond'), info = $('#info');
S.forEach((s, i) => { const b = document.createElement('button'); b.className = 'spot'; b.style.left = s.x + '%'; b.style.top = s.y + '%'; b.textContent = i + 1; b.setAttribute('aria-label', s.t); b.title = s.t; b.onclick = () => open(i); box.appendChild(b); s.el = b; });
function open(i) {
  cur = i; const s = S[i]; seen.add(i);
  S.forEach((q, k) => { q.el.classList.toggle('on', k === i); q.el.classList.toggle('done', seen.has(k) && k !== i); });
  info.innerHTML = `<span class="tagc ${s.c}">${s.g}</span><h3>${i + 1}. ${s.t}</h3><p>${s.d}</p><p class="think"><b>想一想</b>　${s.q}</p>`;
  $('#cnt').textContent = seen.size; $('#bar').style.width = seen.size / S.length * 100 + '%';
  $('#fin').hidden = seen.size < S.length; $('#prev').disabled = false;
}
$('#next').onclick = () => open((cur + 1) % S.length); $('#prev').onclick = () => open((cur - 1 + S.length) % S.length);
const T = [[25, '水很溫暖，虱目魚很有精神，會游到水面吃飼料。'], [20, '天氣變涼，魚吃得比較少，達人也會少餵一點。'], [15, '小心！低於 15 度，魚會躲到深處、不太動。達人要把水加深、搭好防風棚。'], [11, '危險！魚都擠在避寒溝裡。達人整夜守在魚塭，看水溫、顧水車。'], [0, '太冷了！10 度左右就可能凍死，好幾年的心血就沒了。所以要先挖好避寒溝。']];
const sl = $('#temp'), f = () => { const v = +sl.value; $('#deg').textContent = v + ' 度'; $('#say').textContent = T.find(t => v >= t[0])[1]; $('.cold').style.opacity = Math.min(.8, Math.max(0, (24 - v) / 17)); S[4].el.style.boxShadow = v < 15 ? '0 0 0 9px rgba(255,236,150,.95)' : ''; };
sl.oninput = f; f(); const m = location.hash.match(/^#s(\d)$/); if (m) open(+m[1] - 1);

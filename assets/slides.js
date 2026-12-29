// 教學簡報：左右鍵、滑動翻頁、F 全螢幕、倒數計時、教師提示
const $ = s => document.querySelector(s), L = [...document.querySelectorAll('.sl')], deck = $('.deck'), sel = $('#sec'); let i = 0, iv = null;
function show(n) {
  i = Math.max(0, Math.min(L.length - 1, n)); L.forEach((x, k) => x.classList.toggle('on', k === i)); $('.pg').textContent = `${i + 1}／${L.length}`; $('#prev').disabled = !i; $('#next').disabled = i === L.length - 1;
  $('#tn').textContent = L[i].dataset.note || '這一頁沒有特別提示。'; history.replaceState(null, '', '#' + (i + 1)); let c = 0; [...sel.options].forEach((o, k) => { if (+o.value <= i) c = k; }); sel.selectedIndex = c;
}
const next = () => { const r = L[i].querySelector('.reveal'); if (r && !L[i].classList.contains('shown')) L[i].classList.add('shown'); else show(i + 1); }, full = () => document.fullscreenElement ? document.exitFullscreen() : deck.requestFullscreen?.();
$('#prev').onclick = () => show(i - 1); $('#next').onclick = next; $('#fs').onclick = full; sel.onchange = () => show(+sel.value); $('#pr').onclick = () => print();
document.querySelectorAll('.rv').forEach(b => b.onclick = e => { e.stopPropagation(); b.closest('.sl').classList.add('shown'); });
document.addEventListener('keydown', e => { if (/SELECT|INPUT/.test(e.target.tagName)) return; const k = e.key; if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !/BUTTON|A/.test(e.target.tagName))) { e.preventDefault(); next(); } else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); show(i - 1); } else if (k === 'Home') show(0); else if (k === 'End') show(L.length - 1); else if (k === 'f' || k === 'F') full(); });
let x0 = null; deck.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true }); deck.addEventListener('touchend', e => { if (x0 === null) return; const d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 50) d < 0 ? next() : show(i - 1); });
deck.addEventListener('click', e => { if (document.fullscreenElement && !e.target.closest('a,button')) next(); });
const mm = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
document.querySelectorAll('.tmr').forEach(b => { const T = +b.dataset.s; let left = T, h = null; const lab = () => b.textContent = h || left < T ? mm(left) : `⏱ ${mm(T)}`; lab(); b.onclick = e => { e.stopPropagation(); if (left <= 0) { left = T; b.classList.remove('end'); lab(); return; } if (h) { clearInterval(h); h = null; b.classList.remove('run'); lab(); return; } b.classList.add('run'); h = setInterval(() => { left--; if (left <= 0) { clearInterval(h); h = null; b.classList.remove('run'); b.classList.add('end'); b.textContent = '時間到'; } else lab(); }, 1000); lab(); }; });
const m = location.hash.match(/^#(\d+)$/); show(m ? +m[1] - 1 : 0);

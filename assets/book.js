const PAGES = window.BOOK_PAGES; let i = 0; const audio = new Audio(); let auto = false;
const $ = s => document.querySelector(s);
function show(n, keepAudio){
  i = Math.max(0, Math.min(PAGES.length - 1, n)); const p = PAGES[i];
  $('#pic').src = p.img; $('#pic').alt = p.alt;
  $('#pg').textContent = i === 0 ? '封面' : `第 ${i} 頁／共 ${PAGES.length - 1} 頁`;
  $('#story').innerHTML = p.html; $('#story').classList.toggle('cover', i === 0);
  $('#prev').disabled = i === 0; $('#next').disabled = i === PAGES.length - 1;
  document.querySelectorAll('.thumbs button').forEach((b, k) => b.classList.toggle('on', k === i));
  history.replaceState(null, '', '#p' + i);
  if (PAGES[i + 1]) { const im = new Image(); im.src = PAGES[i + 1].img; }
  if (!keepAudio) { audio.pause(); $('#play').textContent = '🔊 聽故事'; }
  if (auto && p.audio) play();
}
function play(){
  const p = PAGES[i]; if (!p.audio) { show(i + 1); return; }
  audio.src = p.audio; audio.play(); $('#play').textContent = '⏸ 暫停';
}
$('#play').onclick = () => { if (!audio.paused) { audio.pause(); $('#play').textContent = '🔊 聽故事'; } else play(); };
audio.onended = () => { $('#play').textContent = '🔊 聽故事'; if (auto && i < PAGES.length - 1) show(i + 1); };
$('#auto').onchange = e => { auto = e.target.checked; if (auto && audio.paused) play(); };
$('#prev').onclick = () => show(i - 1); $('#next').onclick = () => show(i + 1);
document.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
let x0 = null; const rd = $('.reader');
rd.addEventListener('touchstart', e => x0 = e.touches[0].clientX, {passive: true});
rd.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1)); x0 = null; });
const th = $('.thumbs'); PAGES.forEach((p, k) => { const b = document.createElement('button'); b.innerHTML = `<img src="${p.img}" alt="">`; b.title = k ? `第${k}頁` : '封面'; b.onclick = () => show(k); th.appendChild(b); });
const m = location.hash.match(/^#p(\d+)$/); show(m ? +m[1] : 0);

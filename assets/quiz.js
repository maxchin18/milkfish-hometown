// 虱目魚知多少：前測不公布答案、後測給解說。答案與分數只存在這台裝置的瀏覽器，不會上傳。
const Q = window.QUIZ, $ = s => document.querySelector(s), box = $('#quiz'), KEY = 'milkfish-quiz'; let mode = '', i = 0, ans = [];
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }, save = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { } };
function home() {
  const d = load(); mode = '';
  box.innerHTML = `<h3>你要做哪一次？</h3><p>一共 ${Q.length} 題，每題 10 分。前測做完只看分數；後測做完可以看解說，也會和前測比一比。</p>
  <div class="btns"><button class="b main" id="pre">第 1 節　前測</button><button class="b main" id="post">第 8 節　後測</button></div>
  ${d.pre || d.post ? `<p class="note" style="margin-top:20px">這台裝置上的紀錄：前測 ${d.pre ? d.pre.score + ' 分' : '還沒做'}、後測 ${d.post ? d.post.score + ' 分' : '還沒做'}　<button class="b" id="clr" style="font-size:15px;padding:2px 12px">換同學使用（清除紀錄）</button></p>` : ''}`;
  $('#pre').onclick = () => begin('pre'); $('#post').onclick = () => begin('post'); if ($('#clr')) $('#clr').onclick = () => { save({}); home(); };
}
function begin(m) { mode = m; i = 0; ans = Array(Q.length).fill(-1); ask(); }
function ask() {
  const q = Q[i];
  box.innerHTML = `<div class="prog"><i style="width:${i / Q.length * 100}%"></i></div><p class="note">${mode === 'pre' ? '前測' : '後測'}　第 ${i + 1} 題／共 ${Q.length} 題</p><h3>${q.q}</h3>` + q.o.map((o, k) => `<button class="opt${ans[i] === k ? ' sel' : ''}" data-k="${k}"><i>${'ABCD'[k]}</i><span>${o}</span></button>`).join('') +
    `<div class="btns"><button class="b" id="bk">${i ? '‹ 上一題' : '回到選單'}</button><button class="b main" id="nx" ${ans[i] < 0 ? 'disabled' : ''}>${i < Q.length - 1 ? '下一題 ›' : '交卷'}</button></div>`;
  box.querySelectorAll('.opt').forEach(b => b.onclick = () => { ans[i] = +b.dataset.k; box.querySelectorAll('.opt').forEach(x => x.classList.toggle('sel', x === b)); $('#nx').disabled = false; });
  $('#bk').onclick = () => i ? (i--, ask()) : home(); $('#nx').onclick = () => i < Q.length - 1 ? (i++, ask()) : done();
}
function done() {
  const score = ans.reduce((s, a, k) => s + (a === Q[k].a ? 10 : 0), 0), d = load(); d[mode] = { score, ans }; save(d);
  let h = '';
  if (mode === 'pre') h = `<h3>前測完成！</h3><div class="score"><div>前測<b>${score}</b>分</div></div><p class="think">先不公布答案。把分數記在學習單「附件五」上，上完課再回來挑戰後測，看看自己進步多少！</p>`;
  else {
    const p = d.pre, diff = p ? score - p.score : 0;
    h = `<h3>後測完成！</h3><div class="score">${p ? `<div>前測<b>${p.score}</b>分</div>` : ''}<div>後測<b>${score}</b>分</div>${p ? `<div>${diff >= 0 ? '進步' : '相差'}<b>${Math.abs(diff)}</b>分</div>` : ''}</div>
    <p class="think">${!p ? '這台裝置沒有前測紀錄，請和學習單「附件五」上的前測分數比一比。' : diff > 0 ? '你進步了！說說看，哪一節課幫你弄懂最多？' : score === 100 ? '你從頭到尾都答對，可以當小老師了！' : '看看下面的解說，再到九宮格或魚塭走讀複習一次。'}</p>` +
      Q.map((q, k) => { const ok = ans[k] === q.a; return `<div class="ans"><b>${k + 1}. ${q.q}</b><br><span class="${ok ? 'ok' : 'no'}">${ok ? '答對了' : '再想想'}　正確答案：（${'ABCD'[q.a]}）${q.o[q.a]}</span><br><span class="note">${q.w}</span></div>`; }).join('');
  }
  box.innerHTML = h + `<h3 style="margin-top:26px;font-size:22px">${window.QUIZ_OPEN}</h3><p class="note">寫在學習單「附件五」最下面，或說給旁邊的同學聽。</p><div class="btns"><button class="b main" id="hm">回到選單</button></div>`; $('#hm').onclick = home; window.scrollTo({ top: 0, behavior: 'smooth' });
}
home();

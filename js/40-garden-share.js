/* ═══ NAVLIFE · ПОДЕЛИТЬСЯ САДОМ · v1.0 ═══
   Рисует картинку «Мой сад» (3:4) на canvas: текущее дерево, коллекция, цифры.
   Отправка — через системное меню «Поделиться» (мессенджеры, соцсети), иначе скачивается PNG.
   Сервер не нужен: всё рисуется на устройстве.
   Подключать ПОСЛЕ 29-visual-extras.js */
(function(){
'use strict';
const N = window.__nav;
if (!N){ console.error('[GardenShare] __nav not found'); return; }

const W = 1080, H = 1440;
const SEASON_BG = {
  spring: ['#F4ECEF', '#E3D2D9'], summer: ['#EAF2E6', '#C9DEC3'], autumn: ['#F5ECDD', '#E2CFB3'], winter: ['#EBF1F6', '#C8D6E1']
};
const STAGE_NAMES = ['Росток', 'Побег', 'Саженец', 'Молодое деревце', 'Растущая крона', 'Пышная крона', 'Взрослое дерево'];
const FONT = "'Fraunces', Georgia, serif", SANS = "-apple-system, 'Inter', 'Segoe UI', sans-serif";

/* ── данные для картинки ── */
function collect(){
  const g = Garden.getState(), trees = Garden.trees;
  const nameOf = k => (trees.find(t => t.key === k) || {}).name || 'Дерево';
  const cur = g.current ? { type: g.current.type, name: nameOf(g.current.type), stage: Math.min(6, Math.floor((g.current.water || 0) / 13)), water: g.current.water || 0 } : null;
  const coll = (g.collection || []).slice().reverse().map(c => ({ type: c.type, name: nameOf(c.type), season: c.season || 'summer' }));
  const kinds = new Set((g.collection || []).map(c => c.type));
  let avg = null, days80 = 0;
  if (window.DayScore){ const st = DayScore.stats(DayScore.history(30)); avg = st.avg; days80 = st.hi; }
  return { cur, coll, kinds: kinds.size, total: trees.length, count: (g.collection || []).length, avg, days80, season: Garden.season(),
           hero: cur || (coll[0] ? { ...coll[0], stage: 6 } : null) };
}

/* ── SVG дерева → картинка ── */
function treeImage(type, stage, season, size){
  return new Promise(res => {
    try{
      const svg = Garden.render(type, stage, { season })
        .replace('viewBox="0 0 100 100"', 'viewBox="-14 -16 128 124"')
        .replace('width="100%" height="100%"', `width="${size}" height="${Math.round(size * 124 / 128)}"`);
      const img = new Image();
      const done = ok => res(ok ? img : null);
      img.onload = () => done(true); img.onerror = () => done(false);
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      setTimeout(() => done(false), 1500);                 // не зависаем, если картинка не загрузилась
    }catch(e){ res(null); }
  });
}

function roundRect(ctx, x, y, w, h, r){
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

/* ── отрисовка ── */
async function render(canvas, data){
  data = data || collect();
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const bg = SEASON_BG[data.season] || SEASON_BG.summer;
  const grad = ctx.createLinearGradient(0, 0, 0, H); grad.addColorStop(0, bg[0]); grad.addColorStop(1, bg[1]);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(W - 120, 150, 260, 0, Math.PI * 2); ctx.fill();

  ctx.textAlign = 'left'; ctx.fillStyle = '#1B211D'; ctx.font = `600 78px ${FONT}`; ctx.fillText('Мой сад', 80, 150);
  ctx.fillStyle = '#4B564E'; ctx.font = `500 30px ${SANS}`;
  ctx.fillText(new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }), 80, 200);

  /* главное дерево */
  if (data.hero){
    const img = await treeImage(data.hero.type, data.hero.stage, data.season, 560);
    if (img) ctx.drawImage(img, (W - 560) / 2, 250, 560, 542);
    ctx.textAlign = 'center'; ctx.fillStyle = '#1B211D'; ctx.font = `600 52px ${FONT}`; ctx.fillText(data.hero.name, W / 2, 850);
    ctx.fillStyle = '#4B564E'; ctx.font = `500 30px ${SANS}`;
    ctx.fillText(data.cur ? `Ур. ${data.hero.stage + 1} из 7 · ${STAGE_NAMES[data.hero.stage]}` : 'Выращено', W / 2, 896);
  } else {
    ctx.textAlign = 'center'; ctx.fillStyle = '#4B564E'; ctx.font = `500 36px ${SANS}`; ctx.fillText('Здесь скоро вырастет первое дерево', W / 2, 560);
  }

  /* коллекция */
  const shown = data.coll.slice(0, 5);
  if (shown.length){
    const imgs = await Promise.all(shown.map(c => treeImage(c.type, 6, c.season, 150)));
    const gap = 24, size = 150, total = shown.length * size + (shown.length - 1) * gap, x0 = (W - total) / 2;
    ctx.textAlign = 'center';
    imgs.forEach((im, i) => {
      const x = x0 + i * (size + gap);
      ctx.fillStyle = 'rgba(255,255,255,.55)'; roundRect(ctx, x - 6, 960, size + 12, size + 54, 26); ctx.fill();
      if (im) ctx.drawImage(im, x, 968, size, size * 124 / 128);
      ctx.fillStyle = '#1B211D'; ctx.font = `600 24px ${SANS}`; ctx.fillText(shown[i].name, x + size / 2, 960 + size + 38);
    });
    if (data.coll.length > shown.length){ ctx.fillStyle = '#4B564E'; ctx.font = `500 26px ${SANS}`; ctx.textAlign = 'right'; ctx.fillText(`и ещё ${data.coll.length - shown.length}`, W - 80, 1196); }
  }

  /* цифры */
  const stats = [[String(data.count), data.count === 1 ? 'дерево' : 'деревьев'], [`${data.kinds}/${data.total}`, 'видов'], [data.avg !== null ? String(data.avg) : '—', 'средний счёт дня']];
  const bw = 290, bh = 130, gapS = 30, sx = (W - (3 * bw + 2 * gapS)) / 2, sy = 1230;
  stats.forEach(([v, l], i) => {
    const x = sx + i * (bw + gapS);
    ctx.fillStyle = 'rgba(255,255,255,.7)'; roundRect(ctx, x, sy, bw, bh, 28); ctx.fill();
    ctx.textAlign = 'center'; ctx.fillStyle = '#1B211D'; ctx.font = `600 54px ${FONT}`; ctx.fillText(v, x + bw / 2, sy + 62);
    ctx.fillStyle = '#4B564E'; ctx.font = `500 24px ${SANS}`; ctx.fillText(l, x + bw / 2, sy + 100);
  });
  ctx.textAlign = 'center'; ctx.fillStyle = '#7B857B'; ctx.font = `500 26px ${SANS}`; ctx.fillText('NavLife · осознанный день', W / 2, H - 28);
  return canvas;
}

/* ── отправка ── */
function toBlob(canvas){ return new Promise(res => { try{ canvas.toBlob(b => res(b), 'image/png'); }catch(e){ res(null); } }); }
function download(blob){
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'navlife-garden.png';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
async function share(canvas){
  const blob = await toBlob(canvas);
  if (!blob){ N.toast('Не удалось создать картинку'); return false; }
  const file = new File([blob], 'navlife-garden.png', { type: 'image/png' });
  try{
    if (navigator.canShare && navigator.canShare({ files: [file] })){
      await navigator.share({ files: [file], title: 'Мой сад в NavLife', text: 'Мой сад в NavLife' });
      return true;
    }
  }catch(e){ if (e && e.name === 'AbortError') return false; }
  download(blob); N.toast(':upload: Картинка сохранена', 2600);
  return true;
}

/* ── окно предпросмотра ── */
async function open(){
  if (!window.Garden){ N.toast('Сад недоступен'); return; }
  const data = collect();
  N.openModal(`
    <div class="modal-handle"></div>
    <div class="h2" style="margin-bottom:10px">:image: Мой сад</div>
    <div id="gsBox" style="border-radius:18px;overflow:hidden;background:var(--paper);border:1px solid var(--line);min-height:120px;display:grid;place-items:center">
      <span class="muted" id="gsWait">Рисую картинку…</span>
    </div>
    <div style="display:grid;gap:8px;margin-top:14px">
      <button class="btn btn-primary btn-full btn-lg" id="gsShare" type="button" disabled>:upload: Отправить</button>
      <button class="btn btn-ghost btn-full" id="gsSave" type="button" disabled>:image: Сохранить в файл</button>
      <button class="btn btn-ghost btn-full" id="gsClose" type="button">Закрыть</button>
    </div>
  `, async m => {
    m.querySelector('#gsClose').onclick = () => N.closeModal(m);
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'width:100%;height:auto;display:block';
    canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', 'Картинка с вашим садом');
    try{ await render(canvas, data); }catch(e){ console.warn('[GardenShare]', e); }
    const box = m.querySelector('#gsBox'); if (!box) return;
    box.innerHTML = ''; box.appendChild(canvas);
    const sh = m.querySelector('#gsShare'), sv = m.querySelector('#gsSave');
    sh.disabled = sv.disabled = false;
    sh.onclick = () => share(canvas);
    sv.onclick = async () => { const b = await toBlob(canvas); if (b){ download(b); N.toast(':image: Картинка сохранена', 2400); } };
  });
}

window.GardenShare = { open, render, collect, share };
console.log('[GardenShare] v1.0 loaded');
})();

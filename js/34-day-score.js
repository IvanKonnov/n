/* ═══ NAVLIFE · СЧЁТ ДНЯ · v2.1 ═══
   • Главная: кольцо 0–100 (среднее по привычкам, воде, делам и сну), подсказка, чипы
   • Среднее за неделю прямо на карточке
   • День на 80+ даёт бонусную каплю для дерева (раз в день)
   • Экран «Прогресс»: график счёта за 7 и 30 дней, среднее, лучший день, дней на 80+
   Подключать ПОСЛЕ 29-visual-extras.js */
(function(){
'use strict';
const N = window.__nav;
if (!N){ console.error('[DayScore] __nav not found'); return; }
const qs = (s, r = document) => r.querySelector(s);

const SLEEP_TARGET_H = 8;
const BONUS_AT = 80;                                  // счёт, с которого даётся бонусная капля
const CIRC = 2 * Math.PI * 40;                        // длина окружности кольца (r = 40)
const DOW = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
const MON = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const pad2 = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const daysAgo = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d; };

/* ── стили ── */
const STYLE_ID = 'navlife-dayscore-styles';
if (!document.getElementById(STYLE_ID)){
  const s = document.createElement('style');
  s.id = STYLE_ID;
  s.textContent = `
.ds-card{--ds-c:var(--moss);position:relative;overflow:hidden;display:flex;align-items:center;gap:16px;padding:16px 18px;margin:0 0 16px;border-radius:24px;
  background:var(--glass-bg,#fff);border:1px solid var(--glass-border,rgba(0,0,0,.06));
  box-shadow:0 12px 40px -14px rgba(0,0,0,.16),inset 0 1px 0 rgba(255,255,255,.6);
  animation:dsIn .7s cubic-bezier(.22,1,.36,1) both}
.ds-card::before{content:'';position:absolute;left:-40px;top:-50px;width:190px;height:190px;border-radius:50%;
  background:radial-gradient(circle,var(--ds-c) 0%,transparent 68%);opacity:.13;pointer-events:none;transition:opacity .6s}
html[data-theme="dark"] .ds-card{background:rgba(15,15,15,.8);box-shadow:0 12px 40px -14px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.05)}
.ds-card.s-hi{--ds-c:var(--moss)}
.ds-card.s-mid{--ds-c:var(--amber)}
.ds-card.s-lo{--ds-c:#C0553A}
@keyframes dsIn{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:none}}
.ds-ring{position:relative;flex:none;width:96px;height:96px}
.ds-ring svg{width:100%;height:100%;transform:rotate(-90deg);display:block;overflow:visible}
.ds-track{fill:none;stroke:var(--line,rgba(0,0,0,.08));stroke-width:8}
.ds-prog{fill:none;stroke:var(--ds-c);stroke-width:8;stroke-linecap:round;
  transition:stroke-dashoffset 1.1s cubic-bezier(.22,1,.36,1),stroke .4s;filter:drop-shadow(0 0 6px color-mix(in srgb,var(--ds-c) 45%,transparent))}
.ds-num{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}
.ds-num b{font-family:'Fraunces',serif;font-size:30px;font-weight:600;color:var(--ink);font-variant-numeric:tabular-nums}
.ds-num span{font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-mute);margin-top:3px}
.ds-body{position:relative;min-width:0;flex:1}
.ds-top{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.ds-eyebrow{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-mute);font-weight:600}
.ds-week{font-size:11px;color:var(--ink-mute);font-variant-numeric:tabular-nums;white-space:nowrap}
.ds-week b{color:var(--ink);font-weight:600}
.ds-hint{font-family:'Fraunces',serif;font-size:16px;font-weight:600;color:var(--ink);line-height:1.25;margin:3px 0 10px}
.ds-chips{display:flex;flex-wrap:wrap;gap:6px}
.ds-chip{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:100px;border:1px solid var(--line);background:var(--paper);
  font-size:12px;color:var(--ink-soft);cursor:pointer;font-family:inherit;transition:transform .25s cubic-bezier(.22,1,.36,1),border-color .2s}
.ds-chip:active{transform:scale(.95)}
.ds-chip b{color:var(--ink);font-weight:600;font-variant-numeric:tabular-nums}
.ds-chip i{width:7px;height:7px;border-radius:50%;background:var(--moss);flex:none}
.ds-chip.mid i{background:var(--amber)}
.ds-chip.lo i{background:#C0553A}
.ds-chip.na{opacity:.6}
.ds-chip.na i{background:var(--ink-mute);opacity:.5}
.ds-bonus{display:inline-flex;align-items:center;gap:6px;margin-top:10px;font-size:11.5px;color:var(--ink-mute)}
.ds-bonus .ic{color:#3F7CB0}
.ds-bonus.on{color:var(--moss);font-weight:600}
@media (max-width:360px){.ds-card{gap:12px;padding:14px}.ds-ring{width:84px;height:84px}.ds-num b{font-size:26px}}

/* история на экране «Прогресс» */
.ds-hist{margin-bottom:14px}
.ds-h-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:6px}
.ds-h-title{font-family:'Fraunces',serif;font-size:17px;font-weight:600;color:var(--ink)}
.ds-seg{display:inline-flex;padding:3px;border-radius:100px;background:var(--paper);border:1px solid var(--line)}
.ds-seg button{border:0;background:transparent;font:inherit;font-size:12px;font-weight:600;color:var(--ink-mute);padding:4px 12px;border-radius:100px;cursor:pointer;transition:all .25s cubic-bezier(.22,1,.36,1)}
.ds-seg button.on{background:var(--moss);color:#fff;box-shadow:0 4px 10px -4px var(--moss)}
.ds-h-sum{font-size:12.5px;color:var(--ink-mute);margin-bottom:8px}
.ds-h-sum b{color:var(--ink);font-weight:600;font-variant-numeric:tabular-nums}
.ds-h-chart{width:100%}
.ds-h-chart svg{width:100%;height:auto;display:block;overflow:visible}
.ds-bar{cursor:pointer;transition:opacity .2s,transform .3s cubic-bezier(.22,1,.36,1);transform-box:fill-box;transform-origin:50% 100%;animation:dsBar .7s cubic-bezier(.22,1,.36,1) both}
@keyframes dsBar{from{transform:scaleY(0)}to{transform:scaleY(1)}}
.ds-bar.hi{fill:var(--moss)} .ds-bar.mid{fill:var(--amber)} .ds-bar.lo{fill:#C0553A}
.ds-bar.empty{fill:var(--line);cursor:default}
.ds-bar.today{stroke:var(--ink);stroke-width:1.2}
.ds-bar.sel{opacity:1;filter:brightness(1.12)}
.ds-h-chart.has-sel .ds-bar:not(.sel){opacity:.55}
.ds-grid{stroke:var(--line);stroke-width:1;stroke-dasharray:3 4}
.ds-grid-bonus{stroke:var(--moss);opacity:.5}
.ds-lbl{font-size:9px;fill:var(--ink-mute);text-anchor:middle;font-family:inherit}
.ds-h-cap{font-size:12.5px;color:var(--ink-mute);min-height:18px;margin-top:6px}
.ds-h-cap b{color:var(--ink)}
@media (prefers-reduced-motion:reduce){.ds-card,.ds-bar{animation:none}.ds-prog{transition:none}}
  `;
  document.head.appendChild(s);
}

/* ── расчёт (без побочных эффектов: ничего не создаёт в данных) ── */
const fmtL = ml => (Math.round(ml / 100) / 10).toString().replace('.', ',');
const clamp01 = x => Math.max(0, Math.min(1, x));

function compute(ds){
  ds = ds || N.todayKey();
  const parts = [];

  /* привычки: у каждой доля выполнения (4 из 8 стаканов = 50%); привычки, созданные позже этого дня, не считаем */
  const habits = (N.S.habits || []).filter(h => !h.createdAt || h.createdAt <= ds);
  if (habits.length){
    let sum = 0, done = 0;
    habits.forEach(h => {
      const t = h.target || 1, v = (h.log && h.log[ds]) || 0;
      sum += clamp01(v / t); if (v >= t) done++;
    });
    parts.push({ key:'habits', label:'Привычки', pct: sum / habits.length, text: `${done}/${habits.length}`, go:'habits' });
  } else parts.push({ key:'habits', label:'Привычки', pct:null, text:'—', go:'habits' });

  /* вода (читаем напрямую, чтобы не создавать пустые дни) */
  const nd = N.S.nutrition && N.S.nutrition.days && N.S.nutrition.days[ds];
  const ml = nd ? (Number(nd.water) || 0) : 0;
  const goal = Math.max(1, (N.S.nutrition && N.S.nutrition.goals && N.S.nutrition.goals.water) || 2000);
  parts.push({ key:'water', label:'Вода', pct: clamp01(ml / goal), text: `${fmtL(ml)}/${fmtL(goal)} л`, go:'nutrition' });

  /* дела */
  const items = N.itemsForDate ? N.itemsForDate(ds) : [];
  if (items.length){
    const done = items.filter(i => i.completed).length;
    parts.push({ key:'tasks', label:'Дела', pct: done / items.length, text: `${done}/${items.length}`, go:'schedule' });
  } else parts.push({ key:'tasks', label:'Дела', pct:null, text:'—', go:'schedule' });

  /* сон — только если записан */
  const sl = N.S.sleep && N.S.sleep[ds];
  if (sl && Number(sl.hours) > 0){
    const h = Number(sl.hours);
    parts.push({ key:'sleep', label:'Сон', pct: clamp01(h / SLEEP_TARGET_H), text: `${Math.round(h * 10) / 10} ч`.replace('.', ','), go:null });
  } else parts.push({ key:'sleep', label:'Сон', pct:null, text:'—', go:null });

  const used = parts.filter(p => p.pct !== null);
  const score = used.length ? Math.round(used.reduce((a, p) => a + p.pct, 0) / used.length * 100) : 0;
  return { score, parts, used, ds };
}

/* был ли в этот день хоть какой-то след (иначе столбик пустой, а не «0») */
function hasData(ds){
  if ((N.S.habits || []).some(h => (!h.createdAt || h.createdAt <= ds) && h.log && h.log[ds] > 0)) return true;
  const nd = N.S.nutrition && N.S.nutrition.days && N.S.nutrition.days[ds];
  if (nd && Number(nd.water) > 0) return true;
  if (N.S.navlife && N.S.navlife.schedule.some(i => i.date === ds && i.completed)) return true;
  if (N.S.sleep && N.S.sleep[ds] && Number(N.S.sleep[ds].hours) > 0) return true;
  return false;
}

function history(n){
  const out = [];
  for (let i = n - 1; i >= 0; i--){
    const d = daysAgo(i), ds = ymd(d);
    out.push({ ds, d, score: (i === 0 || hasData(ds)) ? compute(ds).score : null, today: i === 0 });
  }
  return out;
}
function stats(list){
  const vals = list.filter(x => x.score !== null);
  if (!vals.length) return { avg: null, best: null, hi: 0, days: 0 };
  const best = vals.reduce((a, b) => b.score > a.score ? b : a);
  return { avg: Math.round(vals.reduce((a, x) => a + x.score, 0) / vals.length), best, hi: vals.filter(x => x.score >= BONUS_AT).length, days: vals.length };
}
const weekAvg = () => stats(history(7)).avg;

function hintFor(r){
  if (window.Garden && Garden.status().rest) return 'Ты отдыхаешь — счёт без давления';
  if (r.used.length <= 1 && r.used[0] && r.used[0].key === 'water' && r.score === 0) return 'Начни с воды или добавь привычку';
  if (r.score >= 100) return 'Идеальный день';
  if (r.score >= 90) return 'Отличный день — так держать';
  const weak = r.used.slice().sort((a, b) => a.pct - b.pct)[0];
  if (!weak || weak.pct >= .999) return 'Хороший день';
  return `Подтяни «${weak.label}»`;
}
const tone = s => s >= 70 ? 'hi' : s >= 40 ? 'mid' : 'lo';
const chipTone = p => p.pct === null ? 'na' : p.pct >= .8 ? 'hi' : p.pct >= .4 ? 'mid' : 'lo';

/* ── карточка на главной ── */
function bonusEarned(){
  const l = N.S.meta && N.S.meta.waterLog && N.S.meta.waterLog[N.todayKey()];
  return !!(l && l.dayScore);
}
function cardHtml(r, wk){
  const earned = bonusEarned();
  return `
  <div class="ds-card s-${tone(r.score)}" data-day-score>
    <div class="ds-ring">
      <svg viewBox="0 0 100 100" aria-hidden="true"><circle class="ds-track" cx="50" cy="50" r="40"/><circle class="ds-prog" cx="50" cy="50" r="40" stroke-dasharray="${CIRC.toFixed(2)}" stroke-dashoffset="${CIRC.toFixed(2)}" data-score="${r.score}"/></svg>
      <div class="ds-num"><b data-ds-num>0</b><span>из 100</span></div>
    </div>
    <div class="ds-body">
      <div class="ds-top"><div class="ds-eyebrow">Счёт дня</div>${wk !== null ? `<div class="ds-week">неделя · <b>${wk}</b></div>` : ''}</div>
      <div class="ds-hint">${hintFor(r)}</div>
      <div class="ds-chips">
        ${r.parts.map(p => `<button type="button" class="ds-chip ${chipTone(p)}" data-ds-part="${p.key}"><i></i>${p.label} <b>${p.text}</b></button>`).join('')}
      </div>
      <div class="ds-bonus ${earned ? 'on' : ''}">:droplet: ${earned ? 'Бонусная капля за день получена' : r.score >= BONUS_AT ? 'Бонусная капля уже в пути' : `${BONUS_AT}+ очков — бонусная капля для дерева`}</div>
    </div>
  </div>`;
}

function animate(card, score){
  const prog = card.querySelector('.ds-prog'), num = card.querySelector('[data-ds-num]');
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce){ prog.style.strokeDashoffset = CIRC * (1 - score / 100); num.textContent = score; return; }
  requestAnimationFrame(() => requestAnimationFrame(() => { prog.style.strokeDashoffset = CIRC * (1 - score / 100); }));
  const t0 = performance.now(), dur = 900;
  (function tick(now){
    const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    num.textContent = Math.round(score * e);
    if (k < 1) requestAnimationFrame(tick);
  })(t0);
}

function bind(card, r){
  card.querySelectorAll('[data-ds-part]').forEach(b => b.onclick = () => {
    const p = r.parts.find(x => x.key === b.dataset.dsPart);
    N.SFX && N.SFX.tap && N.SFX.tap();
    if (!p) return;
    if (p.go) N.go(p.go);
    else if (window.Sleep && Sleep.open){ try{ Sleep.open(); }catch(e){} }
  });
}

function mount(){
  const host = qs('#screens');
  if (!host) return;
  const header = host.querySelector('.between');
  if (!header || !header.parentNode) return;

  const r = compute();
  /* бонусная капля за день на 80+ (раз в день) */
  if (r.score >= BONUS_AT && window.Garden && Garden.award && Garden.award(1, 'отличный день', 'dayScore')) Garden.bump('days80');   // +1 капля и шаг к открытию клёна

  const existing = host.querySelector('[data-day-score]');
  const wrap = document.createElement('div');
  wrap.innerHTML = cardHtml(r, weekAvg());
  const card = wrap.firstElementChild;
  if (existing){ card.style.animation = 'none'; existing.replaceWith(card); }
  else header.parentNode.insertBefore(card, header.nextSibling);
  bind(card, r);
  animate(card, r.score);
}

/* ── график на экране «Прогресс» ── */
function chartSvg(list, selDs){
  const W = 320, H = 132, padX = 6, top = 10, base = 108, n = list.length;
  const slot = (W - padX * 2) / n, bw = Math.min(26, slot * (n > 14 ? .68 : .6));
  const y = s => base - (base - top) * s / 100;
  let g = `<line class="ds-grid" x1="${padX}" x2="${W - padX}" y1="${base}" y2="${base}"/>`
        + `<line class="ds-grid ds-grid-bonus" x1="${padX}" x2="${W - padX}" y1="${y(BONUS_AT).toFixed(1)}" y2="${y(BONUS_AT).toFixed(1)}"/>`
        + `<text class="ds-lbl" x="${W - padX}" y="${(y(BONUS_AT) - 3).toFixed(1)}" style="text-anchor:end">${BONUS_AT}</text>`;
  list.forEach((it, i) => {
    const cx = padX + slot * i + slot / 2, lbl = `${DOW[it.d.getDay()]} ${it.d.getDate()} ${MON[it.d.getMonth()]}`;
    if (it.score === null){
      g += `<rect class="ds-bar empty" x="${(cx - bw / 2).toFixed(1)}" y="${base - 3}" width="${bw.toFixed(1)}" height="3" rx="1.5" role="img" aria-label="${lbl}: нет данных"/>`;
    } else {
      const h = Math.max(3, (base - top) * it.score / 100);
      g += `<rect class="ds-bar ${tone(it.score)}${it.today ? ' today' : ''}${it.ds === selDs ? ' sel' : ''}" data-ds="${it.ds}" data-s="${it.score}" data-l="${lbl}" x="${(cx - bw / 2).toFixed(1)}" y="${(base - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(5, bw / 2).toFixed(1)}" style="animation-delay:${(i * 18)}ms" role="img" aria-label="${lbl}: ${it.score} из 100"/>`;
    }
    const showLbl = n <= 7 || i % 5 === 0 || i === n - 1;
    if (showLbl) g += `<text class="ds-lbl" x="${cx.toFixed(1)}" y="${H - 6}">${n <= 7 ? DOW[it.d.getDay()] : it.d.getDate()}</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="График счёта дня">${g}</svg>`;
}
function histHtml(range){
  const list = history(range), st = stats(list);
  const sum = st.avg === null
    ? 'Пока нет данных — выполни привычку или выпей воды.'
    : `Среднее <b>${st.avg}</b> · лучший день <b>${st.best.score}</b> (${DOW[st.best.d.getDay()]} ${st.best.d.getDate()}) · ${BONUS_AT}+ очков: <b>${st.hi}</b> ${st.hi === 1 ? 'день' : st.hi > 1 && st.hi < 5 ? 'дня' : 'дней'}`;
  return `
  <div class="card ds-hist" data-ds-history data-range="${range}">
    <div class="ds-h-head">
      <div class="ds-h-title">Счёт дня</div>
      <div class="ds-seg" role="group" aria-label="Период">
        <button type="button" data-ds-range="7" class="${range === 7 ? 'on' : ''}">7 дн</button>
        <button type="button" data-ds-range="30" class="${range === 30 ? 'on' : ''}">30 дн</button>
      </div>
    </div>
    <div class="ds-h-sum">${sum}</div>
    <div class="ds-h-chart">${chartSvg(list)}</div>
    <div class="ds-h-cap" aria-live="polite">Нажми на столбик, чтобы увидеть день</div>
  </div>`;
}
function bindHist(card){
  card.querySelectorAll('[data-ds-range]').forEach(b => b.onclick = () => {
    const range = Number(b.dataset.dsRange);
    N.S.meta = N.S.meta || {}; N.S.meta.dayScoreRange = range; N.saveState();
    const w = document.createElement('div'); w.innerHTML = histHtml(range);
    const fresh = w.firstElementChild; card.replaceWith(fresh); bindHist(fresh);
  });
  const chart = card.querySelector('.ds-h-chart'), cap = card.querySelector('.ds-h-cap');
  chart.addEventListener('click', e => {
    const bar = e.target.closest && e.target.closest('.ds-bar[data-ds]');
    if (!bar) return;
    chart.querySelectorAll('.ds-bar').forEach(x => x.classList.toggle('sel', x === bar));
    chart.classList.add('has-sel');
    const r = compute(bar.dataset.ds);
    const det = r.used.map(p => `${p.label.toLowerCase()} ${p.text}`).join(' · ');
    cap.innerHTML = `<b>${bar.dataset.l}</b>: ${bar.dataset.s} из 100${det ? ' — ' + det : ''}`;
  });
}
function mountHistory(){
  const host = qs('#screens');
  if (!host || host.querySelector('[data-ds-history]')) return;
  const anchor = host.querySelector('.hero') || host.querySelector('.h1');
  if (!anchor || !anchor.parentNode) return;
  const range = (N.S.meta && N.S.meta.dayScoreRange) === 30 ? 30 : 7;
  const w = document.createElement('div'); w.innerHTML = histHtml(range);
  const card = w.firstElementChild;
  anchor.parentNode.insertBefore(card, anchor.nextSibling);
  bindHist(card);
}

window.App.hooks.afterGo.push(name => {
  if (name === 'today') mount();
  else if (name === 'stats') mountHistory();
});

/* живое обновление при отметке привычки на самой главной */
const _toggle = window.Habits && window.Habits.toggle;
if (_toggle){
  window.Habits.toggle = function(){
    const out = _toggle.apply(this, arguments);
    setTimeout(() => { if (qs('[data-day-score]')) mount(); }, 60);
    return out;
  };
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && qs('[data-day-score]')) mount(); });

window.DayScore = { compute, history, stats, weekAvg, refresh: mount, BONUS_AT };
console.log('[DayScore] v2.1 loaded');
})();

/* ═══ NAVLIFE · НЕДЕЛЬНЫЙ РАЗБОР · v1.0 ═══
   Карточка на экране «Прогресс» → окно с разбором за 7 дней:
   • средний счёт и сравнение с прошлой неделей, лучший день
   • что влияет на твой день: сон, вода, привычки, фокус, настроение, дни недели
     (связи считаются честно: каждая часть сравнивается с остальным счётом, без самоповтора)
   • победы недели из вечерних итогов и совет на следующую неделю
   Все расчёты — на устройстве. Подключать ПОСЛЕ 34-day-score.js */
(function(){
'use strict';
const N = window.__nav;
if (!N){ console.error('[Weekly] __nav not found'); return; }
const qs = (s, r = document) => r.querySelector(s);
const esc = N.esc;

const WINDOW_DAYS = 28;       // период для поиска связей
const MIN_GROUP = 3;          // минимум дней в каждой группе сравнения
const MIN_DIFF = 6;           // минимальная разница в очках, чтобы считать связь заметной
const DOW_FULL = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
const DOW_ON = ['воскресеньям', 'понедельникам', 'вторникам', 'средам', 'четвергам', 'пятницам', 'субботам'];
const plural = (n, a, b, c) => { const m = Math.abs(n) % 100, k = m % 10; return (m > 10 && m < 20) ? c : k === 1 ? a : (k >= 2 && k <= 4) ? b : c; };
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const round = x => Math.round(x);

const STYLE_ID = 'navlife-weekly-styles';
if (!document.getElementById(STYLE_ID)){
  const s = document.createElement('style'); s.id = STYLE_ID;
  s.textContent = `
.wk-card{display:flex;align-items:center;gap:14px;margin-bottom:14px;padding:14px 16px}
.wk-ico{flex:none;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;font-size:22px;color:#fff;background:linear-gradient(135deg,var(--moss),#6FA37C)}
.wk-body{flex:1;min-width:0}
.wk-title{font-family:'Fraunces',serif;font-size:16px;font-weight:600;color:var(--ink)}
.wk-sub{font-size:12.5px;color:var(--ink-mute);margin-top:2px;line-height:1.35}
.wk-delta{display:inline-flex;align-items:center;gap:3px;font-weight:600}
.wk-delta.up{color:var(--moss)} .wk-delta.down{color:#C0553A}
.wk-tiles{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:12px 0 4px}
.wk-tile{padding:12px;border-radius:14px;background:var(--paper);border:1px solid var(--line)}
.wk-tile b{display:block;font-family:'Fraunces',serif;font-size:24px;font-weight:600;color:var(--ink);line-height:1.1}
.wk-tile span{font-size:11.5px;color:var(--ink-mute)}
.wk-h{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-mute);font-weight:600;margin:18px 0 8px}
.wk-ins{padding:12px 14px;border-radius:14px;background:var(--paper);border:1px solid var(--line);margin-bottom:8px}
.wk-ins-t{display:flex;gap:10px;align-items:flex-start;font-size:14px;color:var(--ink);line-height:1.4}
.wk-ins-t .ic{font-size:18px;color:var(--moss);flex:none;margin-top:1px}
.wk-bars{display:grid;gap:5px;margin-top:10px}
.wk-bar{display:grid;grid-template-columns:92px 1fr 30px;align-items:center;gap:8px;font-size:11.5px;color:var(--ink-mute)}
.wk-bar i{display:block;height:7px;border-radius:4px;background:var(--line);overflow:hidden}
.wk-bar i::after{content:'';display:block;height:100%;width:var(--w);border-radius:4px;background:var(--moss)}
.wk-bar.lo i::after{background:var(--amber)}
.wk-bar b{color:var(--ink);font-variant-numeric:tabular-nums;text-align:right}
.wk-note{font-size:11.5px;color:var(--ink-mute);line-height:1.45;margin-top:6px}
.wk-list{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.wk-list li{display:flex;gap:8px;align-items:flex-start;font-size:14px;color:var(--ink);line-height:1.4}
.wk-list .ic{color:var(--ic-gold,#D99A2B);flex:none;margin-top:2px}
  `;
  document.head.appendChild(s);
}

/* ── сбор данных ── */
function rows(n){
  const out = [];
  for (const it of DayScore.history(n)){
    if (it.score === null) continue;
    const r = DayScore.compute(it.ds), P = {};
    r.parts.forEach(p => { P[p.key] = p; });
    const mood = N.S.mood && N.S.mood[it.ds] && Number(N.S.mood[it.ds].m) > 0 ? Number(N.S.mood[it.ds].m) : null;
    const focus = (N.S.meta.focusLog && N.S.meta.focusLog[it.ds]) || 0;
    out.push({ ds: it.ds, d: it.d, score: it.score, P, mood, focus });
  }
  return out;
}
/* счёт без выбранной части — чтобы не сравнивать часть саму с собой */
function without(row, key){
  const used = Object.values(row.P).filter(p => p.pct !== null && p.key !== key);
  return used.length ? avg(used.map(p => p.pct)) * 100 : null;
}

function compare(label, icon, list, pred, valueOf, names, unit){
  const A = [], B = [];
  list.forEach(r => { const v = valueOf(r); if (v === null) return; (pred(r) ? A : B).push(v); });
  if (A.length < MIN_GROUP || B.length < MIN_GROUP) return null;
  const a = avg(A), b = avg(B), diff = a - b;
  if (Math.abs(diff) < MIN_DIFF) return null;
  return { icon, diff, a: { name: names[0], v: a, n: A.length }, b: { name: names[1], v: b, n: B.length }, text: label(diff, A.length + B.length), unit };
}
const upDown = d => d > 0 ? 'выше' : 'ниже';

function insights(list){
  const out = [];
  const add = x => { if (x) out.push(x); };
  add(compare((d, n) => `В дни, когда ты спишь 7+ часов, остальные части дня ${upDown(d)} в среднем на ${Math.abs(round(d))} очков (по ${n} ${plural(n, 'дню', 'дням', 'дням')}).`,
    'moon', list.filter(r => r.P.sleep.pct !== null), r => r.P.sleep.pct >= .875, r => without(r, 'sleep'), ['Сон 7+ ч', 'Сон меньше'], ''));
  add(compare((d, n) => `Когда выпита почти вся норма воды, остальной день ${upDown(d)} на ${Math.abs(round(d))} очков (${n} ${plural(n, 'день', 'дня', 'дней')}).`,
    'droplet', list, r => r.P.water.pct >= .8, r => without(r, 'water'), ['Вода ≥ 80%', 'Вода меньше'], ''));
  add(compare((d, n) => `В дни с привычками на 80%+ остальные дела идут ${d > 0 ? 'лучше' : 'хуже'}: разница ${Math.abs(round(d))} очков (${n} ${plural(n, 'день', 'дня', 'дней')}).`,
    'sprout', list.filter(r => r.P.habits.pct !== null), r => r.P.habits.pct >= .8, r => without(r, 'habits'), ['Привычки ≥ 80%', 'Привычки меньше'], ''));
  add(compare((d, n) => `В дни с фокус-сессиями счёт ${upDown(d)} на ${Math.abs(round(d))} очков (${n} ${plural(n, 'день', 'дня', 'дней')}).`,
    'timer', list, r => r.focus >= 25, r => r.score, ['С фокусом', 'Без фокуса'], ''));
  add(compare((d, n) => `Хорошее настроение (4–5) и счёт дня связаны: в такие дни он ${upDown(d)} на ${Math.abs(round(d))} очков (${n} ${plural(n, 'день', 'дня', 'дней')}).`,
    'smile', list.filter(r => r.mood !== null), r => r.mood >= 4, r => r.score, ['Настроение 4–5', 'Настроение 1–3'], ''));
  /* дни недели */
  const by = {}; list.forEach(r => { (by[r.d.getDay()] = by[r.d.getDay()] || []).push(r.score); });
  const dows = Object.keys(by).filter(k => by[k].length >= 2).map(k => ({ k: Number(k), v: avg(by[k]), n: by[k].length }));
  if (dows.length >= 3){
    dows.sort((x, y) => y.v - x.v);
    const best = dows[0], worst = dows[dows.length - 1];
    if (best.v - worst.v >= MIN_DIFF) out.push({ icon: 'calendar-days', diff: best.v - worst.v,
      text: `Лучше всего у тебя получается по ${DOW_ON[best.k]} (в среднем ${round(best.v)}), сложнее — по ${DOW_ON[worst.k]} (${round(worst.v)}).`,
      a: { name: DOW_FULL[best.k], v: best.v, n: best.n }, b: { name: DOW_FULL[worst.k], v: worst.v, n: worst.n } });
  }
  return out.sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff)).slice(0, 4);
}

const TIPS = {
  habits: 'Привяжи одну привычку к уже существующему действию — например, к утреннему кофе. Начни с самой лёгкой.',
  water: 'Поставь стакан воды на видное место и пей по одному при каждом новом деле — так норма набирается сама.',
  tasks: 'Планируй на день не больше трёх главных дел и ставь их на конкретное время — так их проще закрыть.',
  sleep: 'Выбери время «отбоя» и сдвигай его на 15 минут в неделю. Запиши сон — приложение покажет, как он влияет на день.'
};

function build(){
  const all = rows(WINDOW_DAYS);
  const last7 = DayScore.history(7).filter(x => x.score !== null);
  const prev = DayScore.history(14).slice(0, 7).filter(x => x.score !== null);
  const wkAvg = last7.length ? round(avg(last7.map(x => x.score))) : null;
  const prevAvg = prev.length ? round(avg(prev.map(x => x.score))) : null;
  const best = last7.length ? last7.reduce((a, b) => b.score > a.score ? b : a) : null;
  const week = all.filter(r => last7.some(x => x.ds === r.ds));
  const g = window.Garden ? Garden.getState() : { pourLog: {} };
  const poured = last7.concat(DayScore.history(7).filter(x => x.score === null)).reduce((s, x) => s + ((g.pourLog && g.pourLog[x.ds]) || 0), 0);
  const focus = week.reduce((s, r) => s + r.focus, 0);
  const wins = Object.entries((N.S.meta && N.S.meta.evening) || {}).filter(([ds]) => DayScore.history(7).some(x => x.ds === ds)).sort().map(([, e]) => e.win);
  /* самая слабая часть недели */
  const avgs = ['habits', 'water', 'tasks', 'sleep'].map(k => { const v = week.map(r => r.P[k].pct).filter(x => x !== null); return { k, v: v.length ? avg(v) : null }; }).filter(x => x.v !== null);
  const weak = avgs.length ? avgs.reduce((a, b) => b.v < a.v ? b : a) : null;
  return { all, wkAvg, prevAvg, best, poured, focus, wins, weak, enough: all.length >= 5, ins: all.length >= 5 ? insights(all) : [] };
}

function deltaHtml(a, b){
  if (a === null || b === null) return '';
  const d = a - b;
  if (!d) return '<span class="wk-delta">как и на прошлой неделе</span>';
  return `<span class="wk-delta ${d > 0 ? 'up' : 'down'}">:${d > 0 ? 'trending-up' : 'trending-down'}: ${d > 0 ? '+' : ''}${d} к прошлой неделе</span>`;
}

function openModal(){
  const d = build();
  const DOW = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  const insHtml = d.ins.length ? d.ins.map(i => `
      <div class="wk-ins">
        <div class="wk-ins-t">:${i.icon}: <span>${i.text}</span></div>
        <div class="wk-bars">
          ${[i.a, i.b].map((x, k) => `<div class="wk-bar ${k ? 'lo' : ''}"><span>${x.name}</span><i style="--w:${Math.max(4, round(x.v))}%"></i><b>${round(x.v)}</b></div>`).join('')}
        </div>
      </div>`).join('')
    : `<p class="wk-note">${d.enough ? 'Явных связей пока не видно — это нормально. Чем дольше ведёшь учёт, тем точнее будет разбор.' : 'Пока мало данных: нужно хотя бы 5 дней с записями. Продолжай — разбор появится сам.'}</p>`;
  N.openModal(`
    <div class="modal-handle"></div>
    <div class="h2" style="margin-bottom:2px">:chart-column: Недельный разбор</div>
    <p class="muted" style="margin-bottom:4px">${d.wkAvg === null ? 'За эту неделю пока нет данных.' : `Средний счёт дня — <b>${d.wkAvg}</b> ${deltaHtml(d.wkAvg, d.prevAvg)}`}</p>
    <div class="wk-tiles">
      <div class="wk-tile"><b>${d.best ? d.best.score : '—'}</b><span>${d.best ? `лучший день · ${DOW[d.best.d.getDay()]} ${d.best.d.getDate()}` : 'лучший день'}</span></div>
      <div class="wk-tile"><b>${d.poured}</b><span>капель влито в дерево</span></div>
      <div class="wk-tile"><b>${d.focus}</b><span>минут фокуса</span></div>
      <div class="wk-tile"><b>${d.wins.length}</b><span>${plural(d.wins.length, 'вечерний итог', 'вечерних итога', 'вечерних итогов')}</span></div>
    </div>
    <div class="wk-h">Что влияет на твой день</div>
    ${insHtml}
    <p class="wk-note">Это связи, а не доказательства причины: так выглядят твои последние ${WINDOW_DAYS} дней.</p>
    ${d.wins.length ? `<div class="wk-h">Победы недели</div><ul class="wk-list">${d.wins.map(w => `<li>:star: <span>${esc(w)}</span></li>`).join('')}</ul>` : ''}
    ${d.weak && d.weak.v < .8 ? `<div class="wk-h">На следующую неделю</div><div class="wk-ins"><div class="wk-ins-t">:flag: <span><b>Подтяни «${{ habits: 'Привычки', water: 'Вода', tasks: 'Дела', sleep: 'Сон' }[d.weak.k]}»</b> (сейчас ${round(d.weak.v * 100)}%). ${TIPS[d.weak.k]}</span></div></div>` : ''}
    <button class="btn btn-primary btn-full" id="wkClose" type="button" style="margin-top:16px">Закрыть</button>
  `, m => { m.querySelector('#wkClose').onclick = () => N.closeModal(m); });
}

function mount(){
  const host = qs('#screens');
  if (!host || host.querySelector('[data-weekly-card]') || !window.DayScore) return;
  const anchor = host.querySelector('[data-ds-history]') || host.querySelector('.hero') || host.querySelector('.h1');
  if (!anchor || !anchor.parentNode) return;
  const d = build();
  const sub = d.wkAvg === null ? 'Пока мало данных — продолжай вести день'
    : `Средний счёт <b>${d.wkAvg}</b> ${deltaHtml(d.wkAvg, d.prevAvg)}`;
  const w = document.createElement('div');
  w.innerHTML = `
  <div class="card wk-card" data-weekly-card>
    <div class="wk-ico">:chart-column:</div>
    <div class="wk-body"><div class="wk-title">Недельный разбор</div><div class="wk-sub">${sub}</div></div>
    <button class="btn btn-ghost btn-sm" data-wk-open type="button">Открыть</button>
  </div>`;
  const card = w.firstElementChild;
  anchor.parentNode.insertBefore(card, anchor.nextSibling);
  card.querySelector('[data-wk-open]').onclick = () => { N.SFX.tap(); openModal(); };
}

window.App.hooks.afterGo.push(name => { if (name === 'stats') setTimeout(mount, 0); });
window.WeeklyReview = { open: openModal, build, insights, mount };
console.log('[Weekly] v1.0 loaded');
})();

/* ═══ NAVLIFE · ШКАЛА ДНЯ · v1.0 ═══
   В расписании (режим «День») над списком — вертикальная шкала времени:
   цветные блоки с иконками, линия «сейчас», перекрывающиеся дела — рядом друг с другом.
   • нажатие на блок — отметить выполненным / вернуть в план
   • кнопка с таймером в блоке — запустить фокус-сессию на это дело
   • масштаб − / +, свернуть/развернуть; выбор запоминается
   Подключать ПОСЛЕ 39-focus-timer.js */
(function(){
'use strict';
const N = window.__nav;
if (!N){ console.error('[Timeline] __nav not found'); return; }
const qs = (s, r = document) => r.querySelector(s);
const esc = N.esc;

const ZOOMS = [40, 56, 76];                  // пикселей на час
const KEYWORDS = [
  [/вод[аыу]|пить|стакан/i, 'droplet'], [/трениров|зал\b|спорт|бег\b|йог/i, 'dumbbell'], [/обед|завтрак|ужин|перекус|еда\b/i, 'utensils'],
  [/\bсон\b|спать|отбой/i, 'moon'], [/работ|проект|встреч|созвон|отчёт/i, 'briefcase'], [/чита|книг|учёб|урок|курс|английск/i, 'book-open'],
  [/медит|дыхан/i, 'flower-2'], [/прогулк|шаги|пройти/i, 'footprints'], [/кофе|перерыв/i, 'coffee'], [/врач|лекарств|таблет|витамин/i, 'pill']
];

const STYLE_ID = 'navlife-timeline-styles';
if (!document.getElementById(STYLE_ID)){
  const s = document.createElement('style'); s.id = STYLE_ID;
  s.textContent = `
.tl-card{margin-bottom:14px;padding:14px 14px 10px}
.tl-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.tl-title{font-family:'Fraunces',serif;font-size:16px;font-weight:600;color:var(--ink)}
.tl-sub{font-size:12px;color:var(--ink-mute);margin-top:1px}
.tl-tools{display:flex;gap:6px}
.tl-tools button{width:34px;height:34px;border-radius:10px;border:1px solid var(--line);background:var(--paper);color:var(--ink-soft);font-size:16px;cursor:pointer;display:grid;place-items:center}
.tl-tools button:disabled{opacity:.4;cursor:default}
.tl-scroll{margin-top:10px;max-height:360px;overflow:auto;border-radius:14px;position:relative;-webkit-overflow-scrolling:touch}
.tl-grid{position:relative;margin-right:2px}
.tl-hour{position:absolute;left:0;right:0;border-top:1px solid var(--line-soft,rgba(0,0,0,.07))}
.tl-hour span{position:absolute;left:0;top:-7px;width:40px;font-size:10.5px;color:var(--ink-mute);font-variant-numeric:tabular-nums;background:transparent}
.tl-events{position:absolute;left:46px;right:4px;top:0;bottom:0}
.tl-ev{position:absolute;box-sizing:border-box;padding:5px 8px;border-radius:10px;overflow:hidden;cursor:pointer;display:flex;align-items:center;gap:7px;
  background:rgba(63,124,176,.14);border:1px solid rgba(63,124,176,.28);border-left:3px solid #3F7CB0;color:var(--ink);transition:transform .25s cubic-bezier(.22,1,.36,1),box-shadow .25s}
.tl-ev:active{transform:scale(.98)}
.tl-ev:focus-visible{outline:2px solid var(--moss);outline-offset:1px}
.tl-ev.done{background:rgba(63,97,82,.14);border-color:rgba(63,97,82,.3);border-left-color:var(--moss);opacity:.82}
.tl-ev.done .tl-t{text-decoration:line-through;text-decoration-color:rgba(0,0,0,.3)}
.tl-ev.late{background:rgba(192,85,58,.12);border-color:rgba(192,85,58,.3);border-left-color:#C0553A}
.tl-ev.now{background:rgba(217,154,43,.2);border-color:rgba(217,154,43,.5);border-left-color:#D99A2B;box-shadow:0 6px 18px -8px rgba(217,154,43,.6)}
.tl-ic{flex:none;font-size:15px;color:var(--ink-soft)}
.tl-ev.done .tl-ic{color:var(--moss)} .tl-ev.late .tl-ic{color:#C0553A} .tl-ev.now .tl-ic{color:#B87F35}
.tl-tx{min-width:0;flex:1;display:flex;flex-direction:column;line-height:1.2}
.tl-t{font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tl-time{font-size:10.5px;color:var(--ink-mute);font-variant-numeric:tabular-nums}
.tl-fx{flex:none;width:26px;height:26px;border-radius:8px;border:0;background:rgba(255,255,255,.55);color:var(--ink-soft);font-size:14px;cursor:pointer;display:grid;place-items:center}
html[data-theme="dark"] .tl-fx{background:rgba(255,255,255,.1)}
.tl-now-line{position:absolute;left:40px;right:0;height:0;border-top:2px solid #E0503A;z-index:5;pointer-events:none}
.tl-now-line::before{content:'';position:absolute;left:-5px;top:-6px;width:10px;height:10px;border-radius:50%;background:#E0503A}
.tl-empty{padding:18px 8px 10px;text-align:center;font-size:13px;color:var(--ink-mute)}
  `;
  document.head.appendChild(s);
}

const meta = () => { N.S.meta = N.S.meta || {}; return N.S.meta; };
const minutes = t => N.toMin(t || '00:00');
const clock = m => N.fmtMinToClock(m);

function iconFor(it){
  const t = it.title || '';
  if (window.NLIcons){
    const first = NLIcons.split(t).find(p => p.i);
    if (first && NLIcons.split(t)[0] && NLIcons.split(t)[0].i) return first.i;
  }
  const plain = window.NLIcons ? NLIcons.strip(t) : t;
  for (const [re, ic] of KEYWORDS) if (re.test(plain)) return ic;
  return 'circle';
}

/* колонки для перекрывающихся дел */
function layout(items){
  const ev = items.map(it => { const s = minutes(it.startTime); return { it, s, e: Math.max(minutes(it.endTime), s + 15) }; })
    .sort((a, b) => a.s - b.s || a.e - b.e);
  let cluster = [], clusterEnd = -1;
  const flush = () => { const n = cluster.reduce((m, x) => Math.max(m, x.c + 1), 1); cluster.forEach(x => { x.cols = n; }); cluster = []; };
  const ends = [];
  ev.forEach(x => {
    if (x.s >= clusterEnd){ flush(); ends.length = 0; }
    let c = ends.findIndex(end => end <= x.s);
    if (c < 0){ c = ends.length; ends.push(0); }
    ends[c] = x.e; x.c = c; cluster.push(x);
    clusterEnd = Math.max(clusterEnd, x.e);
  });
  flush();
  return ev;
}

function build(ds, zoom){
  const items = N.itemsForDate(ds).filter(i => i.startTime);
  const isToday = ds === N.todayKey(), nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  if (!items.length) return { html: '<div class="tl-empty">На этот день ничего не запланировано</div>', items, nowTop: 0 };
  const ev = layout(items);
  let from = Math.min(...ev.map(x => x.s)) - 30, to = Math.max(...ev.map(x => x.e)) + 30;
  if (isToday){ from = Math.min(from, nowMin - 30); to = Math.max(to, nowMin + 60); }
  from = Math.max(0, Math.floor(from / 60) * 60); to = Math.min(24 * 60, Math.ceil(to / 60) * 60);
  const px = zoom / 60, height = (to - from) * px;
  let hours = '';
  for (let m = from; m <= to; m += 60) hours += `<div class="tl-hour" style="top:${(m - from) * px}px"><span>${pad(m / 60)}:00</span></div>`;
  const blocks = ev.map(x => {
    const i = x.it, top = (x.s - from) * px, h = Math.max(26, (x.e - x.s) * px - 2);
    const cls = i.completed ? 'done' : (isToday && x.e <= nowMin) ? 'late' : (isToday && x.s <= nowMin && nowMin < x.e) ? 'now' : '';
    const w = 100 / x.cols;
    const canFocus = !i.completed && h >= 40 && window.Focus;
    return `<div class="tl-ev ${cls}" role="button" tabindex="0" data-id="${esc(i.id)}" aria-label="${esc(window.NLIcons ? NLIcons.strip(i.title) : i.title)}, ${esc(i.startTime)}–${esc(i.endTime)}${i.completed ? ', выполнено' : ''}" style="top:${top.toFixed(1)}px;height:${h.toFixed(1)}px;left:calc(${(x.c * w).toFixed(2)}% + 1px);width:calc(${w.toFixed(2)}% - 4px)">
      <span class="tl-ic">:${i.completed ? 'circle-check' : iconFor(i)}:</span>
      <span class="tl-tx"><span class="tl-t">${esc(i.title.replace(/^:[a-z0-9-]+:\s*/, ''))}</span>${h >= 38 ? `<span class="tl-time">${esc(i.startTime)}–${esc(i.endTime)}</span>` : ''}</span>
      ${canFocus ? `<button type="button" class="tl-fx" data-fx="${esc(i.id)}" aria-label="Запустить фокус-сессию">:timer:</button>` : ''}
    </div>`;
  }).join('');
  const nowTop = isToday && nowMin >= from && nowMin <= to ? (nowMin - from) * px : null;
  return {
    html: `<div class="tl-scroll" data-tl-scroll><div class="tl-grid" style="height:${height}px">${hours}<div class="tl-events">${blocks}</div>${nowTop !== null ? `<div class="tl-now-line" style="top:${nowTop.toFixed(1)}px"></div>` : ''}</div></div>`,
    items, nowTop: nowTop !== null ? nowTop : (ev[0].s - from) * px
  };
}
const pad = n => String(n).padStart(2, '0');

function mount(){
  const host = qs('#screens');
  if (!host || (N.S.viewMode || 'day') !== 'day') return;
  const content = host.querySelector('#sched-content');
  if (!content || content.querySelector('[data-timeline]')) return;
  const ds = N.S.navlife.viewDate;
  const zoomIdx = Math.max(0, Math.min(2, meta().timelineZoom != null ? meta().timelineZoom : 1));
  const open = meta().timelineOpen !== false;
  const t = build(ds, ZOOMS[zoomIdx]);
  const done = t.items.filter(i => i.completed).length;

  const card = document.createElement('div');
  card.className = 'card tl-card'; card.setAttribute('data-timeline', '');
  card.innerHTML = `
    <div class="tl-head">
      <div><div class="tl-title">Шкала дня</div><div class="tl-sub">${t.items.length ? `${done} из ${t.items.length} выполнено` : 'пока пусто'}</div></div>
      <div class="tl-tools">
        ${open ? `<button type="button" data-tl-zoom="-1" aria-label="Мельче" ${zoomIdx === 0 ? 'disabled' : ''}>:minus:</button><button type="button" data-tl-zoom="1" aria-label="Крупнее" ${zoomIdx === 2 ? 'disabled' : ''}>:plus:</button>` : ''}
        <button type="button" data-tl-toggle aria-label="${open ? 'Свернуть шкалу' : 'Развернуть шкалу'}" aria-expanded="${open}">:${open ? 'chevron-up' : 'chevron-down'}:</button>
      </div>
    </div>
    ${open ? t.html : ''}`;
  content.insertBefore(card, content.firstChild);

  const rerender = () => { card.remove(); mount(); };
  card.querySelector('[data-tl-toggle]').onclick = () => { meta().timelineOpen = !open; N.saveState(); N.SFX.tap(); rerender(); };
  card.querySelectorAll('[data-tl-zoom]').forEach(b => b.onclick = () => { meta().timelineZoom = zoomIdx + Number(b.dataset.tlZoom); N.saveState(); rerender(); });
  card.querySelectorAll('.tl-ev').forEach(el => {
    const toggle = () => {
      const it = N.S.navlife.schedule.find(i => i.id === el.dataset.id); if (!it) return;
      N.SFX.tap(); N.completeScheduleItem(it.id, !it.completed);
    };
    el.onclick = toggle;
    el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); toggle(); } };
  });
  card.querySelectorAll('[data-fx]').forEach(b => b.onclick = e => { e.stopPropagation(); Focus.open({ taskId: b.dataset.fx }); });
  const sc = card.querySelector('[data-tl-scroll]');
  if (sc) sc.scrollTop = Math.max(0, t.nowTop - 80);
}

window.App.hooks.afterGo.push(name => { if (name === 'schedule') mount(); });
window.DayTimeline = { mount, layout, build, iconFor, ZOOMS };
console.log('[Timeline] v1.0 loaded');
})();

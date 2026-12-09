/* ═══ NAVLIFE · ВЕЧЕРНИЕ ИТОГИ · v1.0 ═══
   После 21:00 на главной появляется карточка «Подведи итоги дня».
   Итоги: счёт дня, дерево, ОДНА победа дня (подбирается сама или пишете свою) и план на завтра
   (с быстрым добавлением дела). За итоги — +1 капля раз в день.
   Без сервера: кнопка «Напоминания в календарь» скачивает .ics с ежедневными сигналами
   (18:00 — дерево, 21:00 — итоги): календарь телефона сработает, даже когда приложение закрыто.
   Подключать ПОСЛЕ 34-day-score.js */
(function(){
'use strict';
const N = window.__nav;
if (!N){ console.error('[Evening] __nav not found'); return; }
const qs = (s, r = document) => r.querySelector(s);
const esc = N.esc;
const START_HOUR = 21;
const pad2 = n => String(n).padStart(2, '0');

const STYLE_ID = 'navlife-evening-styles';
if (!document.getElementById(STYLE_ID)){
  const s = document.createElement('style'); s.id = STYLE_ID;
  s.textContent = `
.ev-card{display:flex;align-items:center;gap:14px;padding:14px 16px;margin:0 0 16px;border-radius:22px;position:relative;overflow:hidden;
  background:linear-gradient(135deg,rgba(91,123,213,.14),rgba(142,107,191,.12));border:1px solid rgba(91,123,213,.28);
  box-shadow:0 12px 32px -16px rgba(60,70,140,.35);animation:evIn .6s cubic-bezier(.22,1,.36,1) both}
html[data-theme="dark"] .ev-card{background:linear-gradient(135deg,rgba(91,123,213,.2),rgba(142,107,191,.16))}
@keyframes evIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.ev-ico{flex:none;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;font-size:22px;color:#fff;background:linear-gradient(135deg,#5B7BD5,#8E6BBF)}
.ev-body{flex:1;min-width:0}
.ev-title{font-family:'Fraunces',serif;font-size:16px;font-weight:600;color:var(--ink)}
.ev-sub{font-size:12.5px;color:var(--ink-mute);margin-top:2px;line-height:1.35}
.ev-block{padding:14px 0;border-bottom:1px solid var(--line-soft,rgba(0,0,0,.06))}
.ev-block:last-of-type{border-bottom:none}
.ev-h{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-mute);font-weight:600;margin-bottom:8px}
.ev-score{font-family:'Fraunces',serif;font-size:40px;font-weight:600;color:var(--ink);line-height:1}
.ev-score span{font-size:15px;color:var(--ink-mute);font-weight:500;margin-left:4px}
.ev-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.ev-chip{padding:4px 10px;border-radius:100px;background:var(--paper);border:1px solid var(--line);font-size:12px;color:var(--ink-soft)}
.ev-chip b{color:var(--ink);font-weight:600}
.ev-win{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:14px;background:var(--moss-soft,rgba(63,97,82,.1));color:var(--ink);font-weight:600;margin-bottom:10px}
.ev-win .ic{font-size:20px;color:var(--moss);flex:none}
.ev-input{width:100%;box-sizing:border-box;padding:11px 14px;border-radius:12px;border:1px solid var(--line);background:var(--paper);font:inherit;font-size:14px;color:var(--ink)}
.ev-plan{list-style:none;margin:0 0 10px;padding:0;display:grid;gap:6px}
.ev-plan li{display:flex;gap:10px;align-items:center;font-size:14px;color:var(--ink)}
.ev-plan time{font-variant-numeric:tabular-nums;font-size:12px;color:var(--ink-mute);min-width:42px}
.ev-plan .empty{color:var(--ink-mute);font-size:13px}
.ev-add{display:flex;gap:8px}
.ev-add .ev-input:first-child{flex:1;min-width:0}
.ev-add input[type="time"]{width:96px;flex:none}
.ev-add button{flex:none;width:44px;border-radius:12px;border:0;background:var(--moss);color:#fff;font-size:18px;cursor:pointer;display:grid;place-items:center}
@media (prefers-reduced-motion:reduce){.ev-card{animation:none}}
  `;
  document.head.appendChild(s);
}

/* ── данные ── */
const store = () => { N.S.meta = N.S.meta || {}; N.S.meta.evening = N.S.meta.evening || {}; return N.S.meta.evening; };
const entry = ds => store()[ds] || null;
const tomorrowKey = () => { const d = new Date(); d.setDate(d.getDate() + 1); return N.fmtDate(d); };

function pickWin(ds){
  const r = window.DayScore ? DayScore.compute(ds) : null;
  const L = (N.S.meta.waterLog && N.S.meta.waterLog[ds]) || {};
  const fMin = (N.S.meta.focusLog && N.S.meta.focusLog[ds]) || 0;
  const c = [];
  if (r){
    const P = {}; r.parts.forEach(p => { P[p.key] = p; });
    if (P.tasks.pct === 1) c.push([6, 'circle-check', `Закрыты все дела дня (${P.tasks.text})`]);
    else if (P.tasks.pct > 0) c.push([2, 'check', `Сделано дел: ${P.tasks.text}`]);
    if (P.habits.pct === 1) c.push([6, 'sprout', 'Выполнены все привычки']);
    else if (P.habits.pct > 0) c.push([2, 'sprout', `Привычки: ${P.habits.text}`]);
    if (P.water.pct >= 1) c.push([5, 'droplet', 'Выпита норма воды']);
    if (P.sleep.pct !== null && P.sleep.pct >= .875) c.push([4, 'moon', `Хороший сон: ${P.sleep.text}`]);
    if (r.score >= 80) c.push([5, 'star', `День на ${r.score} из 100`]);
  }
  if (fMin >= 25) c.push([5, 'timer', `Фокус: ${fMin} минут`]);
  if (L.brain) c.push([3, 'brain', 'Потренирован мозг']);
  c.sort((a, b) => b[0] - a[0]);
  return c[0] ? { icon: c[0][1], text: c[0][2] } : { icon: 'flag', text: 'Ты подвёл итог дня — это уже победа' };
}

/* ── календарные напоминания (.ics) — замена серверным push ── */
function buildICS(now){
  now = now || new Date();
  const ymd = `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}`;
  const stamp = `${now.getUTCFullYear()}${pad2(now.getUTCMonth() + 1)}${pad2(now.getUTCDate())}T${pad2(now.getUTCHours())}${pad2(now.getUTCMinutes())}00Z`;
  const ev = (id, h, title, desc) => [
    'BEGIN:VEVENT', `UID:${id}@navlife`, `DTSTAMP:${stamp}`,
    `DTSTART:${ymd}T${pad2(h)}0000`, `DTEND:${ymd}T${pad2(h)}0500`, 'RRULE:FREQ=DAILY',
    `SUMMARY:${title}`, `DESCRIPTION:${desc}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${title}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'
  ];
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NavLife//Reminders//RU', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:NavLife напоминания',
    ...ev('tree-18', 18, 'NavLife: полей дерево', 'Загляни в приложение: дереву нужна пара капель'),
    ...ev('evening-21', 21, 'NavLife: итоги дня', 'Минута на итоги: счёт дня и план на завтра'),
    'END:VCALENDAR'
  ].join('\r\n');
}
function downloadICS(){
  const blob = new Blob([buildICS()], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'navlife-reminders.ics';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/* ── окно итогов ── */
function openModal(){
  const ds = N.todayKey(), tk = tomorrowKey();
  const r = window.DayScore ? DayScore.compute(ds) : { score: 0, parts: [], used: [] };
  const win = pickWin(ds), saved = entry(ds);
  const g = window.Garden ? Garden.getState() : null, cur = g && g.current;
  const trees = window.Garden ? Garden.trees : [];
  const st = window.Garden ? Garden.status() : null;
  const stage = cur ? Math.min(6, Math.floor((cur.water || 0) / 13)) : 0;
  const treeLine = cur
    ? `:sprout: ${(trees.find(t => t.key === cur.type) || {}).name || 'Дерево'} · Ур. ${stage + 1}/7 · влито сегодня ${st.poured} ${st.mode === 'gentle' ? '' : `(норма ${st.min})`}`
    : ':sprout: Дерева пока нет — посади его на главной';

  const planHtml = () => {
    const items = N.itemsForDate(tk).slice(0, 5);
    return items.length
      ? items.map(i => `<li><time>${esc(i.startTime)}</time><span>${esc(i.title)}</span></li>`).join('')
      : '<li class="empty">На завтра пока пусто — добавь первое дело</li>';
  };

  N.openModal(`
    <div class="modal-handle"></div>
    <div class="h2" style="margin-bottom:4px">:moon-star: Итоги дня</div>
    <div class="ev-block">
      <div class="ev-h">Счёт дня</div>
      <div class="ev-score">${r.score}<span>из 100</span></div>
      <div class="ev-chips">${r.parts.map(p => `<span class="ev-chip">${p.label} <b>${p.text}</b></span>`).join('')}</div>
    </div>
    <div class="ev-block"><div class="ev-h">Дерево</div><div style="font-size:14px;color:var(--ink)">${treeLine}</div></div>
    <div class="ev-block">
      <div class="ev-h">Победа дня</div>
      <div class="ev-win">:${win.icon}: <span>${esc(win.text)}</span></div>
      <input class="ev-input" id="evWin" maxlength="80" placeholder="Или напиши свою победу" value="${saved && saved.win ? esc(saved.win) : ''}" aria-label="Своя победа дня">
    </div>
    <div class="ev-block">
      <div class="ev-h">План на завтра</div>
      <ul class="ev-plan" id="evPlan">${planHtml()}</ul>
      <div class="ev-add">
        <input class="ev-input" id="evTitle" maxlength="60" placeholder="Первое дело на завтра" aria-label="Название дела">
        <input class="ev-input" id="evTime" type="time" value="09:00" aria-label="Время">
        <button type="button" id="evAdd" aria-label="Добавить дело">:plus:</button>
      </div>
    </div>
    <button class="btn btn-primary btn-full btn-lg" id="evSave" type="button" style="margin-top:6px">:check: Сохранить итоги${saved ? '' : ' · +1 капля'}</button>
    <button class="btn btn-ghost btn-full" id="evCal" type="button" style="margin-top:8px">:bell: Напоминания в календарь</button>
    <p class="tiny" style="margin-top:8px;line-height:1.45;text-align:center">Файл добавит в календарь два ежедневных сигнала (18:00 и 21:00). Они сработают, даже когда приложение закрыто.</p>
  `, m => {
    m.querySelector('#evAdd').onclick = () => {
      const title = m.querySelector('#evTitle').value.trim();
      if (!title){ m.querySelector('#evTitle').focus(); return; }
      const start = m.querySelector('#evTime').value || '09:00';
      const end = N.fmtMinToClock(Math.min(23 * 60 + 59, N.toMin(start) + 30));
      N.S.navlife.schedule.push({ id: N.uid('sch'), title, type: 'task', startTime: start, endTime: end, date: tk, completed: false,
        programId: null, goalStepId: null, fromBase: false, fromRecurring: false, repeatRule: null });
      N.saveState();
      m.querySelector('#evTitle').value = '';
      m.querySelector('#evPlan').innerHTML = planHtml();
      N.SFX.ok();
    };
    m.querySelector('#evCal').onclick = () => { downloadICS(); N.toast(':bell: Файл скачан — открой его, чтобы добавить напоминания', 3600); };
    m.querySelector('#evSave').onclick = () => {
      const first = !entry(ds), own = m.querySelector('#evWin').value.trim();
      store()[ds] = { win: own || win.text, own: !!own, score: r.score, at: Date.now() };
      N.saveState();
      if (first && window.Garden){ Garden.award(1, 'вечерние итоги', 'evening'); Garden.bump('evening'); Garden.action(); }
      N.closeModal(m); N.SFX.ok();
      setTimeout(() => N.toast(':moon-star: Итоги сохранены. Спокойной ночи!', 2800), first ? 900 : 100);
      mountCard();
    };
  });
}

/* ── карточка на главной ── */
function shouldShow(now){
  if (now.getHours() < START_HOUR) return false;
  if (window.Garden && Garden.status().rest) return false;
  return true;
}
function cardHtml(){
  const saved = entry(N.todayKey());
  return `
  <div class="ev-card" data-evening-card>
    <div class="ev-ico">:moon-star:</div>
    <div class="ev-body">
      <div class="ev-title">${saved ? 'Итоги дня сохранены' : 'Время подвести итоги дня'}</div>
      <div class="ev-sub">${saved ? esc(saved.win) : 'Счёт, дерево, победа дня и план на завтра — одна минута'}</div>
    </div>
    <button class="btn btn-primary btn-sm" data-ev-open type="button">${saved ? 'Открыть' : 'Итоги'}</button>
  </div>`;
}
function mountCard(now){
  const host = qs('#screens');
  if (!host) return;
  const old = host.querySelector('[data-evening-card]');
  if (!shouldShow(now || new Date())){ if (old) old.remove(); return; }
  const anchor = host.querySelector('[data-day-score]') || host.querySelector('.between');
  if (!anchor || !anchor.parentNode) return;
  const w = document.createElement('div'); w.innerHTML = cardHtml();
  const card = w.firstElementChild;
  if (old) old.replaceWith(card); else anchor.parentNode.insertBefore(card, anchor.nextSibling);
  card.querySelector('[data-ev-open]').onclick = () => { N.SFX.tap(); openModal(); };
}

window.App.hooks.afterGo.push(name => { if (name === 'today') mountCard(); });
setInterval(() => { if (N.currentScreen === 'today' && !qs('[data-evening-card]')) mountCard(); }, 60000);

window.EveningReview = { open: openModal, mount: mountCard, pickWin, buildICS, entry, START_HOUR };
console.log('[Evening] v1.0 loaded');
})();

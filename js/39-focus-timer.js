/* ═══ NAVLIFE · ФОКУС-ТАЙМЕР · v1.0 ═══
   Сессия 15 / 25 / 45 минут: пока вы сосредоточены, дерево на экране растёт.
   • Награда: +2 капли за сессию, до 3 сессий в день (дальше сессия просто засчитывается)
   • Без давления: уйти из приложения можно, таймер идёт по времени и ничего не «вянет»
   • Можно выбрать дело из сегодняшнего плана и отметить его выполненным по итогам
   • Сессия переживает перезагрузку; когда время вышло — забрать награду можно позже
   • 5 сессий открывают новый вид дерева (Пальма)
   Запуск: кнопка с таймером в карточке дерева или Focus.open({ taskId })
   Подключать ПОСЛЕ 29-visual-extras.js */
(function(){
'use strict';
const N = window.__nav;
if (!N){ console.error('[Focus] __nav not found'); return; }
const qs = (s, r = document) => r.querySelector(s);
const esc = N.esc;

const DURS = [15, 25, 45];
const DEFAULT_MIN = 25;
const REWARD = 2;
const CIRC = 2 * Math.PI * 88;
const pad2 = n => String(n).padStart(2, '0');
const fmt = ms => { const s = Math.ceil(ms / 1000); return `${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`; };

/* ── стили ── */
const STYLE_ID = 'navlife-focus-styles';
if (!document.getElementById(STYLE_ID)){
  const s = document.createElement('style'); s.id = STYLE_ID;
  s.textContent = `
.fx-overlay{position:fixed;inset:0;z-index:1000;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:max(24px,env(safe-area-inset-top)) 24px max(24px,env(safe-area-inset-bottom));
  background:radial-gradient(120% 90% at 50% 0%,#3F6152 0%,#22362D 55%,#141F1A 100%);color:#F4F2EA;animation:fxIn .45s cubic-bezier(.22,1,.36,1) both}
@keyframes fxIn{from{opacity:0;transform:scale(1.03)}to{opacity:1;transform:none}}
.fx-close{position:absolute;top:max(16px,env(safe-area-inset-top));right:16px;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:#F4F2EA;font-size:20px;cursor:pointer;display:grid;place-items:center}
.fx-box{width:100%;max-width:360px;text-align:center}
.fx-h{font-family:'Fraunces',serif;font-size:26px;font-weight:600;margin-bottom:6px}
.fx-sub{font-size:13.5px;opacity:.75;line-height:1.45;margin-bottom:22px}
.fx-durs{display:flex;gap:8px;justify-content:center;margin-bottom:18px}
.fx-durs button{padding:10px 18px;border-radius:100px;border:1.5px solid rgba(255,255,255,.22);background:rgba(255,255,255,.06);color:#F4F2EA;font:inherit;font-size:15px;font-weight:600;cursor:pointer;transition:all .25s cubic-bezier(.22,1,.36,1)}
.fx-durs button.on{background:#F4F2EA;color:#22362D;border-color:#F4F2EA}
.fx-task{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:#F4F2EA;font:inherit;font-size:14px;margin-bottom:18px}
.fx-task option{color:#1B211D}
.fx-go,.fx-btn{width:100%;padding:15px;border-radius:16px;border:0;font:inherit;font-size:16px;font-weight:600;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;transition:transform .2s cubic-bezier(.22,1,.36,1)}
.fx-go,.fx-btn.primary{background:#F4F2EA;color:#22362D}
.fx-btn{background:rgba(255,255,255,.1);color:#F4F2EA;border:1px solid rgba(255,255,255,.18)}
.fx-go:active,.fx-btn:active{transform:scale(.97)}
.fx-note{font-size:12px;opacity:.6;margin-top:12px}
.fx-ring{position:relative;width:260px;height:260px;margin:0 auto 22px}
.fx-ring svg.fx-r{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}
.fx-r .t{fill:none;stroke:rgba(255,255,255,.12);stroke-width:7}
.fx-r .p{fill:none;stroke:#F2C14E;stroke-width:7;stroke-linecap:round;transition:stroke-dashoffset 1s linear;filter:drop-shadow(0 0 8px rgba(242,193,78,.5))}
.fx-tree{position:absolute;left:50%;bottom:62px;width:150px;height:150px;transform:translateX(-50%)}
.fx-time{position:absolute;left:0;right:0;bottom:22px;font-family:'Fraunces',serif;font-size:34px;font-weight:600;font-variant-numeric:tabular-nums}
.fx-status{font-size:13px;opacity:.7;margin-bottom:18px;min-height:18px}
.fx-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.fx-done-ico{font-size:56px;color:#F2C14E;margin-bottom:8px}
.fx-pill{position:fixed;right:16px;bottom:calc(86px + env(safe-area-inset-bottom));z-index:90;display:flex;align-items:center;gap:8px;padding:9px 14px;border-radius:100px;border:1px solid rgba(255,255,255,.2);
  background:linear-gradient(135deg,#3F6152,#22362D);color:#F4F2EA;font:inherit;font-size:13px;font-weight:600;cursor:pointer;box-shadow:0 10px 26px -10px rgba(0,0,0,.5);font-variant-numeric:tabular-nums}
@media (prefers-reduced-motion:reduce){.fx-overlay{animation:none}.fx-r .p{transition:none}}
  `;
  document.head.appendChild(s);
}

/* ── состояние ── */
const meta = () => { N.S.meta = N.S.meta || {}; return N.S.meta; };
const active = () => (meta().focus && meta().focus.active) || null;
function setActive(a){ meta().focus = meta().focus || {}; meta().focus.active = a; N.saveState(); }
const elapsed = (a, now = Date.now()) => Math.max(0, (a.paused ? a.pausedAt : now) - a.start - (a.pausedTotal || 0));
const remaining = (a, now) => Math.max(0, a.dur - elapsed(a, now));
const todaySessions = () => { const l = meta().waterLog && meta().waterLog[N.todayKey()]; return (l && l.focus) || 0; };
function logMinutes(min){
  if (min <= 0) return;
  meta().focusLog = meta().focusLog || {};
  const ds = N.todayKey(); meta().focusLog[ds] = (meta().focusLog[ds] || 0) + min;
  N.saveState();
}

/* ── системное: экран не гаснет, уведомление ── */
let wake = null;
async function keepAwake(on){
  try{
    if (on && navigator.wakeLock && !wake){ wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); }
    else if (!on && wake){ await wake.release(); wake = null; }
  }catch(e){ wake = null; }
}
function notifyDone(){
  if (!document.hidden || !N.S.shared.notifications || !('Notification' in window) || Notification.permission !== 'granted') return;
  const opts = { body: 'Загляни в приложение и забери награду для дерева', icon: 'icon.svg', tag: 'focus-done' };
  try{
    if (navigator.serviceWorker && navigator.serviceWorker.ready) navigator.serviceWorker.ready.then(r => r.showNotification('NavLife · Фокус-сессия завершена', opts)).catch(() => {});
    else new Notification('NavLife · Фокус-сессия завершена', opts);
  }catch(e){}
}

/* ── интерфейс ── */
let root = null, view = 'setup', selMin = DEFAULT_MIN, selTask = '', shownStage = -1;

function treeSvg(progress, animate){
  const g = window.Garden;
  if (!g) return '';
  const cur = g.getState ? g.getState().current : null;
  const stage = Math.max(0, Math.min(6, Math.floor(progress * 7)));
  shownStage = stage;
  return g.render((cur && cur.type) || 'oak', stage, { season: g.season(), animate: !!animate });
}

function closeOverlay(){
  if (!root) return;
  root.remove(); root = null; shownStage = -1;
  syncPill();
}
function openOverlay(){
  if (root) return;
  root = document.createElement('div');
  root.className = 'fx-overlay'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Фокус-сессия');
  document.body.appendChild(root);
  const p = qs('.fx-pill'); if (p) p.remove();
}

function render(){
  if (!root) return;
  const a = active();
  view = !a ? 'setup' : a.done ? 'done' : 'run';
  const close = `<button class="fx-close" data-fx-close type="button" aria-label="Закрыть">:x:</button>`;
  if (view === 'setup'){
    const tasks = N.itemsForDate(N.todayKey()).filter(i => !i.completed);
    const left = Math.max(0, (window.Garden ? Garden.limits.focus : 3) - todaySessions());
    root.innerHTML = `${close}
      <div class="fx-box">
        <div class="fx-h">:timer: Фокус</div>
        <div class="fx-sub">Пока ты сосредоточен, дерево растёт. За сессию — +${REWARD} капли${left > 0 ? ` (сегодня ещё ${left})` : ' · лимит капель на сегодня выбран, сессия всё равно засчитается'}.</div>
        <div class="fx-durs" role="group" aria-label="Длительность">${DURS.map(m => `<button type="button" data-min="${m}" class="${m === selMin ? 'on' : ''}">${m} мин</button>`).join('')}</div>
        <select class="fx-task" id="fxTask" aria-label="Над чем работаем">
          <option value="">Без привязки к делу</option>
          ${tasks.map(t => `<option value="${esc(t.id)}" ${t.id === selTask ? 'selected' : ''}>${esc(t.startTime)} · ${esc(t.title)}</option>`).join('')}
        </select>
        <button class="fx-go" data-fx-start type="button">:play: Начать · <span id="fxGoMin">${selMin}</span> мин</button>
        <div class="fx-note">Выйти из приложения можно — таймер идёт по часам.</div>
      </div>`;
    root.querySelectorAll('[data-min]').forEach(b => b.onclick = () => {
      selMin = Number(b.dataset.min);
      root.querySelectorAll('[data-min]').forEach(x => x.classList.toggle('on', x === b));
      root.querySelector('#fxGoMin').textContent = selMin;
    });
    root.querySelector('#fxTask').onchange = e => { selTask = e.target.value; };
    root.querySelector('[data-fx-start]').onclick = () => start(selMin, selTask || null);
  } else if (view === 'run'){
    const prog = elapsed(a) / a.dur;
    root.innerHTML = `${close}
      <div class="fx-box">
        <div class="fx-ring">
          <svg class="fx-r" viewBox="0 0 200 200" aria-hidden="true"><circle class="t" cx="100" cy="100" r="88"/><circle class="p" cx="100" cy="100" r="88" stroke-dasharray="${CIRC.toFixed(1)}" stroke-dashoffset="${(CIRC * (1 - prog)).toFixed(1)}"/></svg>
          <div class="fx-tree" id="fxTree">${treeSvg(prog)}</div>
          <div class="fx-time" id="fxTime" aria-live="off">${fmt(remaining(a))}</div>
        </div>
        <div class="fx-status" id="fxStatus">${a.paused ? 'Пауза' : (a.taskTitle ? esc(a.taskTitle) : 'Дыши ровно, дерево растёт')}</div>
        <div class="fx-row">
          <button class="fx-btn" data-fx-pause type="button">${a.paused ? ':play: Продолжить' : ':pause: Пауза'}</button>
          <button class="fx-btn" data-fx-stop type="button">:square: Завершить</button>
        </div>
      </div>`;
    root.querySelector('[data-fx-pause]').onclick = togglePause;
    root.querySelector('[data-fx-stop]').onclick = stop;
  } else {
    const mins = Math.round(a.dur / 60000), left = (window.Garden ? Garden.limits.focus : 3) - todaySessions();
    root.innerHTML = `${close}
      <div class="fx-box">
        <div class="fx-ring" style="height:210px"><div class="fx-tree" style="bottom:20px;width:190px;height:190px">${treeSvg(1, true)}</div></div>
        <div class="fx-h">Сессия завершена</div>
        <div class="fx-sub">${mins} минут глубокой работы.${left > 0 ? ` Награда: +${REWARD} капли для дерева.` : ' Лимит капель на сегодня выбран, но сессия засчитана.'}</div>
        <div style="display:grid;gap:10px">
          <button class="fx-btn primary" data-fx-claim type="button">:droplet: Забрать награду</button>
          ${a.taskId && !(N.S.navlife.schedule.find(i => i.id === a.taskId) || {}).completed ? '<button class="fx-btn" data-fx-taskdone type="button">:check: Отметить дело выполненным</button>' : ''}
        </div>
      </div>`;
    root.querySelector('[data-fx-claim]').onclick = claim;
    const td = root.querySelector('[data-fx-taskdone]');
    if (td) td.onclick = () => { try{ N.completeScheduleItem(a.taskId, true); }catch(e){} td.remove(); };
  }
  root.querySelector('[data-fx-close]').onclick = closeOverlay;
}

/* ── действия ── */
function start(min, taskId){
  const task = taskId ? N.S.navlife.schedule.find(i => i.id === taskId) : null;
  setActive({ start: Date.now(), dur: min * 60000, paused: false, pausedTotal: 0, taskId: taskId || null,
              taskTitle: task && window.NLIcons ? NLIcons.strip(task.title) : null, done: false });
  N.SFX.ok(); keepAwake(true);
  render(); syncPill();
}
function togglePause(){
  const a = active(); if (!a || a.done) return;
  if (a.paused){ a.pausedTotal = (a.pausedTotal || 0) + (Date.now() - a.pausedAt); a.paused = false; a.pausedAt = null; keepAwake(true); }
  else { a.paused = true; a.pausedAt = Date.now(); keepAwake(false); }
  setActive(a); render();
}
function stop(){
  const a = active(); if (!a) return;
  const min = Math.floor(elapsed(a) / 60000);
  logMinutes(min >= 5 ? min : 0);
  setActive(null); keepAwake(false);
  N.toast(min >= 5 ? `:timer: Сессия остановлена · ${min} мин записано` : ':timer: Сессия остановлена', 2600);
  render(); syncPill();
}
function finish(a){
  a.done = true; a.doneAt = Date.now(); a.paused = false;
  setActive(a); keepAwake(false);
  N.SFX.win(); if (window.Haptics) Haptics.play('success');
  notifyDone();
  if (root) render();
  syncPill();
}
function claim(){
  const a = active(); if (!a || !a.done) return;
  const mins = Math.round(a.dur / 60000);
  setActive(null);
  logMinutes(mins);
  let got = false;
  if (window.Garden){ got = Garden.earn('focus', REWARD, Garden.limits.focus, 'фокус-сессию'); Garden.bump('focus'); }
  if (!got) N.toast(':timer: Сессия засчитана. Лимит капель на сегодня выбран', 3000);
  closeOverlay();
  if (qs('[data-garden-card]') && window.Garden) { /* карточка обновится сама через earn */ }
}

/* ── плавающая плашка, пока сессия идёт, а окно закрыто ── */
function syncPill(){
  const a = active();
  let pill = qs('.fx-pill');
  if (!a || root){ if (pill) pill.remove(); return; }
  if (!pill){
    pill = document.createElement('button'); pill.type = 'button'; pill.className = 'fx-pill';
    pill.onclick = () => open();
    document.body.appendChild(pill);
  }
  pill.innerHTML = a.done ? ':droplet: Фокус завершён — забрать' : `:timer: <span data-pill-t>${fmt(remaining(a))}</span>`;
  pill.setAttribute('aria-label', a.done ? 'Фокус завершён, забрать награду' : 'Открыть фокус-сессию');
}

function tick(){
  const a = active();
  if (!a){ syncPill(); return; }
  if (!a.done && !a.paused && remaining(a) <= 0){ finish(a); return; }
  if (a.done){ syncPill(); return; }
  if (root && view === 'run'){
    const prog = Math.min(1, elapsed(a) / a.dur);
    const t = root.querySelector('#fxTime'); if (t) t.textContent = fmt(remaining(a));
    const p = root.querySelector('.fx-r .p'); if (p) p.setAttribute('stroke-dashoffset', (CIRC * (1 - prog)).toFixed(1));
    const stage = Math.max(0, Math.min(6, Math.floor(prog * 7)));
    if (stage !== shownStage){ const tr = root.querySelector('#fxTree'); if (tr) tr.innerHTML = treeSvg(prog, true); }
  } else { const pt = qs('[data-pill-t]'); if (pt) pt.textContent = fmt(remaining(a)); }
}

function open(opts){
  opts = opts || {};
  if (opts.taskId) selTask = opts.taskId;
  openOverlay(); render();
  if (active() && !active().done) keepAwake(true);
}

setInterval(tick, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden){ tick(); const a = active(); if (a && !a.done && !a.paused) keepAwake(true); } });
window.App.hooks.afterGo.push(() => syncPill());
setTimeout(syncPill, 800);

window.Focus = { open, close: closeOverlay, start, stop, claim, active, remaining, todaySessions, DURS };
console.log('[Focus] v1.0 loaded');
})();

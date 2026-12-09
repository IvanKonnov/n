/* ═══ NAVLIFE · ЗАЩИТА ОТ СБОЕВ · v1.0 ═══
   • Любая ошибка в коде → короткое уведомление вместо белого экрана
   • Если экран остался пустым — показываем карточку «Перезагрузить / На главную»
   • Просим браузер хранить данные постоянно (чтобы не стирались при нехватке места)
   • Если запись в localStorage не удалась (память заполнена) — предупреждаем
   ВАЖНО: подключать ПЕРВЫМ после 00-icons.js, чтобы ловить ошибки остальных модулей */
(function(){
'use strict';

const MSG_ERR   = ':triangle-alert: Что-то пошло не так — данные в безопасности';
const MSG_QUOTA = ':triangle-alert: Не удалось сохранить: память устройства заполнена. Сделай экспорт данных в профиле';
const NOISE = /ResizeObserver|^Script error\.?$|Non-Error promise rejection|AbortError|play\(\) request|The operation was aborted/i;

let lastToast = 0, burst = [];

function toast(text, ms){
  const now = Date.now();
  if (now - lastToast < 5000) return;                // не заваливаем уведомлениями
  lastToast = now;
  try{
    const n = window.__nav;
    if (n && typeof n.toast === 'function'){ n.toast(text, ms || 4200); return; }
  }catch(_){}
  const el = document.getElementById('toast');       // запасной вариант, если ядро ещё не загрузилось
  if (!el) return;
  el.textContent = text; el.className = 'toast on';
  setTimeout(() => el.classList.remove('on'), ms || 4200);
}

/* ── пустой экран ── */
function screenIsBlank(){
  const s = document.getElementById('screens');
  if (!s) return false;
  return !s.querySelector('.screen') || !s.textContent.trim();
}
function showFallback(){
  const s = document.getElementById('screens');
  if (!s || s.querySelector('[data-safety-card]')) return;
  const box = document.createElement('div');
  box.className = 'screen active';
  box.innerHTML = `
    <div data-safety-card class="card" style="margin:48px 4px;padding:28px 22px;text-align:center">
      <div style="font-size:44px;margin-bottom:12px;color:var(--amber)">:triangle-alert:</div>
      <div class="h2" style="margin-bottom:6px">Экран не загрузился</div>
      <p class="muted" style="margin-bottom:20px">Все твои данные сохранены на устройстве. Попробуй перезагрузить приложение.</p>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
        <button class="btn btn-primary" data-safety-reload type="button">:refresh-cw: Перезагрузить</button>
        <button class="btn btn-ghost" data-safety-home type="button">:house: На главную</button>
      </div>
    </div>`;
  s.appendChild(box);
  box.querySelector('[data-safety-reload]').onclick = () => location.reload();
  box.querySelector('[data-safety-home]').onclick = () => {
    try{ box.remove(); window.__nav.go('today'); }catch(_){ location.reload(); }
  };
}

function report(msg){
  msg = String(msg || '');
  if (NOISE.test(msg)) return;
  const now = Date.now();
  burst = burst.filter(t => now - t < 10000); burst.push(now);
  if (burst.length > 20) return;                     // шторм ошибок — молчим, чтобы не мешать
  console.warn('[Safety] перехвачена ошибка:', msg);
  toast(MSG_ERR);
  setTimeout(() => { if (screenIsBlank()) showFallback(); }, 450);
}

window.addEventListener('error', e => {
  const t = e.target;
  if (t && t !== window && t.tagName){                // ошибки загрузки ресурсов
    if (t.tagName === 'SCRIPT') report('Не загрузился скрипт ' + (t.src || ''));
    return;                                           // шрифты/картинки не критичны
  }
  report(e.message || (e.error && e.error.message));
});
window.addEventListener('unhandledrejection', e => {
  const r = e.reason;
  report((r && (r.message || r.name)) || r);
});

/* ── переполнение хранилища ── */
try{
  const _set = Storage.prototype.setItem;
  Storage.prototype.setItem = function(k, v){
    try{ return _set.call(this, k, v); }
    catch(err){
      if (/quota/i.test((err && (err.name + ' ' + err.message)) || '')) toast(MSG_QUOTA, 6000);
      throw err;                                      // поведение ядра не меняем
    }
  };
}catch(_){}

/* ── постоянное хранилище ── */
function askPersist(){
  const st = navigator.storage;
  if (!st || !st.persist) return;
  const go = () => st.persisted().then(p => { if (!p) return st.persist(); return true; })
    .then(ok => console.log('[Safety] persistent storage:', ok ? 'granted' : 'not granted'))
    .catch(() => {});
  go();
  if (st.estimate) st.estimate().then(est => {
    if (est && est.quota && est.usage / est.quota > .9) setTimeout(() => toast(':triangle-alert: Память почти заполнена — сделай экспорт данных в профиле', 6000), 4000);
  }).catch(() => {});
}
let asked = false;
const once = () => { if (asked) return; asked = true; askPersist(); };
const standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
if (standalone) window.addEventListener('load', () => setTimeout(once, 2500));
else ['pointerdown', 'keydown'].forEach(ev => window.addEventListener(ev, once, { once: true, passive: true }));

window.Safety = { report, showFallback };
console.log('[Safety] v1.0 loaded');
})();

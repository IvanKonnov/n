/* ═══ NAVLIFE · GARDEN CARE · v1.1 ═══
   Напоминания про дерево: если к 18:00 в него влито меньше нормы (6 капель),
   показываем «Дереву хочется пить»; в 21:00 — последнее напоминание.
   • Внутри приложения — ненавязчивое уведомление (toast)
   • Системное уведомление — если разрешены в профиле и открыта PWA
   • Не беспокоит во время тренировок/дыхания, не повторяется в один день
   • Без сервера уведомления приходят, только пока приложение открыто/установлено
   Подключать ПОСЛЕ 29-visual-extras.js и 24-smart-reminders.js */
(function(){
'use strict';
const N = window.__nav;
if (!N){ console.error('[TreeCare] __nav not found'); return; }

const REMIND_HOURS = [18, 21];                 // два напоминания в день
const CHECK_INTERVAL = 60000;

const plural = (n, a, b, c) => { const m = Math.abs(n) % 100, k = m % 10; return (m > 10 && m < 20) ? c : k === 1 ? a : (k >= 2 && k <= 4) ? b : c; };
const drops = n => `${n} ${plural(n, 'каплю', 'капли', 'капель')}`;

function isUserBusy(){
  if (window.runSession || window.__exCleanup) return true;
  if (document.querySelector('#breath-screen')) return true;
  const nav = document.querySelector('#nav');
  return !!(nav && nav.classList.contains('hidden'));
}

function buildMessage(st, stage){
  const need = Math.max(1, st.min - st.poured);
  const canFreeze = st.freezerLeft > 0 && st.mode === 'strict';
  if (st.mode === 'gentle'){
    const title = stage === 0 ? 'Дерево ждёт тебя' : 'Дерево скучает';
    const body = st.balance > 0
      ? `Загляни, когда будет минутка: ${drops(Math.min(need, st.balance))} сделают его бодрее. Но можно и отдохнуть.`
      : 'Закрой дело или привычку, когда будет время, — появятся капли для дерева. Без спешки.';
    return { title, body };
  }
  const title = stage === 0 ? 'Дереву хочется пить' : 'Последний шанс сегодня';
  let body = st.balance > 0
    ? `Полей ещё ${drops(Math.min(need, st.balance))}, иначе оно начнёт сохнуть.`
    : `Нужно ещё ${drops(need)} — закрой дело или привычку, чтобы получить капли.`;
  if (stage === 1 && canFreeze) body += ' Или заморозь день.';
  return { title, body };
}

function notifySystem(msg){
  if (!N.S.shared.notifications) return;
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const opts = { body: msg.body, icon: 'icon.svg', tag: 'tree-thirst', renotify: false, data: { go: 'today' } };
  const done = () => {};
  try{
    if (navigator.serviceWorker && navigator.serviceWorker.ready){
      navigator.serviceWorker.ready.then(reg => reg.showNotification('NavLife · ' + msg.title, opts)).catch(() => fallback());
    } else fallback();
  }catch(e){ fallback(); }
  function fallback(){
    try{
      const n = new Notification('NavLife · ' + msg.title, opts);
      n.onclick = () => { window.focus(); try{ N.go('today'); }catch(_){} n.close(); };
    }catch(e){ done(); }
  }
}

/* now — для тестов можно передать своё время */
function check(now){
  if (!window.Garden || !Garden.status) return false;
  now = now || new Date();
  const st = Garden.status();
  if (!st.hasTree || !st.needsWater) return false;
  if (isUserBusy()) return false;

  const hour = now.getHours();
  let stage = -1;
  REMIND_HOURS.forEach((h, i) => { if (hour >= h) stage = i; });
  if (stage < 0) return false;

  N.S.meta = N.S.meta || {};
  const log = N.S.meta.treeRemind = N.S.meta.treeRemind || {};
  const ds = N.todayKey();
  if ((log[ds] ?? -1) >= stage) return false;          // это напоминание уже было
  log[ds] = stage;
  N.saveState();

  const msg = buildMessage(st, stage);
  if (!document.hidden) N.toast(`:${st.mode === 'gentle' ? 'moon' : 'droplet'}: ${msg.title}. ${msg.body}`, 5200);
  notifySystem(msg);
  return true;
}

setInterval(check, CHECK_INTERVAL);
setTimeout(check, 7000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(check, 800); });
window.App.hooks.afterGo.push(name => { if (name === 'today') setTimeout(check, 1500); });

window.TreeCare = { check, REMIND_HOURS };
console.log('[TreeCare] v1.1 loaded');
})();

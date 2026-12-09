/* Доступность: подписи у кнопок без текста, role="dialog", aria-live */
const { boot, wait } = require('./lib');

const nameOf = b => (b.getAttribute('aria-label') || b.textContent || b.getAttribute('title') || '').replace(/\s+/g, ' ').trim();

module.exports = async ({ url, ok, section }) => {
  const { w, doc, N, errors, close } = await boot(url);

  section('Кнопки без названия');
  for (const s of ['today', 'schedule', 'habits', 'nutrition', 'brain', 'stats', 'profile', 'goals', 'achievements']){
    N.go(s); await wait(300);
    const nameless = [...doc.querySelectorAll('#screens button')].filter(b => !nameOf(b));
    ok(!nameless.length, `${s}: у всех кнопок есть название` + (nameless.length ? ' — нет у: ' + nameless.slice(0, 3).map(b => b.outerHTML.slice(0, 90)).join(' | ') : ''));
  }

  section('Подписи по иконке');
  N.go('today'); await wait(300);
  const tests = [['check', 'Готово'], ['x', 'Закрыть'], ['pencil', 'Изменить'], ['trash-2', 'Удалить'], ['plus', 'Добавить']];
  const host = doc.getElementById('screens');
  tests.forEach(([icon, label]) => {
    const b = doc.createElement('button'); b.innerHTML = `:${icon}:`; host.appendChild(b);
  });
  await wait(100);
  const added = [...host.querySelectorAll('button')].slice(-tests.length);
  tests.forEach(([icon, label], i) => ok(added[i].getAttribute('aria-label') === label, `:${icon}: → «${label}»`));
  const t = doc.createElement('button'); t.setAttribute('title', 'Своё имя'); t.innerHTML = ':check:'; host.appendChild(t); await wait(60);
  ok(t.getAttribute('aria-label') === 'Своё имя', 'title имеет приоритет над иконкой');
  const own = doc.createElement('button'); own.setAttribute('aria-label', 'Заданное'); own.innerHTML = ':check:'; host.appendChild(own); await wait(60);
  ok(own.getAttribute('aria-label') === 'Заданное', 'готовый aria-label не перезаписывается');

  section('Модалки и тосты');
  ok(doc.getElementById('toast').getAttribute('aria-live') === 'polite', 'у тостов aria-live="polite"');
  N.openModal('<div class="h2">Тест</div>'); await wait(80);
  const modal = doc.querySelector('#modal-root .modal');
  ok(modal && modal.getAttribute('role') === 'dialog' && modal.getAttribute('aria-modal') === 'true', 'модалка получает role="dialog"');
  N.closeAllModals && N.closeAllModals();

  ok(errors.length === 0, 'ошибок JS нет ' + errors.slice(0, 3).join(' | '));
  close();
};

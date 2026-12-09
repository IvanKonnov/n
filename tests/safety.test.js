/* Защита от сбоев: уведомление вместо белого экрана, пустой экран, постоянное хранилище */
const { boot, wait } = require('./lib');

module.exports = async ({ url, ok, section }) => {
  const calls = { persist: 0 };
  const { w, doc, N, errors, close } = await boot(url, { setup: win => {
    Object.defineProperty(win.navigator, 'storage', { configurable: true, value: {
      persisted: () => Promise.resolve(false), persist: () => { calls.persist++; return Promise.resolve(true); }, estimate: () => Promise.resolve({ usage: 10, quota: 1000 }) } });
  } });
  const toastEl = doc.getElementById('toast');

  ok(typeof w.Safety === 'object', 'модуль защиты загружен');

  section('Ошибки');
  w.dispatchEvent(new w.ErrorEvent('error', { message: 'Boom test', error: new Error('Boom test') })); await wait(100);
  ok(toastEl.classList.contains('on') && /Что-то пошло не так/.test(toastEl.textContent), 'ошибка → уведомление: «' + toastEl.textContent.trim() + '»');
  ok(toastEl.querySelectorAll('svg.ic').length === 1, 'в уведомлении иконка, а не эмодзи');
  await wait(5200);
  const ev = new w.Event('unhandledrejection'); ev.reason = new Error('promise fail'); w.dispatchEvent(ev); await wait(100);
  ok(toastEl.classList.contains('on'), 'необработанный promise → тоже уведомление');
  await wait(5200); toastEl.classList.remove('on');
  w.dispatchEvent(new w.ErrorEvent('error', { message: 'ResizeObserver loop limit exceeded' })); await wait(80);
  ok(!toastEl.classList.contains('on'), 'шум ResizeObserver игнорируется');

  section('Пустой экран');
  doc.getElementById('screens').innerHTML = ''; await wait(5200);
  w.dispatchEvent(new w.ErrorEvent('error', { message: 'render crash' })); await wait(700);
  ok(!!doc.querySelector('[data-safety-card]') && doc.querySelectorAll('[data-safety-card] svg.ic').length >= 3, 'карточка «Экран не загрузился» с иконками');
  doc.querySelector('[data-safety-home]').click(); await wait(500);
  ok(!doc.querySelector('[data-safety-card]') && !!doc.querySelector('.screen.active'), '«На главную» восстанавливает приложение');

  section('Хранилище');
  w.dispatchEvent(new w.Event('pointerdown')); await wait(200);
  ok(calls.persist === 1, 'постоянное хранилище запрошено ровно один раз');
  w.dispatchEvent(new w.Event('pointerdown')); await wait(100);
  ok(calls.persist === 1, 'повторно не запрашивается');
  ok(/quota/i.test(String(w.Storage.prototype.setItem)), 'setItem обёрнут для отлова переполнения');

  ok(errors.length === 0, 'ошибок вне перехваченных нет ' + errors.slice(0, 3).join(' | '));
  close();
};

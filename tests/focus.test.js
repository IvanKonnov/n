/* Фокус-таймер: сессия, пауза, рост дерева, награда и лимит, остановка, привязка к делу */
const { boot, wait } = require('./lib');

module.exports = async ({ url, ok, section }) => {
  const { w, doc, N, errors, close } = await boot(url, { date: '2027-04-10' });
  const F = w.Focus, G = w.Garden, g = () => G.getState(), ds = () => N.todayKey();
  g().mode = 'gentle'; g().water = 0; N.S.meta.counters = {};
  g().current = { type: 'oak', water: 0, plantedAt: ds(), health: 100, settled: ds() };
  N.saveState(); N.go('today'); await wait(400);
  const act = () => N.S.meta.focus && N.S.meta.focus.active;
  const rewind = frac => { act().start = w.Date.now() - act().dur * frac - (act().pausedTotal || 0); N.saveState(); };
  const claimAll = async () => { await wait(1300); if (!doc.querySelector('[data-fx-claim]')){ ok(/забрать/.test((doc.querySelector('.fx-pill') || {}).textContent || ''), 'плашка «Фокус завершён — забрать»'); F.open(); await wait(150); } doc.querySelector('[data-fx-claim]').click(); await wait(300); };

  section('Запуск');
  ok(!!doc.querySelector('[data-garden-card] [data-focus]'), 'в карточке дерева есть кнопка фокуса');
  doc.querySelector('[data-garden-card] [data-focus]').click(); await wait(250);
  const ov = () => doc.querySelector('.fx-overlay');
  ok(!!ov() && ov().getAttribute('role') === 'dialog', 'открылся экран фокуса');
  ok([...ov().querySelectorAll('[data-min]')].map(b => b.dataset.min).join() === '15,25,45' && ov().querySelector('[data-min="25"]').classList.contains('on'), 'длительности 15/25/45, по умолчанию 25');
  ov().querySelector('[data-min="15"]').click();
  ok(/15/.test(ov().querySelector('#fxGoMin').textContent), 'выбор 15 минут');
  ov().querySelector('[data-fx-start]').click(); await wait(200);
  ok(!!act() && act().dur === 15 * 60000, 'сессия на 15 минут запущена и сохранена в данных');
  ok(ov().querySelector('#fxTime').textContent === '15:00' || ov().querySelector('#fxTime').textContent === '14:59', 'таймер показывает 15:00');
  ok(!!ov().querySelector('#fxTree svg'), 'на экране дерево');

  section('Пауза');
  ov().querySelector('[data-fx-pause]').click(); await wait(150);
  ok(act().paused === true && /Пауза/.test(ov().textContent), 'пауза включена');
  const r1 = F.remaining(act()); await wait(1300);
  ok(F.remaining(act()) === r1, 'во время паузы время не идёт');
  ov().querySelector('[data-fx-pause]').click(); await wait(150);
  ok(act().paused === false && act().pausedTotal > 1000, 'продолжение учитывает время паузы');

  section('Дерево растёт вместе с сессией');
  rewind(0.0); await wait(1200); const s0 = ov().querySelector('#fxTree').innerHTML;
  rewind(0.9); await wait(1300); const s1 = ov().querySelector('#fxTree').innerHTML;
  ok(s0 !== s1 && s1.length > s0.length, `к концу сессии дерево крупнее (${s0.length} → ${s1.length})`);

  section('Завершение и награда');
  rewind(1.05); await wait(1400);
  ok(act().done === true && !!ov().querySelector('[data-fx-claim]') && /Сессия завершена/.test(ov().textContent), 'по истечении времени — экран «Сессия завершена»');
  const w0 = g().water;
  doc.querySelector('[data-fx-claim]').click(); await wait(500);
  ok(g().water === w0 + 2, `+2 капли (${w0} → ${g().water})`);
  ok(!act() && !ov(), 'сессия закрыта, экран убран');
  ok(N.S.meta.focusLog[ds()] === 15 && N.S.meta.waterLog[ds()].focus === 1 && N.S.meta.counters.focus === 1, 'записано 15 минут, 1 сессия, счётчик для открытия Пальмы');

  section('Дневной лимит: 3 сессии по 2 капли');
  for (let i = 0; i < 2; i++){ F.start(15); rewind(1.01); await claimAll(); }
  ok(g().water === 6 && N.S.meta.waterLog[ds()].focus === 3, 'после 3 сессий +6 капель');
  F.start(15); rewind(1.01); await wait(1400);
  const before = g().water; doc.querySelector('.fx-overlay') || F.open(); await wait(100);
  ok(/Лимит капель на сегодня выбран/.test(doc.querySelector('.fx-overlay').textContent), 'на экране честно сказано про лимит');
  doc.querySelector('[data-fx-claim]').click(); await wait(300);
  ok(g().water === before && N.S.meta.counters.focus === 4 && N.S.meta.focusLog[ds()] === 60, 'четвёртая сессия засчитана без капель, минуты и счётчик растут');

  section('Остановка без давления');
  F.start(25); N.S.meta.focus.active.start = w.Date.now() - 7 * 60000; F.stop(); await wait(150);
  ok(!act() && N.S.meta.focusLog[ds()] === 67, 'ранняя остановка записывает 7 минут, наказания нет');
  F.start(25); N.S.meta.focus.active.start = w.Date.now() - 2 * 60000; F.stop(); await wait(100);
  ok(N.S.meta.focusLog[ds()] === 67, 'меньше 5 минут не записывается');

  section('Плашка, пока экран закрыт');
  F.close(); F.start(25); F.close(); await wait(200);
  const pill = doc.querySelector('.fx-pill');
  ok(!!pill && /\d\d:\d\d/.test(pill.textContent), 'внизу плашка с обратным отсчётом: ' + (pill ? pill.textContent.trim() : ''));
  pill.click(); await wait(250);
  ok(!!ov() && !doc.querySelector('.fx-pill'), 'нажатие на плашку возвращает на экран фокуса');
  doc.querySelector('[data-fx-stop]').click(); await wait(150); F.close();

  section('Привязка к делу');
  N.S.navlife.schedule = [{ id: 'ft1', title: 'Написать отчёт', date: ds(), startTime: '14:00', endTime: '15:00', type: 'task', completed: false }];
  F.open({ taskId: 'ft1' }); await wait(250);
  ok(ov().querySelector('#fxTask').value === 'ft1', 'дело из плана выбрано в списке');
  ov().querySelector('[data-fx-start]').click(); await wait(150);
  ok(act().taskId === 'ft1' && /Написать отчёт/.test(ov().textContent), 'название дела показано во время сессии');
  rewind(1.02); await wait(1400);
  const tb = ov().querySelector('[data-fx-taskdone]');
  ok(!!tb, 'по итогам предлагается отметить дело выполненным');
  tb.click(); await wait(300);
  ok(N.S.navlife.schedule.find(i => i.id === 'ft1').completed === true, 'дело отмечено выполненным');
  ov().querySelector('[data-fx-claim]').click(); await wait(300);

  section('Сессия переживает перезагрузку');
  F.start(25); const saved = JSON.stringify(N.S.meta.focus.active); F.close();
  ok(JSON.parse(saved).dur === 25 * 60000 && !JSON.parse(saved).done, 'сессия лежит в данных, а не в памяти');
  F.stop();

  section('Открытие Пальмы');
  ok(G.unlockInfo('palm').open, '5 завершённых сессий открывают Пальму');

  ok(errors.length === 0, 'ошибок JS нет ' + errors.slice(0, 3).join(' | '));
  close();
};

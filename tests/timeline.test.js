/* Шкала дня в расписании */
const { boot, wait } = require('./lib');

module.exports = async ({ url, ok, section }) => {
  const { w, doc, N, errors, close } = await boot(url, { date: '2027-04-12', hour: 11 });
  const T = w.DayTimeline, ds = () => N.todayKey();
  const item = (id, title, s, e, done = false) => ({ id, title, date: ds(), startTime: s, endTime: e, type: 'task', completed: done, programId: null, goalStepId: null, fromBase: false, fromRecurring: false, repeatRule: null });
  N.S.shared.onboarded = true; N.S.viewMode = 'day'; N.S.navlife.viewDate = ds();
  N.S.navlife.schedule = [item('a', ':droplet: Вода', '08:00', '08:30'), item('b', 'Утренняя встреча', '09:00', '09:30', true), item('c', 'Работа над проектом', '10:30', '11:30'), item('d', 'Созвон', '11:00', '12:00'), item('e', 'Обед', '13:00', '13:45')];
  N.go('schedule'); await wait(500);
  const card = () => doc.querySelector('[data-timeline]');

  section('Шкала на экране');
  ok(!!card() && card().closest('#sched-content'), 'шкала встроена в раздел «Расписание»');
  const total = N.itemsForDate(ds()).length;           // к моим делам добавляются дела базового распорядка
  ok(total >= 5 && card().querySelectorAll('.tl-ev').length === total && new RegExp(`1 из ${total} выполнено`).test(card().textContent), `блоков ${total} — по одному на каждое дело, «1 из ${total} выполнено»`);
  const cls = id => card().querySelector(`[data-id="${id}"]`).className;
  ok(/done/.test(cls('b')) && /late/.test(cls('a')) && /now/.test(cls('d')), 'цвета: выполнено (b), просрочено (a), идёт сейчас (d)');
  ok(!!card().querySelector('.tl-now-line'), 'красная линия «сейчас»');
  ok(card().querySelectorAll('.tl-hour').length >= 6, 'часовая сетка');
  ok([...card().querySelectorAll('.tl-ev')].every(e => e.getAttribute('role') === 'button' && e.tabIndex === 0 && /,\s*\d\d:\d\d–/.test(e.getAttribute('aria-label'))), 'у блоков есть роль, фокус и подпись со временем');

  section('Перекрывающиеся дела');
  const lay = T.layout(N.S.navlife.schedule);
  const c = lay.find(x => x.it.id === 'c'), d = lay.find(x => x.it.id === 'd'), a = lay.find(x => x.it.id === 'a');
  ok(c.cols === 2 && d.cols === 2 && c.c !== d.c, 'два пересекающихся дела стоят в соседних колонках');
  const bl = lay.find(x => x.it.id === 'b');
  ok(bl.cols === 1 && bl.c === 0, 'одиночное дело занимает всю ширину');
  const bc = card().querySelector('[data-id="c"]'), bd = card().querySelector('[data-id="d"]');
  ok(bc.style.left !== bd.style.left && /49|50/.test(bc.style.width), 'блоки расположены рядом, ширина ≈ половина');

  section('Иконки по смыслу');
  ok(T.iconFor({ title: ':droplet: Вода' }) === 'droplet' && T.iconFor({ title: '💧 Вода' }) === 'droplet', 'иконка из шорткода и из старого эмодзи');
  ok(T.iconFor({ title: 'Тренировка в зале' }) === 'dumbbell' && T.iconFor({ title: 'Обед' }) === 'utensils' && T.iconFor({ title: 'Созвон' }) === 'briefcase' && T.iconFor({ title: 'Читать книгу' }) === 'book-open', 'иконки по ключевым словам');
  ok(T.iconFor({ title: 'Что-то непонятное' }) === 'circle', 'запасной вариант');
  ok(card().querySelector('[data-id="b"] .ic-circle-check') !== null, 'у выполненного дела — галочка');

  section('Нажатия');
  card().querySelector('[data-id="e"]').click(); await wait(300);
  ok(N.S.navlife.schedule.find(i => i.id === 'e').completed === true && new RegExp(`2 из ${total} выполнено`).test(card().textContent), 'нажатие отмечает дело выполненным');
  card().querySelector('[data-id="e"]').click(); await wait(300);
  ok(N.S.navlife.schedule.find(i => i.id === 'e').completed === false, 'повторное нажатие возвращает в план');
  const key = new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true });
  card().querySelector('[data-id="e"]').dispatchEvent(key); await wait(300);
  ok(N.S.navlife.schedule.find(i => i.id === 'e').completed === true, 'клавиатура: Enter тоже отмечает');
  const fx = card().querySelector('[data-fx="c"]');
  ok(!!fx && fx.getAttribute('aria-label') === 'Запустить фокус-сессию', 'в блоке есть кнопка фокуса');
  fx.click(); await wait(250);
  ok(!!doc.querySelector('.fx-overlay') && doc.querySelector('#fxTask').value === 'c', 'фокус открылся сразу на этом деле');
  w.Focus.close();

  section('Масштаб и сворачивание');
  const h = () => parseFloat(card().querySelector('.tl-grid').style.height);
  const h1 = h();
  card().querySelector('[data-tl-zoom="1"]').click(); await wait(200);
  ok(N.S.meta.timelineZoom === 2 && h() > h1 && card().querySelector('[data-tl-zoom="1"]').disabled, `крупнее: ${Math.round(h1)} → ${Math.round(h())} px, кнопка «+» отключена на максимуме`);
  card().querySelector('[data-tl-zoom="-1"]').click(); card().querySelector('[data-tl-zoom="-1"]').click(); await wait(200);
  ok(N.S.meta.timelineZoom === 0 && card().querySelector('[data-tl-zoom="-1"]').disabled, 'мельче до минимума');
  card().querySelector('[data-tl-toggle]').click(); await wait(200);
  ok(!card().querySelector('.tl-scroll') && card().querySelector('[data-tl-toggle]').getAttribute('aria-expanded') === 'false', 'свёрнуто (aria-expanded=false)');
  N.go('habits'); await wait(200); N.go('schedule'); await wait(400);
  ok(!card().querySelector('.tl-scroll'), 'состояние «свёрнуто» запомнилось');
  card().querySelector('[data-tl-toggle]').click(); await wait(200);
  ok(!!card().querySelector('.tl-scroll'), 'развернулось обратно');

  section('Другие дни и режимы');
  const realItems = N.itemsForDate; N.itemsForDate = () => [];
  N.S.navlife.viewDate = N.fmtDate(new Date(Date.now() + 86400000)); N.go('schedule'); await wait(400);
  ok(/ничего не запланировано/.test(card().textContent) && !card().querySelector('.tl-now-line'), 'пустой день и без линии «сейчас»');
  N.itemsForDate = realItems;
  N.S.viewMode = 'week'; N.go('schedule'); await wait(400);
  ok(!card(), 'в режиме «Неделя» шкалы нет');

  ok(errors.length === 0, 'ошибок JS нет ' + errors.slice(0, 3).join(' | '));
  close();
};

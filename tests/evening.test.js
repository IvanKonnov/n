/* Вечерние итоги: карточка после 21:00, победа дня, план на завтра, награда, календарные напоминания */
const { boot, wait } = require('./lib');

module.exports = async ({ url, ok, section }) => {
  const stubs = w => { w.URL.createObjectURL = () => 'blob:test'; w.URL.revokeObjectURL = () => {}; };

  section('Карточка по времени');
  const day = await boot(url, { hour: 12, setup: stubs });
  day.N.go('today'); await wait(400);
  ok(!day.doc.querySelector('[data-evening-card]'), 'в 12:30 карточки итогов нет');
  day.close();

  const { w, doc, N, errors, close } = await boot(url, { hour: 21, setup: stubs });
  const E = w.EveningReview, G = w.Garden, ds = () => N.todayKey();
  N.S.shared.onboarded = true; N.go('today'); await wait(500);
  const ev = () => doc.querySelector('[data-evening-card]');
  ok(!!ev() && /Время подвести итоги/.test(ev().textContent), 'в 21:30 появляется карточка «Время подвести итоги дня»');
  ok(ev().previousElementSibling && ev().previousElementSibling.hasAttribute('data-day-score'), 'она стоит сразу под счётом дня');

  section('Победа дня подбирается сама');
  N.S.habits = [{ id: 'h', emoji: '💧', title: 'A', target: 1, log: { [ds()]: 1 }, createdAt: '2020-01-01' }];
  N.S.navlife.schedule = [{ id: 'a1', title: 'T', date: ds(), startTime: '10:00', endTime: '10:30', type: 'task', completed: true }];
  N.S.nutrition.days[ds()] = { meals: {}, water: 2000, notes: '' };
  let win = E.pickWin(ds());
  ok(/Закрыты все дела/.test(win.text) || /Выполнены все привычки/.test(win.text), 'приоритетная победа: «' + win.text + '»');
  N.S.navlife.schedule = []; N.S.habits = []; N.S.nutrition.days[ds()] = { meals: {}, water: 0, notes: '' };
  win = E.pickWin(ds());
  ok(/победа/.test(win.text), 'нет достижений — тёплая запасная фраза: «' + win.text + '»');
  N.S.meta.focusLog = { [ds()]: 30 };
  ok(/Фокус: 30 минут/.test(E.pickWin(ds()).text), 'минуты фокуса тоже считаются победой');

  section('Окно итогов');
  N.S.habits = [{ id: 'h', emoji: '💧', title: 'A', target: 1, log: { [ds()]: 1 }, createdAt: '2020-01-01' }];
  const water0 = G.getState().water;
  E.open(); await wait(300);
  const m = doc.getElementById('modal-root');
  ok(m.querySelector('.ev-score').textContent.startsWith(String(w.DayScore.compute().score)), 'в окне актуальный счёт дня');
  ok(m.querySelectorAll('.ev-chip').length === 4, '4 чипа с частями дня');
  ok(m.querySelectorAll('.ev-block').length === 4 && /Дерево/.test(m.textContent) && /Победа дня/.test(m.textContent) && /План на завтра/.test(m.textContent), 'четыре блока: счёт, дерево, победа, план');
  ok(/Дерева пока нет/.test(m.textContent), 'без дерева — подсказка посадить');
  m.querySelector('#evAdd').click(); ok(m.querySelector('#evPlan .empty'), 'пустое название не добавляется');
  m.querySelector('#evTitle').value = 'Позвонить маме'; m.querySelector('#evTime').value = '10:15'; m.querySelector('#evAdd').click();
  const tomorrow = N.fmtDate(new Date(Date.now() + 86400000));
  const added = N.S.navlife.schedule.find(i => i.title === 'Позвонить маме');
  ok(added && added.date === tomorrow && added.startTime === '10:15' && added.endTime === '10:45', 'дело добавлено на завтра 10:15–10:45');
  ok(/10:15/.test(m.querySelector('#evPlan').textContent) && /Позвонить маме/.test(m.querySelector('#evPlan').textContent), 'план на завтра обновился в окне');
  m.querySelector('#evWin').value = 'Прошёл 5 км';
  m.querySelector('#evSave').click(); await wait(1200);
  const saved = N.S.meta.evening[ds()];
  ok(saved && saved.win === 'Прошёл 5 км' && saved.own === true, 'своя победа сохранена');
  ok(G.getState().water === water0 + 1 && N.S.meta.waterLog[ds()].evening === true, '+1 капля за итоги');
  ok(N.S.meta.counters.evening === 1, 'счётчик итогов для открытия Ивы: 1');
  ok(/Итоги дня сохранены/.test(ev().textContent) && /Прошёл 5 км/.test(ev().textContent), 'карточка показывает «Итоги сохранены» и победу');

  section('Повторное сохранение не даёт награду дважды');
  E.open(); await wait(300);
  doc.getElementById('modal-root').querySelector('#evSave').click(); await wait(500);
  ok(G.getState().water === water0 + 1 && N.S.meta.counters.evening === 1, 'капля и счётчик не удвоились');

  section('Календарные напоминания (замена серверу)');
  const ics = E.buildICS(new Date(2026, 11, 7, 12, 0));
  ok(ics.startsWith('BEGIN:VCALENDAR\r\n') && ics.endsWith('END:VCALENDAR'), 'корректная обёртка VCALENDAR, строки через CRLF');
  ok((ics.match(/BEGIN:VEVENT/g) || []).length === 2 && (ics.match(/RRULE:FREQ=DAILY/g) || []).length === 2, '2 ежедневных события');
  ok(ics.includes('DTSTART:20261207T180000') && ics.includes('DTSTART:20261207T210000'), 'сигналы в 18:00 и 21:00 (местное время)');
  ok((ics.match(/BEGIN:VALARM/g) || []).length === 2 && (ics.match(/TRIGGER:PT0M/g) || []).length === 2, 'у каждого события будильник в момент начала');
  ok(/UID:tree-18@navlife/.test(ics) && /UID:evening-21@navlife/.test(ics), 'у событий уникальные UID');
  E.open(); await wait(300);
  doc.getElementById('modal-root').querySelector('#evCal').click(); await wait(200);
  ok(/Файл скачан/.test(doc.getElementById('toast').textContent), 'кнопка «Напоминания в календарь» скачивает файл');

  section('Отдых отключает карточку');
  G.startRest('sick', 2); N.go('today'); await wait(400);
  ok(!ev(), 'во время болезни карточка итогов не показывается');
  G.endRest();

  ok(errors.length === 0, 'ошибок JS нет ' + errors.slice(0, 3).join(' | '));
  close();
};

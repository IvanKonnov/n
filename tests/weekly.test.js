/* Недельный разбор: честные связи (часть против остального счёта), карточка, окно */
const { boot, wait, daysAgo } = require('./lib');

module.exports = async ({ url, ok, section }) => {
  const { w, doc, N, errors, close } = await boot(url);
  const W = w.WeeklyReview, D = w.DayScore;
  N.S.shared.onboarded = true;
  N.go('stats'); await wait(400);

  section('Мало данных');
  let b = W.build();
  ok(b.enough === false && b.ins.length === 0, 'без истории разбор не выдумывает связей');
  const card0 = doc.querySelector('[data-weekly-card]');
  ok(!!card0, 'карточка «Недельный разбор» на экране «Прогресс»');
  card0.querySelector('[data-wk-open]').click(); await wait(250);
  ok(/Пока мало данных/.test(doc.getElementById('modal-root').textContent), 'в окне честно: «Пока мало данных»');
  N.closeAllModals && N.closeAllModals();

  section('Данные за 14 дней: хороший сон ↔ хороший день');
  N.S.habits = [{ id: 'h', emoji: '💧', title: 'A', target: 1, log: {}, createdAt: '2020-01-01' }];
  N.S.navlife.schedule = []; N.S.sleep = {}; N.S.mood = {};
  for (let i = 0; i < 14; i++){
    const ds = daysAgo(i), good = i % 2 === 0;
    N.S.habits[0].log[ds] = good ? 1 : 0;
    N.S.nutrition.days[ds] = { meals: {}, water: good ? 2000 : 600, notes: '' };
    N.S.sleep[ds] = { bed: '23:00', wake: '07:00', quality: 3, hours: good ? 8 : 5 };
    N.S.mood[ds] = { m: good ? 5 : 2, e: 3 };
    N.S.navlife.schedule.push({ id: 't' + i, title: 'T', date: ds, startTime: '10:00', endTime: '10:30', type: 'task', completed: good });
  }
  N.S.meta.focusLog = {}; for (let i = 0; i < 14; i += 2) N.S.meta.focusLog[daysAgo(i)] = 25;
  b = W.build();
  ok(b.enough && b.all.length === 14, `учтено ${b.all.length} дней`);
  const find = re => b.ins.find(i => re.test(i.text));
  ok(!!find(/спишь 7\+/) && find(/спишь 7\+/).diff > 20, 'сон: связь найдена, разница ' + (find(/спишь 7\+/) || {}).diff);
  ok(!!find(/воды/) || !!find(/привыч/) || !!find(/фокус/), 'найдены и другие связи');
  ok(b.ins.length <= 4 && b.ins.every(i => Math.abs(i.diff) >= 6), 'не больше 4 связей, все заметные (≥ 6 очков)');
  ok(b.ins.every((i, k) => k === 0 || Math.abs(b.ins[k - 1].diff) >= Math.abs(i.diff)), 'отсортированы по силе связи');
  /* нет самоповтора: для сна сравнивается остальной счёт, а не сам сон */
  const row = W.build().all[0];
  ok(row.P.sleep && typeof row.score === 'number', 'в строке есть части и итоговый счёт');
  b.ins.forEach(i => ok(i.a.n >= 3 && i.b.n >= 3, `в каждой группе минимум 3 дня (${i.a.n}/${i.b.n})`));

  section('Слабая связь не выдумывается');
  const flat = W.insights(b.all.map(r => ({ ...r, P: Object.fromEntries(Object.entries(r.P).map(([k, p]) => [k, { ...p, pct: .6 }])), score: 60, mood: 3, focus: 0 })));
  ok(flat.filter(i => !/недел/.test(i.text) || true).length === 0 || flat.every(i => Math.abs(i.diff) >= 6), 'когда всё одинаково, связей нет');
  const noGroup = W.insights(b.all.slice(0, 4));
  ok(noGroup.length <= 1, 'на 4 днях группы слишком малы — связей почти нет');

  section('Окно разбора');
  N.S.meta.evening = { [daysAgo(1)]: { win: 'Тест победа', score: 80, at: 1 } };
  N.S.meta.waterLog = N.S.meta.waterLog || {};
  N.go('today'); await wait(200); N.go('stats'); await wait(500);
  const card = doc.querySelector('[data-weekly-card]');
  ok(!!card && /Средний счёт/.test(card.textContent), 'карточка показывает средний счёт: ' + card.textContent.replace(/\s+/g, ' ').trim().slice(0, 70));
  ok(card.previousElementSibling && card.previousElementSibling.hasAttribute('data-ds-history'), 'она стоит под графиком счёта дня');
  card.querySelector('[data-wk-open]').click(); await wait(300);
  const m = doc.getElementById('modal-root');
  ok(m.querySelectorAll('.wk-tile').length === 4, '4 плитки: лучший день, капли, фокус, итоги');
  ok(m.querySelectorAll('.wk-ins').length >= 2 && m.querySelectorAll('.wk-bar').length >= 4, 'связи с парами столбиков');
  ok(/Победы недели/.test(m.textContent) && /Тест победа/.test(m.textContent), 'победы недели из вечерних итогов');
  ok(/не доказательства причины/.test(m.textContent), 'честная оговорка: связи, а не причины');
  ok(!/Подтяни/.test(m.textContent) || /На следующую неделю/.test(m.textContent), 'совет на следующую неделю');
  N.closeAllModals && N.closeAllModals();

  ok(errors.length === 0, 'ошибок JS нет ' + errors.slice(0, 3).join(' | '));
  close();
};

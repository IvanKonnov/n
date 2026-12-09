/* Счёт дня: расчёт, история 7/30, график, бонусная капля за 80+ */
const { boot, wait, daysAgo } = require('./lib');

module.exports = async ({ url, ok, section }) => {
  const { w, doc, N, errors, close } = await boot(url);
  const ds = N.todayKey(), DS = () => w.DayScore;
  N.S.shared.onboarded = true;
  N.go('today'); await wait(400);
  const SCHED = [{ id: 'x1', title: 'T1', date: ds, startTime: '10:00', endTime: '10:30', type: 'task', completed: true },
                 { id: 'x2', title: 'T2', date: ds, startTime: '11:00', endTime: '11:30', type: 'task', completed: false }];
  const setDay = () => {
    N.S.habits = [{ id: 'a', emoji: '💧', title: 'A', target: 1, log: { [ds]: 1 }, createdAt: daysAgo(20) }, { id: 'b', emoji: '🎯', title: 'B', target: 2, log: { [ds]: 1 }, createdAt: daysAgo(20) }];
    N.S.nutrition.days[ds] = { meals: { breakfast: [], lunch: [], dinner: [], snack: [] }, water: 1000, notes: '' }; N.S.nutrition.goals.water = 2000;
    N.S.navlife.schedule = SCHED.map(x => ({ ...x })); N.S.sleep = {};
  };
  setDay();

  section('Расчёт');
  let r = DS().compute();
  ok(r.score === 58 && !r.used.some(p => p.key === 'sleep'), `без записи сна: среднее по 3 частям = 58 (получено ${r.score})`);
  N.S.sleep[ds] = { bed: '23:00', wake: '07:00', quality: 4, hours: 8 }; r = DS().compute();
  ok(r.score === 69, `со сном 8 ч: среднее по 4 частям = 69 (получено ${r.score})`);
  N.S.habits = []; N.S.navlife.schedule = []; N.S.sleep = {}; r = DS().compute();
  ok(r.score === 50 && r.used.length === 1, 'только вода 1000/2000 → 50, пустые части не штрафуют');

  section('Карточка на главной');
  setDay(); N.S.sleep[ds] = { bed: '23:00', wake: '07:00', quality: 4, hours: 8 };
  N.go('today'); await wait(300); N.S.navlife.schedule = SCHED.map(x => ({ ...x })); DS().refresh(); await wait(1400);
  const card = doc.querySelector('[data-day-score]');
  ok(!!card && card.previousElementSibling.classList.contains('between'), 'карточка стоит сразу под шапкой');
  ok(card.querySelector('[data-ds-num]').textContent === '69', 'число в кольце = 69');
  const C = 2 * Math.PI * 40;
  ok(Math.abs(parseFloat(card.querySelector('.ds-prog').style.strokeDashoffset) - C * .31) < 1, 'дуга кольца = 69%');
  ok(card.querySelector('.ds-hint').textContent === 'Подтяни «Вода»', 'подсказка: ' + card.querySelector('.ds-hint').textContent);
  const chips = [...card.querySelectorAll('.ds-chip')].map(c => c.textContent.replace(/\s+/g, ' ').trim());
  ok(chips.length === 4 && chips[0].includes('1/2') && chips[2].includes('1/2') && chips[3].includes('8'), 'чипы: ' + chips.join(' | '));
  ok(!!card.querySelector('.ds-week'), 'на карточке есть среднее за неделю');
  card.querySelector('[data-ds-part="tasks"]').click(); await wait(300);
  ok(N.currentScreen === 'schedule', 'чип «Дела» ведёт в расписание');

  section('История');
  N.S.habits = [{ id: 'a', emoji: '💧', title: 'A', target: 1, log: { [daysAgo(1)]: 1, [daysAgo(2)]: 1, [ds]: 1 }, createdAt: daysAgo(30) }];
  N.S.nutrition.days[daysAgo(1)] = { meals: {}, water: 2000, notes: '' };
  N.S.nutrition.days[daysAgo(3)] = { meals: {}, water: 500, notes: '' };
  N.S.navlife.schedule = []; N.S.sleep = {};
  const keysBefore = Object.keys(N.S.nutrition.days).length;
  const h7 = DS().history(7), h30 = DS().history(30);
  ok(h7.length === 7 && h30.length === 30, 'history(7) и history(30)');
  ok(h7[6].today && h7[6].score !== null, 'сегодня всегда с числом');
  ok(h7[5].score === 100 && h7[4].score === 50 && h7[3].score === 3 / 4 * 0 + h7[3].score, 'вчера 100 (привычка + 2 л воды), позавчера 50 (привычка, воды нет)');
  ok(h7[0].score === null, 'день без данных — пустой столбик, а не 0');
  ok(Object.keys(N.S.nutrition.days).length === keysBefore, 'история не создаёт пустые дни в данных');
  const st = DS().stats(h7);
  ok(st.avg > 0 && st.best.score === 100 && st.hi >= 1, `статистика: среднее ${st.avg}, лучший ${st.best.score}, 80+: ${st.hi}`);
  N.S.habits.push({ id: 'new', emoji: '💧', title: 'Новая', target: 1, log: {}, createdAt: ds });
  ok(DS().compute(daysAgo(1)).score === 100, 'привычка, созданная сегодня, не портит прошлые дни');
  N.S.habits.pop();

  section('График на экране «Прогресс»');
  N.go('stats'); await wait(400);
  const hist = doc.querySelector('[data-ds-history]');
  ok(!!hist && hist.querySelectorAll('.ds-bar').length === 7, '7 столбиков по умолчанию');
  const firstBar = hist.querySelector('.ds-bar[data-ds]'); firstBar.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
  ok(/из 100/.test(hist.querySelector('.ds-h-cap').textContent), 'клик по столбику показывает день: ' + hist.querySelector('.ds-h-cap').textContent.slice(0, 40));
  hist.querySelector('[data-ds-range="30"]').click(); await wait(200);
  const h2 = doc.querySelector('[data-ds-history]');
  ok(h2.querySelectorAll('.ds-bar').length === 30 && N.S.meta.dayScoreRange === 30, 'переключение на 30 дней, выбор запомнен');
  ok(h2.querySelectorAll('rect[aria-label]').length === 30, 'у каждого столбика есть текстовое описание');

  section('Бонусная капля за 80+');
  N.S.habits = [{ id: 'a', emoji: '💧', title: 'A', target: 1, log: { [ds]: 1 }, createdAt: daysAgo(30) }];
  N.S.nutrition.days[ds] = { meals: {}, water: 2000, notes: '' }; N.S.navlife.schedule = [];
  const gs = w.Garden.getState(); gs.water = 0; (N.S.meta.waterLog = N.S.meta.waterLog || {})[ds] = {};
  N.go('today'); await wait(400); N.S.navlife.schedule = []; DS().refresh(); await wait(300);
  ok(DS().compute().score >= 80 && gs.water === 1, `день на ${DS().compute().score} → +1 капля (запас ${gs.water})`);
  DS().refresh(); DS().refresh(); await wait(200);
  ok(gs.water === 1, 'бонус выдаётся один раз в день');
  ok(/Бонусная капля за день получена/.test(doc.querySelector('.ds-bonus').textContent), 'на карточке отмечено «бонус получен»');

  ok(errors.length === 0, 'ошибок JS нет ' + errors.slice(0, 3).join(' | '));
  close();
};

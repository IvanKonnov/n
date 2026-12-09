/* Напоминания о дереве: 18:00 и 21:00, без повторов и без лишнего шума */
const { boot, wait, daysAgo } = require('./lib');

module.exports = async ({ url, ok, section }) => {
  const calls = [];
  const { w, doc, N, errors, close } = await boot(url, { setup: win => { win.Notification = function(t, o){ calls.push({ t, o }); this.close = () => {}; }; win.Notification.permission = 'granted'; } });
  const G = w.Garden, TC = w.TreeCare, ds = N.todayKey();
  const at = h => { const d = new Date(); d.setHours(h, 5, 0, 0); return d; };
  const toast = () => doc.getElementById('toast').textContent;
  const fresh = (water = 5, mode = 'strict') => { const g = G.getState(); g.mode = mode; g.current = { type: 'oak', water: 20, plantedAt: daysAgo(5), health: 100, settled: ds }; g.water = water; g.pourLog = {}; g.frozen = {}; N.S.meta.treeRemind = {}; N.S.shared.notifications = true; N.saveState(); calls.length = 0; };
  N.go('today'); await wait(500);

  section('Время');
  fresh();
  ok(TC.check(at(12)) === false, 'в 12:00 напоминания нет');
  ok(TC.check(at(18)) === true, 'в 18:05 — напоминание');
  ok(/Дереву хочется пить/.test(toast()) && /Полей ещё 5 капель/.test(toast()), 'текст: ' + toast().trim().slice(0, 70));
  ok(calls.length === 1 && /Дереву хочется пить/.test(calls[0].t), 'системное уведомление отправлено');
  ok(TC.check(at(19)) === false, 'повторно в тот же период не напоминает');
  ok(TC.check(at(21)) === true && /Последний шанс/.test(toast()), 'в 21:05 — «Последний шанс сегодня»');
  ok(TC.check(at(22)) === false, 'больше двух раз в день не беспокоит');

  section('Когда напоминать не нужно');
  fresh(10); G.pour(6);
  ok(TC.check(at(19)) === false, 'норма (6 капель) выполнена');
  fresh(); G.getState().current.water = 91;
  ok(TC.check(at(19)) === false, 'дерево выросло');
  fresh(); N.S.freezer = { uses: 2, monthKey: ds.slice(0, 7), log: [] }; G.freezeDay(ds);
  ok(TC.check(at(19)) === false, 'день заморожен');
  fresh(); G.getState().current = null;
  ok(TC.check(at(19)) === false, 'дерева нет');
  fresh(); w.runSession = true;
  ok(TC.check(at(19)) === false, 'идёт тренировка — не отвлекаем');
  delete w.runSession;

  section('Варианты текста');
  fresh(0); N.S.freezer = { uses: 2, monthKey: ds.slice(0, 7), log: [] };
  TC.check(at(19));
  ok(/закрой дело или привычку/.test(toast()), 'нет капель в запасе → подсказка, как их получить');
  TC.check(at(21));
  ok(/заморозь день/.test(toast()), 'вечером при наличии заморозки предлагает заморозить');

  section('Мягкий режим');
  fresh(5, 'gentle');
  TC.check(at(19));
  ok(/Дерево ждёт тебя/.test(toast()) && !/сохнуть/.test(toast()), 'мягкий режим: без угроз — ' + toast().trim().slice(0, 60));
  TC.check(at(21));
  ok(/Дерево скучает/.test(toast()), 'вечером — «Дерево скучает»');

  section('Настройки');
  fresh(); N.S.shared.notifications = false;
  TC.check(at(19));
  ok(/пить/.test(toast()) && calls.length === 0, 'уведомления выключены → только внутри приложения');

  ok(errors.length === 0, 'ошибок JS нет ' + errors.slice(0, 3).join(' | '));
  close();
};

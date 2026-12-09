/* Заморозка дерева: общий запас с серией, авто и ручной режим */
const { boot, wait, daysAgo } = require('./lib');

module.exports = async ({ url, ok, section }) => {
  const { w, doc, N, errors, close } = await boot(url);
  const G = w.Garden, g = () => G.getState(), card = () => doc.querySelector('[data-garden-card]');
  const mk = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
  const setFreezer = uses => { N.S.freezer = { uses, monthKey: mk(), log: [] }; };
  const plant = ago => { g().mode = 'strict'; g().current = { type: 'oak', water: 20, plantedAt: daysAgo(10), health: 100, settled: daysAgo(ago) }; g().pourLog = {}; g().frozen = {}; N.saveState(); return g().current; };
  N.go('today'); await wait(400);

  section('Автозаморозка спасает дерево');
  setFreezer(2); let cur = plant(3); let res = G.settle();
  ok(res.saved === 2 && cur.health === 100, `2 пропущенных дня закрыты заморозками, дерево здорово (saved=${res.saved}, health=${cur.health})`);
  ok(w.Freezer.info().available === 0, 'запас заморозок израсходован');
  ok(N.S.freezer.log.filter(l => l.kind === 'tree').length === 2, 'в журнале 2 записи типа «дерево»');

  section('Без заморозок дерево страдает');
  setFreezer(0); cur = plant(2); res = G.settle();
  ok(cur.health === 70 && res.saved === 0, `пропущенный день без защиты: −30 (${cur.health})`);

  section('Ручная заморозка через интерфейс');
  setFreezer(2); cur = plant(0); N.go('today'); await wait(300);
  const btn = card().querySelector('[data-freeze]');
  ok(!!btn && /осталось 2/.test(btn.textContent), 'кнопка «Заморозить сегодня (осталось 2)»');
  btn.click(); await wait(200);
  const yes = doc.querySelector('[data-fz-yes]');
  ok(!!yes && /останется 1 из 2/.test(doc.getElementById('modal-root').textContent), 'окно подтверждения: останется 1 из 2');
  yes.click(); await wait(300);
  ok(G.status().frozenToday && w.Freezer.info().available === 1, 'сегодня заморожен, потрачена 1 заморозка');
  ok(!!card().querySelector('.g-freeze.on') && !card().querySelector('[data-freeze]'), 'вместо кнопки — плашка «День заморожен»');
  ok(/День заморожен/.test(card().textContent) && !G.status().needsWater, 'дерево больше не требует полива сегодня');

  section('Замороженный день не наказывает и не тратит заморозку');
  cur.settled = daysAgo(2); g().pourLog = {}; g().frozen = { [daysAgo(1)]: true };
  res = G.settle();
  ok(cur.health === 100 && res.frozen === 1 && w.Freezer.info().available === 1, 'штрафа нет, запас не тронут');

  section('Заморозок не осталось');
  setFreezer(0); cur = plant(0); N.go('today'); await wait(300);
  ok(!card().querySelector('[data-freeze]'), 'кнопки заморозки нет');
  ok(G.freezeDay(N.todayKey()) === false, 'API отказывает без заморозок');

  section('Норма выполнена — кнопка не нужна');
  setFreezer(2); cur = plant(0); g().water = 10; G.pour(6); N.go('today'); await wait(300);
  ok(!card().querySelector('[data-freeze]'), 'после 6 капель кнопка скрыта');

  section('Журнал заморозки');
  setFreezer(2); w.Freezer.use(N.todayKey(), 'tree'); w.Freezer.openModal(); await wait(200);
  ok(/дерево защищено/.test(doc.getElementById('modal-root').textContent), 'в окне заморозки запись «дерево защищено»');

  ok(errors.length === 0, 'ошибок JS нет ' + errors.slice(0, 3).join(' | '));
  close();
};

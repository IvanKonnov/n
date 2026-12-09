/* Дерево: рост по уровням, лимиты, засыхание, оживление, источники капель, миграция */
const { boot, wait, ymd } = require('./lib');

module.exports = async ({ url, ok, section }) => {
  const { w, doc, N, errors, close } = await boot(url, { date: '2027-04-10' });
  const G = w.Garden, g = () => G.getState(), card = () => doc.querySelector('[data-garden-card]');
  const ago = n => { const d = new Date(N.todayKey() + 'T12:00:00'); d.setDate(d.getDate() - n); return ymd(d); };   // даты считаем от даты страницы
  N.go('today'); await wait(400);

  section('Посадка');
  ok(!!card() && !!card().querySelector('[data-plant]'), 'пустой сад → кнопка «Посадить»');
  card().querySelector('[data-plant]').click(); await wait(200);
  const pm = doc.getElementById('modal-root');
  ok(pm.querySelectorAll('.plant-card').length === 7 && pm.querySelectorAll('.plant-card-svg svg').length === 7, '7 видов с превью');
  ok(pm.querySelectorAll('[data-plant-tree]').length === 2 && pm.querySelectorAll('.plant-card.locked').length === 5, 'весной доступны Дуб и Сосна, остальные закрыты');
  pm.querySelector('[data-plant-tree="oak"]').click(); await wait(300);
  ok(g().current.type === 'oak' && g().current.health === 100, 'дерево посажено, здоровье 100');
  ok(g().mode === 'gentle', 'режим по умолчанию — мягкий');
  G.setMode('strict');            // дальше проверяем строгие правила
  ok(/Ур\. 1\/7/.test(card().textContent) && card().textContent.includes('Росток'), 'Ур. 1/7 «Росток»');
  const parts = () => card().querySelectorAll('.tree-container svg circle, .tree-container svg path').length;
  const p0 = parts();

  section('Рост и дневной лимит');
  g().water = 40; N.saveState(); N.go('today'); await wait(300);
  card().querySelector('[data-water-all]').click(); await wait(500);
  ok(g().current.water === 13 && g().water === 27, `влито ровно 13 (лимит дня), запас 27 — получено ${g().current.water}/${g().water}`);
  ok(card().textContent.includes('Ур. 2/7') && card().textContent.includes('Побег'), 'Ур. 2/7 «Побег»');
  ok(parts() > p0, `дерево выросло визуально (${p0} → ${parts()} деталей)`);
  ok(card().querySelector('[data-water]').disabled && /Лимит на сегодня/.test(card().textContent), 'кнопка заблокирована, подсказка про лимит');
  ok(G.pour(5) === null, 'API-полив сверх лимита отклонён');
  const sig = new Set();
  for (let s = 0; s < 7; s++){ g().current.water = s * 13; N.go('today'); await wait(120); sig.add(card().querySelector('.tree-container').innerHTML.length); }
  ok(sig.size === 7, '7 разных рисунков для 7 уровней');

  section('Засыхание');
  const cur = g().current;
  cur.water = 45; cur.health = 100; cur.settled = ago(5); g().pourLog = {}; g().frozen = {};
  w.Freezer && (N.S.freezer = { uses: 0, monthKey: N.todayKey().slice(0, 7), log: [] });
  N.saveState(); N.go('today'); await wait(400);
  ok(cur.health === 0 && cur.revive === true, `4 пропущенных дня → влажность 0, режим оживления (${cur.health})`);
  ok(cur.water === 43 && cur.water >= 39, `потеряно 2 капли (45→43), уровень не потерян: ${cur.water}`);
  ok(!!doc.querySelector('.garden-scene-v7.is-dry') && /Засохло/.test(card().textContent), 'сцена и надпись «Засохло»');

  section('Оживление');
  g().water = 20; g().pourLog = {}; N.go('today'); await wait(300);
  const w0 = cur.water, r = G.pour(5);
  ok(r.revived === true && cur.water === w0, '5 капель оживили дерево, рост не шёл');
  const r2 = G.pour(3);
  ok(r2.grew > 0, `дальше рост продолжается (+${r2.grew})`);

  section('Норма 6 капель в день');
  cur.health = 100; cur.water = 26; cur.settled = ago(3); g().pourLog = {}; g().pourLog[ago(2)] = 6; g().pourLog[ago(1)] = 6; G.settle();
  ok(cur.health === 100, '2 дня по 6 капель → влажность не падает');
  cur.settled = ago(3); g().pourLog = {}; g().pourLog[ago(2)] = 3; g().pourLog[ago(1)] = 3; G.settle();
  ok(cur.health === 70, `2 дня по 3 капли («мало») → −15 за день: ${cur.health}`);

  section('Источники капель');
  N.S.navlife.schedule = N.S.navlife.schedule.filter(i => i.date !== N.todayKey());
  const before = g().water;
  N.S.navlife.schedule.push({ id: 'tz1', title: 'T', date: N.todayKey(), startTime: '10:00', endTime: '10:30', type: 'task', completed: false });
  N.completeScheduleItem('tz1', true); await wait(200);
  ok(g().water - before >= 1, `закрытое дело даёт каплю (+${g().water - before})`);
  for (let i = 0; i < 8; i++){
    const id = 'tx' + i; N.S.navlife.schedule.push({ id, title: 'T', date: N.todayKey(), startTime: '11:00', endTime: '11:30', type: 'task', completed: false });
    N.completeScheduleItem(id, true);
  }
  ok(N.S.meta.waterLog[N.todayKey()].task === 5, 'дневной лимит за дела = 5');

  section('Старое сохранение');
  g().current = { type: 'sakura', water: 30, plantedAt: ago(10) }; delete g().pourLog; delete g().frozen;
  N.go('today'); await wait(300);
  ok(g().current.health === 100 && !!g().pourLog && !!g().frozen, 'миграция: здоровье 100, штрафов нет');

  section('Выросшее дерево и коллекция');
  g().current.water = 91; N.go('today'); await wait(300);
  ok(!!card().querySelector('[data-harvest]'), 'кнопка «Собрать в сад»');
  card().querySelector('[data-harvest]').click(); await wait(900);
  const item = g().collection[0];
  ok(g().collection.length === 1 && g().current === null, 'дерево перенесено в коллекцию');
  ok(item.type === 'sakura' && !!item.finishedAt && !!item.plantedAt && /winter|spring|summer|autumn/.test(item.season), 'в записи есть даты и сезон');

  ok(errors.length === 0, 'ошибок JS нет ' + errors.slice(0, 3).join(' | '));
  close();
};

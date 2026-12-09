/* Сезоны: определение, рисунок деревьев, сцена, частицы, смена сезона, коллекция */
const { boot, wait } = require('./lib');

module.exports = async ({ url, ok, section }) => {
  section('Определение сезона');
  const base = await boot(url, { date: '2026-12-02' });
  const G = base.w.Garden, D = s => new base.w.Date(s + 'T12:00:00');
  [['2026-12-01', 'winter'], ['2027-01-15', 'winter'], ['2027-02-28', 'winter'], ['2027-03-01', 'spring'], ['2027-05-31', 'spring'],
   ['2027-06-01', 'summer'], ['2027-08-31', 'summer'], ['2027-09-01', 'autumn'], ['2027-11-30', 'autumn']]
    .forEach(([d, s]) => ok(G.season(D(d)) === s, `${d} → ${s}`));
  ok(G.season() === 'winter', 'сейчас (2 декабря) — зима');

  section('Рисунок зависит от сезона');
  const S = ['spring', 'summer', 'autumn', 'winter'];
  const oak = S.map(s => G.render('oak', 6, { season: s }));
  ok(new Set(oak).size === 4, 'у дуба 4 разных рисунка');
  ok(G.render('sakura', 6, { season: 'spring' }).includes('#FFF3F6') && !G.render('sakura', 6, { season: 'summer' }).includes('#FFF3F6'), 'сакура цветёт только весной');
  ok(G.render('pine', 6, { season: 'winter' }).includes('#F4F8FB') && !G.render('pine', 6, { season: 'summer' }).includes('#F4F8FB'), 'на сосне зимой снег');
  ok(G.render('oak', 6, { season: 'winter' }).includes('#F4F8FB'), 'зимой сугроб у ствола');
  ok(G.render('oak', 6) === G.render('oak', 6, { season: 'summer' }), 'без сезона рисуется летний вариант');
  base.close();

  const cases = [
    { date: '2027-01-15', season: 'winter', fx: 'snow',  tree: 'oak',    label: 'Зима' },
    { date: '2027-04-10', season: 'spring', fx: 'petal', tree: 'sakura', label: 'Весна' },
    { date: '2027-07-10', season: 'summer', fx: null,    tree: 'oak',    label: 'Лето' },
    { date: '2027-10-10', season: 'autumn', fx: 'leaf',  tree: 'maple',  label: 'Осень' }
  ];
  for (const c of cases){
    section(`Сцена: ${c.label}`);
    const { w, doc, N, errors, close } = await boot(url, { date: c.date });
    const g = w.Garden.getState();
    g.current = { type: c.tree, water: 30, plantedAt: c.date, health: 100, settled: c.date }; N.saveState();
    N.go('today'); await wait(400);
    const scene = doc.querySelector('.garden-scene-v7');
    ok(scene.classList.contains('season-' + c.season), `класс season-${c.season}`);
    ok(scene.querySelector('.g-season').textContent.includes(c.label), `значок «${c.label}»`);
    ok(scene.querySelectorAll('.g-fx' + (c.fx ? '.' + c.fx : '')).length === (c.fx ? 7 : 0), c.fx ? `7 частиц «${c.fx}»` : 'частиц нет');
    ok(g.lastSeason === c.season, 'сезон запомнен без лишнего уведомления');
    ok(errors.length === 0, 'ошибок JS нет ' + errors.slice(0, 2).join(' | '));
    close();
  }

  section('Событие смены сезона');
  {
    const { w, doc, N, close } = await boot(url, { date: '2027-10-10' });
    const g = w.Garden.getState();
    g.current = { type: 'oak', water: 10, plantedAt: '2027-10-01', health: 100, settled: '2027-10-10' }; g.lastSeason = 'summer'; N.saveState();
    N.go('today'); await wait(1700);
    ok(/Осень/.test(doc.getElementById('toast').textContent), 'тост: «Осень — листья меняют цвет»');
    close();
  }

  section('Коллекция сада');
  {
    const { w, doc, N, errors, close } = await boot(url, { date: '2027-01-15' });
    const g = w.Garden.getState();
    g.collection = [{ type: 'oak', plantedAt: '2027-01-01', finishedAt: '2027-01-08', season: 'winter' }, { type: 'sakura', finishedAt: '2026-11-20' }];
    N.saveState(); w.Garden.openCollection(); await wait(250);
    const m = doc.getElementById('modal-root');
    ok(m.querySelectorAll('.gc-card:not(.locked)').length === 2 && m.querySelectorAll('.gc-card.locked').length === 5, '2 выращенных и 5 «ещё не открытых» видов');
    const tiles = [...m.querySelectorAll('.gc-stat b')].map(b => b.textContent);
    ok(tiles[0] === '2' && tiles[1] === '2/7' && tiles[2] === '8 дн.', `статистика: ${tiles.join(' · ')}`);
    ok(/1 янв → 8 янв/.test(m.textContent) && /8 дней/.test(m.textContent), 'даты выращивания и длительность');
    ok(m.querySelector('.gc-card.season-winter') !== null, 'карточка в цвете сезона, когда выросло');
    ok(errors.length === 0, 'ошибок JS нет ' + errors.slice(0, 2).join(' | '));
    close();
  }
};

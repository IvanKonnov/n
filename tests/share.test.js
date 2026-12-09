/* «Мой сад»: данные, отрисовка на canvas, отправка и сохранение */
const { boot, wait } = require('./lib');

module.exports = async ({ url, ok, section }) => {
  const calls = [];
  let shared = null, downloads = 0;
  const { w, doc, N, errors, close } = await boot(url, { date: '2027-01-20', setup: win => {
    win.HTMLCanvasElement.prototype.getContext = function(){
      return new Proxy({}, { get: (t, k) => k === 'measureText' ? (s => ({ width: String(s).length * 7 }))
        : /^create(Linear|Radial)Gradient$/.test(k) ? (() => ({ addColorStop(){} })) : (k in t ? t[k] : ((...a) => { calls.push([k, ...a]); })),
        set: (t, k, v) => { t[k] = v; return true; } });
    };
    win.HTMLCanvasElement.prototype.toBlob = function(cb){ cb(new win.Blob(['png'], { type: 'image/png' })); };
    win.URL.createObjectURL = () => { downloads++; return 'blob:x'; }; win.URL.revokeObjectURL = () => {};
  } });
  const G = w.Garden, S = w.GardenShare, g = () => G.getState();
  g().current = { type: 'maple', water: 30, plantedAt: '2027-01-10', health: 100, settled: '2027-01-20' };
  g().collection = [{ type: 'oak', plantedAt: '2027-01-01', finishedAt: '2027-01-08', season: 'winter' }, { type: 'sakura', finishedAt: '2026-11-20', season: 'autumn' }];
  N.saveState(); N.go('today'); await wait(400);

  section('Данные для картинки');
  const d = S.collect();
  ok(d.cur.name === 'Клён' && d.cur.stage === 2 && d.hero.type === 'maple', 'главное дерево — текущее (Клён, Ур. 3)');
  ok(d.count === 2 && d.kinds === 2 && d.total === 7 && d.coll[0].type === 'sakura', 'коллекция: 2 дерева, 2 вида из 7, новые впереди');
  ok(d.season === 'winter', 'сезон картинки — зима');
  g().current = null; const d2 = S.collect();
  ok(d2.cur === null && d2.hero && d2.hero.type === 'sakura' && d2.hero.stage === 6, 'без текущего дерева героем становится последнее выращенное');
  g().current = { type: 'maple', water: 30, plantedAt: '2027-01-10', health: 100, settled: '2027-01-20' };

  section('Отрисовка');
  const canvas = doc.createElement('canvas');
  await S.render(canvas);
  ok(canvas.width === 1080 && canvas.height === 1440, 'размер 1080×1440 (3:4)');
  const texts = calls.filter(c => c[0] === 'fillText').map(c => c[1]);
  ok(texts.includes('Мой сад') && texts.includes('Клён'), 'заголовок и название дерева нарисованы');
  ok(texts.some(t => /Ур\. 3 из 7/.test(t)), 'уровень: ' + texts.find(t => /Ур\./.test(t)));
  ok(texts.includes('Дуб') && texts.includes('Сакура'), 'подписи деревьев коллекции');
  ok(texts.includes('NavLife · осознанный день') && texts.includes('2') && texts.includes('2/7'), 'цифры и подпись внизу');
  ok(calls.some(c => c[0] === 'fillRect') && calls.some(c => c[0] === 'arcTo'), 'фон и скруглённые плашки');

  section('Окно предпросмотра и отправка');
  S.open(); await wait(5000);
  const m = doc.getElementById('modal-root');
  ok(!!m.querySelector('#gsBox canvas') && !m.querySelector('#gsShare').disabled && !m.querySelector('#gsSave').disabled, 'картинка готова, кнопки включены');
  ok(m.querySelector('#gsBox canvas').getAttribute('role') === 'img' && /сад/.test(m.querySelector('#gsBox canvas').getAttribute('aria-label')), 'у картинки есть текстовое описание');
  w.navigator.canShare = () => true; w.navigator.share = async data => { shared = data; };
  m.querySelector('#gsShare').click(); await wait(300);
  ok(shared && shared.files[0].name === 'navlife-garden.png' && shared.files[0].type === 'image/png', 'системное «Поделиться» получило PNG-файл');
  delete w.navigator.canShare; w.navigator.share = undefined; downloads = 0;
  m.querySelector('#gsShare').click(); await wait(300);
  ok(downloads === 1 && /Картинка сохранена/.test(doc.getElementById('toast').textContent), 'без системного меню картинка скачивается');
  downloads = 0; m.querySelector('#gsSave').click(); await wait(300);
  ok(downloads === 1, 'кнопка «Сохранить в файл» скачивает PNG');
  N.closeAllModals && N.closeAllModals();

  section('Вход из коллекции');
  G.openCollection(); await wait(250);
  const gm = doc.getElementById('modal-root');
  ok(!!gm.querySelector('#gardenShare'), 'в окне сада есть «Поделиться садом»');
  gm.querySelector('#gardenShare').click(); await wait(600);
  ok(!!doc.getElementById('modal-root').querySelector('#gsBox'), 'открывается предпросмотр картинки');
  N.closeAllModals && N.closeAllModals();

  section('Картинка деревьев');
  ok(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(G.render('oak', 6)), 'SVG дерева самодостаточен (xmlns) — его можно рисовать на canvas');

  ok(errors.length === 0, 'ошибок JS нет ' + errors.slice(0, 3).join(' | '));
  close();
};

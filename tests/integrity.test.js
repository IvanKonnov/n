/* Целостность PWA: файлы, кэш service worker, манифест, отсутствие эмодзи в исходниках */
const fs = require('fs'), path = require('path');
const { ROOT } = require('./lib');

module.exports = async ({ ok, section }) => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const html = read('index.html'), sw = read('sw.js');
  const assets = [...sw.matchAll(/'\.\/([^']*)'/g)].map(m => m[1]).filter(a => a);

  section('index.html ↔ диск ↔ sw.js');
  const scripts = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(m => m[1]);
  const styles = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="(css\/[^"]+)"/g)].map(m => m[1]);
  ok(scripts.length >= 30, `подключено скриптов: ${scripts.length}`);
  const missingDisk = [...scripts, ...styles].filter(f => !fs.existsSync(path.join(ROOT, f)));
  ok(!missingDisk.length, 'все скрипты и стили из index.html существуют на диске ' + missingDisk.join(','));
  const notCached = [...scripts, ...styles].filter(f => !assets.includes(f));
  ok(!notCached.length, 'все скрипты и стили есть в кэше sw.js ' + notCached.join(','));
  const ghost = assets.filter(a => !fs.existsSync(path.join(ROOT, a)));
  ok(!ghost.length, 'в sw.js нет несуществующих файлов ' + ghost.join(','));
  ok(/const CACHE = 'navlife-v\d+'/.test(sw), 'версия кэша задана: ' + (sw.match(/navlife-v\d+/) || [''])[0]);

  section('Порядок загрузки');
  const idx = n => scripts.findIndex(s => s.endsWith(n));
  ok(idx('00-icons.js') === 0, 'иконки грузятся первыми');
  ok(idx('35-safety-net.js') === 1, 'защита от сбоев — сразу после иконок');
  ok(idx('34-day-score.js') > idx('29-visual-extras.js'), 'счёт дня — после сада');
  ok(idx('36-garden-care.js') > idx('29-visual-extras.js') && idx('36-garden-care.js') > idx('24-smart-reminders.js'), 'напоминания дерева — после сада и умных напоминаний');
  ok(idx('15-freezer.js') < idx('29-visual-extras.js'), 'заморозка загружена раньше сада');
  ok(idx('37-evening-review.js') > idx('34-day-score.js') && idx('38-weekly-review.js') > idx('34-day-score.js'), 'итоги и разбор — после счёта дня');
  ok(idx('39-focus-timer.js') > idx('29-visual-extras.js') && idx('40-garden-share.js') > idx('29-visual-extras.js'), 'фокус и шаринг — после сада');
  ok(idx('41-day-timeline.js') > idx('39-focus-timer.js'), 'шкала дня — после фокус-таймера');

  section('Манифест');
  const man = JSON.parse(read('manifest.json'));
  ok(man.shortcuts.length === 4, '4 ярлыка');
  ok(man.shortcuts.every(s => !/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/u.test(s.name + s.short_name)), 'в названиях ярлыков нет эмодзи');
  ok(man.shortcuts.every(s => s.icons[0].type === 'image/png' && fs.existsSync(path.join(ROOT, s.icons[0].src))), 'у ярлыков есть PNG-иконки');
  ok(man.shortcuts.every(s => assets.includes(s.icons[0].src.replace('./', ''))), 'иконки ярлыков закэшированы');

  section('Эмодзи в исходниках');
  const GLYPHS = new Set('→←↑↓↕↔↩↺▶◀▲◆●✓✕✎');         // допустимые типографские символы
  const EMO = /[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF]/gu;
  const bad = [];
  ['index.html', ...fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js') && f !== '00-icons.js').map(f => 'js/' + f)].forEach(f => {
    const found = [...new Set((read(f).match(EMO) || []).filter(c => !GLYPHS.has(c)))];
    if (found.length) bad.push(f + ' ' + found.join(''));
  });
  ok(!bad.length, 'пиктограмм-эмодзи в исходниках нет ' + bad.join(' | '));
};

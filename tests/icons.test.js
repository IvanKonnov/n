/* Система иконок: ни эмодзи, ни сырых :шорткодов: в DOM; старые данные; пикер; canvas */
const { boot, wait, leftovers } = require('./lib');

module.exports = async ({ url, ok, section }) => {
  const app = await boot(url, { setup: w => {} });
  const { w, doc, N, errors } = app;

  section('Все экраны');
  const screens = ['today', 'schedule', 'habits', 'nutrition', 'brain', 'stats', 'profile', 'goals', 'programs', 'levels', 'knowledge', 'achievements', 'breathing'];
  for (const s of screens){
    try { N.go(s); } catch (e) { errors.push(s + ': ' + e.message); }
    await wait(250);
    const root = doc.querySelector('.screen.active') || doc.getElementById('screens');
    const l = leftovers(root);
    ok(!l.emoji.length && !l.raw.length, `${s}: svg=${root.querySelectorAll('svg.ic').length}, эмодзи=${JSON.stringify(l.emoji)}, сырых=${JSON.stringify(l.raw)}`);
  }
  ok(doc.querySelectorAll('#nav svg.ic').length === 7, 'в навигации 7 SVG-иконок');

  section('Старые данные с эмодзи');
  const ds = N.todayKey();
  N.S.shared.avatar = '🦊'; N.S.shared.avatarType = 'emoji';
  N.S.habits = [{ id: 'h1', emoji: '💧', title: 'Вода', target: 8, log: {}, createdAt: ds }, { id: 'h2', emoji: '🧘', title: 'Медитация', target: 1, log: {}, createdAt: ds }];
  N.S.navlife.schedule.push({ id: 'e1', title: '💧 Вода', date: ds, startTime: '09:00', endTime: '09:15', type: 'task', completed: false });
  for (const s of ['today', 'habits', 'schedule', 'profile']){
    N.go(s); await wait(250);
    const l = leftovers(doc.querySelector('.screen.active'));
    ok(!l.emoji.length, `${s}: старые эмодзи отображаются иконками`);
  }

  section('API');
  const I = w.NLIcons;
  ok(I.token('🇬🇧') === ':languages:' && I.token('🦊') === ':cat:' && I.token(':fish:') === ':fish:', 'token(): эмодзи, шорткод');
  ok(I.token('😂') === '😂', 'неизвестный эмодзи остаётся как есть');
  ok(I.strip('💧 Вода') === 'Вода' && I.strip(':droplet: Вода') === 'Вода', 'strip() убирает иконки');
  ok(I.has('lock') && I.list().length >= 140, `в наборе ${I.list().length} иконок, есть lock`);
  N.toast(':trophy: Тест :check:'); await wait(50);
  ok(doc.getElementById('toast').querySelectorAll('svg.ic').length === 2, 'тост получает иконки');

  section('Пикер иконки (редактор шаблонов дня)');
  w.DayTemplates.open(N.todayKey()); await wait(250);
  doc.querySelector('#tplNew').click(); await wait(500);
  const m = doc.getElementById('modal-root');
  const picks = m.querySelectorAll('.ic-pick');
  ok(picks.length === 16, `${picks.length} иконок в пикере`);
  ok(m.querySelector('#tplEmoji').value === ':clipboard-list:', 'значение по умолчанию — :clipboard-list:');
  picks[5].click();
  ok(m.querySelector('#tplEmoji').value === picks[5].dataset.ic && m.querySelectorAll('.ic-pick.on').length === 1, 'выбор меняет значение и подсветку');
  ok([...picks].every(b => b.getAttribute('aria-label')), 'у кнопок пикера есть подписи');
  N.closeAllModals && N.closeAllModals();

  section('Пикер: старые эмодзи подсвечиваются');
  const holder = doc.createElement('div'); holder.innerHTML = w.NLIcons.picker({ id: 'zz', value: '🇬🇧', set: 'goal' }); doc.body.appendChild(holder);
  ok(holder.querySelector('#zz').value === ':languages:' && holder.querySelector('.ic-pick.on').dataset.ic === ':languages:', '🇬🇧 → :languages: выбрана в пикере');

  section('Canvas-хелперы (отчёты)');
  const calls = []; const ctx = { font: '600 13px sans-serif', fillStyle: '#111', textAlign: 'left', save(){}, restore(){}, translate(){}, scale(){},
    stroke(){ calls.push('stroke'); }, fill(){ calls.push('fill'); }, fillText(t){ calls.push('text:' + t); }, measureText: t => ({ width: t.length * 7 }) };
  w.Path2D = function(d){ this.d = d; };
  I.draw(ctx, ':trophy:', 0, 0, 22, '#000'); I.draw(ctx, '😂', 0, 0, 22, '#000');
  ok(calls[0] === 'stroke' && calls[1] === 'text:😂', 'draw(): иконка рисуется, неизвестный символ — текстом');
  const wd = I.rich(ctx, ':brain: Память', 10, 50, { size: 15 });
  ok(wd > 20 && ctx.textAlign === 'left', 'rich(): текст с иконкой, выравнивание восстановлено');

  ok(errors.length === 0, 'ошибок JS нет ' + errors.slice(0, 3).join(' | '));
  app.close();
};

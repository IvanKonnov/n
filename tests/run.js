/* Запуск: npm test   (или node run.js [часть-имени-файла]) */
const fs = require('fs'), path = require('path');
const { serve, reporter } = require('./lib');

(async () => {
  const only = process.argv[2];
  const files = fs.readdirSync(__dirname).filter(f => f.endsWith('.test.js') && (!only || f.includes(only))).sort();
  const { srv, url } = await serve();
  let pass = 0, fail = 0; const failed = [];
  const t0 = Date.now();
  for (const f of files){
    console.log(`\n▶ ${f}`);
    const r = reporter();
    try { await require(path.join(__dirname, f))({ url, ...r }); }
    catch (e){ r.fail++; r.failed.push('Исключение: ' + e.message); console.log('   ✗ Исключение: ' + (e.stack || e.message).split('\n').slice(0, 3).join('\n     ')); }
    pass += r.pass; fail += r.fail; r.failed.forEach(m => failed.push(`${f}: ${m}`));
  }
  srv.close();
  console.log(`\n${'─'.repeat(50)}\nИТОГ: ${pass} ✓   ${fail} ✗   (${((Date.now() - t0) / 1000).toFixed(1)} c)`);
  if (fail){ console.log('\nПровалено:'); failed.forEach(m => console.log(' - ' + m)); }
  process.exit(fail ? 1 : 0);
})();

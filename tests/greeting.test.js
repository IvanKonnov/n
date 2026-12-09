/* Приветствие по времени суток */
const { boot, wait } = require('./lib');

module.exports = async ({ url, ok }) => {
  const cases = [[7, 'Доброе утро'], [14, 'Добрый день'], [20, 'Добрый вечер'], [2, 'Доброй ночи']];
  for (const [h, exp] of cases){
    const { N, doc, errors, close } = await boot(url, { hour: h });
    N.go('today'); await wait(300);
    const t = doc.querySelector('.screen.active .h1').textContent;
    ok(t.startsWith(exp + ','), `${String(h).padStart(2, '0')}:30 → «${t}»`);
    ok(errors.length === 0, 'ошибок JS нет');
    close();
  }
};

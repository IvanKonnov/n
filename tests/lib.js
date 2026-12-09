/* Общая обвязка тестов: статический сервер + загрузка приложения в jsdom */
const http = require('http'), fs = require('fs'), path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png' };
const wait = ms => new Promise(r => setTimeout(r, ms));

function serve(){
  return new Promise(res => {
    const srv = http.createServer((req, out) => {
      let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
      const f = path.join(ROOT, p);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ out.writeHead(404); return out.end(); }
      out.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(out);
    }).listen(0, () => res({ srv, url: `http://localhost:${srv.address().port}` }));
  });
}

/* заглушка canvas-контекста (в jsdom canvas нет) */
function canvasStub(){
  return new Proxy({}, {
    get: (t, k) => k === 'measureText' ? (s => ({ width: String(s).length * 7 }))
      : /^create(Linear|Radial)Gradient$/.test(k) ? (() => ({ addColorStop(){} })) : (k in t ? t[k] : (() => {})),
    set: (t, k, v) => { t[k] = v; return true; }
  });
}

/* Запуск приложения. opts: { hour, date:'YYYY-MM-DD', standalone, setup(window) } */
async function boot(url, opts = {}){
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { if (!/googleapis|gstatic|scrollTo|Not implemented/.test(e.message)) errors.push(e.message.slice(0, 220)); });
  const dom = await JSDOM.fromURL(url + '/index.html', {
    runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w){
      w.matchMedia = q => ({ matches: /standalone/.test(q) && !!opts.standalone, addListener(){}, removeListener(){}, addEventListener(){}, removeEventListener(){} });
      w.HTMLCanvasElement.prototype.getContext = () => canvasStub();
      w.navigator.vibrate = () => true;
      w.Notification = function(){}; w.Notification.permission = 'default';
      w.scrollTo = () => {}; w.Element.prototype.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {};
      if (opts.hour != null || opts.date){
        const RD = w.Date, fake = opts.date ? new RD(opts.date + 'T00:00:00') : new RD();
        fake.setHours(opts.hour != null ? opts.hour : 12, 30, 0, 0);
        const off = fake.getTime() - RD.now();                     // часы идут, но сдвинуты на нужную дату/время
        w.Date = class extends RD { constructor(...a){ if (a.length) super(...a); else super(RD.now() + off); } static now(){ return RD.now() + off; } };
      }
      if (opts.setup) opts.setup(w);
    }
  });
  const w = dom.window;
  while (w.document.readyState !== 'complete') await wait(100);
  await wait(900);
  return { w, doc: w.document, N: w.__nav, errors, close: () => w.close() };
}

/* ── мини-раннер ── */
function reporter(){
  const r = { pass: 0, fail: 0, failed: [] };
  r.ok = (cond, msg) => { if (cond) r.pass++; else { r.fail++; r.failed.push(msg); } console.log(`   ${cond ? '✓' : '✗'} ${msg}`); };
  r.section = t => console.log(`  ${t}`);
  return r;
}

/* ── даты ── */
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const daysAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return ymd(d); };

/* эмодзи / «сырые» шорткоды в отрисованном DOM */
const EMO = /[\u2190-\u21FF\u2300-\u23FF\u2600-\u27BF\u2B00-\u2BFF\u{1F000}-\u{1FAFF}]/gu;
const ARROWS = new Set(['→', '←', '↑', '↓']);   // стрелки внутри предложений допустимы
function leftovers(root){
  const t = root.textContent;
  return {
    emoji: [...new Set((t.match(EMO) || []).filter(c => !ARROWS.has(c)))],
    raw: [...new Set(t.match(/:[a-z][a-z0-9-]*:/g) || [])]
  };
}

module.exports = { serve, boot, wait, reporter, ymd, daysAgo, leftovers, ROOT };

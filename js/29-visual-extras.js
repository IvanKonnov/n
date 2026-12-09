/* ═══ NAVLIFE · VISUAL EXTRAS · v10.0 (modes + rest + unlocks) ═══
   • Дерево РЕАЛЬНО растёт: 7 уровней — росток → побег → саженец → … → взрослое дерево
   • Дерево живое: без полива сохнет (листья желтеют, опадают, дерево засыхает)
   • Лимиты: не больше 13 капель в дерево за день (≈1 уровень в сутки), минимум 6 для здоровья
   • Капли добываются делами, привычками, тренировками — как и раньше (структура сохранена)
   • Заморозка (общая с серией) защищает день болезни/отпуска от засухи
   • Сезоны: сцена, листва и частицы меняются зимой/весной/летом/осенью
   • Сад-коллекция с датами выращивания и «ещё не открытыми» видами
   • Мягкий режим (по умолчанию): без полива дерево не страдает, а дремлет; строгий — сохнет
   • Засохшее дерево оживает тремя действиями (дело, привычка, тренировка) или поливом
   • Отпуск / болезнь: несколько дней без штрафов и напоминаний
   • Виды деревьев открываются достижениями; зимой доступна новогодняя ёлка
   • Старые деревья из сохранений подхватываются автоматически
*/
(function(){
'use strict';
const N = window.__nav;
if (!N){ console.error('[VISUAL] __nav not found'); return; }
const qs = (s, r=document) => r.querySelector(s);
const qsa = (s, r=document) => Array.from(r.querySelectorAll(s));

/* ═══ СТИЛИ ═══ */
const STYLE_ID = 'navlife-garden-v8-styles';
function ensureStyles(){
  const old = document.getElementById('navlife-garden-v7-styles'); if (old) old.remove();
  if (document.getElementById(STYLE_ID)) return;
  const s = document.createElement('style');
  s.id = STYLE_ID;
  s.textContent = `
.garden-card-v7{margin:20px 0;padding:0;background:var(--glass-bg,#fff);border-radius:24px;border:1px solid var(--glass-border,rgba(0,0,0,.06));box-shadow:0 12px 40px -12px rgba(0,0,0,.15),inset 0 1px 0 rgba(255,255,255,.6);overflow:hidden;position:relative}
html[data-theme="dark"] .garden-card-v7{background:rgba(15,15,15,.8);box-shadow:0 12px 40px -12px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.05)}
.garden-empty{padding:40px 20px;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center}
.garden-empty-em{font-size:64px;line-height:1;margin-bottom:16px;display:block;animation:emptyFloat 3s ease-in-out infinite}
@keyframes emptyFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
.garden-scene-v7{position:relative;width:100%;height:220px;background:linear-gradient(180deg,#E8EFE9 0%,#CDD9D0 100%);overflow:hidden;display:flex;align-items:flex-end;justify-content:center;transition:filter .8s ease}
html[data-theme="dark"] .garden-scene-v7{background:linear-gradient(180deg,#141A16 0%,#0A0F0C 100%)}
.garden-sun{position:absolute;top:20px;right:30px;width:50px;height:50px;border-radius:50%;background:radial-gradient(circle at 30% 30%,#FFF8D6,#F2C94C);box-shadow:0 0 40px rgba(242,201,76,.6);animation:sunPulse 8s ease-in-out infinite alternate;transition:opacity .8s}
@keyframes sunPulse{0%{transform:scale(1);opacity:.9}100%{transform:scale(1.1);opacity:1}}
.garden-cloud{position:absolute;background:rgba(255,255,255,.6);border-radius:40px;filter:blur(6px)}
.garden-cloud.c1{width:80px;height:24px;top:40px;left:-100px;animation:cloudMove 40s linear infinite}
.garden-cloud.c2{width:100px;height:30px;top:80px;left:-100px;animation:cloudMove 55s linear infinite 10s;opacity:.4}
@keyframes cloudMove{100%{transform:translateX(800px)}}
.garden-soil{position:absolute;bottom:0;left:-5%;right:-5%;height:60px;background:linear-gradient(180deg,#C3D0C6 0%,#B3C1B6 100%);border-radius:50% 50% 0 0/20px 20px 0 0;box-shadow:inset 0 8px 16px rgba(0,0,0,.06);z-index:5;transition:background .8s}
html[data-theme="dark"] .garden-soil{background:linear-gradient(180deg,#1A241D 0%,#0D120F 100%)}
.tree-container{position:absolute;bottom:40px;left:50%;transform:translateX(-50%);z-index:10;width:160px;height:160px;transform-origin:bottom center;animation:treeWind 6s ease-in-out infinite alternate}
@keyframes treeWind{0%{transform:translateX(-50%) rotate(-2deg)}100%{transform:translateX(-50%) rotate(2deg)}}
.tree-sakura .tree-container{animation-duration:4s}
.tree-willow .tree-container{animation-duration:5s}
.tree-pine .tree-container{animation-name:treeBreathe;animation-duration:7s}
@keyframes treeBreathe{0%,100%{transform:translateX(-50%) scale(1)}50%{transform:translateX(-50%) scale(1.03)}}

/* рост: новые части «вырастают», дерево приподнимается при повышении уровня */
.tg-wrap{width:100%;height:100%;transform-origin:50% 100%}
.tg-wrap.tg-rise{animation:tgRise 1.1s cubic-bezier(.34,1.56,.64,1)}
@keyframes tgRise{from{transform:scale(.8)}to{transform:scale(1)}}
.tg-new{animation:tgGrow .95s cubic-bezier(.22,1,.36,1) both;transform-box:fill-box;transform-origin:50% 100%}
@keyframes tgGrow{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:scale(1)}}

/* состояние влажности влияет на сцену */
.garden-scene-v7.is-thirsty .garden-sun{opacity:.8}
.garden-scene-v7.is-wilting{filter:saturate(.78)}
.garden-scene-v7.is-dry{filter:saturate(.5) brightness(.96)}
.garden-scene-v7.is-wilting .garden-sun,.garden-scene-v7.is-dry .garden-sun{animation:none;opacity:.55;box-shadow:0 0 18px rgba(242,201,76,.3)}
.garden-scene-v7.is-dry .tree-container,.garden-scene-v7.is-wilting .tree-container{animation-duration:12s}

/* капли при поливе */
.garden-drop{position:absolute;top:-14px;width:9px;height:13px;z-index:30;border-radius:50% 50% 50% 50%/62% 62% 38% 38%;background:linear-gradient(180deg,#B5D6F2,#3F7CB0);box-shadow:0 2px 6px rgba(63,124,176,.35);opacity:0;animation:gDropFall .95s cubic-bezier(.5,0,.9,.6) forwards;pointer-events:none}
@keyframes gDropFall{0%{opacity:0;transform:translateY(0) scale(.7)}12%{opacity:1}85%{opacity:1}100%{opacity:0;transform:translateY(150px) scale(1)}}

.garden-ui-v7{padding:16px 20px;background:var(--surface-raised);border-top:1px solid var(--line);position:relative;z-index:20}
.g-head{display:flex;justify-content:space-between;align-items:center;gap:10px}
.g-title{font-family:'Fraunces',serif;font-size:16px;font-weight:600;color:var(--ink)}
.g-title small{font-family:inherit;font-size:12px;font-weight:500;color:var(--ink-mute)}
.g-chip{display:flex;align-items:center;gap:5px;background:var(--paper);padding:4px 12px;border-radius:100px;border:1px solid var(--line);font-family:'Fraunces',serif;font-size:14px;font-weight:600;color:var(--ink)}
.g-chip .ic{color:#3F7CB0}
.g-stage-row{display:flex;justify-content:space-between;align-items:baseline;margin-top:10px;font-size:12px;color:var(--ink-mute)}
.g-stage-row b{color:var(--ink);font-weight:600}
.g-progress-track{height:8px;border-radius:4px;background:var(--paper);overflow:hidden;margin:6px 0 12px;border:1px solid var(--line-soft)}
.g-progress-fill{height:100%;border-radius:4px;background:linear-gradient(90deg,var(--moss),var(--amber));transition:width .8s cubic-bezier(.22,1,.36,1)}

/* уход за деревом */
.g-care{padding:12px 14px;border-radius:16px;background:var(--paper);border:1px solid var(--line);margin-bottom:12px}
.g-care-top{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12.5px}
.g-state{display:inline-flex;align-items:center;gap:7px;font-weight:600;color:var(--ink)}
.g-state i{width:8px;height:8px;border-radius:50%;background:var(--moss);box-shadow:0 0 0 3px rgba(63,97,82,.15)}
.g-state.thirsty i{background:var(--amber);box-shadow:0 0 0 3px rgba(184,127,53,.18)}
.g-state.wilting i,.g-state.dry i{background:#C0553A;box-shadow:0 0 0 3px rgba(192,85,58,.18)}
.g-today{color:var(--ink-mute);font-variant-numeric:tabular-nums}
.g-today b{color:var(--ink)}
.g-moist-track{height:6px;border-radius:3px;background:var(--line-soft,rgba(0,0,0,.06));overflow:hidden;margin:9px 0 8px}
.g-moist-fill{height:100%;border-radius:3px;background:linear-gradient(90deg,#6FA37C,var(--moss));transition:width .8s cubic-bezier(.22,1,.36,1),background .4s}
.g-moist-fill.thirsty{background:linear-gradient(90deg,#E0B15A,var(--amber))}
.g-moist-fill.wilting,.g-moist-fill.dry{background:linear-gradient(90deg,#E08A6B,#C0553A)}
.g-care-hint{font-size:12px;line-height:1.4;color:var(--ink-mute)}

.g-actions{display:flex;gap:8px}
.g-actions .btn{white-space:nowrap}
.g-info-row{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid var(--line-soft,rgba(0,0,0,.06));font-size:14px}
.g-info-row:last-child{border-bottom:none}
.g-info-row b{font-variant-numeric:tabular-nums;white-space:nowrap}
.g-info-h{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-mute);margin:16px 0 4px}

.plant-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-bottom:16px}
.plant-card{padding:16px 12px;border-radius:16px;background:var(--paper);border:1px solid var(--line);cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;transition:all .15s;min-height:160px}
.plant-card:hover{border-color:var(--moss);background:var(--surface)}
.plant-card-svg{width:90px;height:90px;margin-bottom:8px;display:flex;align-items:flex-end;justify-content:center}
.plant-card-title{font-family:'Fraunces',serif;font-size:15px;font-weight:600;color:var(--ink);margin-bottom:2px}
.plant-card-desc{font-size:11px;color:var(--ink-mute);text-align:center}

/* сезоны */
.garden-scene-v7.season-summer{background:linear-gradient(180deg,#E6F0E3 0%,#C9DEC3 100%)}
.garden-scene-v7.season-autumn{background:linear-gradient(180deg,#F3EADB 0%,#E2CFB3 100%)}
.garden-scene-v7.season-autumn .garden-soil{background:linear-gradient(180deg,#CDBB9C 0%,#BBA583 100%)}
.garden-scene-v7.season-winter{background:linear-gradient(180deg,#EAF0F5 0%,#CBD8E2 100%)}
.garden-scene-v7.season-winter .garden-soil{background:linear-gradient(180deg,#F1F5F8 0%,#DCE5EC 100%)}
.garden-scene-v7.season-winter .garden-sun{background:radial-gradient(circle at 30% 30%,#FFFFFF,#DCE8F0);box-shadow:0 0 30px rgba(255,255,255,.7)}
html[data-theme="dark"] .garden-scene-v7[class*="season-"]{background:linear-gradient(180deg,#141A16 0%,#0A0F0C 100%)}
html[data-theme="dark"] .garden-scene-v7[class*="season-"] .garden-soil{background:linear-gradient(180deg,#1A241D 0%,#0D120F 100%)}
.g-season{position:absolute;top:12px;left:12px;z-index:25;display:inline-flex;align-items:center;gap:6px;padding:4px 11px;border-radius:100px;font-size:12px;font-weight:600;color:var(--ink);background:rgba(255,255,255,.62);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.7)}
html[data-theme="dark"] .g-season{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.1)}
.g-fx{position:absolute;top:-12px;z-index:12;pointer-events:none;opacity:0;animation:gFall linear infinite}
.g-fx.snow{width:5px;height:5px;border-radius:50%;background:#fff;box-shadow:0 0 4px rgba(255,255,255,.9)}
.g-fx.leaf{width:8px;height:8px;border-radius:0 100% 0 100%;background:#D35F3D}
.g-fx.leaf:nth-of-type(2n){background:#E0A458}
.g-fx.petal{width:7px;height:5px;border-radius:60% 40% 60% 40%;background:#FFB7C5}
@keyframes gFall{0%{opacity:0;transform:translate(0,0) rotate(0)}10%{opacity:.9}90%{opacity:.9}100%{opacity:0;transform:translate(26px,230px) rotate(240deg)}}

/* заморозка */
.g-freeze{display:flex;align-items:center;justify-content:center;gap:7px;width:100%;margin-top:10px;padding:9px 12px;border-radius:12px;font-size:13px;font-weight:600;font-family:inherit;
  color:#2F6F95;background:rgba(111,177,227,.14);border:1px solid rgba(111,177,227,.35);cursor:pointer;transition:transform .25s cubic-bezier(.22,1,.36,1),background .2s}
.g-freeze small{font-weight:500;opacity:.75}
.g-freeze:active{transform:scale(.97)}
.g-freeze.on{cursor:default;background:rgba(111,177,227,.1)}
html[data-theme="dark"] .g-freeze{color:#9CCBEA}

/* мягкий режим, отдых, оживление */
.g-state.sleep i{background:#6B8FD1;box-shadow:0 0 0 3px rgba(107,143,209,.18)}
.g-moist-fill.sleep{background:linear-gradient(90deg,#9DB6E6,#6B8FD1)}
.garden-scene-v7.is-sleep{filter:saturate(.88) brightness(.97)}
.g-zzz{position:absolute;left:calc(50% + 36px);bottom:152px;z-index:26;color:#6B8FD1;font-size:20px;animation:gZzz 3s ease-in-out infinite;pointer-events:none}
@keyframes gZzz{0%,100%{transform:translateY(0);opacity:.5}50%{transform:translateY(-8px);opacity:1}}
.g-rest{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;margin-bottom:12px;border-radius:14px;font-size:13px;font-weight:600;color:#2F6F95;background:rgba(111,177,227,.14);border:1px solid rgba(111,177,227,.35)}
html[data-theme="dark"] .g-rest{color:#9CCBEA}
.g-rest button{border:0;background:rgba(255,255,255,.7);color:inherit;font:inherit;font-size:12px;padding:5px 12px;border-radius:100px;cursor:pointer;flex:none}
.g-quest{display:flex;align-items:center;gap:6px;margin-top:10px;font-size:12px;color:var(--ink-mute)}
.g-quest i{width:22px;height:6px;border-radius:3px;background:var(--line)}
.g-quest i.on{background:var(--moss)}
.g-quest span{margin-left:4px}
.g-seg{display:flex;padding:3px;border-radius:14px;background:var(--paper);border:1px solid var(--line);margin:6px 0 8px}
.g-seg button{flex:1;border:0;background:transparent;font:inherit;font-size:13px;font-weight:600;color:var(--ink-mute);padding:8px;border-radius:11px;cursor:pointer;transition:all .25s cubic-bezier(.22,1,.36,1)}
.g-seg button.on{background:var(--moss);color:#fff;box-shadow:0 4px 10px -4px var(--moss)}
.g-kinds{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}
.g-kinds button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 6px;border-radius:14px;border:1.5px solid var(--line);background:var(--paper);font:inherit;font-size:12.5px;font-weight:600;color:var(--ink-soft);cursor:pointer;transition:all .25s}
.g-kinds button .ic{font-size:22px}
.g-kinds button.on{border-color:var(--moss);background:var(--moss-soft,rgba(63,97,82,.1));color:var(--moss)}
.g-days{display:flex;align-items:center;justify-content:center;gap:22px;margin:4px 0 8px}
.g-days button{width:44px;height:44px;border-radius:50%;border:1.5px solid var(--line);background:var(--paper);font-size:18px;color:var(--ink);cursor:pointer;display:grid;place-items:center}
.g-days div{text-align:center;min-width:64px}
.g-days b{font-family:'Fraunces',serif;font-size:34px;color:var(--ink);display:block;line-height:1}
.g-days span{font-size:12px;color:var(--ink-mute)}
.plant-card{position:relative}
.plant-card.locked{cursor:pointer;opacity:.85}
.plant-card.locked .plant-card-svg{filter:brightness(0) opacity(.14)}
.plant-ribbon{position:absolute;top:8px;right:8px;font-size:10px;font-weight:700;color:#fff;background:#C0553A;border-radius:100px;padding:2px 8px}

/* коллекция */
.gc-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}
.gc-stat{padding:10px 8px;border-radius:14px;background:var(--paper);border:1px solid var(--line);text-align:center}
.gc-stat b{display:block;font-family:'Fraunces',serif;font-size:22px;font-weight:600;color:var(--ink);line-height:1.1}
.gc-stat span{font-size:11px;color:var(--ink-mute)}
.gc-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}
.gc-card{position:relative;padding:12px 10px 12px;border-radius:18px;background:var(--paper);border:1px solid var(--line);text-align:center;overflow:hidden}
.gc-card.season-spring{background:linear-gradient(180deg,#F6EEF0,#EAD9DE)}
.gc-card.season-summer{background:linear-gradient(180deg,#EEF4EA,#D7E6D1)}
.gc-card.season-autumn{background:linear-gradient(180deg,#F5EBDC,#E6D3B7)}
.gc-card.season-winter{background:linear-gradient(180deg,#EEF3F7,#D8E3EC)}
html[data-theme="dark"] .gc-card[class*="season-"]{background:rgba(255,255,255,.04)}
.gc-tree{width:84px;height:84px;margin:0 auto 6px;display:flex;align-items:flex-end;justify-content:center}
.gc-name{font-family:'Fraunces',serif;font-size:15px;font-weight:600;color:var(--ink)}
.gc-date{font-size:11.5px;color:var(--ink-mute);margin-top:2px}
.gc-badge{display:inline-flex;align-items:center;gap:4px;margin-top:6px;padding:2px 9px;border-radius:100px;font-size:11px;font-weight:600;color:var(--moss);background:var(--moss-soft,rgba(63,97,82,.1))}
.gc-card.locked{border-style:dashed;background:transparent}
.gc-card.locked .gc-tree{filter:brightness(0) opacity(.13)}
.gc-card.locked .gc-name{color:var(--ink-mute)}
@media (prefers-reduced-motion:reduce){.tg-new,.tg-wrap.tg-rise,.garden-drop,.g-fx{animation:none;opacity:0}}
  `;
  document.head.appendChild(s);
}
ensureStyles();

/* ═══ ГЕНЕРАТОР ДЕРЕВЬЕВ · 7 уровней роста + состояния влажности ═══
   stage 0..6  → Ур.1 росток … Ур.7 взрослое дерево
   opts.health → 0..100 (влажность): ниже 60 листья желтеют, ниже 40 опадают
   opts.frac   → 0..1 прогресс внутри уровня (дерево чуть растёт с каждой каплей)
   opts.animate→ новые части появляются анимацией (после повышения уровня)  */
const hex2rgb = h => { h = h.replace('#',''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const hash = (i, seed) => { let t = (Math.imul(i + 1, 374761393) + Math.imul(seed | 0, 668265263)) >>> 0; t = Math.imul(t ^ (t >>> 13), 1274126177) >>> 0; return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
const seedOf = s => { let a = 7; for (const c of String(s)) a = (Math.imul(a, 31) + c.charCodeAt(0)) | 0; return a >>> 0; };
const f1 = n => Math.round(n * 10) / 10;
const bez = (p0, p1, p2, p3, t) => { const u = 1 - t; return u*u*u*p0 + 3*u*u*t*p1 + 3*u*t*t*p2 + t*t*t*p3; };
const dryCol = (c, d) => d <= 0 ? c : (d < .6 ? mix(c, '#B8A040', Math.min(1, d / .6)) : mix(mix(c, '#B8A040', 1), '#7A5A2E', (d - .6) / .4 * .8));

let _season = 'summer', _type = 'oak';
/* Сезонный оттенок листвы: весна — свежая, лето — густая, осень — тёплая, зима — иней */
function seasonTint(c){
  const s = _season, t = _type;
  if (t === 'pine' || t === 'fir') return s === 'winter' ? mix(c, '#DCE8F0', .14) : c;
  if (t === 'palm') return c;
  if (s === 'spring') return t === 'maple' ? mix(c, '#8FC47A', .74) : t === 'sakura' ? c : mix(c, '#9BD08A', .16);
  if (s === 'summer') return t === 'maple' ? mix(c, '#4F8F5A', .84) : t === 'sakura' ? mix(c, '#6FAE6E', .88) : c;
  if (s === 'autumn') return t === 'maple' ? c : t === 'sakura' ? mix(c, '#E0A458', .42) : t === 'oak' ? mix(c, '#C9A04A', .38) : mix(c, '#C9B45A', .35);
  return mix(c, '#E8F0F6', .28);
}
const lcol = (c, d) => dryCol(seasonTint(c), d);

/*                     Ур.1  Ур.2  Ур.3  Ур.4  Ур.5  Ур.6  Ур.7 */
const TRUNK_H   = [   14,   26,   40,   50,   59,   65,   70 ];
const TRUNK_W   = [  1.7,  2.1,  2.7,  3.3,  3.9,  4.3,  4.8 ];
const CROWN_K   = [    0,    0,  .40,  .60,  .78,  .91,    1 ];
const CLUSTERS  = [    0,    0,    5,    9,   13,   17,   22 ];
const CLUSTER_R = [    0,    0,  5.2,  7.2,  8.8, 10.2, 11.4 ];
const PINE_TIERS = [   0,    0,    2,    3,    4,    5,    6 ];
const PINE_K     = [   0,    0,  .55,  .68,  .80,  .90,    1 ];
const PALM_FR    = [   0,    0,    3,    4,    5,    6,    7 ];
const PALM_LEN   = [   0,    0,   14,   19,   24,   28,   32 ];
const WILLOW_S   = [   0,    0,    4,    6,    8,   10,   12 ];
const WILLOW_LEN = [   0,    0,   16,   24,   31,   37,   43 ];
const STAGE_NAMES = ['Росток', 'Побег', 'Саженец', 'Молодое деревце', 'Растущая крона', 'Пышная крона', 'Взрослое дерево'];

const TREE_STYLE = {
  oak:    { trunk:'#5C4033', leaves:['#4F7563','#3F6152','#2E4A3E','#5E7D6B'], accent:'#C9A86A', sprout:'#6FA37C', kind:'round', lean:0,  curve:2, crown:[31, 22] },
  sakura: { trunk:'#4A332A', leaves:['#FFB7C5','#FF9DAF','#FFC0CB','#FFD1DC'], accent:'#FF9DAF', sprout:'#8FC49A', kind:'round', lean:-5, curve:6, crown:[31, 20] },
  maple:  { trunk:'#5C4033', leaves:['#D35F3D','#B87F35','#C4512D','#E67E22'], accent:'#D35F3D', sprout:'#7FAE7A', kind:'maple', lean:3,  curve:3, crown:[29, 22] },
  pine:   { trunk:'#4A332A', leaves:['#2E4A3E','#3F6152','#4F7563','#5E7D6B'], accent:'#8FAE9B', sprout:'#4F7563', kind:'pine' },
  fir:    { trunk:'#4A332A', leaves:['#2F6B4F','#3A7D5C','#2A5F45','#4A8C69'], accent:'#E0A82E', sprout:'#3A7D5C', kind:'fir' },
  palm:   { trunk:'#7A5A3A', leaves:['#3F6152','#4F7563','#2E4A3E','#5E7D6B','#8FAE9B'], accent:'#8FAE9B', sprout:'#6FA37C', kind:'palm', lean:11 },
  willow: { trunk:'#4A332A', leaves:['#6B8F71','#4F7563','#5E7D6B','#8FAE9B'], accent:'#A8C5A0', sprout:'#8FBF8A', kind:'willow', lean:-3, curve:3 }
};

/* лист-«лезвие»: от точки (ax,ay) под углом deg (0 = вправо, -90 = вверх) */
function blade(ax, ay, deg, L, Wd, col, op) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  const ex = ax + c * L, ey = ay + s * L, mx = ax + c * L * .5, my = ay + s * L * .5;
  const px = -s * Wd, py = c * Wd;
  return `<path d="M${f1(ax)} ${f1(ay)}Q${f1(mx + px)} ${f1(my + py)} ${f1(ex)} ${f1(ey)}Q${f1(mx - px)} ${f1(my - py)} ${f1(ax)} ${f1(ay)}Z" fill="${col}"${op && op < 1 ? ` opacity="${op}"` : ''}/>`;
}

function sproutParts(st, stage, d, add) {
  const H = TRUNK_H[stage], w = TRUNK_W[stage];
  const tx = 50 + 3 * (H / 26), ty = 100 - H, sag = d * 40;
  const stemCol = dryCol('#6B8F4E', d * .9);
  if (stage === 0) add(false, `<ellipse cx="50" cy="100" rx="8" ry="2.6" fill="#8B6B4A" opacity=".85"/>`);
  add(false, `<path d="M50 100Q${f1(48)} ${f1(100 - H * .55)} ${f1(tx)} ${f1(ty)}" stroke="${stemCol}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`);
  const c1 = lcol(st.sprout, d), c2 = lcol(mix(st.sprout, '#2E4A3E', .25), d);
  if (stage === 0) {
    add(true, blade(tx, ty, -155 - sag, 10, 3.4, c1) + blade(tx, ty, -25 + sag, 10, 3.4, c2));
  } else {
    const lx = 50 + (tx - 50) * .42, ly = 100 - H * .5;
    add(true, blade(lx, ly, -160 - sag, 9, 3, c2) + blade(lx, ly, -20 + sag, 9, 3, c1)
      + blade(tx, ty, -148 - sag, 12, 3.8, c1) + blade(tx, ty, -32 + sag, 12, 3.8, c2));
    if (d < .5) {                                         // бутон-«лепесток»
      const ac = lcol(st.accent, d);
      add(true, blade(tx, ty - 1, -90, 6.5, 2.1, ac) + blade(tx, ty - 1, -122, 5.5, 1.9, ac) + blade(tx, ty - 1, -58, 5.5, 1.9, ac)
        + `<circle cx="${f1(tx)}" cy="${f1(ty - 3)}" r="1.5" fill="#F2C94C"/>`);
    }
  }
}

function branchingParts(type, st, stage, d, add) {
  const H = TRUNK_H[stage], W = TRUNK_W[stage], seed = seedOf(type);
  const lean = (st.lean || 0) * (H / 70), cv = (st.curve || 0);
  const xs = [50, 50 + cv, 50 - cv * .6 + lean, 50 + lean], ys = [100, 100 - H * .35, 100 - H * .7, 100 - H];
  const trunkCol = dryCol(st.trunk, d * .35);
  add(false, `<path d="M${50 - W * 1.7} 100Q50 ${f1(100 - W * 1.3)} ${50 + W * 1.7} 100Z" fill="${trunkCol}"/>`
    + `<path d="M${xs[0]} ${ys[0]}C${f1(xs[1])} ${f1(ys[1])} ${f1(xs[2])} ${f1(ys[2])} ${f1(xs[3])} ${f1(ys[3])}" stroke="${trunkCol}" stroke-width="${W}" stroke-linecap="round" fill="none"/>`);
  const tx = xs[3], topY = ys[3];
  const K = CLUSTERS[stage], KMAX = CLUSTERS[6], prevK = stage > 2 ? CLUSTERS[stage - 1] : 0;
  const rx = st.crown[0] * CROWN_K[stage], ry = st.crown[1] * CROWN_K[stage];
  const cy = topY - ry * .05, R = CLUSTER_R[stage] * (1 - .22 * d);
  const dropFrac = d > .4 ? Math.min(.65, (d - .4) * 1.1) : 0;
  const pts = [];
  for (let i = 0; i < K; i++) {
    const rad = Math.sqrt((i + .5) / KMAX), ang = i * 2.399963 + seed % 7;
    pts.push({ i, x: tx + rx * rad * Math.cos(ang) + (hash(i, seed) - .5) * 2.4, y: cy + ry * rad * Math.sin(ang) * .92 + (hash(i + 50, seed) - .5) * 2.4 });
  }
  pts.sort((a, b) => b.y - a.y);                       // сначала нижние (они «сзади»)
  const branches = [[], []], blobs = [[], []], extras = [[], []];
  let fallen = 0;
  pts.forEach(p => {
    const isNew = p.i >= prevK ? 1 : 0;
    if (hash(p.i + 200, seed) < dropFrac) { fallen++; return; }
    const ya = Math.min(100 - 20, Math.max(topY + 4, p.y + 9));
    const t = Math.min(1, Math.max(0, (100 - ya) / H));
    const xa = bez(xs[0], xs[1], xs[2], xs[3], t);
    branches[isNew].push(`<path d="M${f1(xa)} ${f1(ya)}Q${f1((xa + p.x) / 2)} ${f1(ya - 4)} ${f1(p.x)} ${f1(p.y + R * .3)}" stroke="${trunkCol}" stroke-width="${f1(Math.max(.7, W * .36))}" stroke-linecap="round" fill="none"/>`);
    const col = lcol(st.leaves[p.i % st.leaves.length], d), op = f1(.95 - d * .25);
    if (st.kind === 'maple') {
      const k = f1(R / 10.5), rot = f1(hash(p.i + 9, seed) * 70 - 35);
      blobs[isNew].push(`<path d="M0,-15L5,-5L15,-8L8,2L12,12L0,8L-12,12L-8,2L-15,-8L-5,-5Z" transform="translate(${f1(p.x)} ${f1(p.y)}) rotate(${rot}) scale(${k})" fill="${col}" opacity="${op}"/>`);
    } else {
      blobs[isNew].push(`<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="${f1(R)}" fill="${col}" opacity="${op}"/>`
        + `<circle cx="${f1(p.x - R * .28)}" cy="${f1(p.y - R * .3)}" r="${f1(R * .55)}" fill="#fff" opacity="${f1(.16 * (1 - d))}"/>`);
    }
    if (_season === 'winter' && R > 4)
      extras[isNew].push(`<ellipse cx="${f1(p.x)}" cy="${f1(p.y - R * .62)}" rx="${f1(R * .62)}" ry="${f1(R * .26)}" fill="#F4F8FB" opacity=".88"/>`);
    if (d < .35 && type === 'sakura' && _season === 'spring' && stage >= 3 && p.i % 2 === 0)
      extras[isNew].push(`<g transform="translate(${f1(p.x + R * .3)} ${f1(p.y + R * .2)})" fill="#FFF3F6"><circle cx="0" cy="-1.7" r="1.2"/><circle cx="1.7" cy="-.5" r="1.2"/><circle cx="1" cy="1.5" r="1.2"/><circle cx="-1" cy="1.5" r="1.2"/><circle cx="-1.7" cy="-.5" r="1.2"/><circle r=".8" fill="#F2C94C"/></g>`);
    if (d < .35 && type === 'oak' && stage >= 5 && p.i % (_season === 'autumn' ? 3 : 6) === 2)
      extras[isNew].push(`<g transform="translate(${f1(p.x + R * .2)} ${f1(p.y + R * .85)})"><ellipse rx="1.3" ry="1.7" cy=".6" fill="#B07A3A"/><path d="M-1.6 -.4Q0-2.4 1.6-.4Z" fill="#6B4A2A"/></g>`);
  });
  for (let n = 0; n < 2; n++) {
    const body = branches[n].join('') + blobs[n].join('') + extras[n].join('');
    if (body) add(n === 1, body);
  }
  return fallen;
}

function pineParts(st, stage, d, add) {
  const n = PINE_TIERS[stage], pk = PINE_K[stage], prev = stage > 2 ? PINE_TIERS[stage - 1] : 0;
  const trunkCol = dryCol(st.trunk, d * .3), apexY = 90 - (n - 1) * 12 * pk - 22 * pk;
  add(false, `<path d="M50 100L50 ${f1(apexY + 8)}" stroke="${trunkCol}" stroke-width="${f1(TRUNK_W[stage] + 1)}" stroke-linecap="round" fill="none"/>`);
  for (let i = 0; i < n; i++) {
    const w = (34 - i * 4) * pk, h = 22 * pk, by = 90 - i * 12 * pk, col = lcol(st.leaves[i % 4], d), op = f1(.97 - d * .25);
    let deco = '';
    if (st.kind === 'fir' && d < .3){
      const BALLS = ['#D6564B', '#E0A82E', '#5B7BD5', '#F4F1E8'];
      if (stage >= 3 && i >= 1) deco += `<circle cx="${f1(50 - w * .2)}" cy="${f1(by - h * .2)}" r="1.7" fill="${BALLS[i % 4]}"/><circle cx="${f1(50 + w * .22)}" cy="${f1(by - h * .16)}" r="1.7" fill="${BALLS[(i + 2) % 4]}"/>`;
      if (stage >= 5) deco += `<path d="M${f1(50 - w * .34)} ${f1(by - h * .26)}Q50 ${f1(by + h * .02)} ${f1(50 + w * .34)} ${f1(by - h * .26)}" stroke="#E0A82E" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".95"/>`;
      if (stage >= 4) deco += `<circle cx="${f1(50 - w * .06)}" cy="${f1(by - h * .5)}" r=".9" fill="#FFE9A6"/><circle cx="${f1(50 + w * .12)}" cy="${f1(by - h * .34)}" r=".9" fill="#FFE9A6"/>`;
    }
    add(i >= prev, `<path d="M50 ${f1(by - h)}L${f1(50 - w / 2)} ${f1(by)}L${f1(50 + w / 2)} ${f1(by)}Z" fill="${col}" opacity="${op}"/>`
      + `<path d="M50 ${f1(by - h)}L${f1(50 + w / 2)} ${f1(by)}L50 ${f1(by)}Z" fill="#000" opacity=".1"/>`
      + (_season === 'winter' ? `<path d="M50 ${f1(by - h)}L${f1(50 - w * .2)} ${f1(by - h * .58)}L${f1(50 + w * .2)} ${f1(by - h * .58)}Z" fill="#F4F8FB" opacity=".9"/>` : '') + deco);
  }
  if (st.kind === 'fir' && stage >= 6 && d < .5)
    add(false, `<path d="${starPath(50, apexY - 1.5, 4.2, 1.8)}" fill="#F2C14E" stroke="#E0A82E" stroke-width=".4"/>`);
}

function starPath(cx, cy, R, r){
  let p = '';
  for (let k = 0; k < 10; k++){ const a = -Math.PI / 2 + k * Math.PI / 5, rad = k % 2 ? r : R; p += (k ? 'L' : 'M') + f1(cx + Math.cos(a) * rad) + ' ' + f1(cy + Math.sin(a) * rad); }
  return p + 'Z';
}

function palmParts(st, stage, d, add) {
  const H = TRUNK_H[stage], lean = st.lean * (H / 70), W = TRUNK_W[stage];
  const x1 = 50 + lean * .2, x2 = 50 + lean * 1.15, tx = 50 + lean, topY = 100 - H;
  const trunkCol = dryCol(st.trunk, d * .3);
  add(false, `<path d="M${50 - W * 1.5} 100Q50 ${f1(100 - W)} ${50 + W * 1.5} 100Z" fill="${trunkCol}"/><path d="M50 100C${f1(x1)} ${f1(100 - H * .4)} ${f1(x2)} ${f1(100 - H * .75)} ${f1(tx)} ${f1(topY)}" stroke="${trunkCol}" stroke-width="${W}" stroke-linecap="round" fill="none"/>`);
  const F = PALM_FR[stage], L = PALM_LEN[stage], prev = stage > 2 ? PALM_FR[stage - 1] : 0;
  for (let i = 0; i < F; i++) {
    const a = (F === 1 ? 0 : (i / (F - 1) - .5) * 2) * 78 * Math.PI / 180;
    const drop = L * (.28 * Math.abs(Math.sin(a)) + .45 * d);
    const ex = tx + Math.sin(a) * L, ey = topY - Math.cos(a) * L * .62 + drop;
    const mx = (tx + ex) / 2, my = (topY + ey) / 2 - L * .3 + drop * .3, nx = Math.cos(a) * (3 + L * .2), ny = Math.sin(a) * (1.6 + L * .11);
    add(i >= prev, `<path d="M${f1(tx)} ${f1(topY)}Q${f1(mx - nx)} ${f1(my - ny)} ${f1(ex)} ${f1(ey)}Q${f1(mx + nx)} ${f1(my + ny + 3)} ${f1(tx)} ${f1(topY)}Z" fill="${lcol(st.leaves[i % 5], d)}" opacity="${f1(.97 - d * .2)}"/>`);
  }
  if (stage >= 5 && d < .5) add(false, `<circle cx="${f1(tx - 2)}" cy="${f1(topY + 3)}" r="2.6" fill="#5C4033"/><circle cx="${f1(tx + 2.6)}" cy="${f1(topY + 3.6)}" r="2.6" fill="#4A332A"/>`);
}

function willowParts(st, stage, d, add) {
  const H = TRUNK_H[stage], W = TRUNK_W[stage], lean = st.lean * (H / 70), cv = st.curve;
  const xs = [50, 50 + cv, 50 - cv * .6 + lean, 50 + lean], ys = [100, 100 - H * .35, 100 - H * .7, 100 - H];
  const trunkCol = dryCol(st.trunk, d * .3);
  add(false, `<path d="M${50 - W * 1.7} 100Q50 ${f1(100 - W * 1.3)} ${50 + W * 1.7} 100Z" fill="${trunkCol}"/><path d="M50 100C${f1(xs[1])} ${f1(ys[1])} ${f1(xs[2])} ${f1(ys[2])} ${f1(xs[3])} ${f1(ys[3])}" stroke="${trunkCol}" stroke-width="${W}" stroke-linecap="round" fill="none"/>`);
  const tx = xs[3], topY = ys[3], k = CROWN_K[stage], rxD = 19 * k, S = WILLOW_S[stage], Ls = WILLOW_LEN[stage] * (1 - .4 * d);
  const prevS = stage > 2 ? WILLOW_S[stage - 1] : 0, seed = seedOf('willow');
  const dome = Math.max(3, Math.round(CLUSTERS[stage] / 2));
  let domeStr = '';
  for (let i = 0; i < dome; i++) {
    const a = Math.PI * (.12 + .76 * (dome === 1 ? .5 : i / (dome - 1))), x = tx - Math.cos(a) * rxD, y = topY - Math.sin(a) * 9 * k - 2;
    domeStr += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1((6 + 5 * k) * (1 - .2 * d))}" fill="${lcol(st.leaves[i % 4], d)}" opacity="${f1(.95 - d * .2)}"/>`;
  }
  add(false, domeStr);
  for (let i = 0; i < S; i++) {
    const u = S === 1 ? .5 : i / (S - 1), x = tx + (u - .5) * 2 * rxD * 1.05, y = topY - 3 + Math.abs(u - .5) * 7;
    const sw = (hash(i, seed) - .5) * 6, len = Ls * (.78 + .22 * hash(i + 30, seed));
    add(i >= prevS, `<path d="M${f1(x)} ${f1(y)}C${f1(x + sw)} ${f1(y + len * .3)} ${f1(x - sw)} ${f1(y + len * .65)} ${f1(x + sw * .3)} ${f1(y + len)}" stroke="${lcol(st.leaves[(i + 1) % 4], d)}" stroke-width="2.4" stroke-linecap="round" fill="none" opacity="${f1(.92 - d * .2)}"/>`);
  }
}

function generateTreeSVG(type, stage, opts) {
  const o = Object.assign({ health: 100, frac: 0, animate: false, season: 'summer' }, opts || {});
  _season = o.season; _type = type;
  stage = Math.max(0, Math.min(6, stage | 0));
  const st = TREE_STYLE[type] || TREE_STYLE.oak;
  const d = o.health >= 60 ? 0 : Math.min(1, (60 - o.health) / 60);
  const buckets = [[], []];
  const add = (isNew, s) => buckets[isNew ? 1 : 0].push(s);
  let fallen = 0;
  if (stage <= 1) sproutParts(st, stage, d, add);
  else if (st.kind === 'pine' || st.kind === 'fir') pineParts(st, stage, d, add);
  else if (st.kind === 'palm') palmParts(st, stage, d, add);
  else if (st.kind === 'willow') willowParts(st, stage, d, add);
  else fallen = branchingParts(type, st, stage, d, add);

  let ground = `<ellipse cx="50" cy="100.5" rx="${f1(6 + stage * 3.2)}" ry="1.7" fill="#000" opacity=".1"/>`;
  const nFall = d > .25 ? Math.round(Math.min(9, d * 8 + fallen * .6)) : 0, seed = seedOf(type);
  for (let i = 0; i < nFall; i++) {
    const x = 50 + (hash(i, seed) - .5) * (22 + stage * 7), y = 99.2 + hash(i + 70, seed) * 2.4, rot = Math.round(hash(i + 90, seed) * 160 - 80);
    ground += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="1.9" ry=".85" fill="${dryCol(st.leaves[i % st.leaves.length], Math.max(.7, d))}" transform="rotate(${rot} ${f1(x)} ${f1(y)})" opacity=".9"/>`;
  }
  if (_season === 'winter') ground = `<ellipse cx="50" cy="100.6" rx="${f1(11 + stage * 3.6)}" ry="2.5" fill="#F4F8FB" opacity=".92"/>` + ground;
  const sc = 1 + .05 * Math.max(0, Math.min(1, o.frac));
  const cls = o.animate ? ' class="tg-new"' : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%" style="overflow:visible" aria-hidden="true">`
    + `<g class="tree-grown" transform="translate(50 100) scale(${f1(sc * 100) / 100}) translate(-50 -100)">${ground}${buckets[0].join('')}<g${cls}>${buckets[1].join('')}</g></g></svg>`;
}

/* ═══ ЛОГИКА ═══ */
const TREES = [
  { key:'oak',    name:'Дуб',       desc:'Крепкий и могучий' },
  { key:'sakura', name:'Сакура',    desc:'Цветёт весной' },
  { key:'pine',   name:'Сосна',     desc:'Вечнозелёная' },
  { key:'palm',   name:'Пальма',    desc:'Тёплая и южная' },
  { key:'maple',  name:'Клён',      desc:'Осенний' },
  { key:'willow', name:'Ива',       desc:'Плакучая' },
  { key:'fir',    name:'Ёлка',      desc:'Новогодняя, с огоньками', seasonal:true }
];

const TOTAL_WATER = 91;       // всего капель на дерево
const STAGE_STEP  = 13;       // капель на уровень
const MAX_STAGE   = 6;        // 0..6 → 7 уровней

/* Откуда берутся капли (структура сохранена): */
const WATER_LIMITS = { task: 5, habit: 3, brain: 2, allTasks: 3, focus: 3 };
const MAX_EARN_PER_DAY = WATER_LIMITS.task + WATER_LIMITS.habit + WATER_LIMITS.brain * 2 + 3 + WATER_LIMITS.focus * 2 + 1 + 1;   // + фокус, счёт дня, итоги

/* Правила ухода: */
const MIN_DAILY      = 6;     // минимум капель в дерево за день, иначе оно начинает сохнуть
const DAILY_POUR_CAP = 13;    // максимум в день → дерево не вырастет быстрее, чем за 7 дней
const DRINK_HEALTH   = 6;     // +влажность за каждую каплю
const MISS_PENALTY   = 5;     // −влажность за каждую недостающую до нормы каплю (за день)
const GENTLE_FLOOR    = 40;    // мягкий режим: ниже этой влажности дерево «не засыхает», а дремлет
const REVIVE_ACTIONS  = 3;     // строгий режим: столько действий оживляет засохшее дерево
const REST_MAX_DAYS   = 21;    // максимум дней одного отпуска/болезни
const DRY_LOSS       = 2;     // потеря роста за день, пока дерево засохшее (ниже начала уровня не падает)

const STATE_TEXT = { ok:'Дерево бодрое', thirsty:'Хочет пить', wilting:'Вянет — полей срочно', dry:'Засохло — нужна помощь', sleep:'Дерево дремлет' };
const REST_LABELS = { vacation:'Отпуск', sick:'Болезнь', trip:'Поездка' };
const REST_ICONS = { vacation:'plane', sick:'heart-pulse', trip:'briefcase' };

const pad2 = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const addDays = (ds, n) => { const [y, m, d] = ds.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)); };
const plural = (n, a, b, c) => { const m = Math.abs(n) % 100, k = m % 10; return (m > 10 && m < 20) ? c : k === 1 ? a : (k >= 2 && k <= 4) ? b : c; };
const drops = n => `${n} ${plural(n, 'капля', 'капли', 'капель')}`;

/* Сезоны (северное полушарие) */
const SEASONS = {
  spring: { name:'Весна', icon:'flower'    },
  summer: { name:'Лето',  icon:'sun'       },
  autumn: { name:'Осень', icon:'leaf'      },
  winter: { name:'Зима',  icon:'snowflake' }
};
function currentSeason(date){
  const m = (date || new Date()).getMonth();
  return m === 11 || m <= 1 ? 'winter' : m <= 4 ? 'spring' : m <= 7 ? 'summer' : 'autumn';
}
function particlesHtml(season, type){
  const kind = season === 'winter' ? 'snow' : season === 'autumn' ? 'leaf' : (season === 'spring' && type === 'sakura') ? 'petal' : '';
  if (!kind) return '';
  return Array.from({ length: 7 }, (_, i) => `<i class="g-fx ${kind}" style="left:${8 + i * 13}%;animation-delay:${(i * 1.3).toFixed(1)}s;animation-duration:${7 + (i % 3) * 2}s"></i>`).join('');
}
const SEASON_NEWS = {
  spring: t => t === 'sakura' ? ':flower: Пришла весна — сакура зацветает' : ':flower: Пришла весна — дерево оживает',
  summer: () => ':sun: Лето — дерево в полной силе',
  autumn: () => ':leaf: Осень — листья меняют цвет',
  winter: () => ':snowflake: Зима — дерево покрылось инеем'
};
const MONTHS = ['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
const fmtShort = ds => { if (!ds) return ''; const [, m, d] = ds.split('-').map(Number); return `${d} ${MONTHS[m - 1]}`; };
const daysBetween = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000) + 1;

/* Заморозка (общий запас с модулем серии 15-freezer) */
function freezerLeft(){ try{ return window.Freezer ? Freezer.info().available : 0; }catch(e){ return 0; } }
function freezerMax(){ try{ return window.Freezer ? Freezer.info().max : 2; }catch(e){ return 2; } }
function isFrozen(g, ds){ return !!(g.frozen && g.frozen[ds]); }
function freezeDay(ds){
  const g = ensureGarden();
  if (isFrozen(g, ds)) return true;
  if (!window.Freezer || !Freezer.use || !Freezer.use(ds, 'tree')) return false;
  g.frozen[ds] = true;
  N.saveState();
  return true;
}

function ensureGarden(){
  if (!N.S.garden) N.S.garden = { water: 0, current: null, collection: [] };
  const g = N.S.garden;
  if (typeof g.water !== 'number') g.water = 0;
  if (!Array.isArray(g.collection)) g.collection = [];
  if (!g.pourLog || typeof g.pourLog !== 'object') g.pourLog = {};
  if (!g.frozen || typeof g.frozen !== 'object') g.frozen = {};
  if (g.mode !== 'strict' && g.mode !== 'gentle') g.mode = 'gentle';      // по умолчанию — мягкий режим
  if (!Array.isArray(g.rest)) g.rest = [];
  if (g.current) ensureCurrent(g.current);
  return g;
}
/* Старые деревья из сохранений получают здоровье «с чистого листа» — без внезапных штрафов */
function ensureCurrent(cur){
  if (typeof cur.health !== 'number') cur.health = 100;
  if (!cur.settled) cur.settled = N.todayKey();
  if (typeof cur.water !== 'number') cur.water = 0;
  return cur;
}

function ensureWaterLog(){
  if (!N.S.meta) N.S.meta = {};
  if (!N.S.meta.waterLog) N.S.meta.waterLog = {};
  const ds = N.todayKey();
  if (!N.S.meta.waterLog[ds]) N.S.meta.waterLog[ds] = {};
  return N.S.meta.waterLog[ds];
}
function canEarnWater(type, limit){ return (ensureWaterLog()[type] || 0) < limit; }
function recordWater(type){ const log = ensureWaterLog(); log[type] = (log[type] || 0) + 1; }
/* Универсальное начисление (фокус и др.): учитывает дневной лимит типа */
function earn(type, amount, limit, reason){
  if (!canEarnWater(type, limit)) return false;
  recordWater(type); addWater(amount, reason); registerAction();
  return true;
}
function earnedToday(){
  const l = ensureWaterLog();
  return (l.task || 0) + (l.habit || 0) + (l.brain || 0) * 2 + (l.allTasks ? 3 : 0) + (l.focus || 0) * 2 + (l.dayScore ? 1 : 0) + (l.evening ? 1 : 0);
}

/* ── Отдых (отпуск / болезнь / поездка) ── */
function activeRest(g, ds){ ds = ds || N.todayKey(); return (g.rest || []).find(r => ds >= r.from && ds <= r.to) || null; }
function isRest(g, ds){ return !!activeRest(g, ds); }
function startRest(kind, days){
  const g = ensureGarden(), today = N.todayKey();
  days = Math.max(1, Math.min(REST_MAX_DAYS, Math.round(days) || 1));
  const to = addDays(today, days - 1), cur = activeRest(g, today);
  if (cur){ cur.kind = kind; cur.to = to; } else g.rest.push({ from: today, to, kind });
  N.saveState();
  return { from: today, to, kind, days };
}
function endRest(){
  const g = ensureGarden(), today = N.todayKey(), r = activeRest(g, today);
  if (!r) return false;
  if (r.from >= today) g.rest = g.rest.filter(x => x !== r); else r.to = addDays(today, -1);
  N.saveState();
  return true;
}
function setMode(mode){
  const g = ensureGarden();
  if (mode !== 'gentle' && mode !== 'strict') return false;
  g.mode = mode;
  const cur = g.current;
  if (cur && mode === 'gentle'){ cur.revive = false; cur.reviveActs = 0; cur.health = Math.max(cur.health, GENTLE_FLOOR); }
  N.saveState();
  return true;
}

/* ── Открытие видов деревьев ── */
const counters = () => { if (!N.S.meta) N.S.meta = {}; if (!N.S.meta.counters) N.S.meta.counters = {}; return N.S.meta.counters; };
const counter = k => counters()[k] || 0;
function firOpen(date){ date = date || new Date(); const mo = date.getMonth(), d = date.getDate(); return mo === 11 || (mo === 0 && d <= 14); }
const UNLOCKS = {
  sakura: { text:'Вырасти первое дерево', need:1, have: g => g.collection.length },
  maple:  { text:'3 дня со счётом 80+',   need:3, have: () => counter('days80') },
  palm:   { text:'5 фокус-сессий',        need:5, have: () => counter('focus') },
  willow: { text:'3 вечерних итога',      need:3, have: () => counter('evening') }
};
function unlockInfo(key){
  const g = ensureGarden();
  const owned = g.collection.some(c => c.type === key) || !!(g.current && g.current.type === key);
  if (key === 'fir'){ const inSeason = firOpen(); return { open: owned || inSeason, seasonal: true, inSeason, owned, text: inSeason ? '' : 'Вернётся в декабре', have: 0, need: 0 }; }
  const u = UNLOCKS[key];
  if (!u) return { open: true, owned, text: '', have: 0, need: 0 };
  const have = Math.min(u.need, u.have(g));
  return { open: owned || have >= u.need, owned, text: u.text, have, need: u.need };
}
function checkUnlocks(){
  const g = ensureGarden();
  const now = TREES.filter(t => !t.seasonal && unlockInfo(t.key).open).map(t => t.key);
  if (!Array.isArray(g.seen)){ g.seen = now; N.saveState(); return; }          // первый запуск — молча
  const fresh = now.filter(k => !g.seen.includes(k));
  if (!fresh.length) return;
  g.seen = now; N.saveState();
  fresh.forEach((k, i) => setTimeout(() => N.toast(`:gift: Открыт новый вид: ${TREES.find(t => t.key === k).name}!`, 3600, 'gold'), 500 + i * 900));
}
function bump(key){ const c = counters(); c[key] = (c[key] || 0) + 1; N.saveState(); checkUnlocks(); return c[key]; }

/* Любое «хорошее действие» приближает оживление засохшего дерева (строгий режим) */
function registerAction(){
  const g = ensureGarden(), cur = g.current;
  if (!cur || g.mode !== 'strict' || !cur.revive) return;
  cur.reviveActs = (cur.reviveActs || 0) + 1;
  if (cur.reviveActs >= REVIVE_ACTIONS){
    cur.revive = false; cur.reviveActs = 0; cur.health = Math.max(cur.health, 60);
    N.saveState(); setTimeout(() => N.toast(':droplet: Дерево ожило! Спасибо за заботу', 3000), 400);
  } else {
    N.saveState(); setTimeout(() => N.toast(`:droplet: Дерево оживает: ${cur.reviveActs}/${REVIVE_ACTIONS}`, 2400), 400);
  }
  if (typeof refreshGardenCard === 'function') refreshGardenCard();
}

function addWater(amount, reason){
  const g = ensureGarden();
  g.water += amount;
  N.saveState();
  N.SFX.ok();
  if (window.Haptics) Haptics.play('ok');
  N.toast(`:droplet: +${amount} за ${reason}`);
  if (typeof refreshGardenCard === 'function') refreshGardenCard();
}

/* ── Влажность: «закрываем» прошедшие дни ── */
function settleTree(){
  const g = ensureGarden(), cur = g.current, res = { lost: 0, days: 0, saved: 0, frozen: 0, rest: 0, slept: 0 };
  if (!cur) return res;
  const today = N.todayKey();
  if (cur.water >= TOTAL_WATER){ cur.settled = today; return res; }   // выросшему дереву полив не нужен
  let guard = 0, changed = false;
  while (cur.settled < today && guard++ < 120){
    const day = addDays(cur.settled, 1);
    if (day >= today) break;                                           // сегодняшний день ещё не закончен
    const poured = g.pourLog[day] || 0;
    let deficit = Math.max(0, MIN_DAILY - poured);
    if (deficit > 0){
      if (isRest(g, day)){ res.rest++; deficit = 0; }                              // отпуск / болезнь
      else if (g.frozen[day]){ res.frozen++; deficit = 0; }                         // день заморожен заранее
      else if (g.mode === 'strict' && freezeDay(day)){ res.saved++; deficit = 0; }  // заморозка сработала сама
    }
    if (deficit > 0){
      if (g.mode === 'gentle'){                                                      // мягкий режим: дерево дремлет
        const floor = Math.min(cur.health, GENTLE_FLOOR);
        cur.health = Math.max(floor, cur.health - deficit * MISS_PENALTY); res.slept++;
      } else { cur.health = Math.max(0, cur.health - deficit * MISS_PENALTY); res.days++; }
    }
    if (g.mode === 'strict'){
      if (cur.health < 10 && !cur.revive){ cur.revive = true; cur.reviveActs = 0; }
      if (cur.health <= 0 && deficit > 0){
        const floor = Math.min(MAX_STAGE, Math.floor(cur.water / STAGE_STEP)) * STAGE_STEP;
        const loss = Math.min(DRY_LOSS, Math.max(0, cur.water - floor));
        cur.water -= loss; res.lost += loss;
      }
    }
    cur.settled = day; changed = true;
  }
  if (changed){
    const cutoff = addDays(today, -90);
    Object.keys(g.pourLog).forEach(k => { if (k < cutoff) delete g.pourLog[k]; });
    Object.keys(g.frozen).forEach(k => { if (k < cutoff) delete g.frozen[k]; });
    g.rest = g.rest.filter(r => r.to >= cutoff);
    N.saveState();
  }
  return res;
}
function moistState(cur, mode){
  const h = cur.health;
  if (mode === 'gentle') return h >= 60 ? 'ok' : 'sleep';
  return h >= 60 ? 'ok' : h >= 30 ? 'thirsty' : h >= 10 ? 'wilting' : 'dry';
}
function pourRoom(g){ return Math.max(0, DAILY_POUR_CAP - (g.pourLog[N.todayKey()] || 0)); }

/* ── Полив ── */
function pourDrops(n){
  const g = ensureGarden(), cur = g.current;
  if (!cur) return null;
  settleTree();
  if (cur.water >= TOTAL_WATER) return null;
  n = Math.min(n, g.water, pourRoom(g));
  if (n <= 0) return null;
  const ds = N.todayKey(), oldW = cur.water, wasRevive = !!cur.revive;
  let used = 0, grew = 0;
  for (let i = 0; i < n; i++){
    if (!cur.revive && cur.water >= TOTAL_WATER) break;
    g.water--; used++;
    g.pourLog[ds] = (g.pourLog[ds] || 0) + 1;
    cur.health = Math.min(100, cur.health + DRINK_HEALTH);
    if (cur.revive){ if (cur.health >= 25){ cur.revive = false; cur.reviveActs = 0; } }
    else { cur.water++; grew++; }
  }
  N.saveState();
  return { n: used, grew, oldW, newW: cur.water, wasRevive, revived: wasRevive && !cur.revive };
}

/* Перехватчики (источники капель) */
const _origComplete = N.completeScheduleItem;
N.completeScheduleItem = function(id, done){
  const it = N.S.navlife.schedule.find(i => i.id === id);
  const wasCompleted = it && it.completed;
  const result = _origComplete.call(this, id, done);
  const isNowCompleted = done === undefined ? true : !!done;
  if (isNowCompleted && !wasCompleted){
    const ds = N.todayKey();
    if (canEarnWater('task', WATER_LIMITS.task)){ recordWater('task'); addWater(1, 'дело'); }
    const tasks = N.S.navlife.schedule.filter(i => i.date === ds);
    const allDone = tasks.length > 0 && tasks.every(i => i.completed);
    if (allDone){
      const log = ensureWaterLog();
      if (!log.allTasks){ log.allTasks = true; addWater(3, 'все дела дня'); }
    }
    registerAction();
  }
  return result;
};

const _origHabitToggle = window.Habits && window.Habits.toggle;
if (_origHabitToggle){
  window.Habits.toggle = function(id){
    const h = (N.S.habits || []).find(x => x.id === id);
    const ds = N.todayKey();
    const wasDone = h ? ((h.log || {})[ds] || 0) >= (h.target || 1) : false;
    const result = _origHabitToggle.call(this, id);
    const isDone = h ? ((h.log || {})[ds] || 0) >= (h.target || 1) : false;
    if (isDone && !wasDone){
      if (canEarnWater('habit', WATER_LIMITS.habit)){ recordWater('habit'); addWater(1, 'привычку'); }
      registerAction();
    }
    return result;
  };
}

setTimeout(() => {
  const origToast = N.toast;
  N.toast = function(msg, ms, cls){
    if (cls === 'gold' && typeof msg === 'string' && (msg.includes('XP') || msg.includes('тренировка'))){
      if (canEarnWater('brain', WATER_LIMITS.brain)){ recordWater('brain'); addWater(2, 'тренировку мозга'); }
      registerAction();
    }
    return origToast.call(this, msg, ms, cls);
  };
}, 100);

/* ═══ UI ═══ */
let _lastKey = null, _lastStage = null;

function careHint(cur, g, poured, room, frozen, rest){
  if (rest) return 'Ты отдыхаешь — норму выполнять не нужно, дерево в безопасности. Поправляйся и возвращайся без спешки.';
  if (frozen) return 'День заморожен — норму выполнять не нужно, дерево в безопасности. Полив всё равно пойдёт ему на пользу.';
  if (g.mode === 'strict' && cur.revive){
    const n = cur.reviveActs || 0;
    return `Дерево пересохло. Сделай ещё ${REVIVE_ACTIONS - n} из ${REVIVE_ACTIONS} действий (дело, привычку или тренировку) — и оно оживёт. Или полей его: нужно ${drops(Math.max(1, Math.ceil((25 - cur.health) / DRINK_HEALTH)))}.`;
  }
  if (g.mode === 'gentle'){
    if (cur.health < 60) return 'Дерево дремлет. Любая капля его разбудит — без спешки и штрафов.';
    if (poured < MIN_DAILY) return `Хорошая норма — ${MIN_DAILY} капель в день. Если сегодня не получится, дерево просто подождёт.`;
    if (room <= 0) return 'Лимит на сегодня выбран — дерево отдыхает и растёт. Приходи завтра!';
    return `Норма выполнена. Сегодня можно полить ещё ${drops(room)}.`;
  }
  if (poured < MIN_DAILY){
    return g.water > 0
      ? `Полей сегодня ещё ${drops(MIN_DAILY - poured)}: меньше ${MIN_DAILY} в день — и дерево начнёт сохнуть.`
      : `Нужно ${MIN_DAILY} капель в день. Закрывай дела, привычки и тренировки — так появляются капли.`;
  }
  if (room <= 0) return 'Лимит на сегодня выбран — дерево отдыхает и растёт. Приходи завтра!';
  return `Норма выполнена. Сегодня можно полить ещё ${drops(room)}.`;
}

function renderGardenCard(){
  const g = ensureGarden();
  settleTree();
  const current = g.current;
  const collection = g.collection || [];
  const water = g.water;

  if (!current){
    return `
      <div data-garden-card class="garden-card-v7">
        <div class="garden-empty">
          <div class="garden-empty-em">:sprout:</div>
          <div style="font-family:'Fraunces',serif;font-size:22px;font-weight:600;color:var(--ink);margin-bottom:6px;">Посади дерево</div>
          <div class="muted" style="font-size:14px;margin-bottom:24px;">Оно растёт от твоих дел, привычек и тренировок</div>
          <div style="display:flex;gap:10px;justify-content:center;">
            <button class="btn btn-primary btn-lg" data-plant type="button" style="padding:14px 28px;">:sprout: Посадить</button>
            ${collection.length ? `<button class="btn btn-ghost btn-lg" data-garden-open type="button" style="padding:14px 20px;">:tree-deciduous: Сад (${collection.length})</button>` : ''}
          </div>
        </div>
      </div>`;
  }

  const tree = TREES.find(t => t.key === current.type) || TREES[0];
  const progressWater = current.water || 0;
  const stage = Math.min(MAX_STAGE, Math.floor(progressWater / STAGE_STEP));
  const inStage = progressWater % STAGE_STEP;
  const stagePct = Math.min(100, Math.round(inStage / STAGE_STEP * 100));
  const isGrown = progressWater >= TOTAL_WATER;
  const poured = g.pourLog[N.todayKey()] || 0, room = pourRoom(g);
  const season = currentSeason(), SE = SEASONS[season];
  const frozenToday = isFrozen(g, N.todayKey()), fLeft = freezerLeft();
  const rest = activeRest(g), gentle = g.mode === 'gentle';
  const st = isGrown ? 'ok' : moistState(current, g.mode);
  const canWater = water > 0 && !isGrown && room > 0;
  const many = Math.min(water, room, TOTAL_WATER - progressWater);

  const key = current.type + '|' + (current.plantedAt || '');
  const animate = _lastKey === key && _lastStage !== null && stage > _lastStage;
  _lastKey = key; _lastStage = stage;

  const svgTree = generateTreeSVG(tree.key, stage, { health: (isGrown || gentle) ? 100 : current.health, frac: isGrown ? 1 : inStage / STAGE_STEP, animate, season });
  const btnLabel = water <= 0 ? '(нет капель)' : room <= 0 ? '(лимит на сегодня)' : '';

  return `
    <div data-garden-card class="garden-card-v7 ${isGrown ? 'harvest-active' : ''}">
      <div class="garden-scene-v7 tree-${tree.key} is-${st} season-${season}">
        <div class="garden-sun"></div>
        <div class="g-season">:${SE.icon}: ${SE.name}</div>
        ${st === 'sleep' ? '<div class="g-zzz">:moon:</div>' : ''}
        ${particlesHtml(season, tree.key)}
        <div class="garden-cloud c1"></div>
        <div class="garden-cloud c2"></div>
        <div class="garden-soil"></div>
        <div class="tree-container"><div class="tg-wrap ${animate ? 'tg-rise' : ''}">${svgTree}</div></div>
      </div>
      <div class="garden-ui-v7">
        <div class="g-head">
          <div class="g-title">${tree.name} <small>· Ур. ${stage + 1}/7</small></div>
          <div style="display:flex;align-items:center;gap:8px">
            <div class="g-chip" title="Капли в запасе">:droplet: <span>${water}</span></div>
            <button class="icon-btn" data-garden-info type="button" aria-label="Как растёт дерево" style="width:34px;height:34px;font-size:15px">:lightbulb:</button>
          </div>
        </div>
        <div class="g-stage-row"><span><b>${STAGE_NAMES[stage]}</b></span><span>${isGrown ? 'Готово!' : `${inStage}/${STAGE_STEP} до следующего уровня`}</span></div>
        <div class="g-progress-track"><div class="g-progress-fill" style="width:${isGrown ? 100 : stagePct}%"></div></div>
        ${rest ? `<div class="g-rest"><span>:${REST_ICONS[rest.kind] || 'plane'}: ${REST_LABELS[rest.kind] || 'Отдых'} до ${fmtShort(rest.to)} — дерево в безопасности</span><button type="button" data-rest-end>Вернуться</button></div>` : ''}
        ${isGrown ? '' : `
        <div class="g-care">
          <div class="g-care-top">
            <span class="g-state ${st}"><i></i>${STATE_TEXT[st]}</span>
            <span class="g-today">Сегодня <b>${poured}</b>/${MIN_DAILY} · макс. ${DAILY_POUR_CAP}</span>
          </div>
          <div class="g-moist-track"><div class="g-moist-fill ${st}" style="width:${Math.max(4, current.health)}%"></div></div>
          <div class="g-care-hint">${careHint(current, g, poured, room, frozenToday, rest)}</div>
          ${(g.mode === 'strict' && current.revive) ? `<div class="g-quest">${Array.from({ length: REVIVE_ACTIONS }, (_, i) => `<i class="${i < (current.reviveActs || 0) ? 'on' : ''}"></i>`).join('')}<span>Оживление: ${current.reviveActs || 0}/${REVIVE_ACTIONS}</span></div>` : ''}
          ${frozenToday
            ? `<div class="g-freeze on">:snowflake: День заморожен</div>`
            : (g.mode === 'strict' && !rest && fLeft > 0 && poured < MIN_DAILY ? `<button class="g-freeze" data-freeze type="button">:snowflake: Заморозить сегодня <small>осталось ${fLeft}</small></button>` : '')}
        </div>`}
        <div class="g-actions">
          ${isGrown
            ? `<button class="btn btn-primary btn-full btn-lg" data-harvest type="button" style="background:var(--amber);color:#241704;">:star: Собрать в сад</button>`
            : `<button class="btn ${canWater ? 'btn-primary' : 'btn-ghost'} btn-full btn-lg" data-water type="button" ${!canWater ? 'disabled style="opacity:.5"' : ''}>:droplet: Полить ${btnLabel}</button>
               ${canWater && many > 1 ? `<button class="btn btn-ghost btn-lg" data-water-all type="button">×${many}</button>` : ''}`
          }
          <button class="icon-btn" data-focus type="button" aria-label="Фокус-сессия" style="width:44px;flex:none">:timer:</button>
          ${collection.length ? `<button class="icon-btn" data-garden-open type="button" title="Сад" style="width:auto;padding:0 16px;font-size:14px;font-weight:600;">${collection.length} :tree-deciduous:</button>` : ''}
        </div>
      </div>
    </div>`;
}

function refreshGardenCard(){
  const host = qs('#screens');
  if (!host) return null;
  const existing = host.querySelector('[data-garden-card]');
  if (!existing) return null;
  const wrapper = document.createElement('div');
  wrapper.innerHTML = renderGardenCard();
  const newCard = wrapper.firstElementChild;
  existing.parentNode.replaceChild(newCard, existing);
  bindGardenCard(newCard);
  return newCard;
}

function playDrops(card, count){
  const scene = card && card.querySelector('.garden-scene-v7');
  if (!scene) return;
  for (let i = 0; i < count; i++){
    const d = document.createElement('div');
    d.className = 'garden-drop';
    d.style.left = (44 + Math.random() * 12) + '%';
    d.style.animationDelay = (i * 85) + 'ms';
    scene.appendChild(d);
    setTimeout(() => d.remove(), 1400 + i * 85);
  }
}

function bindGardenCard(card){
  if (!card) return;
  card.querySelectorAll('[data-plant]').forEach(b => b.onclick = () => { N.SFX.tap(); if (window.Haptics) Haptics.play('ok'); openPlantModal(); });
  card.querySelectorAll('[data-garden-open]').forEach(b => b.onclick = () => { N.SFX.tap(); if (window.Haptics) Haptics.play('ok'); openGardenModal(); });
  card.querySelectorAll('[data-garden-info]').forEach(b => b.onclick = () => { N.SFX.tap(); openInfoModal(); });
  card.querySelectorAll('[data-freeze]').forEach(b => b.onclick = () => { N.SFX.tap(); openFreezeModal(); });
  card.querySelectorAll('[data-focus]').forEach(b => b.onclick = () => { N.SFX.tap(); if (window.Focus) Focus.open(); else N.toast('Фокус-сессия пока недоступна'); });
  card.querySelectorAll('[data-rest-end]').forEach(b => b.onclick = () => { N.SFX.tap(); endRest(); N.toast(':sprout: С возвращением! Дерево ждало тебя', 2800); refreshGardenCard(); });

  const doPour = all => () => {
    const g = ensureGarden();
    if (!g.current) return;
    const r = pourDrops(all ? 99 : 1);
    if (!r) return;
    N.SFX.ok();
    if (window.Haptics) Haptics.play('success');
    const oldStage = Math.floor(r.oldW / STAGE_STEP), newStage = Math.floor(r.newW / STAGE_STEP);
    const fresh = refreshGardenCard();
    playDrops(fresh, Math.min(r.n, 7));
    if (r.newW >= TOTAL_WATER) setTimeout(() => N.toast(':party-popper: Дерево полностью выросло!', 3000, 'gold'), 350);
    else if (r.revived) setTimeout(() => N.toast(':droplet: Дерево ожило!', 2600), 350);
    else if (newStage > oldStage) setTimeout(() => N.toast(`:sprout: Уровень ${newStage + 1}/7 — ${STAGE_NAMES[newStage]}`, 2800), 350);
    else if (r.grew === 0) setTimeout(() => N.toast(':droplet: Дерево оживает…', 2000), 350);
  };
  const w1 = card.querySelector('[data-water]');
  if (w1 && !w1.disabled) w1.onclick = doPour(false);
  const wAll = card.querySelector('[data-water-all]');
  if (wAll) wAll.onclick = doPour(true);

  const harvestBtn = card.querySelector('[data-harvest]');
  if (harvestBtn){
    harvestBtn.onclick = () => {
      const g = ensureGarden();
      if (!g.current) return;
      const treeType = g.current.type;
      const tree = TREES.find(t => t.key === treeType);
      g.collection.push({ type: treeType, plantedAt: g.current.plantedAt || null, finishedAt: N.todayKey(), season: currentSeason() });
      g.current = null;
      N.saveState();
      checkUnlocks();
      N.SFX.win(); if (window.Haptics) Haptics.play('success');
      N.toast(`:star: ${tree.name} теперь в твоём саду!`, 3500, 'gold');
      refreshGardenCard();
      setTimeout(openPlantModal, 800);
    };
  }
}

function openFreezeModal(){
  const left = freezerLeft();
  if (left <= 0){ N.toast(':snowflake: Заморозки на этот месяц закончились'); return; }
  N.openModal(`
    <div class="modal-handle"></div>
    <div style="text-align:center;padding:4px 0 10px">
      <div style="font-size:44px;margin-bottom:10px;color:#6FB1E3">:snowflake:</div>
      <div class="h2" style="margin-bottom:6px">Заморозить сегодняшний день?</div>
      <p class="muted" style="margin-bottom:6px">Подходит для болезни, отпуска или поездки. Дерево не пострадает, даже если сегодня его не удастся полить.</p>
      <p class="tiny">Потратится 1 заморозка · останется ${left - 1} из ${freezerMax()} в этом месяце</p>
    </div>
    <div style="display:grid;gap:8px;margin-top:14px">
      <button class="btn btn-primary btn-full btn-lg" data-fz-yes type="button">:snowflake: Заморозить</button>
      <button class="btn btn-ghost btn-full" data-fz-no type="button">Отмена</button>
    </div>
  `, m => {
    m.querySelector('[data-fz-no]').onclick = () => N.closeModal(m);
    m.querySelector('[data-fz-yes]').onclick = () => {
      N.closeModal(m);
      if (freezeDay(N.todayKey())){
        N.SFX.ok(); if (window.Haptics) Haptics.play('success');
        N.toast(':snowflake: День заморожен — дерево в безопасности', 3000);
        refreshGardenCard();
      } else N.toast('Не удалось заморозить день');
    };
  });
}

function openRestModal(){
  const g = ensureGarden(), r = activeRest(g);
  let kind = r ? r.kind : 'vacation', days = r ? Math.max(1, daysBetween(N.todayKey(), r.to)) : 3;
  N.openModal(`
    <div class="modal-handle"></div>
    <div class="h2" style="margin-bottom:6px">:plane: Отпуск или болезнь</div>
    <p class="muted" style="margin-bottom:14px">На эти дни дерево в безопасности: полив не нужен, напоминаний не будет, заморозки не тратятся.</p>
    <div class="g-kinds" role="group" aria-label="Причина">
      ${Object.keys(REST_LABELS).map(k => `<button type="button" data-kind="${k}" class="${k === kind ? 'on' : ''}">:${REST_ICONS[k]}: ${REST_LABELS[k]}</button>`).join('')}
    </div>
    <div class="g-days"><button type="button" data-d="-1" aria-label="Меньше дней">:minus:</button><div><b id="gRestDays">${days}</b><span id="gRestUnit"></span></div><button type="button" data-d="1" aria-label="Больше дней">:plus:</button></div>
    <p class="tiny" id="gRestEnd" style="text-align:center"></p>
    <div style="display:grid;gap:8px;margin-top:14px">
      <button class="btn btn-primary btn-full btn-lg" data-rest-go type="button">:check: ${r ? 'Обновить' : 'Включить'}</button>
      ${r ? '<button class="btn btn-ghost btn-full" data-rest-stop type="button">Вернуться раньше</button>' : ''}
      <button class="btn btn-ghost btn-full" data-rest-cancel type="button">Отмена</button>
    </div>
  `, m => {
    const upd = () => {
      m.querySelector('#gRestDays').textContent = days;
      m.querySelector('#gRestUnit').textContent = plural(days, 'день', 'дня', 'дней');
      m.querySelector('#gRestEnd').textContent = `Отдых до ${fmtShort(addDays(N.todayKey(), days - 1))} включительно`;
    };
    upd();
    m.querySelectorAll('[data-kind]').forEach(b => b.onclick = () => { kind = b.dataset.kind; m.querySelectorAll('[data-kind]').forEach(x => x.classList.toggle('on', x === b)); });
    m.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { days = Math.max(1, Math.min(REST_MAX_DAYS, days + Number(b.dataset.d))); upd(); });
    m.querySelector('[data-rest-cancel]').onclick = () => N.closeModal(m);
    const stop = m.querySelector('[data-rest-stop]');
    if (stop) stop.onclick = () => { endRest(); N.closeModal(m); N.toast(':sprout: С возвращением!', 2400); refreshGardenCard(); };
    m.querySelector('[data-rest-go]').onclick = () => {
      const res = startRest(kind, days);
      N.closeModal(m); N.SFX.ok();
      N.toast(`:${REST_ICONS[kind]}: ${REST_LABELS[kind]} до ${fmtShort(res.to)} — дерево в безопасности`, 3200);
      refreshGardenCard();
    };
  });
}

function openInfoModal(){
  const g = ensureGarden(), ds = N.todayKey(), l = ensureWaterLog(), gentle = g.mode === 'gentle';
  const row = (a, b) => `<div class="g-info-row"><span>${a}</span><b>${b}</b></div>`;
  const modeNote = md => md === 'gentle'
    ? 'Дерево не страдает: без полива оно дремлет и просыпается от первой капли. Прогресс не теряется.'
    : `Без полива дерево сохнет и теряет по ${DRY_LOSS} капли роста в день (уровень не теряется). Оживить его можно ${REVIVE_ACTIONS} действиями или поливом. Заморозка срабатывает сама.`;
  N.openModal(`
    <div class="modal-handle"></div>
    <div class="h2" style="margin-bottom:6px;">:droplet: Как растёт дерево</div>
    <p class="muted" style="margin-bottom:6px;">Дерево растёт только от твоих действий. Каждые ${STAGE_STEP} капель — новый уровень, всего 7.</p>

    <div class="g-info-h">Как получить капли</div>
    ${row('Закрыть дело', `+1 · до ${WATER_LIMITS.task} в день`)}
    ${row('Выполнить привычку', `+1 · до ${WATER_LIMITS.habit} в день`)}
    ${row('Тренировка мозга', `+2 · до ${WATER_LIMITS.brain} раз в день`)}
    ${row('Фокус-сессия 25 минут', `+2 · до ${WATER_LIMITS.focus} в день`)}
    ${row('Закрыть все дела дня', '+3 · раз в день')}
    ${row('Вечерние итоги', '+1 · раз в день')}
    ${row('Счёт дня 80+', '+1 · раз в день')}

    <div class="g-info-h">Правила полива</div>
    ${row('В дерево можно влить', `не больше ${DAILY_POUR_CAP} в день`)}
    ${row('Хорошая норма', `от ${MIN_DAILY} в день`)}
    ${row('Быстрее всего', '7 дней')}
    ${row('Заморозки в этом месяце', `${freezerLeft()} из ${freezerMax()}`)}

    <div class="g-info-h">Режим ухода</div>
    <div class="g-seg" role="group" aria-label="Режим ухода">
      <button type="button" data-mode="gentle" class="${gentle ? 'on' : ''}">Мягкий</button>
      <button type="button" data-mode="strict" class="${gentle ? '' : 'on'}">Строгий</button>
    </div>
    <p class="tiny" id="gModeNote" style="line-height:1.5">${modeNote(g.mode)}</p>
    <button class="btn btn-ghost btn-full" id="gRestBtn" type="button" style="margin-top:10px">:plane: Отпуск или болезнь</button>

    <div class="g-info-h">Сегодня</div>
    ${row('Получено капель', `${earnedToday()} из ${MAX_EARN_PER_DAY}`)}
    ${row('Влито в дерево', `${g.pourLog[ds] || 0} из ${DAILY_POUR_CAP}`)}
    ${row('В запасе', g.water)}

    <button class="btn btn-primary btn-full" id="gInfoClose" type="button" style="margin-top:16px;">Понятно</button>
  `, m => {
    m.querySelector('#gInfoClose').onclick = () => N.closeModal(m);
    m.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => {
      setMode(b.dataset.mode);
      m.querySelectorAll('[data-mode]').forEach(x => x.classList.toggle('on', x === b));
      m.querySelector('#gModeNote').textContent = modeNote(b.dataset.mode);
      refreshGardenCard();
    });
    m.querySelector('#gRestBtn').onclick = () => { N.closeModal(m); setTimeout(openRestModal, 250); };
  });
}

function openPlantModal(){
  const layer = N.openModal(`
    <div class="modal-handle"></div>
    <div class="h2" style="margin-bottom:6px;">Что посадим?</div>
    <p class="muted" style="margin-bottom:20px;">Дерево пройдёт 7 уровней: от ростка до взрослого. Больше ${DAILY_POUR_CAP} капель в день влить нельзя. Новые виды открываются за достижения.</p>

    <div class="plant-grid">
      ${TREES.map(t => {
        const u = unlockInfo(t.key);
        const cls = u.open ? '' : ' locked';
        const hint = u.open ? t.desc : `:lock: ${u.text}${u.need ? ` · ${u.have}/${u.need}` : ''}`;
        return `
        <button type="button" class="plant-card${cls}" ${u.open ? `data-plant-tree="${t.key}"` : `data-locked="${t.key}"`}>
          ${t.seasonal && u.open ? '<span class="plant-ribbon">Новогодняя</span>' : ''}
          <div class="plant-card-svg">${generateTreeSVG(t.key, MAX_STAGE, { season: t.seasonal ? 'winter' : 'summer' })}</div>
          <div class="plant-card-title">${t.name}</div>
          <div class="plant-card-desc">${hint}</div>
        </button>`;
      }).join('')}
    </div>
    <button class="btn btn-ghost btn-full" id="plantCancel" type="button">Отмена</button>
  `, m => {
    m.querySelectorAll('[data-plant-tree]').forEach(b => b.onclick = () => {
      const g = ensureGarden();
      if (g.current) return;
      g.current = { type: b.dataset.plantTree, water: 0, plantedAt: N.todayKey(), health: 100, settled: N.todayKey() };
      N.saveState();
      N.closeModal(layer);
      N.SFX.ok(); if (window.Haptics) Haptics.play('success');
      N.toast(':sprout: Росток посажен! Поливай его, когда будет время', 3000);
      refreshGardenCard();
    });
    m.querySelectorAll('[data-locked]').forEach(b => b.onclick = () => {
      const u = unlockInfo(b.dataset.locked);
      N.toast(`:lock: ${u.text}${u.need ? ` (${u.have}/${u.need})` : ''}`, 2600);
    });
    m.querySelector('#plantCancel').onclick = () => N.closeModal(layer);
  });
}

function openGardenModal(){
  const g = ensureGarden();
  const collection = g.collection || [];
  if (!collection.length){ N.toast('Сад пока пуст'); return; }
  const kinds = new Set(collection.map(c => c.type));
  const durs = collection.filter(c => c.plantedAt && c.finishedAt).map(c => daysBetween(c.plantedAt, c.finishedAt));
  const best = durs.length ? Math.min(...durs) : null;
  const card = c => {
    const tree = TREES.find(t => t.key === c.type); if (!tree) return '';
    const dur = c.plantedAt && c.finishedAt ? daysBetween(c.plantedAt, c.finishedAt) : null;
    return `
      <div class="gc-card season-${c.season || 'summer'}">
        <div class="gc-tree">${generateTreeSVG(c.type, MAX_STAGE, { season: c.season || 'summer' })}</div>
        <div class="gc-name">${tree.name}</div>
        <div class="gc-date">${c.plantedAt ? `${fmtShort(c.plantedAt)} → ${fmtShort(c.finishedAt)}` : fmtShort(c.finishedAt)}</div>
        ${dur ? `<div class="gc-badge">:timer: ${dur} ${plural(dur, 'день', 'дня', 'дней')}</div>` : ''}
      </div>`;
  };
  const locked = TREES.filter(t => !kinds.has(t.key)).map(t => {
    const u = unlockInfo(t.key);
    const note = u.open ? 'Ещё не выращено' : `${u.text}${u.need ? ` · ${u.have}/${u.need}` : ''}`;
    return `
      <div class="gc-card locked">
        <div class="gc-tree">${generateTreeSVG(t.key, MAX_STAGE, { season: t.seasonal ? 'winter' : 'summer' })}</div>
        <div class="gc-name">${t.name}</div>
        <div class="gc-date">:lock: ${note}</div>
      </div>`;
  }).join('');

  N.openModal(`
    <div class="modal-handle"></div>
    <div class="h2" style="margin-bottom:12px;">:tree-deciduous: Твой сад</div>
    <div class="gc-stats">
      <div class="gc-stat"><b>${collection.length}</b><span>${plural(collection.length, 'дерево', 'дерева', 'деревьев')}</span></div>
      <div class="gc-stat"><b>${kinds.size}/${TREES.length}</b><span>видов</span></div>
      <div class="gc-stat"><b>${best ? best + ' дн.' : '—'}</b><span>рекорд роста</span></div>
    </div>
    <div class="gc-grid">${collection.slice().reverse().map(card).join('')}${locked}</div>
    <button class="btn btn-ghost btn-full" id="gardenShare" type="button" style="margin-top:16px;">:upload: Поделиться садом</button>
    <button class="btn btn-primary btn-full" id="gardenClose" type="button" style="margin-top:8px;">Закрыть</button>
  `, m => {
    m.querySelector('#gardenClose').onclick = () => N.closeModal(m);
    m.querySelector('#gardenShare').onclick = () => { N.closeModal(m); if (window.GardenShare) setTimeout(() => GardenShare.open(), 250); else N.toast('Поделиться пока недоступно'); };
  });
}

/* ═══ Вставка на главную — СИНХРОННО ═══ */
window.App.hooks.afterGo.push(name => {
  if (name !== 'today') return;
  const host = qs('#screens');
  if (!host) return;

  /* закрываем прошедшие дни и предупреждаем, если дереву плохо */
  const res = settleTree();
  const cur = ensureGarden().current;
  if (res.saved > 0) setTimeout(() => N.toast(':snowflake: Заморозка защитила дерево от засухи', 3500), 600);
  if (res.lost > 0) setTimeout(() => N.toast(`:droplet: Дерево страдает от жажды: −${drops(res.lost)} роста`, 3800), 600);
  else if (cur && cur.water < TOTAL_WATER && cur.health < 60 && cur.warnedOn !== N.todayKey() && !isRest(ensureGarden(), N.todayKey())){
    cur.warnedOn = N.todayKey(); N.saveState();
    const gentleNow = ensureGarden().mode === 'gentle';
    setTimeout(() => N.toast(gentleNow ? ':moon: Дерево дремлет — разбуди его каплей воды' : ':droplet: Дереву хочется пить — полей его', 3000), 600);
  }

  const g0 = ensureGarden(), seasonNow = currentSeason();
  if (g0.lastSeason && g0.lastSeason !== seasonNow && cur && SEASON_NEWS[seasonNow]) setTimeout(() => N.toast(SEASON_NEWS[seasonNow](cur.type), 3600), 1200);
  if (g0.lastSeason !== seasonNow){ g0.lastSeason = seasonNow; N.saveState(); }
  checkUnlocks();
  const yr = String(new Date().getFullYear());
  if (firOpen() && g0.firSeen !== yr){
    if (g0.firSeen !== undefined) setTimeout(() => N.toast(':tree-pine: Новогодняя ёлка доступна для посадки', 3600), 1800);
    g0.firSeen = yr; N.saveState();
  }

  if (host.querySelector('[data-garden-card]')) return;
  let anchor = host.querySelector('.hero');
  if (!anchor) anchor = Array.from(host.querySelectorAll('.card')).find(c => c.textContent.includes('На сегодня всё выполнено'));
  if (!anchor) anchor = host.querySelector('.between');
  if (!anchor) anchor = host.firstElementChild;

  if (anchor && anchor.parentNode){
    const wrapper = document.createElement('div');
    wrapper.innerHTML = renderGardenCard();
    const card = wrapper.firstElementChild;
    if (anchor.nextSibling) anchor.parentNode.insertBefore(card, anchor.nextSibling);
    else anchor.parentNode.appendChild(card);
    bindGardenCard(card);
  }
});

function status(){
  const g = ensureGarden(), cur = g.current, ds = N.todayKey(), poured = g.pourLog[ds] || 0;
  return {
    hasTree: !!cur, grown: !!cur && cur.water >= TOTAL_WATER, poured, min: MIN_DAILY, cap: DAILY_POUR_CAP,
    balance: g.water, frozenToday: isFrozen(g, ds), health: cur ? cur.health : null, freezerLeft: freezerLeft(),
    mode: g.mode, rest: activeRest(g, ds), revive: !!(cur && cur.revive), reviveActs: cur ? (cur.reviveActs || 0) : 0,
    needsWater: !!cur && cur.water < TOTAL_WATER && !isFrozen(g, ds) && !isRest(g, ds) && poured < MIN_DAILY
  };
}
/* Выдать бонусные капли (key — не чаще раза в день) */
function award(n, reason, key){
  if (key){ const l = ensureWaterLog(); if (l[key]) return false; l[key] = true; }
  addWater(n, reason);
  return true;
}

window.Garden = {
  status, award, earn, action: registerAction, bump, counter, unlockInfo, checkUnlocks, setMode, startRest, endRest, freezeDay,
  season: currentSeason, render: generateTreeSVG, trees: TREES, limits: WATER_LIMITS,
  openPlant: openPlantModal,
  openCollection: openGardenModal,
  getState: ensureGarden,
  pour: pourDrops,
  settle: settleTree
};

console.log('[Visual Extras] v10.0 (modes + rest + unlocks) loaded');
})();

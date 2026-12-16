'use strict';
/* ═══════════════ ТЮЛЕНЬ-ДЖАМП · пельмени и мемы ═══════════════ */

/* ---------- утилиты ---------- */
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const irand = (a, b) => Math.floor(rand(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
function RNG(seed) { let s = (seed >>> 0) || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function wpick(list) { let t = 0; for (const e of list) t += e[1]; let r = Math.random() * t; for (const e of list) { r -= e[1]; if (r <= 0) return e[0]; } return list[0][0]; }
const $ = id => document.getElementById(id);

/* ---------- сохранение ---------- */
const DB = (() => {
  const def = { wallet: 0, best: 0, runs: 0, sound: true, diff: 'normal', tut: false,
    owned: { seals: ['classic'], bgs: ['notebook'], plats: ['pelmen'] },
    equip: { seal: 'classic', bg: 'notebook', plat: 'pelmen' } };
  try {
    const raw = localStorage.getItem('tulen-jump-v1');
    if (!raw) return def;
    const d = JSON.parse(raw);
    return { ...def, ...d, owned: { ...def.owned, ...(d.owned || {}) }, equip: { ...def.equip, ...(d.equip || {}) } };
  } catch (e) { return def; }
})();
function save() { try { localStorage.setItem('tulen-jump-v1', JSON.stringify(DB)); } catch (e) {} }

/* ---------- каталоги ---------- */
const SEALS = [
  { id: 'classic', name: 'Шлёпа-тюлень', price: 0, flavor: 'Классика. Ласты, усы, вера в пельмени.' },
  { id: 'dracula', name: 'Тюлень-Дракула', price: 300, flavor: 'Пьёт только томатный бульон. Бр-р-р!' },
  { id: 'bear', name: 'Тюлень-медведь', price: 400, flavor: 'Гибрид из леса и моря. Мёд со сметаной.' },
  { id: 'pirate', name: 'Пират', price: 350, flavor: 'Йо-хо-хо и кастрюля пельменей!' },
  { id: 'ninja', name: 'Ниндзя', price: 450, flavor: 'Бесшумный. Кроме чпока о сметану.' },
  { id: 'minion', name: 'Тюлень-миньон', price: 500, flavor: 'Ба-ба-ба-пель-ня!' },
  { id: 'panda', name: 'Панда-тюлень', price: 550, flavor: 'Ест бамбук. И пельмени. В основном пельмени.' },
  { id: 'cosmo', name: 'Космонавт', price: 600, flavor: 'Поехали! Прямиком к сметанной туманности.' },
  { id: 'cyber', name: 'Неон-кибер', price: 800, flavor: 'Прошивка v6.7. Усики — оптоволокно.' },
  { id: 'shark', name: 'Акула-тюлень', price: 900, flavor: 'Челюсти моря. Пельмени боятся.' },
  { id: 'gold', name: 'Золотой босс', price: 1200, flavor: 'Сигма-тюлень. Корона не мешает прыгать.' }
];
const BGS = [
  { id: 'notebook', name: 'Тетрадь в клетку', price: 0, flavor: 'Поля красной ручкой. Как в школе.' },
  { id: 'mint', name: 'Мятная кухня', price: 300, flavor: 'Венчики, пар и аромат победы.' },
  { id: 'beach', name: 'Закатный пляж', price: 400, flavor: 'Море волнуется — пельмень.' },
  { id: 'marsh', name: 'Розовый зефир', price: 500, flavor: 'Облака из сахарной пудры.' },
  { id: 'space', name: 'Карандашный космос', price: 700, flavor: 'Звёзды нарисованы от руки.' }
];
const PLATS = [
  { id: 'pelmen', name: 'Пельмени', price: 0, flavor: 'Классические. С лепкой от бабушки.' },
  { id: 'varenik', name: 'Вареники', price: 300, flavor: 'Шире, мягче, с картошечкой.' },
  { id: 'hingali', name: 'Хинкали', price: 350, flavor: 'Держись за хвостик! Бульон внутри.' },
  { id: 'pryanik', name: 'Пряники', price: 500, flavor: 'С глазурью. Прыгать сладко.' }
];
const MEMES = [
  { id: 'shlepa', name: 'Шлёпа', value: 30, w: 40, color: '#E0A63C' },
  { id: 'banana', name: 'Бананокот', value: 60, w: 22, color: '#7FA86B' },
  { id: 'sixseven', name: 'Сикс-севен «67»', value: 67, w: 18, color: '#D96C5F' },
  { id: 'doge', name: 'Дож', value: 100, w: 12, color: '#5B7DB1' },
  { id: 'chad', name: 'Гигачад', value: 150, w: 6, color: '#9B8AC4' },
  { id: 'moai', name: 'Мойа 🗿', value: 250, w: 2, color: '#6B645C' }
];
const DIFFS = {
  easy: { gap: .85, foe: .6, storm: 2000, label: 'Лёгкая' },
  normal: { gap: 1, foe: 1, storm: 1400, label: 'Обычная' },
  hard: { gap: 1.12, foe: 1.4, storm: 1000, label: 'Хард' }
};
const KILL_REWARD = { fork: 100, ufo: 300, godzilla: 500, hole: 400, meteor: 25 };
const CAUSES = {
  fall: 'Тюлень улетел в кастрюлю…', godzilla: 'Годзилла не оценил мем.',
  ufo: 'Похищен для научных опытов.', hole: 'Засосало в пельменную сингулярность.',
  fork: 'Наткнулся на вилку. Ай.', meteor: 'Поджарен пельменным штормом.'
};

/* ---------- карандашный рендер ---------- */
let boil = 0, T = 0;
function pPath(pts, closed) { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); if (closed) p.closePath(); return p; }
function ellPts(cx, cy, rx, ry, n = 24, a0 = 0, a1 = TAU) { const p = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return p; }
function pStroke(ctx, R, pts, o) {
  const closed = o.closed !== false, passes = o.passes || 2;
  for (let p = 0; p < passes; p++) {
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const jx = (R() - .5) * (o.jit ?? 1.6) * 2, jy = (R() - .5) * (o.jit ?? 1.6) * 2;
      i ? ctx.lineTo(pts[i][0] + jx, pts[i][1] + jy) : ctx.moveTo(pts[i][0] + jx, pts[i][1] + jy);
    }
    if (closed) ctx.closePath();
    ctx.strokeStyle = o.color; ctx.lineWidth = (o.w || 3) * (p ? .6 : 1);
    ctx.globalAlpha = (o.alpha ?? 1) * (p ? .45 : .85);
    ctx.lineJoin = ctx.lineCap = 'round'; ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
function bounds(pts) { let x = 1e9, y = 1e9, X = -1e9, Y = -1e9; for (const p of pts) { x = Math.min(x, p[0]); y = Math.min(y, p[1]); X = Math.max(X, p[0]); Y = Math.max(Y, p[1]); } return { x, y, w: X - x, h: Y - y }; }
function shape(ctx, R, pts, o) {
  const closed = o.closed !== false;
  if (o.fill) {
    const path = pPath(pts, closed);
    ctx.save(); ctx.globalAlpha = (o.alpha ?? 1) * .95; ctx.fillStyle = o.fill; ctx.fill(path); ctx.restore();
    if (o.hatch) {
      ctx.save(); ctx.clip(path); ctx.strokeStyle = o.hatch; ctx.globalAlpha = .13; ctx.lineWidth = 1.3;
      const b = bounds(pts);
      for (let x = b.x - b.h; x < b.x + b.w + b.h; x += 7) { ctx.beginPath(); ctx.moveTo(x + R() * 2, b.y - 2); ctx.lineTo(x + b.h * .7 + R() * 2, b.y + b.h + 2); ctx.stroke(); }
      ctx.restore();
    }
  }
  if (o.line) pStroke(ctx, R, pts, { color: o.line, w: o.w || 3, jit: o.jit ?? 1.6, alpha: o.alpha ?? 1, closed });
}
function dot(ctx, x, y, r, c, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore(); }
function pText(ctx, txt, x, y, size, color, align = 'center') {
  ctx.save(); ctx.font = `700 ${size}px Neucha, cursive`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(txt, x, y); ctx.restore();
}

/* ---------- фабрика спрайтов (3 кадра «кипения» карандаша) ---------- */
const Sprites = {
  map: new Map(),
  frames(key, w, h, draw) {
    let e = this.map.get(key);
    if (!e) {
      e = [];
      for (let b = 0; b < 3; b++) {
        const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2;
        const x = c.getContext('2d'); x.scale(2, 2); draw(x, b); e.push(c);
      }
      this.map.set(key, e);
    }
    return e;
  },
  get(key, w, h, draw) { return this.frames(key, w, h, draw)[boil]; },
  clear() { this.map.clear(); }
};

/* ---------- тюлень ---------- */
const SEAL_BODY = [[10,34],[6,26],[16,30],[20,22],[30,13],[44,8],[58,8],[68,14],[74,24],[76,31],[72,38],[64,45],[54,53],[40,57],[26,55],[15,48],[9,43],[3,39],[11,36]];
const SEAL_STYLE = {
  classic: { fill: '#E8E4DC', line: '#6B645C' }, dracula: { fill: '#EDE6E6', line: '#5A5058' },
  bear: { fill: '#C9A16B', line: '#7A5C3A' }, pirate: { fill: '#E8E4DC', line: '#6B645C' },
  ninja: { fill: '#6B645C', line: '#3A3348' }, minion: { fill: '#F2D24B', line: '#8A7A2E' },
  panda: { fill: '#FFFDF6', line: '#4A4440' }, cosmo: { fill: '#F4F1EA', line: '#8A8178' },
  cyber: { fill: '#DDE3EA', line: '#5B7DB1' }, shark: { fill: '#9FB6C9', line: '#5B7DB1' },
  gold: { fill: '#E8C27A', line: '#8A6B2E' }
};
function drawSeal(ctx, skin, b) {
  const R = RNG(77 + b * 997), st = SEAL_STYLE[skin] || SEAL_STYLE.classic;
  if (skin === 'dracula') {
    shape(ctx, R, [[28,16],[6,36],[30,38]], { fill: '#3A3348', line: '#2A2438', w: 2.5 });
    shape(ctx, R, [[30,14],[52,3],[44,24]], { fill: '#3A3348', line: '#2A2438', w: 2.5 });
  }
  if (skin === 'shark') shape(ctx, R, [[32,12],[40,2],[52,11]], { fill: st.fill, line: st.line, w: 2.5 });
  if (skin === 'bear' || skin === 'panda') {
    const ec = skin === 'panda' ? '#4A4440' : st.fill;
    shape(ctx, R, ellPts(46, 9, 6, 6, 12), { fill: ec, line: st.line, w: 2.5 });
    shape(ctx, R, ellPts(63, 7, 6, 6, 12), { fill: ec, line: st.line, w: 2.5 });
  }
  shape(ctx, R, SEAL_BODY, { fill: st.fill, line: st.line, w: 3, hatch: st.line });
  shape(ctx, R, ellPts(38, 45, 16, 9, 16), { fill: '#FFFDF6', alpha: .55, line: null });
  shape(ctx, R, ellPts(46, 52, 10, 5, 12), { fill: st.fill, line: st.line, w: 2.2 });
  if (skin === 'minion') {
    shape(ctx, R, [[22,44],[60,44],[58,56],[24,56]], { fill: '#5B7DB1', line: '#3E5A88', w: 2.2 });
    pStroke(ctx, R, [[44,22],[52,22]], { color: '#7A7A7A', w: 3, closed: false });
    shape(ctx, R, ellPts(60, 22, 8, 8, 14), { fill: '#FFFDF6', line: '#7A7A7A', w: 3.4 });
    dot(ctx, 61, 22, 3, '#7A5C3A'); dot(ctx, 62, 21, 1, '#FFFDF6');
    pStroke(ctx, R, [[52,6],[54,2]], { color: '#4A4440', w: 1.6, closed: false });
    pStroke(ctx, R, [[58,6],[59,2]], { color: '#4A4440', w: 1.6, closed: false });
  } else if (skin === 'ninja') {
    shape(ctx, R, ellPts(60, 22, 12, 7, 14), { fill: '#E8E4DC', line: st.line, w: 2 });
    dot(ctx, 56, 22, 2.4, '#2A2438'); dot(ctx, 65, 22, 2.4, '#2A2438');
    shape(ctx, R, [[44,12],[74,14],[73,18],[44,16]], { fill: '#D96C5F', line: '#C24B3F', w: 2 });
    shape(ctx, R, [[44,14],[32,9],[36,20]], { fill: '#D96C5F', line: '#C24B3F', w: 2 });
  } else if (skin === 'cyber') {
    shape(ctx, R, [[52,18],[74,19],[74,26],[52,25]], { fill: '#7FD4E8', alpha: .85, line: '#5B7DB1', w: 2.2 });
    pStroke(ctx, R, [[58,8],[56,2]], { color: '#5B7DB1', w: 2, closed: false }); dot(ctx, 56, 2, 2, '#D9483B');
    pStroke(ctx, R, [[26,34],[34,34],[34,42]], { color: '#5B7DB1', w: 1.6, closed: false, alpha: .6 });
  } else if (skin === 'gold') {
    shape(ctx, R, [[50,8],[52,2],[56,7],[60,1],[64,7],[68,2],[70,8]], { fill: '#E0A63C', line: '#8A6B2E', w: 2 });
    shape(ctx, R, [[54,20],[70,20],[70,25],[54,25]], { fill: '#2A2438', line: '#2A2438', w: 1.5 });
    pStroke(ctx, R, [[70,22],[74,22]], { color: '#2A2438', w: 2, closed: false });
  } else if (skin === 'cosmo') {
    pStroke(ctx, R, ellPts(60, 22, 16, 16, 20), { color: '#5B7DB1', w: 2.6, alpha: .8 });
    pStroke(ctx, R, ellPts(60, 22, 13, 13, 8, -2.4, -1.4), { color: '#FFFDF6', w: 2.4, closed: false });
    shape(ctx, R, [[32,40],[46,40],[46,48],[32,48]], { fill: '#E0A63C', line: '#8A6B2E', w: 1.8 });
    dot(ctx, 60, 22, 3, '#4A4440'); dot(ctx, 61, 21, 1, '#FFFDF6');
  } else {
    if (skin === 'panda') shape(ctx, R, ellPts(60, 22, 6, 7, 12), { fill: '#4A4440', line: null });
    dot(ctx, 60, 22, 3.2, skin === 'panda' ? '#FFFDF6' : '#2A2438');
    dot(ctx, 61, 21, 1.1, skin === 'panda' ? '#4A4440' : '#FFFDF6');
    if (skin === 'pirate') {
      shape(ctx, R, [[44,8],[58,5],[70,13],[66,18],[50,14]], { fill: '#D96C5F', line: '#C24B3F', w: 2.2 });
      shape(ctx, R, [[44,10],[34,16],[42,19]], { fill: '#D96C5F', line: '#C24B3F', w: 2 });
      dot(ctx, 60, 22, 4.4, '#2A2438');
      pStroke(ctx, R, [[46,15],[74,27]], { color: '#2A2438', w: 2, closed: false });
    }
    if (skin === 'bear') shape(ctx, R, ellPts(68, 32, 8, 6, 12), { fill: '#F1E3C8', line: st.line, w: 2 });
    if (skin === 'dracula') {
      shape(ctx, R, [[48,8],[58,3],[63,10],[56,13]], { fill: '#2A2438', line: null });
      shape(ctx, R, [[65,37],[67,42],[69,37]], { fill: '#FFFDF6', line: '#B9B2A8', w: 1 });
      shape(ctx, R, [[70,37],[72,42],[74,37]], { fill: '#FFFDF6', line: '#B9B2A8', w: 1 });
      shape(ctx, R, [[54,44],[60,41],[60,47]], { fill: '#D9483B', line: null });
      shape(ctx, R, [[66,44],[60,41],[60,47]], { fill: '#D9483B', line: null });
    }
    if (skin === 'shark') for (let i = 0; i < 3; i++) shape(ctx, R, [[62+i*4,36],[64+i*4,40],[66+i*4,36]], { fill: '#FFFDF6', line: '#B9B2A8', w: 1 });
  }
  if (skin !== 'minion' && skin !== 'cosmo') {
    shape(ctx, R, [[73,27],[78,29],[74,32]], { fill: '#E29AA4', line: '#C98A94', w: 1.4 });
    pStroke(ctx, R, [[66,36],[70,38],[73,36]], { color: st.line, w: 1.8, closed: false });
  }
  if (skin !== 'ninja') {
    pStroke(ctx, R, [[70,30],[83,27]], { color: st.line, w: 1.4, closed: false, alpha: .8 });
    pStroke(ctx, R, [[70,32],[84,33]], { color: st.line, w: 1.4, closed: false, alpha: .8 });
    pStroke(ctx, R, [[70,34],[82,39]], { color: st.line, w: 1.4, closed: false, alpha: .8 });
    dot(ctx, 63, 31, 4, '#E29AA4', .3);
  }
}
const sealSprite = id => Sprites.frames('seal:' + id, 84, 72, (x, b) => drawSeal(x, id, b));

/* ---------- платформы ---------- */
function drawPlat(ctx, skin, type, b) {
  const R = RNG(300 + b * 997 + skin.length * 31);
  const fried = type === 'fried';
  const fill = fried ? '#E8C27A' : skin === 'pryanik' ? '#C98A4B' : '#FFF6E3';
  const line = fried ? '#8A6B2E' : skin === 'pryanik' ? '#7A4E22' : '#8A7A66';
  if (skin === 'pelmen' || fried) {
    const pts = ellPts(48, 20, 40, 15, 18, 0, Math.PI);
    for (let i = 1; i <= 8; i++) pts.push([8 + i * 10, 16 - (i % 2 ? 4 : 0)]);
    shape(ctx, R, pts, { fill, line, w: 2.8, hatch: '#C9B896' });
    for (let i = 1; i < 8; i++) pStroke(ctx, R, [[8+i*10, 16-(i%2?4:0)], [6+i*10, 22]], { color: line, w: 1.5, closed: false, alpha: .7 });
  } else if (skin === 'hingali') {
    shape(ctx, R, ellPts(48, 25, 20, 12, 18), { fill, line, w: 2.8, hatch: '#C9B896' });
    for (let i = -2; i <= 2; i++) pStroke(ctx, R, [[48, 9], [48 + i * 7, 17]], { color: line, w: 1.6, closed: false, alpha: .8 });
    shape(ctx, R, ellPts(48, 8, 3.5, 3.5, 8), { fill, line, w: 2 });
  } else if (skin === 'varenik') {
    const pts = ellPts(48, 21, 44, 11, 18, 0, Math.PI);
    pts.push([4, 17], [92, 17]);
    shape(ctx, R, pts, { fill: '#FBF0DA', line, w: 2.8, hatch: '#C9B896' });
    for (let i = 0; i < 9; i++) pStroke(ctx, R, [[10+i*9, 16], [14+i*9, 20]], { color: line, w: 1.5, closed: false, alpha: .7 });
  } else {
    shape(ctx, R, [[14,12],[82,12],[86,16],[86,28],[82,32],[14,32],[10,28],[10,16]], { fill, line, w: 2.8, hatch: '#A06A34' });
    const ice = []; for (let i = 0; i <= 8; i++) ice.push([16 + i * 8, 20 + (i % 2 ? 4 : -2)]);
    pStroke(ctx, R, ice, { color: '#FFFDF6', w: 2.6, closed: false });
    dot(ctx, 24, 27, 1.6, '#7A4E22'); dot(ctx, 70, 15, 1.6, '#7A4E22');
  }
  if (fried) { dot(ctx, 34, 24, 1.8, '#8A6B2E', .6); dot(ctx, 58, 27, 1.8, '#8A6B2E', .6); dot(ctx, 48, 18, 1.5, '#8A6B2E', .6); }
  if (type === 'breaking') {
    pStroke(ctx, R, [[30,13],[40,21],[34,29],[46,34]], { color: '#6B645C', w: 2.2, closed: false });
    pStroke(ctx, R, [[58,14],[54,22],[62,28]], { color: '#6B645C', w: 1.8, closed: false });
  }
  if (type === 'smetana') {
    shape(ctx, R, ellPts(48, 10, 14, 7, 14), { fill: '#FFFDF4', line: '#B9C4D6', w: 2.2 });
    pStroke(ctx, R, [[54,15],[56,22]], { color: '#B9C4D6', w: 2.4, closed: false });
    pStroke(ctx, R, ellPts(45, 8, 6, 3, 6, -2.6, -1.2), { color: '#FFFFFF', w: 2, closed: false });
  }
  if (type === 'moving') {
    pStroke(ctx, R, [[6,16],[2,20],[6,24]], { color: '#5B7DB1', w: 2, closed: false, alpha: .65 });
    pStroke(ctx, R, [[90,16],[94,20],[90,24]], { color: '#5B7DB1', w: 2, closed: false, alpha: .65 });
  }
}
const platSprite = (skin, type) => Sprites.frames(`plat:${skin}:${type}`, 96, 40, (x, b) => drawPlat(x, skin, type, b));

/* ---------- мем-бонусы ---------- */
function drawMeme(ctx, id, b) {
  const R = RNG(500 + b * 997 + id.length * 17), m = MEMES.find(v => v.id === id);
  shape(ctx, R, ellPts(22, 22, 20, 20, 22), { fill: '#FFFDF6', line: m.color, w: 2.6 });
  if (id === 'shlepa') {
    shape(ctx, R, [[13,18],[10,6],[19,14]], { fill: '#D9A968', line: '#8A6B3A', w: 1.8 });
    shape(ctx, R, [[31,18],[34,6],[25,14]], { fill: '#D9A968', line: '#8A6B3A', w: 1.8 });
    pStroke(ctx, R, [[10,6],[8,3]], { color: '#4A4440', w: 1.6, closed: false });
    pStroke(ctx, R, [[34,6],[36,3]], { color: '#4A4440', w: 1.6, closed: false });
    shape(ctx, R, ellPts(22, 24, 11, 9, 16), { fill: '#D9A968', line: '#8A6B3A', w: 2 });
    dot(ctx, 18, 22, 1.6, '#4A4440'); dot(ctx, 26, 22, 1.6, '#4A4440');
    shape(ctx, R, [[21,26],[24,26],[22.5,28]], { fill: '#E29AA4', line: null });
    pStroke(ctx, R, [[12,26],[6,25]], { color: '#8A6B3A', w: 1.2, closed: false });
    pStroke(ctx, R, [[32,26],[38,25]], { color: '#8A6B3A', w: 1.2, closed: false });
  } else if (id === 'banana') {
    shape(ctx, R, [[10,32],[12,20],[22,10],[34,12],[30,17],[20,17],[15,27]], { fill: '#F2D24B', line: '#8A7A2E', w: 2 });
    shape(ctx, R, [[26,10],[27,5],[31,9]], { fill: '#F2D24B', line: '#8A7A2E', w: 1.5 });
    shape(ctx, R, [[32,11],[35,7],[36,12]], { fill: '#F2D24B', line: '#8A7A2E', w: 1.5 });
    dot(ctx, 28, 13, 1.2, '#4A4440'); dot(ctx, 32, 14, 1.2, '#4A4440');
    dot(ctx, 10, 32, 2, '#7FA86B');
  } else if (id === 'sixseven') {
    shape(ctx, R, [[12,36],[10,27],[16,25],[18,34]], { fill: '#E8C9A8', line: '#8A6B3A', w: 1.8 });
    shape(ctx, R, [[32,36],[34,27],[28,25],[26,34]], { fill: '#E8C9A8', line: '#8A6B3A', w: 1.8 });
    ctx.save(); ctx.font = '700 17px Neucha, cursive'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.globalAlpha = .7; ctx.fillStyle = '#D96C5F'; ctx.fillText('67', 21, 15);
    ctx.fillStyle = '#5B7DB1'; ctx.fillText('67', 23, 16);
    ctx.globalAlpha = 1; ctx.fillStyle = '#4A4440'; ctx.fillText('67', 22, 15.5); ctx.restore();
  } else if (id === 'doge') {
    shape(ctx, R, [[13,17],[11,7],[19,13]], { fill: '#E8C988', line: '#8A6B3A', w: 1.8 });
    shape(ctx, R, [[31,17],[33,7],[25,13]], { fill: '#E8C988', line: '#8A6B3A', w: 1.8 });
    shape(ctx, R, ellPts(22, 24, 11, 9, 16), { fill: '#E8C988', line: '#8A6B3A', w: 2 });
    dot(ctx, 19, 21, 1.5, '#4A4440'); dot(ctx, 27, 21, 1.5, '#4A4440');
    pStroke(ctx, R, [[15,18],[20,17]], { color: '#8A6B3A', w: 1.4, closed: false });
    pStroke(ctx, R, [[24,17],[29,18]], { color: '#8A6B3A', w: 1.4, closed: false });
    dot(ctx, 24, 26, 1.6, '#4A4440');
    pStroke(ctx, R, [[20,29],[26,30]], { color: '#8A6B3A', w: 1.4, closed: false });
  } else if (id === 'chad') {
    shape(ctx, R, [[14,10],[28,8],[32,14],[30,20],[34,24],[32,32],[24,36],[16,34],[14,24]], { fill: '#C9C2B8', line: '#6B645C', w: 2 });
    shape(ctx, R, [[14,10],[20,4],[30,6],[28,10]], { fill: '#4A4440', line: null });
    pStroke(ctx, R, [[24,30],[31,29]], { color: '#6B645C', w: 1.6, closed: false });
    dot(ctx, 26, 16, 1.4, '#4A4440');
    for (let i = 0; i < 5; i++) dot(ctx, 20 + i * 2.4, 32 - (i % 2), .8, '#6B645C', .6);
  } else {
    shape(ctx, R, [[16,6],[28,6],[30,14],[28,20],[30,26],[26,36],[18,36],[16,26],[14,14]], { fill: '#B9B2A8', line: '#6B645C', w: 2 });
    pStroke(ctx, R, [[16,12],[28,12]], { color: '#6B645C', w: 2, closed: false });
    pStroke(ctx, R, [[22,14],[24,24]], { color: '#6B645C', w: 1.8, closed: false });
    pStroke(ctx, R, [[20,28],[27,28]], { color: '#6B645C', w: 2, closed: false });
    dot(ctx, 20, 16, 1.2, '#4A4440');
  }
}
const memeSprite = id => Sprites.frames('meme:' + id, 44, 44, (x, b) => drawMeme(x, id, b));

/* ---------- враги и предметы ---------- */
function drawUfo(ctx, b) {
  const R = RNG(900 + b * 997);
  shape(ctx, R, ellPts(50, 24, 20, 14, 16, Math.PI, TAU), { fill: '#CFE6F2', alpha: .85, line: '#5B7DB1', w: 2.4 });
  shape(ctx, R, ellPts(50, 38, 40, 13, 20), { fill: '#B9AECF', line: '#6B5F8A', w: 2.8, hatch: '#8B7BB8' });
  const cols = ['#D9483B', '#E0A63C', '#7FA86B'];
  for (let i = 0; i < 3; i++) dot(ctx, 26 + i * 24, 41, 3.4, cols[i], (b + i) % 3 === 0 ? 1 : .35);
}
function drawGodzilla(ctx, b) {
  const R = RNG(1100 + b * 997);
  for (let i = 0; i < 4; i++) {
    const x = 26 + i * 10, y = 62 - i * 13;
    shape(ctx, R, [[x,y],[x+5,y-12],[x+11,y-2]], { fill: '#5E8A50', line: '#3E5A34', w: 2 });
  }
  shape(ctx, R, [[4,86],[20,70],[30,40],[58,16],[86,14],[102,26],[100,40],[84,44],[86,64],[92,92],[76,94],[72,78],[56,84],[48,96],[34,96],[38,78],[16,92]],
    { fill: '#7FA86B', line: '#3E5A34', w: 3, hatch: '#5E8A50' });
  dot(ctx, 84, 25, 3.4, '#FFFDF6'); dot(ctx, 85, 25, 1.7, '#2A2438');
  pStroke(ctx, R, [[78,20],[90,22]], { color: '#3E5A34', w: 2.2, closed: false });
  for (let i = 0; i < 3; i++) shape(ctx, R, [[86+i*5,40],[88+i*5,44],[90+i*5,40]], { fill: '#FFFDF6', line: null });
  pStroke(ctx, R, [[74,52],[84,58],[80,62]], { color: '#3E5A34', w: 2.4, closed: false });
}
function drawHole(ctx, b) {
  const R = RNG(1300 + b * 997);
  const sp = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * 4.4 * Math.PI, r = 6 + i / 40 * 32; sp.push([45 + Math.cos(a) * r, 45 + Math.sin(a) * r * .8]); }
  pStroke(ctx, R, sp, { color: '#8B7BB8', w: 3, closed: false, jit: 2 });
  const sp2 = sp.map(p => [90 - p[0], 90 - p[1]]);
  pStroke(ctx, R, sp2, { color: '#6B5F8A', w: 2, closed: false, alpha: .6, jit: 2 });
  dot(ctx, 45, 45, 11, '#3A3348'); dot(ctx, 45, 45, 6, '#1E1A28');
}
function drawFork(ctx, b) {
  const R = RNG(1500 + b * 997);
  shape(ctx, R, [[15,34],[21,34],[22,68],[14,68]], { fill: '#C9C2B8', line: '#7A86A0', w: 2.2 });
  for (const x of [8, 18, 28]) pStroke(ctx, R, [[x,6],[x,28]], { color: '#7A86A0', w: 3, closed: false });
  pStroke(ctx, R, [[6,28],[18,33],[30,28]], { color: '#7A86A0', w: 3, closed: false });
}
function drawProp(ctx, b) {
  const R = RNG(1700 + b * 997);
  shape(ctx, R, ellPts(24, 28, 16, 10, 14, Math.PI, TAU), { fill: '#D96C5F', line: '#C24B3F', w: 2.2 });
  shape(ctx, R, ellPts(24, 28, 8, 10, 10, Math.PI, TAU), { fill: '#5B7DB1', line: '#3E5A88', w: 1.8 });
  pStroke(ctx, R, [[24,18],[24,10]], { color: '#6B645C', w: 2.4, closed: false });
  const a = b * 1.05;
  pStroke(ctx, R, [[24 - Math.cos(a) * 18, 10 - Math.sin(a) * 3], [24 + Math.cos(a) * 18, 10 + Math.sin(a) * 3]], { color: '#E0A63C', w: 4, closed: false });
}
function drawJet(ctx, b) {
  const R = RNG(1900 + b * 997);
  shape(ctx, R, [[10,8],[20,8],[21,42],[9,42]], { fill: '#B9C4D6', line: '#5B7DB1', w: 2.2 });
  shape(ctx, R, [[24,8],[34,8],[35,42],[23,42]], { fill: '#B9C4D6', line: '#5B7DB1', w: 2.2 });
  shape(ctx, R, [[9,20],[35,20],[35,26],[9,26]], { fill: '#D96C5F', line: '#C24B3F', w: 1.8 });
  const f = 4 + b * 3;
  shape(ctx, R, [[12,42],[15,42+f],[18,42]], { fill: '#E0A63C', line: '#D9483B', w: 1.5 });
  shape(ctx, R, [[26,42],[29,42+f],[32,42]], { fill: '#E0A63C', line: '#D9483B', w: 1.5 });
}
function drawBubble(ctx) {
  const R = RNG(2100);
  pStroke(ctx, R, ellPts(9, 9, 7, 7, 14), { color: '#5B7DB1', w: 2.2 });
  dot(ctx, 9, 9, 6, '#7FD4E8', .3);
  pStroke(ctx, R, ellPts(9, 9, 5, 5, 6, -2.4, -1.2), { color: '#FFFDF6', w: 1.8, closed: false });
}
function drawMeteor(ctx, b) {
  const R = RNG(2300 + b * 997);
  shape(ctx, R, ellPts(17, 17, 13, 12, 14), { fill: '#E8C27A', line: '#8A6B2E', w: 2.4, hatch: '#C24B3F' });
  dot(ctx, 12, 14, 1.8, '#8A6B2E', .7); dot(ctx, 22, 20, 1.8, '#8A6B2E', .7);
  pStroke(ctx, R, [[8,6],[12,2]], { color: '#D9483B', w: 2, closed: false, alpha: .8 });
  pStroke(ctx, R, [[20,4],[24,1]], { color: '#E0A63C', w: 2, closed: false, alpha: .8 });
}
function drawDoodle(ctx, kind, b) {
  const R = RNG(2500 + b * 997 + kind.length * 7), c = '#8A8178';
  if (kind === 'cloud') { pStroke(ctx, R, [[6,26],[10,18],[18,16],[24,10],[32,14],[36,22],[34,26],[6,26]], { color: '#5B7DB1', w: 2, alpha: .8 }); }
  else if (kind === 'star') { const p = []; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6 : 14; p.push([20 + Math.cos(a) * r, 20 + Math.sin(a) * r]); } pStroke(ctx, R, p, { color: '#E0A63C', w: 2 }); }
  else if (kind === 'steam') { pStroke(ctx, R, [[14,34],[10,26],[16,20],[12,12],[16,6]], { color: c, w: 2, closed: false }); pStroke(ctx, R, [[26,34],[22,26],[28,20],[24,12]], { color: c, w: 2, closed: false }); }
  else if (kind === 'planet') { pStroke(ctx, R, ellPts(20, 20, 10, 10, 14), { color: '#9B8AC4', w: 2 }); pStroke(ctx, R, ellPts(20, 20, 17, 5, 12), { color: '#E29AA4', w: 1.8 }); }
  else if (kind === 'heart') { pStroke(ctx, R, [[20,32],[8,20],[8,12],[14,8],[20,14],[26,8],[32,12],[32,20],[20,32]], { color: '#E29AA4', w: 2 }); }
  else if (kind === 'whisk') { pStroke(ctx, R, [[20,4],[20,14]], { color: c, w: 2.4, closed: false }); pStroke(ctx, R, ellPts(20, 26, 8, 12, 12), { color: c, w: 1.8 }); pStroke(ctx, R, ellPts(20, 26, 4, 12, 10), { color: c, w: 1.5 }); }
  else if (kind === 'fish') { pStroke(ctx, R, [[6,20],[14,14],[26,14],[32,20],[26,26],[14,26],[6,20]], { color: '#5B7DB1', w: 2 }); pStroke(ctx, R, [[32,20],[38,14],[38,26],[32,20]], { color: '#5B7DB1', w: 2 }); dot(ctx, 12, 19, 1.5, c); }
  else { pStroke(ctx, R, [[20,6],[20,34]], { color: '#E0A63C', w: 2, closed: false }); pStroke(ctx, R, [[6,20],[34,20]], { color: '#E0A63C', w: 2, closed: false }); pStroke(ctx, R, [[10,10],[30,30]], { color: '#E0A63C', w: 1.5, closed: false }); pStroke(ctx, R, [[30,10],[10,30]], { color: '#E0A63C', w: 1.5, closed: false }); }
}
const doodleSprite = k => Sprites.frames('doo:' + k, 40, 40, (x, b) => drawDoodle(x, k, b));

/* ---------- звук (WebAudio-синтез) ---------- */
const AU = {
  ctx: null, master: null,
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      this.ctx = new AC(); this.master = this.ctx.createGain();
      this.master.gain.value = DB.sound ? .55 : 0; this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  setOn(on) { DB.sound = on; save(); if (this.master) this.master.gain.value = on ? .55 : 0; },
  tone(f, f2, t, v, type = 'sine', d = 0) {
    if (!this.ctx || !DB.sound) return;
    const now = this.ctx.currentTime + d, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, now); o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), now + t);
    g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(v, now + .008); g.gain.exponentialRampToValueAtTime(.001, now + t);
    o.connect(g); g.connect(this.master); o.start(now); o.stop(now + t + .03);
  },
  noise(t, v, fc, d = 0) {
    if (!this.ctx || !DB.sound) return;
    const now = this.ctx.currentTime + d, len = Math.max(1, Math.floor(this.ctx.sampleRate * t));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = fc;
    const g = this.ctx.createGain(); g.gain.setValueAtTime(v, now); g.gain.exponentialRampToValueAtTime(.001, now + t);
    src.connect(f); f.connect(g); g.connect(this.master); src.start(now);
  },
  play(n, arg) {
    if (!this.ctx || !DB.sound) return;
    switch (n) {
      case 'bounce': this.tone(300, 560, .12, .22); break;
      case 'spring': this.tone(260, 920, .26, .3); this.noise(.12, .14, 900); break;
      case 'collect': { const b = 620 * (1 + (arg || 0) * .07); this.tone(b, b * 1.5, .13, .2, 'triangle'); this.tone(b * 2, b * 2.4, .09, .1, 'triangle', .06); break; }
      case 'shoot': this.noise(.07, .1, 2600); this.tone(900, 1500, .06, .07); break;
      case 'hit': this.tone(220, 90, .12, .2, 'square'); this.noise(.08, .12, 700); break;
      case 'kill': this.noise(.24, .26, 1000); this.tone(340, 80, .3, .18, 'sawtooth'); break;
      case 'stomp': this.tone(160, 60, .16, .28, 'square'); break;
      case 'break': this.noise(.18, .22, 520); this.tone(180, 60, .12, .12); break;
      case 'death': this.tone(520, 110, .7, .26, 'sawtooth'); this.noise(.5, .16, 420, .1); break;
      case 'siren': this.tone(720, 500, .32, .12, 'square'); this.tone(500, 720, .32, .12, 'square', .34); break;
      case 'prop': this.tone(150, 190, .05, .09, 'triangle'); break;
      case 'jet': this.noise(.09, .12, 1900); break;
      case 'ui': this.tone(600, 820, .06, .1); break;
      case 'buy': [523, 659, 784].forEach((f, i) => this.tone(f, f, .1, .16, 'triangle', i * .09)); break;
      case 'record': [523, 659, 784, 1046].forEach((f, i) => this.tone(f, f, .12, .18, 'triangle', i * .1)); break;
      case 'mile': this.tone(660, 990, .15, .13); break;
      case 'warn': this.tone(440, 220, .4, .18, 'square'); break;
      case 'power': this.tone(300, 900, .35, .22, 'triangle'); break;
    }
  }
};

/* ---------- канвас ---------- */
const stage = $('stage'), cv = $('game'), ctx = cv.getContext('2d');
const W = 420; let H = 740, scale = 1, dpr = 1;
let bgGrad = null, bgGradKey = '', vignGrad = null, stormGrad = null;
function fit() {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = stage.clientWidth, h = stage.clientHeight;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  scale = w / W; H = h / scale;
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
  bgGradKey = ''; vignGrad = null; stormGrad = null;
}
window.addEventListener('resize', fit);

/* ---------- мир ---------- */
let mode = 'menu', demo = true;
const plats = [], memes = [], items = [], foes = [], shots = [], parts = [], floats = [];
const seal = { x: 210, y: -70, vx: 0, vy: -620, face: 1, squash: 0, power: null, powerT: 0, spin: 0 };
let cam = 0, peak = 0, genTop = 0, lastType = 'normal', meters = 0, bonus = 0, runCoins = 0, runMemes = 0;
let chain = 0, comboT = 0, cooldown = 0, lastMile = 0, nextGodzilla = 1100, deathT = 0, deathCause = 'fall';
let shake = { t: 0, amp: 0 }, hintsT = 0, sirenT = 0, powerTick = 0;
const storm = { phase: 'idle', t: 0, next: 900, spawn: 0 };
const G = 1900, BOUNCE = -980, MAXVX = 430;
const diff = () => DIFFS[DB.diff] || DIFFS.normal;

function addPart(x, y, vx, vy, life, color, kind = 'dot', r = 3, g = 600) {
  if (parts.length > 260) parts.shift();
  parts.push({ x, y, vx, vy, t: life, life, color, kind, r, g, rot: rand(0, TAU) });
}
function burst(x, y, color, n = 12, kind = 'dot', spd = 220) {
  for (let i = 0; i < n; i++) { const a = rand(0, TAU), s = rand(spd * .3, spd); addPart(x, y, Math.cos(a) * s, Math.sin(a) * s - 80, rand(.4, .8), color, kind, rand(2, 4.5)); }
}
function addFloat(x, y, txt, color, size = 20) { if (floats.length > 20) floats.shift(); floats.push({ x, y, txt, color, size, t: 1.1, life: 1.1, rot: rand(-.1, .1) }); }
function doShake(amp, t = .35) { shake = { t, life: t, amp }; }

function platType(m) {
  const t = clamp(m / 2500, 0, 1);
  let ty = wpick([['normal', 52 - 20 * t], ['moving', 8 + 20 * t], ['breaking', 6 + 16 * t], ['smetana', 10 - 3 * t], ['fried', 6], ['ghost', m > 700 ? 2 + 8 * t : 0]]);
  if ((ty === 'breaking' || ty === 'ghost') && (lastType === 'breaking' || lastType === 'ghost')) ty = 'normal';
  lastType = ty; return ty;
}
function genRow() {
  const m = Math.max(0, -genTop / 10), d = diff(), t = clamp(m / 3000, 0, 1);
  let gap = rand(lerp(70, 105, t), lerp(140, 195, t)) * d.gap;
  if (storm.phase === 'active') gap *= .88;
  const y = genTop - gap;
  const prev = plats[plats.length - 1];
  let x = rand(50, W - 50);
  if (prev) { let dx = x - prev.x; if (dx > W / 2) dx -= W; if (dx < -W / 2) dx += W; if (Math.abs(dx) > 265) x = clamp(prev.x + Math.sign(dx) * 265, 50, W - 50); }
  const ty = platType(m);
  const p = { x, y, w: ty === 'base' ? 200 : 92, h: 26, type: ty, squish: 0, phase: rand(0, 2.4), amp: rand(40, 90), spd: rand(.6, 1.3), baseX: x, used: false, seed: irand(1, 9999) };
  plats.push(p); genTop = y;
  if (!demo) {
    if (Math.random() < .34) {
      const mm = wpick(MEMES.map(v => [v.id, v.w]));
      memes.push({ x: clamp(x + rand(-70, 70), 26, W - 26), y: y - gap * rand(.45, .75), id: mm, phase: rand(0, TAU) });
    }
    if (m > 250 && (ty === 'normal' || ty === 'moving' || ty === 'fried')) {
      const r = Math.random();
      if (r < .03) items.push({ x, y: y - 34, kind: 'prop', phase: rand(0, TAU) });
      else if (r < .052) items.push({ x, y: y - 38, kind: 'jet', phase: rand(0, TAU) });
    }
    if (foes.length < 4) {
      const fm = d.foe;
      if (m > 450 && Math.random() < .045 * fm) spawnFoe('fork', clamp(x + (Math.random() < .5 ? -1 : 1) * rand(70, 150), 40, W - 40), y - rand(50, 120));
      else if (m > 900 && Math.random() < .03 * fm) spawnFoe('ufo', rand(80, W - 80), y - rand(80, 160));
      else if (m > 1500 && Math.random() < .02 * fm) spawnFoe('hole', clamp(x + (Math.random() < .5 ? -1 : 1) * rand(90, 160), 60, W - 60), y - rand(70, 150));
    }
  } else if (Math.random() < .3) {
    memes.push({ x: clamp(x + rand(-60, 60), 26, W - 26), y: y - gap * .6, id: wpick(MEMES.map(v => [v.id, v.w])), phase: rand(0, TAU) });
  }
}
function spawnFoe(kind, x, y) {
  const f = { kind, x, y, y0: y, t: rand(0, 3), hp: kind === 'godzilla' ? 3 : kind === 'hole' ? 4 : kind === 'ufo' ? 2 : 1, flash: 0, vx: 0, vy: 0, rot: 0 };
  if (kind === 'godzilla') { f.x = Math.random() < .5 ? -80 : W + 80; f.vx = f.x < 0 ? 46 : -46; showBanner('ГОДЗИЛЛА ИДЁТ!', '', 1800); AU.play('warn'); }
  if (kind === 'ufo') f.vx = rand(-30, 30);
  if (kind === 'meteor') { f.vy = rand(320, 520); f.vx = rand(-40, 40); }
  foes.push(f);
}
function foeBox(f) {
  switch (f.kind) {
    case 'ufo': return { w: 84, h: 46, top: f.y - 26 };
    case 'godzilla': return { w: 104, h: 92, top: f.y - 48 };
    case 'hole': return { w: 60, h: 60, top: f.y - 30 };
    case 'fork': return { w: 28, h: 62, top: f.y - 34 };
    default: return { w: 28, h: 28, top: f.y - 14 };
  }
}
function ensureGen() { while (genTop > cam - 320) genRow(); }
function cull() {
  const lim = cam + H + 140;
  for (let i = plats.length - 1; i >= 0; i--) if (plats[i].y > lim) plats.splice(i, 1);
  for (let i = memes.length - 1; i >= 0; i--) if (memes[i].y > lim) memes.splice(i, 1);
  for (let i = items.length - 1; i >= 0; i--) if (items[i].y > lim) items.splice(i, 1);
  for (let i = foes.length - 1; i >= 0; i--) { const f = foes[i]; if (f.y > lim + 80 || f.x < -260 || f.x > W + 260) foes.splice(i, 1); }
}
function resetWorld(isDemo) {
  demo = isDemo;
  plats.length = memes.length = items.length = foes.length = shots.length = parts.length = floats.length = 0;
  Object.assign(seal, { x: 210, y: -70, vx: 0, vy: -620, face: 1, squash: 0, power: null, powerT: 0, spin: 0 });
  plats.push({ x: 210, y: 0, w: 210, h: 26, type: 'base', squish: 0, phase: 0, amp: 0, spd: 0, baseX: 210, used: false, seed: 1 });
  genTop = 0; lastType = 'normal'; cam = seal.y - H * .55; peak = seal.y;
  meters = bonus = runCoins = runMemes = chain = 0; comboT = cooldown = lastMile = 0;
  nextGodzilla = 1100; storm.phase = 'idle'; storm.t = 0; storm.next = 900; sirenT = 0;
  ensureGen();
}

/* ---------- ввод ---------- */
const pointers = new Map(); let keyDir = 0, fireHeld = false;
function inputDir() {
  let d = keyDir;
  for (const p of pointers.values()) d += p.side;
  return clamp(d, -1, 1);
}
function toLogical(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale + cam }; }
stage.addEventListener('pointerdown', e => {
  AU.ensure();
  if (mode !== 'play') return;
  const p = toLogical(e);
  for (const f of foes) { if (Math.hypot(f.x - p.x, f.y - p.y) < 48) { shoot(p.x, p.y); pointers.set(e.pointerId, { side: 0 }); return; } }
  pointers.set(e.pointerId, { side: p.x < W / 2 ? -1 : 1 });
});
window.addEventListener('pointerup', e => { pointers.delete(e.pointerId); fireHeld = false; });
window.addEventListener('pointercancel', e => { pointers.delete(e.pointerId); fireHeld = false; });
stage.addEventListener('contextmenu', e => e.preventDefault());
const fireBtn = $('btn-fire');
fireBtn.addEventListener('pointerdown', e => { e.stopPropagation(); AU.ensure(); fireHeld = true; shoot(); });
window.addEventListener('keydown', e => {
  if (e.repeat) return; AU.ensure();
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') keyDir = -1;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') keyDir = 1;
  if (e.code === 'Space' || e.code === 'ArrowUp') { fireHeld = true; if (mode === 'play') shoot(); e.preventDefault(); }
    if (e.code === 'Escape') {
    if (!$('scr-shop').classList.contains('hidden')) closeShop();
    else if (!$('scr-rules').classList.contains('hidden')) closeRules();
    else if (mode === 'play') pauseGame(); else if (mode === 'pause') resumeGame();
  }
  if (e.code === 'KeyP') { if (mode === 'play') pauseGame(); else if (mode === 'pause') resumeGame(); }
  if (e.code === 'KeyM') setSound(!DB.sound);
  if (e.code === 'Enter' && mode === 'menu') startRun();
});
window.addEventListener('keyup', e => {
  if (['ArrowLeft', 'KeyA', 'ArrowRight', 'KeyD'].includes(e.code)) keyDir = 0;
  if (e.code === 'Space' || e.code === 'ArrowUp') fireHeld = false;
});
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') pauseGame(); });

function shoot(ax, ay) {
  if (mode !== 'play' || cooldown > 0 || shots.length >= 8) return;
  cooldown = .3;
  let vx = 0, vy = -720;
  if (ax !== undefined) { const dx = ax - seal.x, dy = ay - (seal.y - 20), l = Math.hypot(dx, dy) || 1; vx = dx / l * 720; vy = dy / l * 720; }
  shots.push({ x: seal.x, y: seal.y - 24, vx, vy, t: 1.4 });
  addPart(seal.x, seal.y - 26, rand(-30, 30), -120, .3, '#7FD4E8', 'dot', 3, 0);
  AU.play('shoot');
}

/* ---------- игровая логика ---------- */
function killFoe(f, idx, stomped) {
  const rw = KILL_REWARD[f.kind] || 50;
  if (!demo) { runCoins += rw; bonus += rw; addFloat(f.x, f.y - 20, '+' + rw, '#6FA05C', 24); }
  const col = f.kind === 'godzilla' ? '#7FA86B' : f.kind === 'hole' ? '#8B7BB8' : f.kind === 'meteor' ? '#E0A63C' : '#9B8AC4';
  burst(f.x, f.y, col, 18, 'crumb', 300);
  foes.splice(idx, 1);
  AU.play(stomped ? 'stomp' : 'kill'); doShake(stomped ? 5 : 7);
}
function collectMeme(m, idx) {
  const def = MEMES.find(v => v.id === m.id);
  memes.splice(idx, 1);
  burst(m.x, m.y, def.color, 14, 'star', 240);
  if (demo) { AU.play('collect', 0); return; }
  chain = comboT > 0 ? chain + 1 : 1; comboT = 4;
  const extra = (chain - 1) * 5, total = def.value + extra;
  runCoins += total; bonus += total; runMemes++;
  addFloat(m.x, m.y - 16, '+' + def.value, def.color, 24);
  if (chain > 1) addFloat(m.x, m.y - 44, 'комбо ×' + chain + ' +' + extra, '#E0A63C', 16);
  AU.play('collect', chain);
}
function killSeal(cause) {
  if (mode !== 'play') return;
  mode = 'dying'; deathCause = cause; deathT = 0;
  if (cause !== 'fall') seal.vy = -480;
  AU.play('death'); doShake(12, .5);
  burst(seal.x, seal.y, '#D96C5F', 20, 'crumb', 320);
}
function bounce(p) {
  seal.y = p.y - p.h / 2 - 26; seal.squash = 1; p.squish = 1;
  if (p.type === 'smetana') {
    seal.vy = BOUNCE * 1.68;
    burst(seal.x, p.y - 10, '#FFFDF4', 14, 'dot', 260);
    addFloat(p.x, p.y - 34, 'ЧПОК!', '#5B7DB1', 22);
    AU.play('spring'); doShake(4, .25);
  } else {
    seal.vy = BOUNCE;
    for (let i = 0; i < 5; i++) addPart(seal.x + rand(-20, 20), p.y - 8, rand(-60, 60), rand(-90, -20), .4, '#C9B896', 'dot', 2.5);
    AU.play('bounce');
  }
  if (p.type === 'breaking') {
    const i = plats.indexOf(p); if (i >= 0) plats.splice(i, 1);
    burst(p.x, p.y, '#C9B896', 14, 'crumb', 240); AU.play('break');
  }
  if (p.type === 'fried' && !p.used) {
    p.used = true; p.type = 'normal';
    if (!demo) { runCoins += 5; bonus += 5; addFloat(p.x, p.y - 30, '+5 хруст!', '#E0A63C', 16); }
  }
}
function demoAI() {
  let best = null, bd = 1e9;
  for (const p of plats) { const dy = seal.y - p.y; if (dy > 20 && dy < 300) { let dx = p.x - seal.x; if (dx > W / 2) dx -= W; if (dx < -W / 2) dx += W; const d = dy + Math.abs(dx) * .5; if (d < bd) { bd = d; best = { p, dx }; } } }
  return best ? clamp(best.dx / 40, -1, 1) : 0;
}

function step(dt) {
  T += dt;
  if (mode === 'dying') {
    deathT += dt; seal.vy += G * dt; seal.y += seal.vy * dt; seal.spin += 7 * dt;
    updateFx(dt);
    if (deathT > .95 || seal.y > cam + H + 140) finishOver();
    return;
  }
  const playing = mode === 'play';
  const dir = demo ? demoAI() : inputDir();

  /* тюлень */
  seal.vx = lerp(seal.vx, dir * MAXVX, 1 - Math.pow(.0001, dt));
  if (dir) seal.face = dir > 0 ? 1 : -1;
  const prevFeet = seal.y + 26;
  if (seal.power) {
    seal.powerT -= dt;
    seal.vy = seal.power === 'prop' ? -400 : -1000;
    powerTick -= dt;
    if (powerTick <= 0) { powerTick = seal.power === 'prop' ? .09 : .07; AU.play(seal.power === 'prop' ? 'prop' : 'jet'); }
    if (seal.power === 'jet') for (let i = 0; i < 2; i++) addPart(seal.x + rand(-8, 8), seal.y + 24, rand(-40, 40), rand(120, 260), .35, pick(['#E0A63C', '#D9483B', '#E8C27A']), 'dot', rand(2, 4), 0);
    else addPart(seal.x + rand(-16, 16), seal.y - 30, rand(-50, 50), rand(-30, 30), .3, '#B9C4D6', 'dot', 2, 0);
    if (seal.powerT <= 0) seal.power = null;
  } else seal.vy += G * dt;
  seal.x += seal.vx * dt; seal.y += seal.vy * dt;
  if (seal.x < -24) seal.x += W + 48; if (seal.x > W + 24) seal.x -= W + 48;
  seal.squash *= Math.pow(.001, dt);
  cooldown -= dt; comboT -= dt; if (comboT <= 0) chain = 0;
  if (fireHeld && playing) shoot();

  /* платформы */
  for (const p of plats) {
    p.squish *= Math.pow(.002, dt);
    if (p.type === 'moving') p.x = clamp(p.baseX + Math.sin(T * p.spd + p.phase) * p.amp, 50, W - 50);
    if (p.type === 'ghost') p.solid = ((T + p.phase) % 2.4) < 1.5;
    if (seal.vy > 0 && (p.type !== 'ghost' || p.solid)) {
      const top = p.y - p.h / 2;
      if (prevFeet <= top + 8 && seal.y + 26 >= top - 2 && Math.abs(seal.x - p.x) < (p.w + 40) / 2 * .82) bounce(p);
    }
  }
  /* предметы */
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i];
    if (Math.abs(it.x - seal.x) < 40 && Math.abs(it.y - seal.y) < 42) {
      items.splice(i, 1);
      seal.power = it.kind; seal.powerT = it.kind === 'prop' ? 3 : 2.2;
      addFloat(it.x, it.y - 20, it.kind === 'prop' ? 'ПРОПЕЛЛЕР!' : 'РЕАКТИВ!', '#5B7DB1', 20);
      burst(it.x, it.y, '#7FD4E8', 12, 'star', 220); AU.play('power');
    }
  }
  /* мемы */
  for (let i = memes.length - 1; i >= 0; i--) { const m = memes[i]; if (Math.hypot(m.x - seal.x, m.y - seal.y) < 36) collectMeme(m, i); }

  /* враги */
  for (let i = foes.length - 1; i >= 0; i--) {
    const f = foes[i]; f.t += dt; f.flash = Math.max(0, f.flash - dt);
    if (f.kind === 'ufo') {
      f.x = clamp(f.x + f.vx * dt, 60, W - 60); f.y = f.y0 + Math.sin(f.t * 1.4) * 10;
      const ph = f.t % 3.6; f.beam = ph < 2;
      if (f.beam && playing) {
        const dy = seal.y - f.y;
        if (dy > 10 && dy < 240 && Math.abs(seal.x - f.x) < 40) {
          const k = seal.power ? .25 : 1;
          seal.vx += (f.x - seal.x) * 4 * dt * k;
          seal.vy = lerp(seal.vy, -300, .12 * k);
          if (dy < 28) killSeal('ufo');
        }
      }
    } else if (f.kind === 'godzilla') { f.x += f.vx * dt; f.y = f.y0 + Math.abs(Math.sin(f.t * 5)) * -5; }
    else if (f.kind === 'fork') { f.y = f.y0 + Math.sin(f.t * 2) * 6; }
    else if (f.kind === 'meteor') {
      f.x += f.vx * dt; f.y += f.vy * dt; f.rot += 4 * dt;
      addPart(f.x + rand(-6, 6), f.y - 12, rand(-20, 20), rand(-80, -30), .3, pick(['#D9483B', '#E0A63C']), 'dot', 2.5, 0);
    } else if (f.kind === 'hole' && playing) {
      const dx = f.x - seal.x, dy = f.y - seal.y, d = Math.hypot(dx, dy);
      if (d < 160 && d > 1) {
        const k = (seal.power ? .25 : 1) * 700 * (1 - d / 160);
        seal.vx += dx / d * k * dt; seal.vy += dy / d * k * dt;
        if (d < 26) killSeal('hole');
      }
    }
    /* стомп */
    const b = foeBox(f);
    if ((f.kind === 'ufo' || f.kind === 'godzilla') && seal.vy > 140 &&
        prevFeet <= b.top + 12 && seal.y + 26 >= b.top - 4 && Math.abs(seal.x - f.x) < (b.w + 40) / 2) {
      killFoe(f, i, true); seal.vy = -860; seal.squash = 1; continue;
    }
    /* смертельное касание */
    if (playing && Math.abs(seal.x - f.x) < b.w / 2 + 18 && Math.abs(seal.y - f.y) < b.h / 2 + 20) {
      if (f.kind !== 'ufo' || !f.beam) killSeal(f.kind === 'fork' ? 'fork' : f.kind);
    }
  }
  /* пузыри */
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i]; s.t -= dt;
    for (const f of foes) if (f.kind === 'hole') { const dx = f.x - s.x, dy = f.y - s.y, d = Math.hypot(dx, dy); if (d < 150 && d > 1) { s.vx += dx / d * 500 * dt; s.vy += dy / d * 500 * dt; } }
    s.x += s.vx * dt; s.y += s.vy * dt;
    let dead = s.t <= 0;
    if (!dead) for (let j = foes.length - 1; j >= 0; j--) {
      const f = foes[j], b = foeBox(f);
      if (Math.abs(s.x - f.x) < b.w / 2 + 8 && Math.abs(s.y - f.y) < b.h / 2 + 8) {
        f.hp--; f.flash = .15; dead = true;
        burst(s.x, s.y, '#7FD4E8', 6, 'dot', 160);
        if (f.hp <= 0) killFoe(f, j, false); else AU.play('hit');
        break;
      }
    }
    if (dead) shots.splice(i, 1);
  }

  /* шторм */
  if (playing) {
    if (storm.phase === 'idle' && meters >= storm.next) { storm.phase = 'warn'; storm.t = 1.6; showBanner('⚠ ПЕЛЬМЕННЫЙ ШТОРМ!', '', 1600); AU.play('siren'); sirenT = 0; }
    else if (storm.phase === 'warn') { storm.t -= dt; sirenT -= dt; if (sirenT <= 0) { sirenT = .8; AU.play('siren'); } if (storm.t <= 0) { storm.phase = 'active'; storm.t = 8; storm.spawn = 0; } }
    else if (storm.phase === 'active') {
      storm.t -= dt; storm.spawn -= dt; sirenT -= dt;
      if (sirenT <= 0) { sirenT = .9; AU.play('siren'); }
      if (storm.spawn <= 0) { storm.spawn = .45; spawnFoe('meteor', rand(20, W - 20), cam - 40); }
      if (storm.t <= 0) {
        storm.phase = 'idle'; storm.next = meters + diff().storm;
        runCoins += 200; bonus += 200;
        showBanner('Шторм пережит! +200', 'good', 1800); AU.play('record');
      }
    }
    if (meters >= nextGodzilla && foes.length < 4) { spawnFoe('godzilla', 0, cam + rand(80, H * .4)); nextGodzilla = meters + irand(1400, 2200) / diff().foe; }
    const mile = Math.floor(meters / 500);
    if (mile > lastMile) { lastMile = mile; toast(mile * 500 + ' м — полёт нормальный!', 'good'); AU.play('mile'); }
  }

  /* камера и генерация */
  const target = seal.y - H * .42;
  if (target < cam) cam = lerp(cam, target, 1 - Math.pow(.0005, dt));
  peak = Math.min(peak, seal.y);
  meters = Math.max(0, Math.round(-peak / 10));
  ensureGen(); cull(); updateFx(dt);

  if (seal.y > cam + H + 70) { if (demo) resetWorld(true); else killSeal('fall'); }
}
function updateFx(dt) {
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t -= dt; if (p.t <= 0) { parts.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += 3 * dt; }
  for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i]; f.t -= dt; f.y -= 42 * dt; if (f.t <= 0) floats.splice(i, 1); }
  if (shake.t > 0) shake.t -= dt;
}

/* ---------- отрисовка ---------- */
function bgGradient(id) {
  const key = id + ':' + Math.round(H);
  if (bgGradKey === key) return bgGrad;
  bgGradKey = key;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  if (id === 'beach') { g.addColorStop(0, '#FFE9C9'); g.addColorStop(1, '#FDF6E3'); }
  else if (id === 'space') { g.addColorStop(0, '#ECEAF7'); g.addColorStop(1, '#FBF7EE'); }
  else if (id === 'mint') { g.addColorStop(0, '#EAF4EC'); g.addColorStop(1, '#FBF7EE'); }
  else if (id === 'marsh') { g.addColorStop(0, '#FBE9EE'); g.addColorStop(1, '#FFF9F0'); }
  else { g.addColorStop(0, '#FBF7EE'); g.addColorStop(1, '#F7F1E2'); }
  bgGrad = g; return g;
}
const BG_DOODLES = { notebook: ['steam', 'fish', 'star'], beach: ['cloud', 'fish', 'star'], space: ['star', 'planet', 'sparkle'], mint: ['whisk', 'steam', 'heart'], marsh: ['cloud', 'heart', 'sparkle'] };
function drawBg() {
  const id = DB.equip.bg;
  ctx.fillStyle = bgGradient(id); ctx.fillRect(0, 0, W, H);
  if (id === 'notebook') {
    ctx.save(); ctx.strokeStyle = '#5B7DB1'; ctx.globalAlpha = .07; ctx.lineWidth = 1;
    const off = (cam * .12) % 28;
    for (let y = -28 + off; y < H + 28; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    for (let x = 0; x < W; x += 28) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    ctx.globalAlpha = .14; ctx.strokeStyle = '#D96C5F'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(44, 0); ctx.lineTo(44, H); ctx.stroke(); ctx.restore();
  }
  if (id === 'beach') {
    const R = RNG(42);
    ctx.save(); ctx.globalAlpha = .5;
    pStroke(ctx, R, ellPts(W - 66, 84 + Math.sin(T * .5) * 4, 26, 26, 18), { color: '#E0A63C', w: 3 });
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; pStroke(ctx, R, [[W - 66 + Math.cos(a) * 34, 84 + Math.sin(a) * 34], [W - 66 + Math.cos(a) * 44, 84 + Math.sin(a) * 44]], { color: '#E0A63C', w: 2, closed: false }); }
    ctx.globalAlpha = .3;
    for (let k = 0; k < 3; k++) { const pts = []; for (let x = 0; x <= W; x += 14) pts.push([x, H - 34 + k * 12 + Math.sin(x * .05 + T * 1.2 + k) * 4]); pStroke(ctx, R, pts, { color: '#5B7DB1', w: 2, closed: false }); }
    ctx.restore();
  }
  const kinds = BG_DOODLES[id] || BG_DOODLES.notebook;
  for (const [par, sp, alpha] of [[.35, 150, .4], [.6, 230, .25]]) {
    const k0 = Math.floor((cam * par - 60) / sp), k1 = Math.floor((cam * par + H + 60) / sp);
    for (let k = k0; k <= k1; k++) {
      const R = RNG(k * 131 + sp);
      const x = R() * (W - 50), kind = kinds[Math.floor(R() * kinds.length)];
      const sy = k * sp - cam * par;
      ctx.save(); ctx.globalAlpha = alpha;
      ctx.drawImage(doodleSprite(kind)[boil], x, sy, 40, 40); ctx.restore();
    }
  }
}
function render() {
  ctx.save();
  if (shake.t > 0) { const k = shake.t / (shake.life || .35); ctx.translate(rand(-1, 1) * shake.amp * k, rand(-1, 1) * shake.amp * k); }
  drawBg();
  const skin = DB.equip.plat;
  for (const p of plats) {
    const sy = p.y - cam; if (sy < -60 || sy > H + 60) continue;
    ctx.save(); ctx.globalAlpha = .08; ctx.fillStyle = '#4A4440';
    ctx.beginPath(); ctx.ellipse(p.x, sy + 16, p.w * .42, 6, 0, 0, TAU); ctx.fill(); ctx.restore();
    let alpha = 1;
    if (p.type === 'ghost') { const ph = (T + p.phase) % 2.4; alpha = ph < 1.5 ? (ph > 1.2 ? .5 + .5 * Math.sin(T * 20) : 1) : .3; }
    const sq = 1 - p.squish * .22;
    const frames = platSprite(skin, p.type === 'base' ? 'normal' : p.type);
    const w = p.type === 'base' ? 210 : 96;
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(p.x, sy); ctx.scale(1, sq);
    ctx.drawImage(frames[boil], -w / 2, -20, w, 40); ctx.restore();
  }
  for (const it of items) {
    const sy = it.y - cam + Math.sin(T * 2 + it.phase) * 4; if (sy < -60 || sy > H + 60) continue;
    const fr = it.kind === 'prop' ? Sprites.frames('item:prop', 48, 40, (x, b) => drawProp(x, b)) : Sprites.frames('item:jet', 44, 56, (x, b) => drawJet(x, b));
    ctx.drawImage(fr[boil], it.x - 24, sy - (it.kind === 'prop' ? 20 : 28), 48, it.kind === 'prop' ? 40 : 56);
  }
  for (const m of memes) {
    const sy = m.y - cam + Math.sin(T * 2.4 + m.phase) * 5; if (sy < -50 || sy > H + 50) continue;
    ctx.save(); ctx.translate(m.x, sy); ctx.rotate(Math.sin(T * 1.8 + m.phase) * .1);
    ctx.drawImage(memeSprite(m.id)[boil], -22, -22, 44, 44); ctx.restore();
  }
  for (const f of foes) {
    const sy = f.y - cam; if (sy < -140 || sy > H + 140) continue;
    if (f.kind === 'ufo' && f.beam) {
      ctx.save(); ctx.globalAlpha = .16 + .06 * Math.sin(T * 8);
      ctx.fillStyle = '#7FD4E8'; ctx.beginPath();
      ctx.moveTo(f.x - 14, sy + 14); ctx.lineTo(f.x + 14, sy + 14); ctx.lineTo(f.x + 46, sy + 240); ctx.lineTo(f.x - 46, sy + 240); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    let fr, w, h;
    if (f.kind === 'ufo') { fr = Sprites.frames('foe:ufo', 100, 64, (x, b) => drawUfo(x, b)); w = 100; h = 64; }
    else if (f.kind === 'godzilla') { fr = Sprites.frames('foe:god', 130, 110, (x, b) => drawGodzilla(x, b)); w = 130; h = 110; }
    else if (f.kind === 'hole') { fr = Sprites.frames('foe:hole', 90, 90, (x, b) => drawHole(x, b)); w = 90; h = 90; }
    else if (f.kind === 'fork') { fr = Sprites.frames('foe:fork', 36, 72, (x, b) => drawFork(x, b)); w = 36; h = 72; }
    else { fr = Sprites.frames('foe:met', 34, 34, (x, b) => drawMeteor(x, b)); w = 34; h = 34; }
    ctx.save(); ctx.translate(f.x, sy);
    if (f.kind === 'godzilla' && f.vx > 0) ctx.scale(-1, 1);
    if (f.kind === 'meteor') ctx.rotate(f.rot);
    if (f.kind === 'hole') { for (let i = 0; i < 3; i++) { const a = T * 2 + i * TAU / 3; dot(ctx, Math.cos(a) * 38, Math.sin(a) * 30, 2.5, '#8B7BB8', .7); } }
    const pop = f.flash > 0 ? 1.1 : 1;
    ctx.scale(pop, pop);
    ctx.drawImage(fr[boil], -w / 2, -h / 2, w, h);
    if (f.flash > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .6; ctx.drawImage(fr[boil], -w / 2, -h / 2, w, h); }
    ctx.restore();
    const maxHp = f.kind === 'godzilla' ? 3 : f.kind === 'hole' ? 4 : f.kind === 'ufo' ? 2 : 1;
    if (f.hp < maxHp) for (let i = 0; i < f.hp; i++) dot(ctx, f.x - (f.hp - 1) * 5 + i * 10, sy - foeBox(f).h / 2 - 12, 3, '#D9483B');
  }
  const bub = Sprites.frames('shot', 18, 18, x => drawBubble(x));
  for (const s of shots) ctx.drawImage(bub[boil], s.x - 9, s.y - cam - 9, 18, 18);

  /* тюлень */
  const sy = seal.y - cam;
  ctx.save(); ctx.translate(seal.x, sy);
  ctx.rotate(seal.vx / MAXVX * .16 + seal.spin);
  const sqx = 1 + seal.squash * .22, sqy = 1 - seal.squash * .22 + (seal.vy < -650 ? .07 : 0);
  ctx.scale(seal.face * sqx, sqy);
  ctx.drawImage(sealSprite(DB.equip.seal)[boil], -32, -27, 64, 55);
  ctx.restore();
  if (seal.power === 'prop') {
    const fr = Sprites.frames('item:prop', 48, 40, (x, b) => drawProp(x, b));
    ctx.drawImage(fr[boil], seal.x - 24, sy - 52, 48, 40);
  } else if (seal.power === 'jet') {
    const fr = Sprites.frames('item:jet', 44, 56, (x, b) => drawJet(x, b));
    ctx.save(); ctx.translate(seal.x - seal.face * 22, sy + 2); ctx.scale(.8, .8);
    ctx.drawImage(fr[boil], -22, -28, 44, 56); ctx.restore();
    ctx.save(); ctx.globalAlpha = .12; ctx.strokeStyle = '#5B7DB1'; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) { const x = (i * 73 + 30) % W, y = ((T * 900 + i * 140) % (H + 100)) - 50; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 70); ctx.stroke(); }
    ctx.restore();
  }
  for (const p of parts) {
    const a = p.t / p.life; ctx.save(); ctx.globalAlpha = a;
    if (p.kind === 'crumb') { ctx.translate(p.x, p.y - cam); ctx.rotate(p.rot); ctx.fillStyle = p.color; ctx.fillRect(-p.r, -p.r * .6, p.r * 2, p.r * 1.2); }
    else if (p.kind === 'star') { ctx.translate(p.x, p.y - cam); ctx.rotate(p.rot); ctx.strokeStyle = p.color; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-p.r, 0); ctx.lineTo(p.r, 0); ctx.moveTo(0, -p.r); ctx.lineTo(0, p.r); ctx.stroke(); }
    else dot(ctx, p.x, p.y - cam, p.r * a + .5, p.color);
    ctx.restore();
  }
  for (const f of floats) {
    ctx.save(); ctx.globalAlpha = clamp(f.t / f.life * 1.4, 0, 1); ctx.translate(f.x, f.y - cam); ctx.rotate(f.rot);
    ctx.font = `700 ${f.size}px Neucha, cursive`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 4; ctx.strokeStyle = '#FFFDF6'; ctx.strokeText(f.txt, 0, 0);
    ctx.fillStyle = f.color; ctx.fillText(f.txt, 0, 0); ctx.restore();
  }
  /* виньетки */
  if (!vignGrad) { vignGrad = ctx.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); vignGrad.addColorStop(0, 'rgba(74,68,64,0)'); vignGrad.addColorStop(1, 'rgba(74,68,64,.07)'); }
  ctx.fillStyle = vignGrad; ctx.fillRect(0, 0, W, H);
  if (storm.phase !== 'idle' && !demo) {
    if (!stormGrad) { stormGrad = ctx.createRadialGradient(W / 2, H / 2, H * .2, W / 2, H / 2, H * .72); stormGrad.addColorStop(0, 'rgba(217,72,59,0)'); stormGrad.addColorStop(1, 'rgba(217,72,59,.55)'); }
    ctx.save(); ctx.globalAlpha = storm.phase === 'active' ? .55 + .2 * Math.sin(T * 6) : .3;
    ctx.fillStyle = stormGrad; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  ctx.restore();
}

/* ---------- поток игры ---------- */
function startRun() {
  resetWorld(false); mode = 'play';
  showScreen(null); setHud(true);
  hintsT = 4; $('hints').classList.remove('hidden');
  if (!DB.tut) { DB.tut = true; save(); toast('Держи левую/правую половину экрана ◀ ▶'); setTimeout(() => toast('Пузырь внизу — стрелять по врагам!'), 1800); setTimeout(() => toast('Сметана = супер-прыжок. Чпок!'), 3600); }
  AU.play('ui');
}
function startDemo() { resetWorld(true); mode = 'menu'; setHud(false); showScreen('scr-menu'); updateMenuStats(); }
function finishOver() {
  const score = meters + bonus, isRecord = score > DB.best;
  DB.wallet += runCoins; DB.best = Math.max(DB.best, score); DB.runs++; save();
  $('over-cause').textContent = CAUSES[deathCause] || CAUSES.fall;
  $('over-m').textContent = meters; $('over-score').textContent = score;
  $('over-memes').textContent = runMemes; $('over-coins').textContent = '+' + runCoins;
  $('over-record').classList.toggle('hidden', !isRecord);
  if (isRecord) AU.play('record');
  mode = 'over'; setHud(false); showScreen('scr-over');
}
function pauseGame() { if (mode !== 'play') return; mode = 'pause'; showScreen('scr-pause'); AU.play('ui'); }
function resumeGame() { if (mode !== 'pause') return; mode = 'play'; showScreen(null); AU.play('ui'); }
function setHud(on) {
  $('hud').classList.toggle('hidden', !on);
  $('btn-pause').classList.toggle('hidden', !on);
  $('btn-fire').classList.toggle('hidden', !on);
  if (!on) $('hints').classList.add('hidden');
}

/* ---------- UI ---------- */
let currentScreen = 'scr-menu';
function showScreen(id) {
  for (const s of document.querySelectorAll('.screen')) s.classList.add('hidden');
  if (id) { $(id).classList.remove('hidden'); currentScreen = id; }
}
let bannerTimer = null;
function showBanner(txt, cls, ms) {
  const b = $('banner'); b.textContent = txt; b.className = cls || '';
  clearTimeout(bannerTimer); bannerTimer = setTimeout(() => b.classList.add('hidden'), ms);
}
function toast(txt, cls = '') {
  const t = document.createElement('div'); t.className = 'toast ' + cls; t.textContent = txt;
  $('toasts').appendChild(t);
  setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(() => t.remove(), 320); }, 2200);
}
function updateMenuStats() {
  $('menu-best').textContent = DB.best; $('menu-wallet').textContent = DB.wallet;
  $('menu-seal-name').textContent = (SEALS.find(s => s.id === DB.equip.seal) || SEALS[0]).name;
  document.querySelectorAll('.diff-chip').forEach(c => c.classList.toggle('active', c.dataset.d === DB.diff));
}
function setSound(on) {
  AU.ensure(); AU.setOn(on);
  $('ic-snd-on').classList.toggle('hidden', !on);
  $('ic-snd-off').classList.toggle('hidden', on);
}
const coinSvg = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#FFF6E3" stroke="#8A7A66" stroke-width="2"/><path d="M8 10l2-4 2 3 2-3 2 4" fill="none" stroke="#D96C5F" stroke-width="1.6" stroke-linecap="round"/><circle cx="9.5" cy="13" r="1" fill="#4A4440"/><circle cx="14.5" cy="13" r="1" fill="#4A4440"/></svg>';

/* магазин */
let shopTab = 'seals', shopReturn = 'scr-menu', shopPreviews = [];
function shopItems() { return shopTab === 'seals' ? SEALS : shopTab === 'bgs' ? BGS : PLATS; }
function ownedKey() { return shopTab; }
function equipKey() { return shopTab === 'seals' ? 'seal' : shopTab === 'bgs' ? 'bg' : 'plat'; }
function drawPreview(cvs, tab, id) {
  const c = cvs.getContext('2d'); const w = cvs.width = 150, h = cvs.height = 84;
  c.clearRect(0, 0, w, h);
  if (tab === 'seals') { c.drawImage(sealSprite(id)[boil], w / 2 - 42, h / 2 - 36 + Math.sin(T * 2) * 3, 84, 72); }
  else if (tab === 'plats') { c.drawImage(platSprite(id, 'normal')[boil], w / 2 - 48, h / 2 - 20, 96, 40); }
  else {
    const g = c.createLinearGradient(0, 0, 0, h);
    const cols = { notebook: ['#FBF7EE', '#F7F1E2'], beach: ['#FFE9C9', '#FDF6E3'], space: ['#ECEAF7', '#FBF7EE'], mint: ['#EAF4EC', '#FBF7EE'], marsh: ['#FBE9EE', '#FFF9F0'] }[id];
    g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const kinds = BG_DOODLES[id];
    c.globalAlpha = .6;
    c.drawImage(doodleSprite(kinds[0])[boil], 14, 10, 34, 34);
    c.drawImage(doodleSprite(kinds[1])[boil], w - 52, h - 46, 34, 34);
    c.globalAlpha = 1;
    c.strokeStyle = '#8A8178'; c.lineWidth = 2; c.strokeRect(1, 1, w - 2, h - 2);
  }
}
function cardButtonState(btn, item) {
  const owned = DB.owned[ownedKey()].includes(item.id), eq = DB.equip[equipKey()] === item.id;
  btn.className = 'btn' + (eq ? ' equipped' : owned ? ' owned' : '');
  btn.textContent = eq ? 'Надето ✓' : owned ? 'Надеть' : 'Купить';
  btn.disabled = eq;
}
function buildShop() {
  $('shop-wallet').textContent = DB.wallet;
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.t === shopTab));
  const grid = $('shop-grid'); grid.innerHTML = ''; shopPreviews = [];
  shopItems().forEach((item, i) => {
    const card = document.createElement('div'); card.className = 'card'; card.style.animationDelay = (i * .04) + 's';
    const cvs = document.createElement('canvas'); card.appendChild(cvs);
    const nm = document.createElement('div'); nm.className = 'name'; nm.textContent = item.name; card.appendChild(nm);
    const fl = document.createElement('div'); fl.className = 'flavor'; fl.textContent = item.flavor; card.appendChild(fl);
    const pr = document.createElement('div'); pr.className = 'price';
    pr.innerHTML = item.price ? coinSvg + '<span>' + item.price + '</span>' : '<span style="color:var(--ok)">бесплатно</span>';
    card.appendChild(pr);
    const btn = document.createElement('button'); cardButtonState(btn, item); card.appendChild(btn);
    btn.addEventListener('click', () => {
      AU.ensure();
      const key = ownedKey(), ek = equipKey();
      if (DB.owned[key].includes(item.id)) {
        DB.equip[ek] = item.id; save(); AU.play('ui');
        grid.querySelectorAll('.card').forEach((cd, j) => cardButtonState(cd.querySelector('.btn'), shopItems()[j]));
        toast('Надето: ' + item.name, 'good'); updateMenuStats();
      } else if (DB.wallet >= item.price) {
        DB.wallet -= item.price; DB.owned[key].push(item.id); DB.equip[ek] = item.id; save();
        AU.play('buy'); $('shop-wallet').textContent = DB.wallet;
        grid.querySelectorAll('.card').forEach((cd, j) => cardButtonState(cd.querySelector('.btn'), shopItems()[j]));
        toast('Куплено: ' + item.name + '!', 'good'); updateMenuStats();
      } else {
        btn.classList.add('shake'); setTimeout(() => btn.classList.remove('shake'), 400);
        toast('Не хватает мемкоинов… лови мемы!', 'bad'); AU.play('warn');
      }
    });
    grid.appendChild(card);
    shopPreviews.push({ cvs, tab: shopTab, id: item.id });
    drawPreview(cvs, shopTab, item.id);
  });
}
function openShop(from) {
  shopReturn = from;
  $('btn-shop-back').textContent = from === 'scr-over' ? '← К результатам' : '← В меню';
  buildShop(); showScreen('scr-shop'); AU.play('ui');
}
function closeShop() { showScreen(shopReturn); if (shopReturn === 'scr-menu') updateMenuStats(); AU.play('ui'); }
function closeRules() { showScreen('scr-menu'); updateMenuStats(); AU.play('ui'); }

/* правила */
function buildRules() {
  const body = $('rules-body'); body.innerHTML = '';
  const sec = (title, html) => { const h = document.createElement('h3'); h.textContent = title; body.appendChild(h); if (html) { const p = document.createElement('p'); p.innerHTML = html; body.appendChild(p); } };
  const row = (drawFn, text, val) => {
    const r = document.createElement('div'); r.className = 'lg-row';
    const c = document.createElement('canvas'); c.width = 104; c.height = 88;
    const x = c.getContext('2d'); x.scale(2, 2); drawFn(x);
    r.appendChild(c);
    const t = document.createElement('div'); t.className = 't'; t.innerHTML = text; r.appendChild(t);
    if (val) { const v = document.createElement('div'); v.className = 'val'; v.textContent = val; r.appendChild(v); }
    body.appendChild(r);
  };
  sec('Управление', 'Держи <b>левую</b> или <b>правую</b> половину экрана — тюлень летит туда. Кнопка <b>пузыря</b> внизу — стрельба (можно зажать). Тап прямо по врагу — прицельный выстрел. На ПК: ← → / A D, пробел — огонь, P — пауза. Тюлень прыгает сам и проходит сквозь края экрана!');
  sec('Пельмени-платформы');
  const ps = DB.equip.plat;
  row(x => drawPlat(x, ps, 'normal', 0), '<b>Обычный</b> — надёжная классика.');
  row(x => drawPlat(x, ps, 'moving', 0), '<b>Движущийся</b> — едет влево-вправо.');
  row(x => drawPlat(x, ps, 'breaking', 0), '<b>Ломающийся</b> — один прыжок и крошки.');
  row(x => drawPlat(x, ps, 'smetana', 0), '<b>Со сметаной</b> — пружина! Чпок — и в стратосферу.');
  row(x => drawPlat(x, ps, 'fried', 0), '<b>Жареный</b> — хруст! +5 мемкоинов за первый прыжок.');
  row(x => { x.globalAlpha = .4; drawPlat(x, ps, 'normal', 0); }, '<b>Призрачный</b> — то есть, то нет. Следи за миганием.');
  sec('Артефакты');
  row(x => drawProp(x, 0), '<b>Шапка-пропеллер</b> — 3 секунды плавного взлёта.');
  row(x => { x.save(); x.scale(.8, .8); drawJet(x, 0); x.restore(); }, '<b>Реактивный ранец</b> — 2 секунды бешеной тяги!');
  sec('Мемы — валюта магазина', 'Лови головой тюленя. Быстрая серия — <b>комбо</b>: +5 за каждое звено цепи!');
  for (const m of MEMES) row(x => drawMeme(x, m.id, 0), '<b>' + m.name + '</b>', '+' + m.value);
  sec('Угрозы', 'Падение вниз, касание врага — конец. Прыжок <b>сверху</b> на Годзиллу или НЛО — плющит их!');
  row(x => { x.save(); x.scale(.42, .42); drawGodzilla(x, 0); x.restore(); }, '<b>Годзилла</b> — марширует поперёк. 3 пузыря или стомп.', '+500');
  row(x => { x.save(); x.scale(.5, .5); drawUfo(x, 0); x.restore(); }, '<b>НЛО</b> — луч тянет вверх и похищает. 2 пузыря.', '+300');
  row(x => { x.save(); x.scale(.5, .5); drawHole(x, 0); x.restore(); }, '<b>Чёрная дыра</b> — засасывает даже пузыри. 4 попадания.', '+400');
  row(x => { x.save(); x.scale(.6, .6); drawFork(x, 0); x.restore(); }, '<b>Вилка</b> — кухонная ловушка. 1 пузырь.', '+100');
  row(x => drawMeteor(x, 0), '<b>Метеор-пельмень</b> — сыплется в шторм. 1 пузырь.', '+25');
  sec('Пельменный шторм', 'Периодически экран <b>краснеет</b> и сверху сыплются жареные метеоры. Продержись 8 секунд — получишь <b>+200</b>. Сложность растёт с высотой: платформы реже, враги чаще.');
  sec('Магазин', 'Мемкоины копятся между забегами. Покупай <b>скины тюленя</b>, <b>фоны</b> и <b>виды пельменей</b> — всё применяется сразу. Прогресс сохраняется в этом браузере.');
}

/* привязки UI */
$('btn-play').addEventListener('click', () => { AU.ensure(); startRun(); });
$('btn-again').addEventListener('click', () => { AU.ensure(); startRun(); });
$('btn-restart').addEventListener('click', () => { AU.ensure(); startRun(); });
$('btn-resume').addEventListener('click', resumeGame);
$('btn-pause').addEventListener('click', pauseGame);
$('btn-pause-menu').addEventListener('click', startDemo);
$('btn-over-menu').addEventListener('click', startDemo);
$('btn-shop').addEventListener('click', () => openShop('scr-menu'));
$('btn-over-shop').addEventListener('click', () => openShop('scr-over'));
$('btn-shop-close').addEventListener('click', () => { showScreen(shopReturn); if (shopReturn === 'scr-menu') updateMenuStats(); AU.play('ui'); });
$('btn-rules').addEventListener('click', () => { buildRules(); showScreen('scr-rules'); AU.play('ui'); });
$('btn-rules-close').addEventListener('click', () => { showScreen('scr-menu'); AU.play('ui'); });
$('btn-sound').addEventListener('click', () => setSound(!DB.sound));
document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => { shopTab = t.dataset.t; buildShop(); AU.play('ui'); }));
document.querySelectorAll('.diff-chip').forEach(c => c.addEventListener('click', () => { DB.diff = c.dataset.d; save(); updateMenuStats(); AU.play('ui'); }));

/* ---------- HUD и превью ---------- */
let lastHudM = -1, lastHudS = -1, lastHudC = -1, lastBoil = -1;
function uiTick() {
  if (mode === 'play' || mode === 'pause' || mode === 'dying') {
    const s = meters + bonus, c = DB.wallet + runCoins;
    if (meters !== lastHudM) { $('hud-m').textContent = meters + ' м'; lastHudM = meters; }
    if (s !== lastHudS) { $('hud-score').textContent = 'очки: ' + s; lastHudS = s; }
    if (c !== lastHudC) { $('hud-coins-n').textContent = c; lastHudC = c; }
  }
  if (hintsT > 0) { hintsT -= 1 / 60; if (hintsT <= 0) $('hints').classList.add('hidden'); }
  if (boil !== lastBoil) {
    lastBoil = boil;
    if (!$('scr-shop').classList.contains('hidden')) for (const p of shopPreviews) drawPreview(p.cvs, p.tab, p.id);
    if (!$('scr-menu').classList.contains('hidden')) {
      const c = $('menu-seal'), x = c.getContext('2d');
      x.clearRect(0, 0, c.width, c.height);
      x.drawImage(sealSprite(DB.equip.seal)[boil], 33, 12 + Math.sin(T * 2.2) * 5, 84, 72);
      x.save(); x.globalAlpha = .1; x.fillStyle = '#4A4440';
      x.beginPath(); x.ellipse(75, 100, 34, 6, 0, 0, TAU); x.fill(); x.restore();
      x.drawImage(platSprite(DB.equip.plat, 'normal')[boil], 27, 92, 96, 40);
    }
  }
}

/* ---------- главный цикл ---------- */
let last = 0;
function loop(ts) {
  requestAnimationFrame(loop);
  const now = ts / 1000;
  let dt = Math.min(.033, last ? now - last : .016); last = now;
  boil = Math.floor(now * 7) % 3;
  if (mode === 'play' || mode === 'menu' || mode === 'dying') step(dt * (mode === 'dying' ? .5 : 1));
  else T += dt;
  render(); uiTick();
}

/* ---------- запуск ---------- */
fit();
setSound(DB.sound);
if (!DB.owned.seals.includes(DB.equip.seal)) DB.equip.seal = 'classic';
if (!DB.owned.bgs.includes(DB.equip.bg)) DB.equip.bg = 'notebook';
if (!DB.owned.plats.includes(DB.equip.plat)) DB.equip.plat = 'pelmen';
startDemo();
requestAnimationFrame(loop);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => Sprites.clear());
window.addEventListener('pagehide', save);
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('./sw.js').catch(() => {});

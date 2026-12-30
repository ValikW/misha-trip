// Телефон: та же дорога, что на открытке. Линия идёт поперёк экрана, на ней стоят дома и звери, у края поворачивает вниз и возвращается.
// Миша едет боком по ярусам, его ведёт палец. На компьютере файл ничего не делает, там работает ride.js.
{
const narrow = matchMedia('(max-width:759px)'), TALL = narrow.matches; // экран повернули или окно сузили: открываем другую версию на том же месте пути
narrow.addEventListener('change', () => { try { sessionStorage.setItem('misha-at', MISHA.at()); } catch { } location.reload(); }); document.documentElement.classList.toggle('tall', TALL); window.COL = null;
if (TALL) {
const $ = id => document.getElementById(id), col = $('col'), EDGE = 17, R = 30, EYE = .56; // линия у края экрана, радиус поворота, высота Миши на экране
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), svg = (tag, at, ...kids) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in at) e.setAttribute(k, at[k]); e.append(...kids); return e; };
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- ярусы: цвет, что стоит на дороге под ним (рисунок, место по ширине, высота, развернуть), на чём едет ----------
const BAND = {
  0: ['#bcc8ff', [['basil', .745, 124]]],
  1: ['#ffd23e', [['kremlin', .24, 96], ['spruce', .5, 84], ['spruce', .62, 62], ['tentD', .8, 46]]],
  14: ['#a5e6b4', [['spruce', .22, 78], ['kul', .56, 118], ['spruce', .85, 60]]],
  21: ['#cdbcff', [['hay', .2, 52], ['horse', .46, 84, 1], ['izba', .77, 78]], 'car'],
  30: ['#ffd23e', [['combine', .32, 96], ['poles', .74, 74]], 'car'],
  32: ['#8fdde4', [['baiterek', .3, 146], ['skyline', .7, 92]]],
  40: ['#ff9a6b', [['yurt', .3, 62], ['poles', .72, 80]]],
  48: ['#ffe39a', [['camel', .28, 78, 1], ['yurt', .56, 66], ['camel', .82, 58, 1]]],
  54: ['#86cff5', [['banya', .3, 92], ['boat', .74, 52]]],
  55: ['#ffd23e', [['camel', .3, 84], ['hay', .7, 48]]],
  59: ['#ffc4d4', [['puppies', .3, 58], ['peaks', .7, 112]]],
  62: ['#a5e6b4', [['peaks', .34, 124], ['poplar', .7, 96], ['poplar', .8, 74]]],
  72: ['#f0c27e', [['wind', .3, 74], ['lantern', .58, 78], ['gate', .8, 74]]],
  79: ['#d5e2fa', [['peaks', .3, 120], ['spruce', .56, 58], ['peaks', .8, 96]], 'train'],
  81: ['#c5e67f', [['pagoda', .24, 132], ['panda', .52, 82], ['bamboo', .8, 108]]],
  88: ['#ff9a6b', [['tunnel', .3, 96], ['karst', .72, 118]]],
  91: ['#8fdde4', [['bamboo', .22, 104], ['karst', .62, 128]]],
  96: ['#cdbcff', [['pagoda', .3, 112], ['gate', .7, 82]]],
  99: ['#dce1e8', [['arch', .27, 104], ['terraces', .7, 82]]],
  100: ['#ffd23e', [['palm', .2, 118], ['stilt', .5, 84], ['rooster', .8, 46]]],
  102: ['#8fdc9d', [['buffalo', .3, 70], ['palm', .6, 122], ['palm', .78, 88]]],
  103: ['#ffb58a', [['stilt', .3, 86], ['palm', .7, 120]], 'car'],
  104: ['#a5e6b4', [['karst', .3, 116], ['bamboo', .58, 92], ['palm', .8, 108]]],
  end: ['#ffd0a6', [['palm', .86, 128]]],
};
const deep = h => `rgb(${[1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * .93))})`; // холмы за дорогой чуть темнее неба

// ---------- страница: у каждой остановки свой ярус, остальные ролики и кружочки с этого участка листаются вбок ----------
const film = clip => { const v = make('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none', poster: `media/${clip}.jpg` }); v.dataset.src = `media/${clip}.mp4`; v.setAttribute('aria-hidden', 'true'); return v; };
const voices = [], hush = v => { v.muted = v.loop = true; v.parentNode.classList.remove('loud'); };
const voice = (cls, clip, sec, what) => { // круглый кадр, в нём его голос
  const b = make('button', cls), v = film(clip); b.setAttribute('aria-label', `Послушать, ${what}, ${sec} секунд`); b.append(v, make('span', '', cls === 'bead' ? `${sec} с` : `Послушать, ${sec} с`)); voices.push(v);
  b.addEventListener('click', () => { const on = v.muted; voices.forEach(r => r.muted || hush(r)); if (on) { b.classList.add('loud'); v.muted = v.loop = false; v.currentTime = 0; } v.play().catch(() => { }); }); v.addEventListener('ended', () => { hush(v); v.play().catch(() => { }); }); return b; };
const reel = (url, cls, text) => { const a = make('a', cls, text); a.href = url; a.target = '_blank'; a.rel = 'noopener'; return a; };
const first = $('first'), last = $('last'), offer = make('div', 'offer'); first.append($('now'), $('phrase'), $('hero').querySelector('p')); offer.append(...$('hook').children); last.append(...$('end').children);
const own = new Set(HALTS.map(h => h.day)), more = [...BOARDS.filter(b => !own.has(b.day)), ...ROUNDS].sort((a, b) => a.s - b.s), secs = [{ el: first, s: 0, day: 0 }];
HALTS.forEach((h, i) => {
  const el = make('section', `stop ${h.sec ? 'think' : 'see'}`), body = make('div', 'body'), to = HALTS[i + 1]?.s ?? 1e9, from = i ? h.s : -1, rest = more.filter(q => q.s >= from && q.s < to);
  if (!i) body.append(offer); body.append(make('p', 'day', `День ${h.day}, ${h.where}`), make('h2', '', h.text));
  if (h.sec) body.append(voice('talk', h.clip, h.sec, `день ${h.day}`)); else { const f = reel(h.url, 'frame'); f.setAttribute('aria-label', `Смотреть ролик, день ${h.day}`); f.append(film(h.clip)); body.append(f); }
  if (h.fact) body.append(make('p', 'fact', h.fact)); body.append(reel(h.url, 'go', h.likes ? `Смотреть ролик, ${h.likes}` : 'Смотреть ролик')); el.append(body);
  if (rest.length) { const strip = make('div', 'strip'); strip.tabIndex = 0; strip.setAttribute('role', 'group'); strip.setAttribute('aria-label', 'Ещё ролики с этого участка'); el.append(strip);
    for (const q of rest) { const c = q.post ? make('div', 'bit') : reel(q.url, 'bit'); if (q.post) c.append(voice('bead', q.clip, q.sec, `кружочек, ${q.date}`), make('b', '', q.date), make('p', '', q.text)); else { const f = make('div', 'pic'); f.append(film(q.clip)); c.append(f, make('b', '', `День ${q.day}`), make('p', '', q.text)); } strip.append(c); } }
  if (h.day === 55) { const ask = make('div', 'body offer'); ask.append(...[...offer.children].filter(e => e.tagName !== 'IMG').map(e => e.cloneNode(true))); el.append(ask); }
  secs.push({ el, s: h.s, day: h.day }); last.before(el);
});
secs.push({ el: last, s: NOW, day: 'end' }); secs.forEach((q, i) => { q.side = i % 2 ? 1 : -1; [q.color, q.row, q.by] = BAND[q.day] || BAND[1]; q.el.style.setProperty('--d', q.color); q.el.classList.add(q.side > 0 ? 'r' : 'l'); }); // side – у какого края линия спускается
const seen = new IntersectionObserver(es => { for (const e of es) { const v = e.target; if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; if (!calm) v.play().catch(() => { }); } else { v.pause(); if (!v.muted) hush(v); } } }, { rootMargin: '120px 0px' }); for (const v of col.querySelectorAll('video')) seen.observe(v);

// ---------- линия ----------
let W = 0, H = 0, A = [], M = [], now = -1, WORD = 0; // A: высота страницы и место пути, M: высота страницы и длина пройденной линии
const along = (T, from, to, v) => { let i = 0; while (i < T.length - 2 && T[i + 1][from] < v) i++; const a = T[i], b = T[i + 1]; return lerp(a[to], b[to], clamp((v - a[from]) / (b[from] - a[from] || 1))); };
const ruler = make('div', 'ruler'); document.body.append(ruler); // высота экрана вместе с адресной строкой: когда та прячется, дорогу не перестраиваем
const wild = i => { const v = Math.sin(i * 12.99) * 43758.5; return v - Math.floor(v); };
const drawing = (name, cx, base, h, flip, fill) => { const p = DRAW[name]().p, xs = p.map(q => q[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), y1 = Math.max(...p.map(q => q[1])), z = Math.min(h / y1, W * .46 / (x1 - x0)), k = flip ? -z : z; return svg('path', { d: 'M' + p.map(q => `${(cx + (q[0] - (x0 + x1) / 2) * k).toFixed(1)} ${(base - q[1] * z).toFixed(1)}`).join('L'), fill: fill || 'none', class: 'art' }); };
const pathOf = q => { // точки линии внутри яруса через каждые 6 px, с длиной от начала дороги
  const p = [], x = v => q.side > 0 ? W - v : v, add = (a, b) => { const l = p[p.length - 1]; if (!l) return p.push([a, b, 0]); const n = Math.max(1, Math.round(Math.hypot(a - l[0], b - l[1]) / 6)); for (let i = 1; i <= n; i++) p.push([lerp(l[0], a, i / n), lerp(l[1], b, i / n), 0]); };
  const arc = (cx, cy, a0, a1) => { for (let i = 0; i <= 8; i++) { const a = lerp(a0, a1, i / 8) * Math.PI / 180; add(x(cx + R * Math.cos(a)), cy + R * Math.sin(a)); } }, base = q.h - 3;
  if (q.day === 0) { add(WORD, base); add(W - EDGE - R, base); } else { arc(EDGE + R, R - 3, 270, 180); arc(EDGE + R, base - R, 180, 90); add(x(q.day === 'end' ? W * .52 : W - EDGE - R), base); }
  return p;
};
const ink = (q, upto) => { // рисуем до места, где Миша: сплошная, пунктир у попутки, шпалы у поезда
  let d = '', ties = '', on = false; const p = q.p; for (let i = 0; i < p.length; i++) {
    const [x, y, l] = p[i]; if (l > upto) { const a = p[i - 1]; if (a && on) { const t = (upto - a[2]) / (l - a[2]); d += `L${lerp(a[0], x, t).toFixed(1)} ${lerp(a[1], y, t).toFixed(1)}`; } break; }
    if (q.by === 'car' && y > q.h - 6 && Math.floor(i / 2) % 2) { on = false; continue; } d += `${on ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; on = true;
    if (q.by === 'train' && y > q.h - 6 && i % 2) ties += `M${x.toFixed(1)} ${y - 7}V${y + 7}`;
  } q.ink.setAttribute('d', d || 'M0 0'); q.ties?.setAttribute('d', ties || 'M0 0'); };
const build = () => {
  W = col.clientWidth; H = ruler.offsetHeight; A = []; M = []; now = -1; let len = 0; for (const q of secs) { q.top = q.el.offsetTop; q.h = q.el.offsetHeight; } const z = (W < 350 ? 6 : 6.8), a = Math.min(150, H * .2), b = Math.min(190, H * .25); WORD = 14 + 24.6 * z;
  secs.forEach((q, i) => {
    q.svg?.remove(); const g = q.svg = svg('svg', { width: W, height: q.h, viewBox: `0 0 ${W} ${q.h}`, 'aria-hidden': 'true' }), base = q.h - 3, y = q.top + base;
    let hill = `M0 ${base}V${base - 34 - wild(i) * 46}`; for (let k = 1; k <= 3; k++) { const x = W * k / 3, h = 30 + wild(i * 7 + k) * 62; hill += `C${x - W / 5} ${base - h - 26} ${x - W / 8} ${base - h - 12} ${x} ${base - h}`; } g.append(svg('path', { d: hill + `V${base}Z`, fill: deep(q.color) }));
    if (q.day === 'end') g.append(svg('circle', { cx: W * .52, cy: base - 74, r: 62, fill: '#ff7a4a' }), svg('path', { d: `M0 ${base}V${base - 34}C${W * .2} ${base - 52} ${W * .5} ${base - 56} ${W} ${base - 50}V${base}Z`, fill: '#5c9df5' }));
    for (const [name, at, h, flip] of q.row) g.append(drawing(name, W * at, base, h * (H < 700 ? .95 : 1.22), (flip || 0) ^ (name === 'combine' || name === 'horse' || name === 'camel' ? q.side > 0 : 0), PAINT[name] || { wind: 'none', poles: 'none', palm: 'none', buffalo: '#a9a4b3' }[name] || '#fffdf4'));
    q.p = pathOf(q); q.p.forEach((c, k) => { if (k) len += Math.hypot(c[0] - q.p[k - 1][0], c[1] - q.p[k - 1][1]); c[2] = len; }); const at0 = q.p[0][2], turn = q.p.findIndex(c => c[1] > base - .5)
    if (q.day === 0) { g.append(svg('path', { d: 'M' + DRAW.edu().p.map(c => `${14 + c[0] * z} ${base - c[1] * z}`).join('L'), class: performance.now() < 4000 ? 'ink word' : 'ink', pathLength: 1 })); M.push([H * EYE, at0 + 24]); M.push([y + b, len]); }
    else if (q.day === 'end') { M.push([y - a, q.p[turn][2]]); M.push([y + 30, len]); } else { M.push([y - a, q.p[turn][2]]); M.push([y + b, len]); }
    g.append(svg('path', { d: 'M' + q.p.map(c => `${c[0].toFixed(1)} ${c[1].toFixed(1)}`).join('L') + (q.day === 'end' ? `M${W * .52} ${base}H${q.side > 0 ? 0 : W}` : ''), class: 'ink guide' })); q.ties = q.by === 'train' ? svg('path', { class: 'ink ties' }) : null; q.ink = svg('path', { class: 'ink' }); g.append(q.ink, ...(q.ties ? [q.ties] : [])); q.el.prepend(g);
    A.push([q.day === 0 ? H * EYE : q.day === 'end' ? y + 30 : q.top + Math.min(q.h * .35, H * .5), q.s]);
  });
  for (let i = 1; i < M.length; i++) M[i][0] = Math.max(M[i][0], M[i - 1][0] + 1); A[A.length - 2][1] = NOW - 1; // последняя остановка и конец линии – одно место
};
// шрифт или картинка догрузились, блоки сдвинулись – дорогу надо разметить заново, иначе Миша съедет с линии
let soon = 0; const stale = () => col.clientWidth !== W || secs.some(q => q.el.offsetTop !== q.top || q.el.offsetHeight !== q.h), watch = new ResizeObserver(() => { cancelAnimationFrame(soon); soon = requestAnimationFrame(() => stale() && build()); }); for (const q of secs) watch.observe(q.el);
// шапка уходит, когда листают вниз, и возвращается, когда листают вверх
const root = document.documentElement.classList, onRoad = () => root.toggle('road', scrollY < last.offsetTop - 130); onRoad(); // у конца дороги остановки отпускают: дальше игра и открытка
addEventListener('click', e => e.target.closest?.('a[href^="#"]') && root.remove('road'), true);
let was = 0; addEventListener('scroll', () => { const y = scrollY; onRoad(); if (Math.abs(y - was) < 8) return; root.toggle('down', y > was && y > 120); was = y; }, { passive: true });

const paint = (g, t) => {
  const eye = scrollY + H * EYE, l = along(M, 0, 1, eye), s = along(A, 0, 1, eye); g.clearRect(0, 0, W, innerHeight + 200); let i = secs.length - 1; while (i && secs[i].p[0][2] > l) i--; const q = secs[i];
  if (q.el.offsetTop !== q.top) build(); // подстраховка, если сдвиг проскочил мимо наблюдателя
  if (i !== now) { secs.forEach((c, j) => { if (j < i && (now < 0 || j >= now)) ink(c, 1e9); if (j > i && (now < 0 || j <= now)) ink(c, -1); }); now = i; } ink(q, l);
  let k = 1; while (k < q.p.length - 1 && q.p[k][2] < l) k++; const p0 = q.p[k - 1], p1 = q.p[k], f = clamp((l - p0[2]) / (p1[2] - p0[2] || 1)), x = lerp(p0[0], p1[0], f), y = q.top + lerp(p0[1], p1[1], f) - scrollY, dx = p1[0] - p0[0], dy = p1[1] - p0[1];
  if (y > -160 && y < innerHeight + 160) { g.save(); g.translate(x, y - 2); MISHA.on(g, () => {
    const flat = Math.abs(dx) > Math.abs(dy) * .9, way = Math.sign(dx) || 1; if (!flat) { g.scale(17, -17); return MISHA.front(l / 9, '#15121c', 0); }
    if (q.by && p1[1] > q.h - 6) { g.scale(way * 21, -21); return q.by === 'train' ? MISHA.rail('#15121c') : MISHA.van('#15121c'); } g.rotate(Math.atan2(dy * way, Math.abs(dx))); g.scale(25 * way, -25); MISHA.rider(-l / 15, '#15121c'); }); g.restore(); }
  if (!calm && SNOW.some(z => s > z[0] && s < z[1])) { g.fillStyle = '#fff'; g.beginPath(); for (let n = 0; n < 46; n++) { const px = (n * 73.7 + Math.sin(t / 900 + n) * 14) % W, py = ((n * 131.3 + t * .06 * (1 + n % 3 * .4) - scrollY * .3) % innerHeight + innerHeight) % innerHeight; g.moveTo(px + 2.4, py); g.arc(px, py, 1.6 + n % 3 * .7, 0, 7); } g.fill(); }
};
window.COL = { build: () => { if (stale() || ruler.offsetHeight !== H) build(); }, rebuild: build, paint, toS: y => along(A, 0, 1, y + H * EYE), toY: s => Math.max(0, along(A, 1, 0, s) - H * EYE), get end() { return col.offsetHeight; } };
}
}

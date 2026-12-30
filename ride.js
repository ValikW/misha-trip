{
const $ = id => document.getElementById(id), cv = $('c'); let g = cv.getContext('2d');
const TOTAL = STOPS[STOPS.length - 1].s + 12, RAD = Math.PI / 180, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t)), css = c => `rgb(${c.map(Math.round)})`;
const zone = (list, s, soft = 10) => list.reduce((m, [a, b, k = 1]) => Math.max(m, k * smooth(a - soft, a + soft, s) * (1 - smooth(b - soft, b + soft, s))), 0);
const modeAt = s => (RIDES.find(r => s >= r[0] && s < r[1]) || [])[2] || 'bike';

// ---------- две формы одной дороги: ровная для езды и настоящая для карты ----------
const flat = (lat, lon) => [(lon - 75) * .788 * 14, (lat - 35) * 14], P0 = STOPS.map(c => flat(c.lat, c.lon));
const TAB = []; // [x, y, высота, x карты, y карты]
for (let s = 0, j = 0, x = 0, y = 0; s <= TOTAL; s++) {
  while (j < STOPS.length - 2 && STOPS[j + 1].s < s) j++;
  const a = STOPS[j], b = STOPS[j + 1], t = clamp((s - a.s) / (b.s - a.s)), d = .16 * Math.sin(s * .011), u = t * t, v = u * t, rail = i => STOPS[i] && STOPS[i].name === 'Хоргос', p = [rail(j - 1) ? P0[j] : P0[j - 1] || P0[j], P0[j], P0[j + 1], rail(j + 1) ? P0[j + 1] : P0[j + 2] || P0[j + 1]]; // у рельсов дорога не закругляется
  const train = modeAt(s) === 'train' || a.name === 'Хоргос', m = [0, 1].map(k => train ? lerp(p[1][k], p[2][k], t) : lerp(p[1][k], p[2][k], t) + .22 * ((p[2][k] - p[0][k]) * (v - 2 * u + t) + (p[3][k] - p[1][k]) * (v - u)));
  TAB.push([x, y, .15 * Math.sqrt(lerp(a.el, b.el, smooth(0, 1, t))) + .4 * Math.sin(s * .11) * smooth(0, 30, s) + zone([[1246, 1440], [1450, 1640]], s, 20) * .9 * Math.sin(s * .075), ...m]); x += Math.cos(d); y += Math.sin(d);
}
const at = s => { const c = clamp(s, 0, TOTAL), i = Math.min(TOTAL - 1, Math.floor(c)), t = c - i, a = TAB[i], b = TAB[i + 1], o = s - c, d = .16 * Math.sin(c * .011);
  return { x: lerp(a[0], b[0], t) + o * Math.cos(d), y: lerp(a[1], b[1], t) + o * Math.sin(d), d, z: lerp(a[2], b[2], t), mx: lerp(a[3], b[3], t) + o * .2, my: lerp(a[4], b[4], t) }; };
const dayAt = s => { const b = BOARDS.find(b => s > b.s - 4 && s < b.s + 12); if (b) return b.day; let i = 0; while (i < DAYS.length - 2 && DAYS[i + 1][0] < s) i++; const [p, q] = [DAYS[i], DAYS[i + 1]]; return Math.min(TODAY, Math.floor(lerp(p[1], q[1], clamp((s - p[0]) / (q[0] - p[0]))) + 1e-6)); };
const place = s => { let i = 0; while (i < STOPS.length - 2 && STOPS[i + 1].s < s) i++; const a = STOPS[i], b = STOPS[i + 1]; return modeAt(s) === 'train' ? 'Поезд Хоргос – Чэнду' : s - a.s < (STAY[a.name] || 14) ? a.name : b.s - s < 12 ? b.name : `${a.name} – ${b.name}`; };

// ---------- одна линия: все точки подряд ----------
const V = [], FAR = [], FRAMES = [], SOLID = []; // точка: [вдоль, вверх, вбок, нужна дорога до, уже нарисовано, даль]
let road = 0; const seen = new Set();
for (const [x, y] of DRAW.edu().p) V.push([x - 27, y, 0, 0, 0]);
for (let s = -2; s <= 0; s++) V.push([s, 0, 0, 0, 0]);
const WORD_END = V.length;
const dash = s => { const k = modeAt(s + .5); return k === 'car' && Math.floor(s / 2) % 2 ? 1 : 0; };
const roadTo = t => { t = Math.round(t); while (road !== t) { const a = road; road += Math.sign(t - road); const k = Math.min(a, road), dup = seen.has(k) || dash(k); seen.add(k); V.push([road, 0, 0, road, dup ? 1 : 0]); } };
for (const [name, s0, d, k, note] of [...PLACES].sort((a, b) => a[1] - b[1])) {
  const pic = DRAW[name](), p = pic.p, w = Math.max(...p.map(q => q[0])) * k, far = d > 40, end = s0 + w;
  roadTo(s0); const n = far ? 30 : 8, side = far ? 9 : .3;
  const path = back => { for (let i = 1; i <= n; i++) { const t = i / n, q = back ? 1 - t : t; V.push([(back ? s0 + w : s0) + Math.sin(q * Math.PI * (far ? 3 : 1)) * side * (1 - q * .6), 0, d * q, far ? s0 + w * (back ? 1 : 0) : end, 0, far]); } };
  path(false); const i0 = V.length;
  if (name !== 'combine') for (const [x, y] of p) V.push([s0 + x * k, y * k, d, far ? s0 + x * k : end, 0, far]);
  if (far) FAR.push([i0, V.length]); else if (PAINT[name]) SOLID.push([name, i0, V.length, d, s0, w, name === 'hay' ? [] : pic.b, k]);
  if (name === 'board') FRAMES.push({ ...BOARDS[note], w: 11.5, low: 4.8, top: 12.4, px: 460, py: 304 });
  if (name === 'ring') FRAMES.push({ ...ROUNDS[note], w: 6, low: 4.4, top: 10.4, px: 240, py: 240, round: true });
  path(true); road = Math.min(TOTAL, Math.round(s0 + w)); V.push([road, 0, 0, road, 1]); roadTo(s0);
}
roadTo(TOTAL);
SOLID.sort((a, b) => b[3] - a[3]);
if (COL) FRAMES.length = 0; // на телефоне щиты и кружочки стоят в column.js
const N = V.length, BX = new Float32Array(N), BY = new Float32Array(N), BZ = new Float32Array(N), MX = new Float32Array(N), MY = new Float32Array(N), LX = new Float32Array(N), LY = new Float32Array(N);
V.forEach((v, i) => { const b = at(v[0]); BX[i] = b.x; BY[i] = b.y; BZ[i] = b.z; MX[i] = b.mx; MY[i] = b.my; LX[i] = -Math.sin(b.d); LY[i] = Math.cos(b.d); });

// ---------- карта мира ----------
const shape = a => { // берег по точкам, чуть сглаженный
  const q = [], out = []; for (let i = 0; i < a.length; i += 2) q.push(flat(a[i + 1], a[i])); const n = q.length;
  for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map(k => q[(i + k + n) % n]); for (let k = 0; k < 3; k++) { const t = k / 3, u = t * t, v = u * t; out.push([0, 1].map(j => lerp(b[j], c[j], t) + .22 * ((c[j] - a[j]) * (v - 2 * u + t) + (d[j] - b[j]) * (v - u)))); } }
  out.push(out[0]); return out;
};
const LAND = LAND_SHAPES.map(shape), LAKES = WATER_SHAPES.map(shape), WB = [...flat(-62, -169), ...flat(84, 191)];
const ART = DOODLES.map(([name, lon, lat, h]) => { const p = DRAW[name]().p, k = h * 14 / Math.max(...p.map(q => q[1])), half = name === 'compass' ? 0 : Math.max(...p.map(q => q[0])) / 2, [x, y] = flat(lat, lon); return p.map(q => [x + (q[0] - half) * k, y + q[1] * k]); });

// ---------- солнце там, где он ----------
const sunAlt = () => {
  if (location.hash === '#den') return 42; if (location.hash === '#noch') return -30;
  const n = Date.now() / 864e5 - 10957.5, L = (280.46 + .9856474 * n) * RAD, m = (357.528 + .9856003 * n) * RAD, l = L + (1.915 * Math.sin(m) + .02 * Math.sin(2 * m)) * RAD, e = 23.439 * RAD;
  const dec = Math.asin(Math.sin(e) * Math.sin(l)), ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), H = ((280.46062 + 360.98564737 * n + HERE.lon) % 360) * RAD - ra, la = HERE.lat * RAD;
  return Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(H)) / RAD;
};
const snap = n => n > .25 && n < .75 ? (n < .5 ? .25 : .75) : n;

// ---------- состояние ----------
let W, H, ZOOM, sc, f, PXU, cur = 0, m = 0, mapOn = false, far = 1, farGoal = 1, hold = 0, grow = 0, auto = null, rest = 0, halt = null, pop = 0, popped = 0, alt = 40, real = 0, night = 0, intro = calm ? 1 : 0, last = 0, born = 0, cam;
const root = document.documentElement.style, was = {};
const paint = (k, v) => { if (was[k] !== v) root.setProperty(k, was[k] = v); }, say = (id, v) => { if (was[id] !== v) $(id).textContent = was[id] = v; };
const status = () => {
  alt = sunAlt(); real = clamp((3 - alt) / 9); let t = ''; try { t = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', timeZone: TZ }); } catch { }
  say('clock', `У Миши ${t}`); say('where', HERE.name);
  const p = AHEAD[1], h = Math.sin((p.lat - HERE.lat) * RAD / 2) ** 2 + Math.cos(p.lat * RAD) * Math.cos(HERE.lat * RAD) * Math.sin((p.lon - HERE.lon) * RAD / 2) ** 2, km = Math.round(12742 * Math.asin(Math.sqrt(h)) / 10) * 10;
  say('endP', `Это ${TODAY}-й день. ${real > .5 ? 'У Миши ночь, он в Дьенбьенфу.' : 'Миша в Дьенбьенфу.'} Впереди Лаос, потом Таиланд: до Паттайи по прямой ${km} км. Проедет ещё, и сайт станет длиннее.`);
};
// масштаб карты рядом с Мишей: в кадр входит кусок пути вокруг него, где города стоят тесно, там ближе
const zoomTable = () => {
  const raw = [], n = Math.ceil(NOW / 10), half = 110; for (let i = 0; i <= n; i++) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let s = i * 10 - half; s <= i * 10 + half; s += 10) { const b = at(clamp(s, 0, NOW)); x0 = Math.min(x0, b.mx); x1 = Math.max(x1, b.mx); y0 = Math.min(y0, b.my); y1 = Math.max(y1, b.my); } raw.push(Math.log(clamp(Math.min(W * .8 / (x1 - x0 + 1), H * .42 / (y1 - y0 + 1)), .8, 9))); }
  return raw.map((_, i) => { let a = 0, k = 0; for (let j = Math.max(0, i - 9); j <= Math.min(n, i + 9); j++) { a += raw[j]; k++; } return a / k; });
};
const zoomAt = s => { const i = clamp(s / 10, 0, ZOOM.length - 1.001), k = Math.floor(i); return Math.exp(lerp(ZOOM[k], ZOOM[k + 1], i - k)); };
const size = () => {
  W = innerWidth; H = innerHeight; const r = Math.min(2, devicePixelRatio || 1); cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0);
  ZOOM = zoomTable(); sc = clamp(Math.min(W / (W < 760 ? 10.7 : 25), H / 17.5), 22, 62); f = sc * 22; PXU = W < 760 ? 13 : 15; if (COL) COL.build(); else $('road').style.height = H + NOW * PXU + 'px';
};
const zoomTo = v => { farGoal = v; hold = 0; $('globe').textContent = v ? 'Ближе' : 'Весь мир'; };
const setMap = v => { take(); mapOn = v; document.documentElement.classList.toggle('mapped', v); if (v) { zoomTo(1); hold = calm ? 0 : 2.6; if (m === 0) { far = 1; grow = calm ? 1 : 0; } } $('up').setAttribute('aria-pressed', v); $('side').setAttribute('aria-pressed', !v); };
const toY = s => COL ? COL.toY(s) : s * PXU, toS = y => COL ? COL.toS(y) : y / PXU, page = () => COL ? COL.end : NOW * PXU + H; // место на странице и место на линии
const take = () => { if (auto !== null) { scrollTo(0, toY(cur)); auto = null; } }; // дальше Мишу по карте везёт сам посетитель
const goTo = s => { setMap(false); scrollTo({ top: toY(s), behavior: 'auto' }); };

// ---------- камера ----------
const peekD = () => COL ? clamp(H * .26, 140, 216) : Math.min(260, H * .26); // кружок с роликом на остановке
const look = () => {
  const hero = 1 - smooth(1, 22, cur), e = smooth(0, 1, m), w = smooth(.12, .8, e), b = at(cur), h = at(-11.5), k = Math.min(sc, W * .92 / 30), s0 = lerp(sc, k, hero);
  const fit = (b, x, y) => Math.min((W - x) / (b[2] - b[0]), (H - y) / (b[3] - b[1])), near = zoomAt(cur), wide = W < 760 ? fit(WB, 8, 300) : fit(WB, 40, 170);
  const ms = Math.exp(lerp(Math.log(near), Math.log(wide), smooth(0, 1, far))), qw = clamp((1 / ms - 1 / near) / (1 / wide - 1 / near)), mid = i => lerp(i ? b.my : b.mx, (WB[i] + WB[i + 2]) / 2, qw), s = Math.exp(lerp(Math.log(s0), Math.log(ms), e)), q = clamp((1 / s - 1 / s0) / (1 / ms - 1 / s0));
  const th = lerp(b.d, 0, e), p = lerp(5, 90, e) * RAD, bx = lerp(lerp(b.x, h.x, hero), b.mx, w), by = lerp(lerp(b.y, h.y, hero), b.my, w);
  cam = { s, e, w, hero, D: f / s, x: lerp(bx, mid(0), q), y: lerp(by, mid(1), q), z: lerp(b.z, 0, q), c: Math.cos(th), n: Math.sin(th), cp: Math.cos(p), sp: Math.sin(p),
    sx: lerp(lerp(W * (W < 760 ? .36 : .33), W / 2, hero), W / 2, e), sy: lerp(H * lerp(W < 760 ? .7 : .74, W < 760 ? .57 : .66, hero), COL ? lerp(peekD() + 168, (H - 170) / 2, qw) : H * lerp(.53, .47, qw), e), flat: 1 - smooth(.1, .75, e) };
};
const P = [0, 0, 0]; // экранные x, y и масштаб
const proj = (x, y, z) => {
  const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z, r = dx * cam.c + dy * cam.n, l = -dx * cam.n + dy * cam.c;
  const d = l * cam.cp - dz * cam.sp + cam.D; if (d < 3) return false; const k = f / d; P[0] = cam.sx + r * k; P[1] = cam.sy - (l * cam.sp + dz * cam.cp) * k; P[2] = k; return true;
};
const spot = (s, h, d) => { const b = at(s); return proj(lerp(b.x, b.mx, cam.w) - Math.sin(b.d) * d * cam.flat, lerp(b.y, b.my, cam.w) + Math.cos(b.d) * d * cam.flat, (b.z + h) * cam.flat); };
const vert = i => { const v = V[i], d = v[2] * cam.flat; return proj(lerp(BX[i], MX[i], cam.w) + LX[i] * d, lerp(BY[i], MY[i], cam.w) + LY[i] * d, (BZ[i] + v[1]) * cam.flat); };
const shown = v => v[3] <= (v[2] > 0 || v[1] > 0 ? NOW - 4 : NOW - 1.1);

// ---------- Миша ----------
const SHIRT = '#56535f', DARK_BAG = '#2c2934', MUSTARD = '#dfa02a', RED = '#d8322c', SKIN = '#f3c9a5';
const local = (s, k, fn, small = 1) => { // на карте фигурка не мельче заданного и смотрит туда, куда едет
  if (!spot(s, 0, 0)) return; const [x, y, near] = P, q = Math.max(near, smooth(.35, .9, cam.e) * (W < 760 ? 17 - 9 * far : 24 - 6 * far) * small), a = at(s - 8), b = at(s + 8), dx = b.mx - a.mx, turn = cam.e > .6 && dx < -.3 * Math.hypot(dx, b.my - a.my) ? -1 : 1, tilt = Math.atan2(at(s + 1).z - at(s - 1).z, 2) * cam.flat;
  g.save(); g.translate(x, y); g.rotate(-tilt); g.scale(q * k * turn, -q * k); g.lineCap = g.lineJoin = 'round'; fn(); g.restore(); };
const line = (w, c, ...p) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
const disc = (x, y, r, fill, ink, w = .06) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill(); if (ink) { g.lineWidth = w; g.strokeStyle = ink; g.stroke(); } };
const slab = (x, y, w, h, q, fill, ink, lw = .065) => { g.beginPath(); g.roundRect(x, y, w, h, q); g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = ink; g.stroke(); };
const head = (x, y, ink) => { // шапка, очки, хвост
  g.beginPath(); g.ellipse(x - .25, y + .02, .11, .09, .3, 0, 7); g.fillStyle = '#3a2a24'; g.fill(); disc(x, y, .21, SKIN, ink, .05);
  g.beginPath(); g.arc(x - .01, y + .05, .245, -.12, Math.PI + .12); g.closePath(); g.fillStyle = '#1d1b22'; g.fill(); g.lineWidth = .05; g.strokeStyle = ink; g.stroke(); line(.085, RED, x + .02, y - .01, x + .22, y - .02);
};
const bike = (s, ink, lone) => local(s, 1.32, () => rider(-s / .8, ink, lone));
const rider = (w, ink, lone) => {
  const r = .62, B = [0, .56], hip = [-.4, 1.74], sh = [.2, 2.42], hand = [.86, 1.72];
  const leg = o => { const px = B[0] + .24 * Math.cos(w * .55 + o), py = B[1] + .24 * Math.sin(w * .55 + o), dx = px - hip[0], dy = py + .08 - hip[1], L = Math.min(1.5, Math.hypot(dx, dy)), an = Math.atan2(dy, dx) + Math.acos(clamp(L / 1.54, -1, 1)), kx = hip[0] + .77 * Math.cos(an), ky = hip[1] + .77 * Math.sin(an); line(.17, ink, ...hip, kx, ky, px, py + .08); line(.12, ink, px - .06, py + .04, px + .17, py + .04); };
  if (!lone) leg(Math.PI);
  for (const x of [-.86, .92]) { g.lineWidth = .075; g.strokeStyle = ink; g.beginPath(); g.arc(x, r, r - .03, 0, 7); g.stroke(); g.lineWidth = .025; g.beginPath(); for (let i = 0; i < 6; i++) { const t = w + i * Math.PI / 6; g.moveTo(x + r * Math.cos(t), r + r * Math.sin(t)); g.lineTo(x - r * Math.cos(t), r - r * Math.sin(t)); } g.stroke(); }
  line(.075, ink, -.86, .62, ...B, -.3, 1.42, -.86, .62); line(.075, ink, ...B, .62, 1.34, -.3, 1.42); line(.075, ink, .92, .62, .6, 1.44, .58, 1.62, .84, 1.66, 1.0, 1.52, .9, 1.36, .76, 1.36); line(.1, ink, -.52, 1.5, -.16, 1.5); line(.06, ink, -.34, 1.36, -1.3, 1.3);
  slab(-1.34, .6, .62, .72, .12, DARK_BAG, ink); slab(-1.38, 1.32, .92, .32, .15, DARK_BAG, ink);
  if (!lone) { line(.52, ink, hip[0] + .04, hip[1] + .06, ...sh); line(.4, SHIRT, hip[0] + .04, hip[1] + .06, ...sh); leg(0); }
  slab(.74, 1.56, .5, .4, .16, MUSTARD, ink);
  if (!lone) { line(.17, ink, sh[0] + .06, sh[1] - .06, .4, 1.95, ...hand); line(.09, SHIRT, sh[0] + .06, sh[1] - .06, .4, 1.95, hand[0] - .1, hand[1] + .03); head(.5, 2.86, ink); }
};
// Миша едет на нас: телефонная дорога и игра сверху вниз. lean – куда поворачивает
const front = (w, ink, lean = 0) => {
  const st = Math.sin(w), steer = clamp(lean, -1, 1) * .16; for (const x of [-1, 1]) slab(x * .52 - .27, .5, .54, .86, .14, DARK_BAG, ink); slab(-.5, 1.3, 1, .3, .14, DARK_BAG, ink);
  for (const x of [-1, 1]) { const up = x * st * .17; line(.2, ink, x * .2, 1.62, x * .4, 1.18 + up, x * .27, .55 + up); line(.17, ink, x * .22, .5 + up, x * .4, .5 + up); }
  g.save(); g.translate(steer, 0); g.beginPath(); g.ellipse(0, .62, .13, .62, 0, 0, 7); g.fillStyle = '#2c2934'; g.fill(); g.lineWidth = .06; g.strokeStyle = ink; g.stroke(); for (let i = 0; i < 4; i++) { const y = ((i / 4 + w * .16) % 1 + 1) % 1; line(.05, '#7d7a8a', -.09, .1 + y * 1.04, .09, .1 + y * 1.04); } line(.08, ink, -.15, .62, -.13, 1.36); line(.08, ink, .15, .62, .13, 1.36); g.restore();
  slab(-.46, 1.55, .92, 1.02, .34, SHIRT, ink); line(.05, ink, 0, 1.7, 0, 2.4); line(.1, ink, -.78 + steer, 1.74, .78 + steer, 1.74); slab(-.36 + steer, 1.3, .72, .44, .16, MUSTARD, ink);
  for (const x of [-1, 1]) { line(.22, ink, x * .42, 2.36, x * .66, 2.02, x * .66 + steer, 1.76); line(.13, SHIRT, x * .42, 2.36, x * .66, 2.02, x * .66 + steer, 1.8); disc(x * .66 + steer, 1.75, .09, SKIN, ink, .04); }
  g.beginPath(); g.ellipse(0, 2.74, .36, .3, 0, 0, 7); g.fillStyle = '#3a2a24'; g.fill(); disc(0, 2.84, .29, SKIN, ink, .05); g.beginPath(); g.arc(0, 2.92, .33, -.08, Math.PI + .08); g.closePath(); g.fillStyle = '#1d1b22'; g.fill(); g.lineWidth = .05; g.strokeStyle = ink; g.stroke(); line(.13, RED, -.2, 2.82, .2, 2.82); line(.04, ink, -.07, 2.67, .07, 2.67);
};
window.MISHA = { on(ctx, fn) { const old = g; g = ctx; g.lineCap = g.lineJoin = 'round'; fn(); g = old; }, rider, front, van: ink => vanArt(ink, '#fffdf4'), rail: ink => trainArt(ink, '#fffdf4', '#e9604f'), goTo: s => goTo(s), at: () => scrollY < page() ? cur : '' }; // нужно телефонной дороге и игре
const vanArt = (ink, paper) => { // подвезли
  slab(-3, .55, 3.9, 2.5, .16, paper, ink, .08); g.beginPath(); g.moveTo(.9, .55); g.lineTo(.9, 2.6); g.lineTo(1.9, 2.6); g.lineTo(2.6, 1.6); g.lineTo(3.1, 1.45); g.lineTo(3.1, .55); g.closePath(); g.fillStyle = paper; g.fill(); g.lineWidth = .08; g.strokeStyle = ink; g.stroke();
  head(1.35, 2.0, ink); line(.06, ink, 1.1, 1.62, 2.55, 1.62); slab(-2.5, 1.5, 1.9, .5, .12, MUSTARD, ink, .06);
  for (const x of [-2, 2]) { disc(x, .5, .48, ink); disc(x, .5, .2, paper); }
}, van = (s, ink, paper) => local(s, 1.32, () => vanArt(ink, paper), .7);
const trainArt = (ink, paper, glow) => { // поезд до Чэнду
  for (const o of [-9.4, 0]) {
    slab(o - 4.4, .55, 8.6, 3, .3, paper, ink, .08); g.fillStyle = glow; g.fillRect(o - 4.36, .95, 8.52, .38); line(.05, ink, o - 4.4, .95, o + 4.2, .95); line(.05, ink, o - 4.4, 1.33, o + 4.2, 1.33);
    for (let i = 0; i < 4; i++) slab(o - 3.8 + i * 2, 1.75, 1.4, 1.2, .14, night > .5 ? glow : '#fffdf4', ink, .06); for (const x of [-3.2, -2.1, 1.9, 3]) disc(o + x, .34, .33, ink);
  }
  line(.1, ink, -5.2, .75, -4.4, .75); g.save(); g.beginPath(); g.rect(.24, 1.78, 1.34, 1.14); g.clip(); line(.62, SHIRT, .85, 1.5, .85, 1.95); head(.86, 2.42, ink); g.restore();
}, train = (s, ink, paper, glow) => local(s, 1.32, () => trainArt(ink, paper, glow), .4 - .2 * far);
const tent = (s, ink, glow) => local(s, 1, () => {
  g.lineWidth = .085; g.strokeStyle = ink; g.fillStyle = glow; g.beginPath(); g.moveTo(-2.6, 0); g.quadraticCurveTo(-1.6, 2.5, 0, 2.7); g.quadraticCurveTo(1.7, 2.5, 2.6, 0); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(0, 2.7); g.quadraticCurveTo(-.9, 1.4, -.8, 0); g.moveTo(0, 2.7); g.quadraticCurveTo(.9, 1.4, 1, 0); g.moveTo(-2.6, 0); g.lineTo(-3.1, -.05); g.moveTo(2.6, 0); g.lineTo(3.1, -.05); g.stroke();
});

// ---------- рисованный мир ----------
const trace = (p, part = 1) => { g.beginPath(); let on = false; for (let j = 0, n = Math.ceil(p.length * part); j < n; j++) { if (!proj(p[j][0], p[j][1], 0)) { on = false; continue; } on ? g.lineTo(P[0], P[1]) : g.moveTo(P[0], P[1]); on = true; } };
const atlas = (ink, land, sea, phone) => {
  const a = smooth(.55, .95, cam.e); if (a < .01) return; const thin = phone ? 1.1 : 1.6; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = css(ink);
  g.globalAlpha = a * smooth(.25, .9, grow); g.fillStyle = css(land); for (const p of LAND) { trace(p); g.fill(); } g.fillStyle = css(sea); for (const p of LAKES) { trace(p); g.fill(); }
  g.globalAlpha = a; g.lineWidth = thin * 1.25; for (const p of LAND) { trace(p, grow); g.stroke(); } g.lineWidth = thin; for (const p of LAKES) { trace(p, grow); g.stroke(); }
  g.strokeStyle = css(mix(ink, land, .25)); g.lineWidth = thin * .8; const pen = clamp(grow * 1.6 - .6); g.globalAlpha = a * smooth(.2, .7, far); if (pen > 0 && far > .2) for (const p of ART) { trace(p, pen); g.stroke(); } g.globalAlpha = 1;
};

// у дороги на карте вырастают рисунки, когда Миша подъезжает
const WILD = []; for (let i = 0; i * 9 < NOW; i++) { const r = k => { const v = Math.sin(i * 12.99 + k * 78.2) * 43758.5; return v - Math.floor(v); }, s = i * 9, side = i % 2 ? 1 : -1, set = WILDS.find(w => s < w[0])[1]; if (!SIGHTS.some(q => q[2] === side && Math.abs(q[1] - s) < 34 && r(1) < .55)) WILD.push([set[Math.floor(r(2) * set.length)], s, side, r(1), .8 + r(3) * .6]); }
const GREW = new Map(); let drawn = 0;
const sights = (now, ink) => {
  const tempo = calm ? 1 : Math.min(.2, (now - drawn) / 700), grew = (it, on) => { const v = clamp((GREW.get(it) || 0) + (on ? tempo : -tempo)); GREW.set(it, v); return v; }; drawn = now;
  const near = smooth(.6, .15, far) * smooth(.8, 1, cam.e), unit = clamp(Math.min(W, H) * .2, 58, 120); if (near < .01) return;
  const small = W < 760, reach = small ? 130 : 280; g.lineWidth = small ? 1.3 : 1.8; g.strokeStyle = css(ink); g.globalAlpha = near * .3;
  for (const it of WILD) {
    const [name, s, side, off, k] = it, part = grew(it, s > cur - 230 && s < cur + 150); if (part <= 0 || !spot(s - 3, 0, 0)) continue; const [x0, y0] = P; spot(s + 3, 0, 0); const an = Math.atan2(P[1] - y0, P[0] - x0) + Math.PI / 2 * side, d = 62 + off * reach, x = x0 + Math.cos(an) * d, y = y0 + Math.sin(an) * d; if (x < -40 || x > W + 40 || y < 60 || y > H + 40) continue;
    const p = DRAW[name]().p, z = (small ? 27 : 38) * k / Math.max(...p.map(q => Math.max(q[0], q[1]))); g.beginPath(); for (const q of p.slice(0, Math.ceil(p.length * part))) g.lineTo(x + q[0] * z, y - q[1] * z); g.stroke();
  }
  g.globalAlpha = 1;
  for (const it of SIGHTS) {
    const [name, s, side, k, fill] = it, part = grew(it, s > cur - 150 && s < cur + 75); if (part <= 0 || !spot(s - 3, 0, 0)) continue; const [x0, y0] = P; spot(s + 3, 0, 0); const an = Math.atan2(P[1] - y0, P[0] - x0) + Math.PI / 2 * side, x = (x0 + P[0]) / 2, y = (y0 + P[1]) / 2; if (x < -200 || x > W + 200 || y < -200 || y > H + 200) continue;
    const p = DRAW[name]().p, w = Math.max(...p.map(q => q[0])), h = Math.max(...p.map(q => q[1])), z = unit * k / Math.max(w, h), d = 24 + Math.hypot(Math.cos(an) * w, Math.sin(an) * h) * z / 2 + Math.max(0, -Math.sin(an)) * (small ? 40 : 60), cx = x + Math.cos(an) * d, cy = y + Math.sin(an) * d;
    g.beginPath(); for (const q of p.slice(0, Math.ceil(p.length * part))) g.lineTo(cx + (q[0] - w / 2) * z, cy - (q[1] - h / 2) * z);
    if (fill && part > .6) { g.globalAlpha = near * smooth(.6, 1, part); g.fillStyle = fill; g.fill(); } g.globalAlpha = near; g.lineWidth = small ? 1.8 : 2.4; g.strokeStyle = css(fill ? INK : ink); g.stroke(); g.globalAlpha = 1;
  }
};
// кадры с остановок лежат вдоль дороги: видно, что впереди и что позади, нажал – Миша уже там
const PINS = HALTS.map((h, i) => { const el = document.createElement('button'), im = new Image(); im.alt = ''; im.loading = 'lazy'; im.src = `media/${h.clip}.jpg`; el.className = 'pin off'; el.setAttribute('aria-label', `День ${h.day}: ${h.text}`); el.append(im); el.addEventListener('click', () => { auto = h.s; rest = stay(h); }); $('cities').before(el); const near = SIGHTS.find(q => Math.abs(q[1] - h.s) < 26); return { h, el, side: near ? -near[2] : i % 2 ? 1 : -1 }; });
let put = []; // что уже занято кадрами, подписи городов сюда не ставим
const stay = h => Math.min(10, 3.5 + (h.text + h.fact).length / 26); // стоим, пока читают
const pins = ink => {
  const on = cam.e > .98 && far < .15, r = COL ? 29 : 40; put = [[cam.sx, cam.sy - 46, COL ? 62 : 90]]; if (halt) put.push([cam.sx, cam.sy - 78 - peekD() / 2, peekD() / 2 + 6]);
  for (const { h, el, side } of [...PINS].sort((a, b) => Math.abs(a.h.s - cur) - Math.abs(b.h.s - cur))) {
    let ok = on && h !== halt && spot(h.s - 4, 0, 0); if (ok) { const [x0, y0] = P; spot(h.s + 4, 0, 0); const an = Math.atan2(P[1] - y0, P[0] - x0) + Math.PI / 2, x = (x0 + P[0]) / 2, y = (y0 + P[1]) / 2; ok = false;
      for (const k of [side, -side]) { const cx = x + Math.cos(an) * k * (r + 22), cy = y + Math.sin(an) * k * (r + 22); if (cx < r + 4 || cx > W - r - 4 || cy < r + 74 || cy > H - r - (COL ? 250 : cx > W * .5 ? 300 : 110) || put.some(q => Math.hypot(q[0] - cx, q[1] - cy) < q[2] + r + 5)) continue;
        ok = true; put.push([cx, cy, r]); g.beginPath(); g.moveTo(x, y); g.lineTo(cx, cy); g.lineWidth = COL ? 3 : 4; g.strokeStyle = css(ink); g.stroke(); el.style.transform = `translate(${cx - r}px,${cy - r}px)`; break; } }
    el.classList.toggle('off', !ok);
  }
};
// остановка: линия поднимается от Миши и обводит кружок с его роликом
const peek = (now, ink) => {
  const h = cam.e > .98 && far < .2 && HALTS.reduce((a, b) => Math.abs(b.s - cur) < Math.abs(a.s - cur) ? b : a), on = h && Math.abs(h.s - cur) < 13, el = $('peek'), v = el.firstElementChild;
  if (on && h !== halt) { halt = h; pop = 0; el.href = h.url; el.setAttribute('aria-label', `${h.sec ? 'Послушать' : 'Смотреть ролик'}, день ${h.day}`); el.lastElementChild.textContent = h.sec ? `Послушать, ${h.sec} с` : 'Смотреть'; el.classList.remove('loud'); v.muted = v.loop = true; v.poster = `media/${h.clip}.jpg`; v.src = `media/${h.clip}.mp4`; if (!calm) v.play().catch(() => { }); }
  pop = calm ? +on : clamp(pop + (on ? now - popped : popped - now) / (on ? 750 : 300)); popped = now; if (!pop && halt) { halt = null; v.pause(); }
  el.classList.toggle('off', pop < .5); if (!halt) return; const D = peekD(), up = smooth(0, .35, pop), round = smooth(.25, .75, pop), top = cam.sy - (W < 760 ? 78 : 104), cy = top - D / 2, x = cam.sx;
  g.beginPath(); g.moveTo(x, top + 12); g.lineTo(x, top + 12 * (1 - up)); if (round > 0) g.arc(x, cy, D / 2, Math.PI / 2, Math.PI / 2 + Math.PI * 2 * round); g.lineWidth = W < 760 ? 3.6 : 5; g.strokeStyle = css(ink); g.stroke();
  const z = smooth(.5, 1, pop); el.style.width = el.style.height = D - 2 + 'px'; el.style.transform = `translate(${x - D / 2 + 1}px,${cy - D / 2 + 1}px) scale(${z})`;
};

// ---------- кадр ----------
const DEEP = [16, 18, 56], CHALK = [255, 246, 226], INK = [21, 18, 28], WHITE = [255, 255, 255];
const FLAKES = Array.from({ length: 110 }, (_, i) => [(i * .618034) % 1, (i * .7548777) % 1, .5 + (i * .317) % 1]);
const soil = () => { let i = 0; while (i < SOIL.length - 2 && SOIL[i + 1][0] < cur) i++; const [a, b] = [SOIL[i], SOIL[i + 1]]; return mix(hex(a[1]), hex(b[1]), smooth(b[0] - 40, b[0], cur)); };
const draw = now => {
  look(); let i = 0; while (i < LANDS.length - 2 && LANDS[i + 1][0] < cur) i++;
  const L0 = LANDS[i], L1 = LANDS[i + 1], t = smooth(L1[0] - 12, L1[0], cur), pick = n => mix(hex(L0[n]), hex(L1[n]), t), dark = zone(DARK, cur, 7) * (1 - cam.e);
  night = COL ? 0 : snap(Math.max(real, dark)); const phone = W < 760, nite = night > .5;
  const up = smooth(.3, .9, cam.e), sky = mix(mix(pick(1), mix(soil(), hex('#ffe9bd'), smooth(.1, .8, far)), up), DEEP, night * .84), ground = mix(mix(pick(2), hex('#6fb0ea'), up), DEEP, night * .7), // у карты свои цвета: суша и море
     glow = pick(3), ink = nite ? CHALK : INK, paper = mix(sky, WHITE, nite ? .07 : .55), fog = zone(FOG, cur, 12);
  paint('--ink', css(ink)); paint('--sky', css(sky)); paint('--ground', css(ground)); paint('--disc', css(glow)); paint('--paper', css(paper));
  const hor = cam.cp < .01 ? -1e5 : cam.sy - f * cam.sp / cam.cp; g.fillStyle = css(sky); g.fillRect(0, 0, W, H);
  if (hor > -400) { // солнце или луна
    const R = Math.min(W, H) * (nite ? .075 : .15), top = Math.min(96 + R, hor), x = W * (nite ? .88 : phone ? .74 : .7), y = nite ? hor - R * (phone ? 3 : 2) : lerp(hor - R * .2, top, clamp((real > .5 ? 30 : alt) / 60, .04, 1));
    g.fillStyle = css(nite ? CHALK : fog ? mix(glow, sky, fog * .55) : glow); g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); if (nite) { g.fillStyle = css(sky); g.beginPath(); g.arc(x - R * .42, y - R * .2, R * .86, 0, 7); g.fill(); }
  }
  if (cam.flat > .02) for (const [a, b] of FAR) { // дальние горы плоской заливкой
    if (V[a][0] > cur + 200 || V[b - 1][0] < cur - 200) continue; g.beginPath(); let n = 0, x0, x1;
    for (let j = a; j < b; j++) if (shown(V[j]) && vert(j)) { if (!n++) x0 = P[0]; x1 = P[0]; g.lineTo(P[0], P[1]); }
    if (n > 2) { g.lineTo(x1, hor + H); g.lineTo(x0, hor + H); g.closePath(); g.fillStyle = css(mix(nite ? mix(sky, ground, .45) : mix(ground, WHITE, .3), sky, fog * .6)); g.fill(); }
  }
  g.fillStyle = css(ground); g.fillRect(0, Math.max(0, hor), W, H); const land = mix(sky, WHITE, nite ? .12 : lerp(.25, .5, far)); atlas(ink, land, ground, phone);
  const mode = modeAt(cur), atEnd = NOW - cur < 1.5;
  if (nite && mode === 'bike' && cam.e < .3 && !(atEnd && real > .5)) local(cur, 1.32, () => { const beam = g.createLinearGradient(1.2, 0, 11, 0); beam.addColorStop(0, 'rgba(255,232,150,.5)'); beam.addColorStop(1, 'rgba(255,232,150,0)'); g.fillStyle = beam; g.beginPath(); g.moveTo(1.2, 1.7); g.lineTo(11, 3.4); g.lineTo(11, -.1); g.lineTo(3.4, -.05); g.closePath(); g.fill(); }); // фонарик на руле
  // сама линия
  const stop = intro < 1 ? Math.floor((WORD_END + 60) * intro) : N, reach = cam.e > 0 ? 1e4 : 40, thick = lerp(1 + cam.hero * (phone ? 1.4 : 3), (phone ? 3.6 : 5) * (1 - .5 * far), cam.e);
  g.lineCap = g.lineJoin = 'round'; let open = false, q = -1, px = 0, py = 0;
  for (let j = 0; j < stop; j++) {
    const v = V[j]; if (cam.flat < .02 && (v[5] !== undefined || v[0] < 0)) continue; // на карте только сама дорога
    if (Math.abs(v[0] - cur) > reach + v[2] * 2.4 || !shown(v) || !vert(j) || (cam.e < .01 && (P[0] < -300 || P[0] > W + 300))) { if (open) g.stroke(); open = false; q = -1; continue; }
    const x = P[0], y = P[1], later = cam.e > .6 && v[0] > cur, k = Math.max(1, Math.round(P[2] / cam.s * 9)) + (later ? 20 : 0); // впереди на карте тонкая линия
    if (k !== q || !open) {
      if (open) g.stroke(); q = k; g.beginPath(); const faint = later ? .45 : clamp((1 - k / 9) * .72 + (k < 9 ? fog * .34 : 0), 0, .8) * cam.flat;
      g.lineWidth = later ? thick * .5 : Math.max(thick, .078 * cam.s * k / 9); g.strokeStyle = css(mix(ink, sky, faint)); if (open && !v[4]) { g.moveTo(px, py); g.lineTo(x, y); } else g.moveTo(x, y); open = true;
    } else if (v[4]) g.moveTo(x, y); else g.lineTo(x, y);
    px = x; py = y;
  }
  if (open) g.stroke();
  if (cam.e > .5) for (const [a, b, kind] of RIDES) if (kind === 'car' && a < NOW) { // пунктир на карте: просветы по пикселям
    g.strokeStyle = css(land); g.lineWidth = thick + 2; g.lineCap = 'butt'; g.beginPath(); let way = 0, x0, y0;
    for (let s = a; s <= b; s += .5) { if (!spot(s, 0, 0)) continue; const [x, y] = P; if (s > a) { way += Math.hypot(x - x0, y - y0); if (way % 11 < 5) { g.moveTo(x0, y0); g.lineTo(x, y); } } x0 = x; y0 = y; } g.stroke(); g.lineCap = 'round';
  }
  // рельсы
  for (const [a, b, kind] of RIDES) if (kind === 'train' && a < NOW) {
    const on = cam.e > .5, step = on ? 6 : 1; g.strokeStyle = css(ink); g.lineWidth = on ? (phone ? 2 : 3) * (1 - .5 * far) : .06 * cam.s; g.beginPath();
    for (let s = a; s <= b; s += step) { if (!on && Math.abs(s - cur) > 40) continue; if (on) { if (!spot(s - 1, 0, 0)) continue; const [x0, y0] = P; spot(s + 1, 0, 0); const an = Math.atan2(P[1] - y0, P[0] - x0) + Math.PI / 2, r = (phone ? 5 : 8) * (1 - .6 * far), x = (x0 + P[0]) / 2, y = (y0 + P[1]) / 2; g.moveTo(x - r * Math.cos(an), y - r * Math.sin(an)); g.lineTo(x + r * Math.cos(an), y + r * Math.sin(an)); } else if (spot(s, 0, -.7)) { g.moveTo(P[0], P[1]); spot(s, 0, 2.1); g.lineTo(P[0], P[1]); } }
    if (!on) for (let s = Math.max(a, cur - 40); s <= Math.min(b, cur + 40); s++) if (spot(s, 0, 1.5)) s === Math.max(a, cur - 40) ? g.moveTo(P[0], P[1]) : g.lineTo(P[0], P[1]); g.stroke();
  }
  // конец линии: у заднего колеса
  if (intro >= 1 && Math.abs(NOW - cur) < 40 + cam.e * 1e4 && spot(NOW - 1.13, 0, 0)) { const x = P[0], y = P[1]; if (spot(NOW - 3, 0, 0)) { g.beginPath(); g.moveTo(P[0], P[1]); g.lineTo(x, y); g.lineWidth = Math.max(thick, .078 * cam.s); g.strokeStyle = css(ink); g.stroke(); } }
  // раскрашенные рисунки поверх общей линии, от дальних к ближним: ближний закрывает дальнего
  if (cam.flat > .02 && intro >= 1) for (const [name, a, b, d, s0, w, spots, k] of SOLID) {
    if (s0 + w < cur - 34 || s0 > cur + 44 || !shown(V[b - 1])) continue; const shy = clamp((d - 3) / 40, 0, .5) + fog * .3, tone = (c, k = 0) => css(mix(mix(hex(c), DEEP, nite ? .5 : 0), sky, shy + k));
    if (name === 'combine') { if (window.COMBINE && spot(clamp(cur - 2.4, s0 - 2, s0 + 15), .9, d)) COMBINE( // едет за Мишей по пятам
      g, P[0], P[1], P[2] * 1.75, now / 1000); continue; }
    g.beginPath(); let n = 0; for (let j = a; j < b; j++) if (vert(j)) { g.lineTo(P[0], P[1]); n++; } if (n < 3) continue; g.fillStyle = tone(PAINT[name]); g.fill(); g.lineWidth = Math.max(1.6, .078 * cam.s * f / (f + d * cam.s) ); g.strokeStyle = css(mix(ink, sky, shy)); g.stroke();
    for (const [x, y, r] of spots) if (spot(s0 + x * k, y * k, d)) { g.beginPath(); g.arc(P[0], P[1], r * k * P[2], 0, 7); g.fillStyle = tone('#15121c'); g.fill(); }
  }
  const misha = () => { if (atEnd && real > .5 && cam.e < .6) { tent(cur + 5, css(ink), css(glow)); bike(cur, css(ink), true); } else if (intro > .8) mode === 'train' ? train(cur, css(ink), css(paper), css(glow)) : mode === 'car' ? van(cur, css(ink), css(paper)) : bike(cur, css(ink)); };
  if (cam.e < .6) misha();
  const snow = zone(SNOW, cur, 8) * (1 - cam.e);
  if (snow > .02) { g.fillStyle = '#fff'; g.beginPath(); const T = calm ? 0 : now / 1000; for (const [a, b, k] of FLAKES.slice(0, Math.round(FLAKES.length * snow))) { const x = (((a * W - cur * sc * k * .5 + Math.sin(T * k + a * 9) * 14 - T * 26 * k) % W) + W) % W, y = (b * H + T * 62 * k) % H; g.moveTo(x + 2.6 * k, y); g.arc(x, y, 2.6 * k, 0, 7); } g.fill(); }
  sights(now, ink); pins(ink); if (mapOn || halt) peek(now, ink);
  // карта: города и он
  const onMap = cam.e > .82 && grow > .7, few = far > .5;
  const busy = []; for (const n of ORDER) {
    const c = CITIES[n], el = $('cities').children[n]; if (!onMap) { el.classList.add('off'); continue; } const p = flat(c.lat, c.lon); if (!proj(p[0], p[1], 0)) continue;
    const [x, y] = P; let hide = few ? phone || c.name !== 'Москва' && c.name !== 'Паттайя' : ['Орехово-Зуево', 'Черноречье', 'Степь', 'Хэкоу', 'Мыонглай'].includes(c.name) || far > .2 || x < 20 || x > W - 20 || y < 90 || y > H - 190 || Math.abs(x - cam.sx) < 90 && y < cam.sy + 30; if (few && phone && (!c.side || c.minor)) { el.classList.add('off'); continue; } g.beginPath(); g.arc(x, y, few && phone ? 2 : (c.side ? 6 : 3) * (few ? .5 : 1), 0, 7); g.lineWidth = few ? 1.5 : 2.5; g.strokeStyle = css(ink); g.fillStyle = css(c.s <= cur + 1 ? ink : land); g.fill(); g.stroke();
    { const w = el.offsetWidth, side = c.side || 't', dx = { t: -w / 2, b: -w / 2, l: -w - 6 }[side], dy = { t: -44, b: 2, l: -22 }[side]; lx = clamp(x + dx, 4, W - w - 4), ly = y + dy; hide = hide || mapOn && put.some((q, k) => k && lx < q[0] + q[2] && lx + w > q[0] - q[2] && ly + 34 > q[1] - q[2] && ly + 10 < q[1] + q[2]) || busy.some(b => lx < b[0] + b[2] && lx + w > b[0] && Math.abs(ly - b[1]) < 26); if (!hide) busy.push([lx, ly, w]); el.classList.toggle('off', hide); el.style.transform = `translate(${lx}px,${ly}px)`; }
  }
  if (cam.e >= .6) misha();
  // щиты и кружочки с роликами
  let talk = null, best = 5.5; const eye = cur + (W / 2 - cam.sx) / sc;
  for (const r of FRAMES) {
    const pad = .07, x0 = r.s + pad, x1 = r.s + r.w - pad; let ok = cam.e < .02 && Math.abs(r.s + r.w / 2 - cur) < 40;
    if (ok) { ok = spot(x0, r.top - pad, 3); const [ax, ay] = P; ok = ok && spot(x1, r.top - pad, 3); const [bx, by] = P; ok = ok && spot(x0, r.low + pad, 3); const [cx, cy] = P; ok = ok && bx > 0 && ax < W;
      if (ok) r.el.style.transform = `matrix(${(bx - ax) / r.px},${(by - ay) / r.px},${(cx - ax) / r.py},${(cy - ay) / r.py},${ax},${ay})`; }
    if (r.el.classList.contains('off') === ok) { r.el.classList.toggle('off', !ok); const v = r.v; if (ok) { if (!v.src) v.src = v.dataset.src; if (!calm) v.play().catch(() => { }); } else { v.pause(); if (r.round) hush(r); } }
    if (ok && r.round) { const d = r.loud ? 0 : Math.abs(r.s + 3 - eye); if (d < best) { best = d; talk = r; } }
  }
  $('say').classList.toggle('off', !COL && !talk && pop < .4); if (COL && far > .5) { say('sayD', `${TODAY} дня в пути`); say('sayT', 'Из Москвы через Казахстан и Китай во Вьетнам.'); say('sayF', $('legend').textContent); }
  else if (COL || pop > 0 && halt) { const h = halt || HALTS.findLast(h => h.s <= cur + 13) || HALTS[0]; say('sayD', `День ${h.day}, ${h.where}`); say('sayT', h.text); say('sayF', h.fact); } else if (talk) { say('sayD', `${talk.date}, кружочек в Telegram`); say('sayT', talk.text); say('sayF', ''); }
  $('hero').classList.toggle('off', cur > 5 || cam.e > .05); $('now').classList.toggle('off', cam.e < .5 && cur > 5 && NOW - cur > 7); $('odo').classList.toggle('off', cur <= 5 && cam.e <= .05); $('legend').classList.toggle('off', !onMap || far < .8); $('globe').classList.toggle('off', !mapOn || m < 1); $('next').classList.toggle('off', !mapOn || m < 1 || far > .2); say('next', NOW - cur < 1 ? 'Сначала' : 'Дальше'); $('stage').classList.toggle('map', cam.e > .6);
  $('end').classList.toggle('off', !(NOW - cur < 7) || cam.e > .05); say('km', `День ${halt ? halt.day : dayAt(cur)}`); say('near', place(cur));
};
// по карте Миша едет сам: от остановки к остановке, на каждой стоит, пока смотрят ролик
const ride = gone => {
  if (far > .5) { auto = Math.min(NOW, auto + gone * 150); return; } if (far > .2) return;
  if (rest > 0) { if (!$('peek').classList.contains('loud')) rest -= gone; return; } const h = HALTS.find(h => h.s > auto + .01); if (!h) return;
  auto = Math.min(h.s, auto + clamp((h.s - auto) * 2.2, 25, 130) * gone); if (auto === h.s) rest = stay(h);
};
const next = () => { if (auto === null) auto = cur; if (NOW - auto < 1) { auto = 0; rest = 0; return; } if (rest > 0) { rest = 0; return; } const h = HALTS.find(h => h.s > auto + 1); if (h) { auto = h.s; rest = stay(h); } };
const tick = now => {
  const gone = Math.min(1, (now - last) / 1000 || 0), dt = Math.min(.05, gone); last = now;
  if (mapOn && m >= .75) { // мир дорисовался, Миша поехал по карте
    grow = Math.min(1, grow + gone / 1.7); if (hold > 0) { if (auto === null) auto = cur; if ((hold -= gone) <= 0) zoomTo(0); } else if (auto !== null) ride(gone);
  }
  if (!mapOn && m === 0) grow = 0; far = calm ? farGoal : clamp(far + Math.sign(farGoal - far) * gone / 1.8, Math.min(far, farGoal), Math.max(far, farGoal));
  const want = auto !== null ? auto : clamp(toS(scrollY), 0, NOW); cur = calm || COL && !mapOn || auto !== null || Math.abs(want - cur) > 120 && !mapOn || Math.abs(want - cur) < .004 ? want : cur + (want - cur) * (1 - Math.exp(-dt * 9));
  born = born || now; if (intro < 1) intro = cur > 3 ? 1 : Math.min(1, (now - born) / 2800);
  m = calm || COL ? +mapOn : clamp(m + (mapOn ? 1 : -1) * gone / 1.9); if (scrollY < page()) COL && !mapOn ? COL.paint(g, now) : draw(now); requestAnimationFrame(tick);
};

// ---------- страница ----------
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const link = (href, cls, text) => { const a = make('a', cls, text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; };
for (const [name, , url] of LINKS.slice(0, 5)) $('endS').append(link(url, '', name));
const hush = r => { r.loud = false; r.v.muted = r.v.loop = true; r.el.classList.remove('loud'); };
for (const r of FRAMES) {
  const v = r.v = make('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none', poster: `media/${r.clip}.jpg` }); v.dataset.src = `media/${r.clip}.mp4`; v.setAttribute('aria-hidden', 'true');
  if (r.round) { // кружочек: нажали – с начала и со звуком
    const el = r.el = make('button', 'ring off'); el.setAttribute('aria-label', `Послушать кружочек, ${r.date}, ${r.sec} секунд`); el.append(v, make('span', '', 'Со звуком'));
    el.addEventListener('click', () => { const on = !r.loud; FRAMES.forEach(f => f.loud && hush(f)); if (on) { r.loud = true; el.classList.add('loud'); v.muted = v.loop = false; v.currentTime = 0; } v.play().catch(() => { }); });
    v.addEventListener('ended', () => { hush(r); v.play().catch(() => { }); }); $('notes').append(el); continue;
  }
  const el = r.el = make('article', 'note off'), d = make('div'), bottom = make('footer');
  bottom.append(link(r.url, '', 'Смотреть ролик')); if (r.likes) bottom.append(make('span', '', r.likes)); d.append(make('h2', '', `День ${r.day}`), make('p', '', r.text), bottom); el.append(v, d); $('notes').append(el);
}
const CITIES = [...STOPS, ...AHEAD], ORDER = CITIES.map((c, i) => i).sort((a, b) => !CITIES[a].side - !CITIES[b].side); // сначала главные подписи, остальные – если влезли
for (const c of CITIES) { const b = make('button', c.s === undefined ? 'city off next' : 'city off', c.name); if (c.s === undefined) b.disabled = true; else b.addEventListener('click', () => goTo(Math.min(NOW, Math.max(0, c.s - 2)))); $('cities').append(b); }
say('phrase', `${TODAY}-й день еду из Москвы в Таиланд на велосипеде`);
$('up').addEventListener('click', () => mapOn || setMap(true)); $('side').addEventListener('click', () => mapOn && setMap(false));
$('peek').addEventListener('click', e => { // говорит сам: слушаем прямо на карте
  if (!halt?.sec) return; e.preventDefault(); const el = $('peek'), v = el.firstElementChild, on = el.classList.toggle('loud'); v.muted = v.loop = !on; if (on) v.currentTime = 0; v.play().catch(() => { }); });
$('peek').firstElementChild.addEventListener('ended', e => { $('peek').classList.remove('loud'); e.target.muted = e.target.loop = true; e.target.play().catch(() => { }); });
$('globe').addEventListener('click', () => zoomTo(1 - farGoal)); $('next').addEventListener('click', next);
for (const e of ['wheel', 'touchmove']) addEventListener(e, take, { passive: true }); addEventListener('keydown', e => /Arrow|Page|Home|End| /.test(e.key) && e.target === document.body && take());
addEventListener('resize', size); addEventListener('hashchange', status); size(); status(); setInterval(status, 20000);
try { const was = sessionStorage.getItem('misha-at'); sessionStorage.removeItem('misha-at'); if (was) { history.scrollRestoration = 'manual'; scrollTo(0, toY(+was)); } } catch { }
cur = clamp(toS(scrollY), 0, NOW); if (COL) document.fonts?.ready.then(COL.rebuild); requestAnimationFrame(tick);
setTimeout(() => { if (intro < 1) { intro = 1; if (!COL) draw(0); } }, 3400); // вкладка в фоне: сразу готовый рисунок
}

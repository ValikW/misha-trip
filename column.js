// Телефон: дорога идёт вниз, её ведёт палец. На компьютере файл ничего не делает, там работает боковой вид из ride.js.
{
const narrow = matchMedia('(max-width:759px)'), TALL = narrow.matches; // экран повернули или окно сузили: открываем другую версию на том же месте пути
narrow.addEventListener('change', () => { try { sessionStorage.setItem('misha-at', MISHA.at()); } catch { } location.reload(); }); document.documentElement.classList.toggle('tall', TALL); window.COL = null;
if (TALL) {
const $ = id => document.getElementById(id), col = $('col'), LANE = 44, EYE = .56, GAP = 172; // полоса под линию, высота Миши на экране, место на переход линии с края на край
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), svg = (tag, at, ...kids) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in at) e.setAttribute(k, at[k]); e.append(...kids); return e; };
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), dim = h => `rgb(${rgb(h).map((v, i) => Math.round(lerp(v, [16, 18, 56][i], .8)))})`;
const land = s => { let i = 0; while (i < LANDS.length - 2 && LANDS[i + 1][0] <= s) i++; return LANDS[i][1]; }, modeAt = s => (RIDES.find(r => s >= r[0] && s < r[1]) || [])[2] || 'bike';

// ---------- что стоит у дороги ----------
const key = new Set(HALTS.map(h => h.day)), list = [...BOARDS.map(b => ({ ...b, kind: key.has(b.day) ? 'big' : 'mini' })), ...ROUNDS.map(r => ({ ...r, kind: 'round' })), { kind: 'ask', s: 846 }].sort((a, b) => a.s - b.s);
const film = clip => { const v = make('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none', poster: `media/${clip}.jpg` }); v.dataset.src = `media/${clip}.mp4`; v.setAttribute('aria-hidden', 'true'); return v; }, rounds = [], hush = v => { v.muted = v.loop = true; v.parentNode.classList.remove('loud'); };
const first = $('first'), last = $('last'); first.append($('now'), ...$('hero').children); last.append(...$('end').children); let right = true; first.classList.add('r');
const stops = [{ el: first, s: 0, kind: 'first' }]; for (const it of list) {
  if (it.kind === 'big' || it.kind === 'ask') right = !right; const el = make('section', `stop ${it.kind}${right ? ' r' : ''}`);
  if (it.kind === 'ask') el.append(...$('hook').cloneNode(true).children);
  else if (it.kind === 'round') { const b = make('button', 'bead'), v = film(it.clip), q = make('div', 'quote'); b.setAttribute('aria-label', `Послушать кружочек, ${it.date}, ${it.sec} секунд`); b.append(v, make('span', '', 'Со звуком')); q.append(make('b', '', it.date), make('p', '', it.text)); el.append(b, q); rounds.push(v);
    b.addEventListener('click', () => { const on = v.muted; rounds.forEach(r => r.muted || hush(r)); if (on) { b.classList.add('loud'); v.muted = v.loop = false; v.currentTime = 0; } v.play().catch(() => { }); }); v.addEventListener('ended', () => { hush(v); v.play().catch(() => { }); }); }
  else { const c = make('article', 'card'), d = make('div'), a = make('a', '', 'Смотреть ролик'); a.href = it.url; a.target = '_blank'; a.rel = 'noopener'; d.append(make('h2', '', `День ${it.day}`), make('p', '', it.text)); if (it.likes) d.append(make('span', '', it.likes)); d.append(a); c.append(film(it.clip), d); el.append(c); }
  stops.push({ ...it, el }); last.before(el);
}
if (!right) last.classList.remove('r'); else last.classList.add('r'); stops.push({ el: last, s: NOW, kind: 'last' });
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, seen = new IntersectionObserver(es => { for (const e of es) { const v = e.target; if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; if (!calm) v.play().catch(() => { }); } else { v.pause(); if (!v.muted) hush(v); } } }, { rootMargin: '200px 0px' }); for (const v of col.querySelectorAll('video')) seen.observe(v);

// ---------- линия: x по высоте страницы ----------
let W = 0, H = 0, P = [], A = [], end = 0, now = -1;
const X = y => { let i = 0, j = P.length - 1; while (j - i > 1) { const k = (i + j) >> 1; P[k][0] <= y ? i = k : j = k; } const [a, b] = [P[i], P[j]], t = clamp((y - a[0]) / (b[0] - a[0] || 1)); return lerp(a[1], b[1], i ? t * t * (3 - 2 * t) : Math.sqrt(t * (2 - t))) + 7 * Math.sin(y / 47) * clamp((y - P[0][0]) / 80); };
const along = (from, to, v) => { let i = 0; while (i < A.length - 2 && A[i + 1][from] < v) i++; const a = A[i], b = A[i + 1]; return lerp(a[to], b[to], clamp((v - a[from]) / (b[from] - a[from] || 1))); };
const drawing = (name, cx, base, h, w, fill, line) => { const p = DRAW[name]().p, x1 = Math.max(...p.map(q => q[0])), y1 = Math.max(...p.map(q => q[1])), z = Math.min(h / y1, w / x1); return svg('path', { d: 'M' + p.map(q => `${(cx + (q[0] - x1 / 2) * z).toFixed(1)} ${(base - q[1] * z).toFixed(1)}`).join('L'), fill: fill || 'none', class: fill ? 'art' : 'ink', 'stroke-width': line }); };
const build = () => {
  W = col.clientWidth; H = innerHeight; P = [[232, 18 + 24.6 * 9.3], [318, W - LANE]]; A = []; for (const q of stops) { q.top = q.el.offsetTop; q.h = q.el.offsetHeight; q.x = q.el.classList.contains('r') ? W - LANE : LANE; }
  for (const q of stops.slice(1)) { P.push([q.top, P[P.length - 1][1]]); if (q.x !== P[P.length - 1][1]) P.push([q.top + GAP, q.x]); P.push([q.top + q.h, q.x]); }
  const z = stops[stops.length - 1]; end = z.top + 150; A = stops.map(q => ({ s: q.s, y: q.kind === 'first' ? H * EYE : q === z ? end : q.top + q.h * .55 }));
  const sights = [...SIGHTS], wild = i => { const v = Math.sin(i * 12.99) * 43758.5; return v - Math.floor(v); };
  stops.forEach((q, i) => {
    q.svg?.remove(); const g = q.svg = svg('svg', { width: W, height: q.h + 1, viewBox: `0 0 ${W} ${q.h + 1}`, 'aria-hidden': 'true' }), c = land(q.s), was = i ? land(stops[i - 1].s) : c; q.el.style.setProperty('--d', c); q.el.style.setProperty('--n', dim(c));
    if (was !== c) { const up = svg('path', { d: `M0 -1H${W}V${20 + wild(i) * 40}C${W * .7} ${90 - wild(i) * 60} ${W * .35} ${-10 + wild(i + 9) * 60} 0 ${30 + wild(i + 3) * 40}Z` }); up.style.setProperty('--d', was); up.style.setProperty('--n', dim(was)); up.setAttribute('class', 'hill'); g.append(up); }
    const crossing = i > 0 && q.x !== stops[i - 1].x; if (crossing) { const sx = q.x > W / 2 ? 1 : -1, spots = [[W / 2 + sx * (W / 2 - 84), 96, 78], [W / 2 - sx * (W / 2 - 84), GAP + 2, 78]]; for (const [cx, base, h] of spots) { const n = sights.findIndex(a => a[1] <= q.s + 30); if (n < 0) continue; const [name, , , k, fill] = sights.splice(n, 1)[0]; g.append(drawing(name, cx, base, h * Math.min(1, k), 124, fill, 2.2)); } }
    if (q.kind === 'round' || q.kind === 'mini') { const set = WILDS.find(a => q.s < a[0])[1], n = Math.floor(wild(i * 3) * set.length); g.append(Object.assign(drawing(set[n], q.x > W / 2 ? W * .3 : W * .74, 34, 30, 60, '', 1.4), {})); g.lastChild.style.opacity = .35; }
    const runs = []; for (let y = i ? 0 : 232; y <= Math.min(q.h, (q === z ? 150 : 1e9)); y += 5) { const mode = modeAt(along('y', 's', q.top + y)), r = runs[runs.length - 1]; if (!r || r.mode !== mode) runs.push({ mode, p: r ? [r.p[r.p.length - 1]] : [] }); runs[runs.length - 1].p.push([X(q.top + y), y]); } runs[runs.length - 1].p.push([X(q.top + q.h), q === z ? 150 : q.h]);
    const id = 'cut' + i, cut = q.cut = svg('rect', { x: 0, y: -4, width: W, height: 0 }), ink = svg('g', { 'clip-path': `url(#${id})` }), guide = svg('g', { class: 'guide' }); if (!i) { const e = DRAW.edu().p.map(a => `${18 + a[0] * 9.3} ${232 - a[1] * 9.3}`).join('L'); ink.append(svg('path', { d: 'M' + e, class: 'ink word', 'stroke-width': 5, pathLength: 1 })); }
    for (const r of runs) { const d = 'M' + r.p.map(a => `${a[0].toFixed(1)} ${a[1].toFixed(1)}`).join('L'); guide.append(svg('path', { d, class: 'ink', 'stroke-width': 2.4, 'stroke-dasharray': '1 9' })); ink.append(svg('path', { d, class: 'ink', 'stroke-width': 5, ...(r.mode === 'car' ? { 'stroke-dasharray': '7 10' } : {}) })); if (r.mode === 'train') { let t = ''; for (let j = 2; j < r.p.length - 1; j += 3) { const [a, b, c2] = [r.p[j - 1], r.p[j], r.p[j + 1]], L = Math.hypot(c2[0] - a[0], c2[1] - a[1]), nx = (c2[1] - a[1]) / L * 9, ny = -(c2[0] - a[0]) / L * 9; t += `M${b[0] - nx} ${b[1] - ny}L${b[0] + nx} ${b[1] + ny}`; } ink.append(svg('path', { d: t, class: 'ink', 'stroke-width': 3 })); } }
    g.append(svg('defs', {}, svg('clipPath', { id }, cut)), guide, ink); if (q.kind === 'round') { const by = 46 + 66, bx = q.x > W / 2 ? W - 92 - 6 : 92 + 6; g.append(svg('path', { d: `M${X(q.top + by)} ${by}L${bx} ${by}`, class: 'ink', 'stroke-width': 4 })); } q.el.prepend(g);
  }); now = -1;
};
// шрифт или картинка догрузились, блоки сдвинулись – дорогу надо разметить заново, иначе Миша съедет с линии
let soon = 0; const stale = () => col.clientWidth !== W || stops.some(q => q.el.offsetTop !== q.top || q.el.offsetHeight !== q.h), watch = new ResizeObserver(() => { cancelAnimationFrame(soon); soon = requestAnimationFrame(() => stale() && build()); }); for (const q of stops) watch.observe(q.el);
// Миша стоит на одной высоте экрана, под ним проезжает страница
const paint = (g, t, night) => {
  const y = Math.min(scrollY + H * EYE, end), x = X(y), k = (X(y + 5) - X(y - 5)) / 10, sy = y - scrollY, s = along('y', 's', y), mode = modeAt(s); g.clearRect(0, 0, W, innerHeight + 200); col.classList.toggle('nite', night > .5); let i = stops.length - 1; while (i && stops[i].top > y) i--;
  if (stops[i].el.offsetTop !== stops[i].top) build(); // подстраховка, если сдвиг проскочил мимо наблюдателя
  if (i !== now) { now = i; stops.forEach((q, j) => q.cut.setAttribute('height', j < i ? q.h + 8 : 0)); } stops[i].cut.setAttribute('height', Math.max(0, y - stops[i].top + 4)); if (sy < -90) return;
  const ink = night > .5 ? '#fff6e2' : '#15121c'; g.save(); g.translate(x, sy); MISHA.on(g, () => { if (mode !== 'bike') { g.scale(17, -17); MISHA.ride(mode, ink); } else if (Math.abs(k) > 1) { g.rotate(Math.atan2(1, Math.abs(k)) * Math.sign(k)); g.scale(17 * Math.sign(k), -17); MISHA.rider(-y / 9, ink); } else { g.rotate(-k * .34); g.scale(20, -20); MISHA.front(y / 11, ink, k); } }); g.restore();
  const snow = SNOW.some(z => s > z[0] && s < z[1]); if (snow && !calm) { g.fillStyle = '#fff'; g.beginPath(); for (let n = 0; n < 60; n++) { const px = (n * 73.7 + Math.sin(t / 900 + n) * 14) % W, py = (n * 131.3 + t * .06 * (1 + n % 3 * .4) - scrollY * .3) % innerHeight, q = (py + innerHeight) % innerHeight; g.moveTo(px + 2.4, q); g.arc(px, q, 1.6 + n % 3 * .7, 0, 7); } g.fill(); }
};
window.COL = { build: () => { if (stale()) build(); H = innerHeight; if (A[0]) A[0].y = H * EYE; }, rebuild: build, paint, toS: y => along('y', 's', y + H * EYE), toY: s => Math.max(0, along('s', 'y', s) - H * EYE), get end() { return col.offsetHeight; } };
}
}

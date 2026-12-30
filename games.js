// Подвал: догонялки с комбайном. Мишу ведут пальцем по полю, комбайн косит следом; заманили его на тюк или камень – он встал.
// Поле в «клетках»: x – сколько проехал, y – поперёк поля, всего F клеток. Рисунки из scenery.js и world.js, Миша из ride.js.
// На компьютере едут вправо, на телефоне (TALL) – вниз: меняются только PX, PY и рисунки, правила одни.
{
const $ = id => document.getElementById(id), cv = $('play'), cellar = $('cellar'); let g = cv.getContext('2d');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a), pickOf = a => a[Math.floor(Math.random() * a.length)], hash = (a, b) => { const v = Math.sin(a * 12.99 + b * 78.2) * 43758.5; return v - Math.floor(v); };
const INK = '#15121c', PAPER = '#fffdf4', TALL = matchMedia('(max-width:759px)').matches, LEN = 620, BAND = 1.75, FAR = 4.1; // длина заезда, половина ширины жатки, дальше FAR комбайн не отстаёт
const ZONES = [ // небо, поле, колосья, скошенное, что на горизонте, кто бродит, кто выбегает сбоку, как зовут
  { sky: '#8fdde4', crop: '#ffd23e', ear: '#c98a12', cut: '#ffedb0', back: ['yurt', 'poles', 'poplar'], beast: ['camel', '#e0a068', 1.7], wild: ['hens', 'hens', 'weed', 'weed', 'cat', 'dogs'], name: 'Степь' },
  { sky: '#ffc9b0', crop: '#f0a65a', ear: '#a8602a', cut: '#ffdcb0', back: ['peaks', 'pagoda', 'ridge'], beast: ['horse', '#8a5a3c', 1.6], wild: ['rocks', 'rocks', 'van', 'weed', 'hens', 'cat'], name: 'Горы Китая' },
  { sky: '#c4ecc0', crop: '#6fcf7d', ear: '#2f8f55', cut: '#cdebb8', back: ['karst', 'terraces', 'bamboo'], beast: ['buffalo', '#8d8a99', 1.35], wild: ['hens', 'hens', 'herd', 'van', 'dogs', 'cat'], name: 'Рисовые поля' },
  { sky: '#ffcf9d', crop: '#35ab70', ear: '#17694a', cut: '#9fdcae', back: ['palm', 'stilt', 'karst'], beast: ['rooster', PAPER, .95], tree: 1, wild: ['coco', 'coco', 'hens', 'dogs', 'herd', 'cat'], name: 'Джунгли Лаоса' },
  { sky: '#1d2358', crop: '#3d4790', ear: '#7480d6', cut: '#5a65b4', back: ['poles', 'stilt', 'poles'], beast: ['buffalo', '#8d8a99', 1.35], dark: 1, wild: ['van', 'van', 'dogs', 'dogs', 'hens', 'rocks'], name: 'Ночь' },
  { sky: '#a9dcff', crop: '#f6dc9b', ear: '#d09a3c', cut: '#fff3d4', back: ['palm', 'boat', 'palm'], beast: ['rooster', '#e9604f', .95], tree: 1, wild: ['crabs', 'crabs', 'balls', 'balls', 'dogs', 'hens'], name: 'Берег' },
], ZL = LEN / ZONES.length;
let W, H, u, top0, mx, F = 12, s, st = 'idle', keys = 0, last = 0, shown = '';

// ---------- правила ----------
const start = () => ({ x: 0, y: F / 2, ty: F / 2, vy: 0, gap: FAR, cy: F / 2, t: 0, stun: 0, boost: 0, choke: 0, shake: 0, spin: 0, loot: 0, lured: 0, next: 9, wild: 5, fork: 34, forks: [], combo: 0, side: Math.random() < .5 ? 1 : -1, things: [], bits: [], words: [], trail: [], cut: [], bag: [], warns: [], mind: 0 });
const zone = x => ZONES[clamp(Math.floor(x / ZL), 0, ZONES.length - 1)], ahead = () => ((TALL ? H : W) - mx) / u, tail = () => mx / u, speed = () => 3.5 + 2.1 * s.x / LEN, inFork = x => s.forks.find(f => x > f.a && x < f.b), RIVER = .55; // развилка: посередине река, перейти нельзя
const R = { bale: .8, stone: .6, beast: .75, palm: .45, hen: .42, weed: .6, van: 1.5, dog: .5, crab: .5, ball: .5, coco: .42, roll: .6, marsh: .55, gold: .6, water: .6, banana: .6, cat: .7 }, HARD = { bale: 1, stone: 1, palm: 1, roll: 1 }, GOOD = { marsh: 1, gold: 1, water: 1, banana: 1, cat: 1 }, FREE = { beast: 1, hen: 1, cat: 1, dog: 1, crab: 1 }, CROSS = { hen: 1, weed: 1, van: 1, cat: 1, dog: 1, crab: 1, ball: 1, coco: 1, roll: 1 };
const put = (t, x, y, more) => s.things.push({ t, x, y: more?.vy ? y : clamp(y, .9, F - .4), ...more }), beast = (x, y) => { const [art, fill, h] = zone(x).beast; put('beast', x, y, { art, fill, h, vy: rnd(.7, 1.3) * (y > F / 2 ? -1 : 1) }); };
// развилка: на одной стороне втрое больше ништяков и помех, на другой тихо и пусто; стороны меняются
const lane = (f, side) => side < 0 ? [.9, F / 2 - RIVER - .3] : [F / 2 + RIVER + .3, F - .4];
const spawnFork = f => {
  for (const side of [-1, 1]) { const [lo, hi] = lane(f, side), rich = side === f.rich; for (let x = f.a + 2; x < f.b - 1; x += rich ? rnd(2.9, 3.7) : rnd(6.5, 8.5)) { const y = rnd(lo + .4, hi - .4); if (rich) { const far = y > (lo + hi) / 2 ? lo + .7 : hi - .7; for (let i = 0; i < 3; i++) put('marsh', x + i * .8, far + rnd(-.3, .3)); if (Math.random() < .28) put('gold', x + 1.6, y); if (Math.random() < .8) put(pickOf(['bale', 'stone', 'bale']), x + 1, y); } else { put('marsh', x, y); if (Math.random() < .3) put('bale', x + 2.5, rnd(lo + .4, hi - .4)); } } }
};
const spawn = () => {
  if (s.next > s.fork && s.next < LEN - 45) { const f = { a: s.next + 3, b: s.next + 3 + rnd(20, 28), rich: Math.random() < .5 ? -1 : 1 }; s.forks.push(f); spawnFork(f); s.next = f.b + 3; s.fork = f.b + rnd(20, 32); return; }
  const x = s.next, hard = s.x / LEN, y = rnd(1.6, F - 1.4), block = zone(x).tree && Math.random() < .4 ? 'palm' : Math.random() < .3 ? 'stone' : 'bale'; s.next += rnd(5.6, 7) - 1.9 * hard;
  if (!s.bag.length) s.bag = ['lure', 'gate', 'lure', 'beasts', 'row', 'line', 'gate', 'water', 'banana'].sort(() => Math.random() - .5); const k = s.bag.pop();
  if (k === 'line') for (let i = 0; i < 6; i++) put(i === 5 && Math.random() < .5 ? 'gold' : 'marsh', x + i * .95, y + 1.5 * Math.sin(i * .9));
  if (k === 'lure') { put(block, x + 1.5, s.ty + rnd(-1, 1)); for (let i = 0; i < 3; i++) put('marsh', x + 2.6 + i * .9, s.ty + (s.ty > F / 2 ? -2.2 : 2.2)); } // стоит прямо на пути: увернись в последний момент, комбайн не успеет
  if (k === 'gate') { put(block, x, y - 1.9); put('bale', x + .6, y + 1.9); for (let i = 0; i < 4; i++) put('marsh', x - .6 + i * .9, y); }
  if (k === 'row') { const hole = Math.floor(rnd(0, 4)); for (let i = 0; i < 4; i++) if (i !== hole) put(i % 2 ? 'bale' : block, x + rnd(-.4, .4), 1.5 + i * (F - 3) / 3); else put('marsh', x, 1.5 + i * (F - 3) / 3); }
  if (k === 'beasts') { beast(x, rnd(1, F * .33)); beast(x + 1.6, rnd(F * .6, F - 1)); if (hard > .4) beast(x + 3, rnd(F * .25, F * .75)); }
  if (k === 'water') { put('water', x + .6, y); put('stone', x, y - 1.6); put('stone', x + 1, y + 1.6); }
  if (k === 'banana') { put('banana', x, y); put('bale', x + 3, y + rnd(-1.5, 1.5)); put('bale', x + 4.4, y + rnd(-2.5, 2.5)); }
};
// случайности с боков: сначала с этого края мигает значок, через секунду выбегают
const surprise = (again) => {
  const p = s.x / LEN, x = s.x + speed() * rnd(1.4, 2.1), f = inFork(x), side = f && Math.random() < .75 ? f.rich : Math.random() < .5 ? -1 : 1, edge = side < 0 ? -1 : F + 1, k = pickOf(zone(x).wild), go = { wait: .85 }, run = (t, n, gapY, spread, v0, v1, more) => { for (let i = 0; i < n; i++) put(t, x + rnd(-spread, spread), edge + side * i * gapY, { ...go, vy: -side * rnd(v0, v1), hop: rnd(0, 6), ...more }); };
  if (k === 'hens') run('hen', 3 + Math.floor(rnd(0, 3 + 4 * p)), .7, 1.4, 2.8, 3.9); if (k === 'crabs') run('crab', 3 + Math.floor(rnd(0, 4)), .9, 1.8, 2, 3.2); if (k === 'weed') run('weed', 2 + Math.floor(p * 3), 1.4, 2, 3.4, 4.8, { vx: rnd(-.8, .8) });
  if (k === 'rocks') run('roll', 2 + Math.floor(p * 3), 1.8, 1.8, 3, 4.4); if (k === 'coco') run('coco', 3 + Math.floor(rnd(0, 3)), 1.1, 2, 3.4, 4.8); if (k === 'balls') run('ball', 2 + Math.floor(rnd(0, 3)), 1.3, 2, 2.8, 4.4);
  if (k === 'van') run('van', 1, 0, 0, 5.2, 6); if (k === 'cat') run('cat', 1, 0, 0, 1.5, 1.9); if (k === 'dogs') run('dog', 2 + Math.floor(p * 2.5), 1, .8, 3.2, 3.8, { hunt: 2.6 });
  if (k === 'herd') { const [art, fill, h] = zone(x).beast; run('beast', 3, 1.7, .5, 2, 2.5, { art, fill, h, cross: 1 }); }
  s.warns.push({ side, x, t: s.t }); if (!again) { s.wild = s.t + (3.3 - 1.8 * p) * rnd(.7, 1.25); if (Math.random() < p * .8) surprise(true); }
};
// серия без столкновений множит ништяки, до ×4
const mult = () => Math.min(4, 1 + Math.floor(s.combo / 12)), gain = (v, x, y) => { v *= mult(); s.loot += v; word('+' + v, x, y); }, hurt = (sec, text) => { if (mult() > 1) word('Серия сбита', s.x + 1.5, s.y + 1.5); s.combo = 0; s.stun = Math.max(s.stun, sec); s.shake = .25; word(text, s.x, s.y - 2); burst(s.x, s.y, 8, ['#ffd23e', PAPER]); };
const word = (text, x, y) => s.words.push({ text, x, y, t: s.t }), burst = (x, y, n, c, v = 3) => { for (let i = 0; i < n; i++) s.bits.push({ x, y, z: rnd(.2, 1), vx: rnd(-v, v), vy: rnd(-v, v) * .6, vz: rnd(1, 4), c: pickOf(c), t: rnd(.4, .9) }); };
const step = dt => {
  s.t += dt; for (const k of ['stun', 'boost', 'choke', 'shake']) s[k] = Math.max(0, s[k] - dt);
  const v0 = speed(), v = v0 * (s.stun > 0 ? .45 : 1) * (s.boost > 0 ? 1.4 : 1), vc = v0 * (s.choke > 0 ? .42 : 1.02 + .05 * s.x / LEN), f = inFork(s.x);
  if (st !== 'play') pilot(dt, .1); else if (keys) s.ty = clamp(s.ty + keys * 11 * dt, .9, F - .4); if (s.t > s.wild && s.x < LEN - 14 && s.x > 8) surprise();
  let lo = .9, hi = F - .4; if (f) { if (!f.side) { f.side = s.y < F / 2 ? -1 : 1; if (Math.abs(s.y - F / 2) < RIVER + .2 && st === 'play') { hurt(.9, 'Бултых!'); } } [lo, hi] = lane(f, f.side); }
  const want = clamp((s.ty - s.y) * 9, -9, 9) * (s.stun > 0 ? .4 : 1); s.vy += (want - s.vy) * Math.min(1, 14 * dt); s.y = clamp(s.y + s.vy * dt, Math.min(lo, s.y + 6 * dt), Math.max(hi, s.y - 6 * dt)); if (s.y < lo) s.y = Math.min(lo, s.y + 8 * dt); if (s.y > hi) s.y = Math.max(hi, s.y - 8 * dt);
  const was = zone(s.x); s.x += v * dt; if (st === 'play' && (zone(s.x) !== was || s.t === dt)) s.words.push({ text: zone(s.x).name, place: 1, t: s.t + .8 }); s.gap = Math.min(FAR, s.gap + (v - vc) * dt); const nose = s.x - s.gap; s.spin += (s.choke > 0 ? .6 : 7) * dt;
  if (s.choke <= 0) s.cy = clamp(s.cy + clamp((s.y - s.cy) * 1.9, -1, 1) * (1.9 + 1.3 * s.x / LEN) * dt, BAND, F - BAND + .6);
  const nf = inFork(nose + .6); if (nf?.side) { const [a, b] = lane(nf, nf.side), to = clamp(s.cy, Math.min(a + BAND - .5, b - BAND), Math.max(a + BAND - .5, b - BAND + .2)); s.cy += (to - s.cy) * Math.min(1, 7 * dt); }
  s.trail.push([s.x - .5, s.y]); s.cut.push([nose, s.cy]); while (s.trail[0]?.[0] < s.x - tail() - 1) s.trail.shift(); while (s.cut[1]?.[0] < s.x - tail() - 1) s.cut.shift();
  while (s.next < s.x + ahead() + 3 && s.next < LEN - 6) spawn();
  for (const o of s.things) {
    if (o.wait > 0) { o.wait -= dt; continue; } if (CROSS[o.t] || o.cross) {
      if (o.hunt > 0) { o.hunt -= dt; o.vy = clamp((s.y - o.y) * 3, -3.7, 3.7); o.x += speed() * .62 * dt; } // собаки бегут за Мишей, потом отстают
      const was = o.y; o.y += o.vy * dt; o.x += (o.vx || 0) * dt; if ((was - F / 2) * (o.y - F / 2) <= 0 && inFork(o.x)) { o.y = was; o.vy *= -1; o.hunt = 0; } if (o.vy > 0 ? o.y > F + 3 : o.y < -3) o.gone = true; }
    const dx = o.x - s.x, dy = o.y - s.y, r = R[o.t], flat = r * .55 + .12, hitX = TALL ? flat + .3 : r + .4, hitY = GOOD[o.t] ? r + .45 : TALL ? r * .8 + .3 : flat;
    if (FREE[o.t]) { const near = o.x - nose < 2.6 && Math.abs(o.y - s.cy) < BAND + 1.2; if (near) { o.vy = 5 * (o.y < s.cy ? -1 : 1); o.hunt = 0; } if (o.t === 'beast' && !o.cross) { o.y += o.vy * dt; if (!near && (o.y < .9 || o.y > F - .4)) o.vy = -Math.sign(o.y - F / 2) * Math.abs(o.vy); } } // звери от комбайна разбегаются
    if (Math.abs(dx) < (GOOD[o.t] ? r + .4 : hitX) && Math.abs(dy) < hitY) {
      if (GOOD[o.t]) { o.gone = true; s.combo++; const v = { gold: 5, cat: 10 }[o.t] || 1; gain(v, o.x, o.y - 1.3); s.gap += .1; if (o.t === 'water') { s.gap = Math.min(FAR, s.gap + 2); word('Вода!', o.x, o.y - 2); } if (o.t === 'banana') { s.boost = 3; word('Банан! Таран', o.x, o.y - 2); } if (o.t === 'cat') word('Кошка с тобой!', o.x, o.y - 2.2); }
      else if (s.boost > 0) { o.gone = true; s.shake = .2; burst(o.x, o.y, 14, o.t === 'bale' ? ['#ffd23e', '#c98a12'] : ['#a9a4b3', '#5d5969']); } else if (!o.hit) { o.hit = true; hurt({ hen: .4, crab: .4, ball: .4, coco: .5, weed: .5, dog: .6, van: 1.2 }[o.t] || 1, { beast: 'Ой, простите!', hen: 'Ко-ко-ко!', weed: 'Перекати-поле!', van: 'Биииип!', dog: 'Гав!', crab: 'Щёлк!', coco: 'Бонк!', ball: 'Бумс!', roll: 'Камнепад!' }[o.t] || 'Бам!'); if (o.t !== 'beast' && o.t !== 'van' && o.t !== 'palm') o.gone = o.t !== 'hen' && o.t !== 'dog' && o.t !== 'crab'; }
    }
    if (!o.gone && o.x < nose + .1 && o.x > nose - 1 && Math.abs(o.y - s.cy) < BAND + (HARD[o.t] ? .3 : 0)) {
      if (HARD[o.t]) { o.gone = true; s.choke = 1.45; s.shake = .4; s.lured++; gain(3, nose - .2, s.cy - 1.4); word(pickOf(['Подавился!', 'Застрял!', 'Хрусть!']), nose - .6, s.cy - 2.5); burst(o.x, o.y, 26, o.t === 'bale' ? ['#ffd23e', '#c98a12', '#ffedb0'] : ['#a9a4b3', '#5d5969', PAPER], 5); } else if (GOOD[o.t]) { o.gone = true; burst(o.x, o.y, 5, ['#ffd3e0', PAPER]); }
    }
  }
  if (s.choke <= 0 && Math.random() < dt * 40) s.bits.push({ x: nose + rnd(-.2, .3), y: s.cy + rnd(-BAND, BAND), z: rnd(.2, .8), vx: rnd(-3, -1), vy: rnd(-.6, .6), vz: rnd(1.5, 3.5), c: zone(nose).ear, t: rnd(.3, .7) });
  for (const b of s.bits) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vz -= 9 * dt; b.z = Math.max(0, b.z + b.vz * dt); }
  s.bits = s.bits.filter(b => b.t > 0).slice(-160); s.words = s.words.filter(w => s.t - w.t < 1); s.things = s.things.filter(o => !o.gone && o.x > s.x - tail() - 2); s.warns = s.warns.filter(w => s.t - w.t < .85); s.forks = s.forks.filter(q => q.b > s.x - tail() - 3);
  if (st !== 'play') { s.gap = Math.max(1.4, s.gap); if (s.x > ZL * 2) s = start(); return; }
  if (s.gap < .35 && Math.abs(s.y - s.cy) < BAND + .1) end(false); else if (s.gap < 0) s.gap = 0; else if (s.x >= LEN) end(true);
};
// сам ведёт Мишу: на заставке и в проверке баланса. lag – как редко смотрит на дорогу, err – промах рукой
const pilot = (dt, lag, err = 0, like = 1) => { // like – куда сворачивать на развилке: 1 к ништякам, -1 где тихо
  if ((s.mind -= dt) > 0) return; s.mind = lag; let best = 1e9, to = s.ty; const f = inFork(s.x), soon = f || s.forks.find(q => q.a > s.x && q.a < s.x + 7), [lo, hi] = f?.side ? lane(f, f.side) : [1, F - .5];
  for (let y = lo; y <= hi; y += .5) { let c = Math.abs(y - s.y) * .25 + Math.abs(y - F / 2) * .06; if (soon && !f) c += (Math.abs(y - F / 2) < 1 ? 9 : 0) + ((y < F / 2 ? -1 : 1) === soon.rich * like ? 0 : 3);
    for (const o of s.things) { const dx = o.x - s.x; if (o.wait > 0 || dx < -.6 || dx > 6) continue; const oy = o.y + (o.vy || 0) * Math.max(0, dx) / speed(), d = Math.abs(oy - y); if (GOOD[o.t]) c -= d < .8 ? 1.2 / (1 + dx * .3) : 0; else if (d < (TALL ? R[o.t] * .8 + .7 : R[o.t] * .55 + .75)) c += 14 / (1 + Math.abs(dx) * .5); } if (c < best) { best = c; to = y; } }
  s.ty = clamp(to + rnd(-err, err), .9, F - .4);
};

// ---------- рисунки ----------
const OWN = {
  water: () => pen().to(.2, 0, 0, .3, 0, 2.2).s(.1, 2.7, .45, 3).to(.45, 3.5, 1.15, 3.5, 1.15, 3).s(1.5, 2.7, 1.6, 2.2).to(1.6, .3, 1.4, 0, .2, 0, 0, .3, 0, .9, 1.6, .9, 1.6, 1.8, 0, 1.8),
  banana: () => pen().to(.1, 1.7).s(.6, .6, 1.7, 0, 2.9, .4, 3.6, 1.4).to(3.95, 1.85, 3.5, 2.05).s(2.7, 1.2, 1.6, 1.1, .8, 1.8).to(.1, 1.7),
  marsh: () => pen().to(0, 1.3).s(.7, 1.6, 1.5, 1.3).to(1.5, 0).s(.7, -.3, 0, 0).to(0, 1.3).s(.7, 1, 1.5, 1.3),
  stone: () => pen().to(-1.3, 0).s(-1.2, .8, -.4, 1.35, .5, 1.15, 1.2, .6, 1.4, 0).to(-1.3, 0, -.2, 0, -.5, .45, -.15, .8, -.5, .45, -.2, 0, -1.3, 0),
  dog: () => pen().to(.4, 0, .6, 1.3).s(.2, 1.7, -.4, 2.6).to(-.1, 2.6).s(.5, 1.9, 1, 2, 2.6, 2.1, 3, 2.5, 3.05, 3).to(3, 3.6, 3.5, 3.15, 4.2, 2.9, 4.35, 2.5, 3.6, 2.4).s(3.3, 1.9, 3.1, 1.3).to(3.1, 0, 2.7, 0, 2.6, 1.2, 1.1, 1.1, .9, 0, .4, 0),
  crab: () => pen().to(2, .3).o(2, 1.1, 1.2, -90, 270, .8).to(2.9, 1.6, 3.3, 2).o(3.7, 2.4, .5, -140, 170).to(3.3, 2, 2.9, 1.6, 1.1, 1.6, .7, 2).o(.3, 2.4, .5, -40, -350).to(.7, 2, 1.1, 1.6, 1.2, .4, .6, 0, 1.2, .4, 2.8, .4, 3.4, 0, 2.8, .4, 2, .3),
  ball: () => pen().o(1, 1, 1, -90, 270).s(.5, 1, 1, 2).s(1.5, 1, 1, 0),
  gold: () => OWN.marsh(),
  van: () => pen().to(1.6, 0).o(1.6, .7, .7, -90, 270).o(1.6, .7, .7, -90, 90).to(0, 1.4, 0, 4.1, 5, 4.1, 5, 1.4, 5.3, 1.4, 5.3, 4).s(5.5, 4.25, 6.8, 4.2, 7.2, 4).to(7.9, 2.8, 5.9, 2.8, 5.9, 3.7, 6.9, 3.7, 7.5, 2.8, 7.9, 2.8).s(8.9, 2.7, 9.3, 2.3, 9.3, 1.4).to(7.5, 1.4).o(7.5, .7, .7, 90, -270).to(1.6, 1.4),
  bale: () => { const p = pen().o(2, 2, 2, -90, 270); for (let i = 0; i <= 50; i++) { const a = -Math.PI / 2 + i * .3, q = 1.75 - i * .031; p.to(2 + q * Math.cos(a), 2 + q * Math.sin(a)); } return p; },
}, shape = {}, dots = n => shape[n] ??= (() => { let p = OWN[n] ? OWN[n]().p.slice(1) : DRAW[n]().p; if (ZONES.some(z => z.beast[0] === n)) { while (!p[1][1]) p = p.slice(1); while (!p[p.length - 2][1]) p = p.slice(0, -1); } const xs = p.map(q => q[0]), a = Math.min(...xs), b = Math.max(...xs), h = Math.max(...p.map(q => q[1])); return p.map(q => [(q[0] - (a + b) / 2) / h, q[1] / h]); })(); // высота 1, середина в нуле
const X = x => mx + (x - s.x) * u, Y = y => top0 + y * u, PX = (x, y) => TALL ? y * u : X(x), PY = (x, y) => TALL ? X(x) : Y(y), deep = y => TALL ? 1 : .86 + .24 * y / F, stroke = (w, c = INK) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
const sprite = (n, px, py, h, fill, w = 2.4, c) => { g.beginPath(); for (const q of dots(n)) g.lineTo(px + q[0] * h, py - q[1] * h); if (fill) { g.fillStyle = fill; g.fill(); } stroke(w, c); };
const shade = (px, py, r) => { g.beginPath(); g.ellipse(px, py, r, r * .3, 0, 0, 7); g.fillStyle = 'rgba(21,18,28,.2)'; g.fill(); };
const poly = (fill, w, ...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (w) stroke(w); }, box = (x, y, w, h, r, fill, lw = .07) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); if (lw) stroke(lw); }, ball = (x, y, r, fill, lw = .07) => { g.beginPath(); g.arc(x, y, r, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) stroke(lw); };

const RED = '#e5402f', DARK = '#a62a20', STEEL = '#4a4658', GOLD = '#ffc928';
const combine = (px, py, k) => { // нос жатки в нуле, y вниз; кузов за ней
  const angry = s.gap < 2 && s.choke <= 0, bob = s.choke > 0 ? Math.sin(s.t * 60) * .05 : Math.sin(s.t * 22) * .025, wheel = (x, y, r, a) => { ball(x, y, r, '#26222e', .08); g.setLineDash([.16, .14]); g.beginPath(); g.arc(x, y, r - .09, a, a + 7); stroke(.12, '#5d5969'); g.setLineDash([]); ball(x, y, r * .56, GOLD, .07); for (let i = 0; i < 5; i++) ball(x + Math.cos(a + i * 1.257) * r * .33, y + Math.sin(a + i * 1.257) * r * .33, r * .08, INK, 0); ball(x, y, r * .13, PAPER, .05); };
  g.save(); g.translate(px, py); g.scale(k, k); g.lineJoin = g.lineCap = 'round'; g.beginPath(); g.ellipse(-4, .15, 3.4, .5, 0, 0, 7); g.fillStyle = 'rgba(21,18,28,.22)'; g.fill();
  g.save(); g.translate(0, bob);
  wheel(-6.35, -.5, .6, s.x * 1.6); poly(STEEL, .07, -5.9, -.75, -2.6, -.75, -2.6, -.4, -5.9, -.4);
  g.beginPath(); g.moveTo(-3.7, -3.55); g.lineTo(-7.5, -4.25); stroke(.42); g.beginPath(); g.moveTo(-3.7, -3.55); g.lineTo(-7.5, -4.25); stroke(.26, GOLD); poly(STEEL, .07, -7.65, -4.45, -7.3, -4.38, -7.4, -3.75, -7.85, -3.8); // труба выгрузки
  g.beginPath(); g.moveTo(-6.6, -3.35); g.quadraticCurveTo(-5.6, -4.35, -4.3, -3.35); g.closePath(); g.fillStyle = GOLD; g.fill(); stroke(.07); poly(DARK, .08, -6.95, -3.6, -3.75, -3.6, -4.05, -2.85, -6.65, -2.85); // зерно в бункере
  g.beginPath(); g.moveTo(-7.1, -1.0); g.quadraticCurveTo(-7.45, -2.7, -6.7, -2.95); g.lineTo(-3.4, -2.95); g.lineTo(-3.1, -1.7); g.lineTo(-2.1, -1.35); g.lineTo(-2.1, -.7); g.lineTo(-6.6, -.7); g.closePath(); g.fillStyle = RED; g.fill(); stroke(.09); // кузов
  poly(PAPER, .05, -7.24, -1.95, -3.18, -1.95, -3.1, -1.7, -7.2, -1.7); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-6.7 + i * .22, -1.4); g.lineTo(-6.7 + i * .22, -1.02); stroke(.06, DARK); } g.fillStyle = PAPER; g.font = '600 .72px Jost, Futura, sans-serif'; g.textAlign = 'center'; g.fillText('30', -5, -2.2);
  box(-6.35, -3.95, .2, .75, .08, STEEL, .06); if (s.choke > 0 || Math.floor(s.t * 6) % 2) for (let i = 0; i < 3; i++) { const a = (s.t * 1.4 + i / 3) % 1; g.globalAlpha = (1 - a) * .8; ball(-6.3 - a * 1.6, -4.1 - a * 1.3, .15 + a * .4, s.choke > 0 ? '#5d5969' : '#cfcad8', 0); g.globalAlpha = 1; }
  poly('#c4ecff', .09, -3.35, -4.6, -1.95, -4.6, -1.45, -2.5, -1.9, -2.0, -3.35, -2.0); // кабина и комбайнёр
  g.save(); g.beginPath(); g.moveTo(-3.3, -4.55); g.lineTo(-2, -4.55); g.lineTo(-1.5, -2.5); g.lineTo(-1.9, -2.05); g.lineTo(-3.3, -2.05); g.closePath(); g.clip();
  box(-3.1, -2.75, .95, 1.1, .3, '#4a78e0', .06); ball(-2.55, -3.2, .42, '#f3c9a5', .06); g.beginPath(); g.arc(-2.55, -3.32, .44, Math.PI, 0); g.closePath(); g.fillStyle = '#35ab70'; g.fill(); stroke(.06); g.beginPath(); g.moveTo(-2.15, -3.32); g.lineTo(-1.8, -3.28); stroke(.11, '#1f7a4c');
  ball(-2.36, -3.16, .055, INK, 0); g.beginPath(); g.moveTo(-2.52, angry ? -3.36 : -3.3); g.lineTo(-2.22, angry ? -3.24 : -3.32); stroke(.07); g.beginPath(); g.moveTo(-2.55, -2.98); g.quadraticCurveTo(-2.35, -3.1, -2.1, -2.96); stroke(.13, '#6b4a30');
  const fist = angry ? -3.55 + Math.sin(s.t * 16) * .22 : -2.65; g.beginPath(); g.moveTo(-2.6, -2.45); g.lineTo(-1.98, fist + .25); stroke(.24); g.beginPath(); g.moveTo(-2.6, -2.45); g.lineTo(-1.98, fist + .25); stroke(.14, '#4a78e0'); ball(-1.98, fist, .15, '#f3c9a5', .05); g.restore();
  g.beginPath(); g.moveTo(-3, -4.3); g.lineTo(-3.2, -3.5); stroke(.07, PAPER); box(-3.6, -4.88, 1.95, .32, .14, RED, .08); box(-2.95, -5.1, .3, .22, .08, Math.floor(s.t * 5) % 2 ? '#ffb300' : '#ff7a1a', .06);
  poly(STEEL, .08, -2.3, -1.65, -1.55, -1.75, -.55, -.75, -.55, -.15, -1.9, -.55); for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-2 + i * .42, -1.45 + i * .28); g.lineTo(-1.8 + i * .4, -.72 + i * .15); stroke(.05, '#7d7a8a'); }
  wheel(-3.1, -1.02, 1.12, s.x * .9); ball(-1.72, -2.0, .2, '#fff3b0', .07); g.beginPath(); g.moveTo(-1.98, -2.32); g.lineTo(-1.5, -2.16); stroke(.12); g.restore();
  // жатка: тянется поперёк поля, мотовило крутится
  const half = s.half || BAND, a0 = -half - .2, a1 = half + .2, reel = -.45; box(-1.05, a0 - .3, .42, a1 - a0 + .35, .12, DARK, .08);
  for (let y = a0; y < a1 - .1; y += .34) poly(PAPER, .045, .02, y, .36, y + .13, .02, y + .26); box(-.12, a0 - .1, .18, a1 - a0 + .15, .06, STEEL, .06);
  const bars = [0, 1, 2, 3, 4, 5].map(i => s.spin + i * Math.PI / 3).sort((a, b) => Math.sin(a) - Math.sin(b)); for (const a of bars) { const x = reel + Math.cos(a) * .52, z = Math.sin(a) * .42 + .35, front = Math.sin(a) > 0; g.beginPath(); g.moveTo(x, a0 - z); g.lineTo(x, a1 - z); stroke(.2); g.beginPath(); g.moveTo(x, a0 - z); g.lineTo(x, a1 - z); stroke(.11, front ? GOLD : '#c98a12'); if (front) { g.beginPath(); for (let y = a0 + .25; y < a1; y += .45) { g.moveTo(x, y - z); g.lineTo(x + .14, y - z + .2); } stroke(.05); } }
  for (const y of [a0, a1]) { ball(reel, y - .35, .56, y === a1 ? RED : DARK, .08); for (let i = 0; i < 3; i++) { const a = s.spin + i * Math.PI / 3; g.beginPath(); g.moveTo(reel - Math.cos(a) * .5, y - .35 - Math.sin(a) * .5); g.lineTo(reel + Math.cos(a) * .5, y - .35 + Math.sin(a) * .5); stroke(.06); } ball(reel, y - .35, .14, GOLD, .05); }
  if (s.choke > 0) for (let i = 0; i < 3; i++) { const a = s.t * 5 + i * 2.1; sprite('marsh', -2.5 + Math.cos(a) * 1.1, -5.5 + Math.sin(a) * .25, 0, ''); ball(-2.5 + Math.cos(a) * 1.2, -5.5 + Math.sin(a) * .3, .13, GOLD, .05); } // звёздочки
  g.restore();
};

// комбайн спереди: едет на нас сверху вниз, нос жатки в нуле
const combineFront = (px, py, k) => {
  const angry = s.gap < 2.4 && s.choke <= 0, bob = s.choke > 0 ? Math.sin(s.t * 60) * .05 : Math.sin(s.t * 22) * .025, w = BAND + .2; g.save(); g.translate(px, py); g.scale(k, k); g.lineJoin = g.lineCap = 'round'; g.save(); g.translate(0, bob);
  for (const x of [-1.42, 1.42]) { box(x - .34, -2.55, .68, 1.75, .26, '#26222e', .08); for (let i = 0; i < 5; i++) { const y = ((i / 5 + s.x * .3) % 1) * 1.55; g.beginPath(); g.moveTo(x - .26, -2.45 + y); g.lineTo(x, -2.33 + y); g.lineTo(x + .26, -2.45 + y); stroke(.07, '#5d5969'); } }
  g.beginPath(); g.moveTo(-1.1, -5.25); g.quadraticCurveTo(0, -6.1, 1.1, -5.25); g.closePath(); g.fillStyle = GOLD; g.fill(); stroke(.07); poly(DARK, .08, -1.5, -5.5, 1.5, -5.5, 1.25, -4.7, -1.25, -4.7);
  box(-1.75, -5.7, .22, 1.2, .08, STEEL, .06); for (let i = 0; i < 3; i++) { const a = (s.t * 1.4 + i / 3) % 1; g.globalAlpha = (1 - a) * .8; ball(-1.64 - a * .5, -5.9 - a * 1.3, .15 + a * .4, s.choke > 0 ? '#5d5969' : '#cfcad8', 0); g.globalAlpha = 1; }
  poly(RED, .09, -1.35, -3.3, 1.35, -3.3, 1.2, -1.15, -1.2, -1.15); box(-.8, -2.75, 1.6, .7, .12, STEEL, .06); for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-.62 + i * .25, -2.62); g.lineTo(-.62 + i * .25, -2.18); stroke(.06, '#8d8a99'); } g.fillStyle = PAPER; g.font = '600 .6px Jost, Futura, sans-serif'; g.textAlign = 'center'; g.fillText('30', 0, -1.45);
  for (const x of [-1.05, 1.05]) { ball(x, -2.4, .21, '#fff3b0', .07); g.beginPath(); g.moveTo(x * 1.25, -2.86); g.lineTo(x * .72, -2.68); stroke(.12); }
  poly('#c4ecff', .09, -1.02, -5.05, 1.02, -5.05, 1.22, -3.3, -1.22, -3.3); g.save(); g.beginPath(); g.moveTo(-.98, -5); g.lineTo(.98, -5); g.lineTo(1.16, -3.35); g.lineTo(-1.16, -3.35); g.clip();
  box(-.62, -3.85, 1.24, 1, .3, '#4a78e0', .06); ball(0, -4.22, .43, '#f3c9a5', .06); g.beginPath(); g.arc(0, -4.34, .45, Math.PI, 0); g.closePath(); g.fillStyle = '#35ab70'; g.fill(); stroke(.06); g.beginPath(); g.moveTo(-.42, -4.32); g.lineTo(.42, -4.32); stroke(.13, '#1f7a4c');
  for (const x of [-1, 1]) { ball(x * .16, -4.14, .05, INK, 0); g.beginPath(); g.moveTo(x * .3, angry ? -4.36 : -4.28); g.lineTo(x * .07, angry ? -4.23 : -4.29); stroke(.07); } g.beginPath(); g.moveTo(-.24, -3.96); g.quadraticCurveTo(0, -4.1, .24, -3.96); stroke(.13, '#6b4a30');
  const fist = angry ? -4.45 + Math.sin(s.t * 16) * .22 : -3.6; g.beginPath(); g.moveTo(.5, -3.55); g.lineTo(.82, fist + .22); stroke(.24); g.beginPath(); g.moveTo(.5, -3.55); g.lineTo(.82, fist + .22); stroke(.14, '#4a78e0'); ball(.82, fist, .15, '#f3c9a5', .05); g.restore();
  g.beginPath(); g.moveTo(-.75, -4.8); g.lineTo(-.95, -4); stroke(.07, PAPER); box(-1.2, -5.36, 2.4, .32, .14, RED, .08); box(-.17, -5.6, .34, .24, .08, Math.floor(s.t * 5) % 2 ? '#ffb300' : '#ff7a1a', .06); g.restore();
  poly(STEEL, .08, -.75, -1.5, .75, -1.5, 1, -.9, -1, -.9); box(-w - .1, -1.32, w * 2 + .2, .42, .12, DARK, .08); for (let x = -w; x < w - .1; x += .34) poly(PAPER, .045, x, -.02, x + .13, .32, x + .26, -.02); box(-w - .05, -.16, w * 2 + .1, .18, .06, STEEL, .06);
  const bars = [0, 1, 2, 3, 4, 5].map(i => s.spin + i * Math.PI / 3).sort((a, b) => Math.sin(a) - Math.sin(b)); for (const a of bars) { const y = -.62 - Math.cos(a) * .44, near = Math.sin(a) > 0; if (!near && Math.abs(Math.cos(a)) < .5) continue; g.beginPath(); g.moveTo(-w, y); g.lineTo(w, y); stroke(.2); g.beginPath(); g.moveTo(-w, y); g.lineTo(w, y); stroke(.11, near ? GOLD : '#c98a12'); if (near) { g.beginPath(); for (let x = -w + .2; x < w; x += .45) { g.moveTo(x, y); g.lineTo(x, y + .2); } stroke(.05); } }
  for (const x of [-w - .12, w + .12]) box(x - .16, -1.4, .32, 1.36, .14, RED, .08); if (s.choke > 0) for (let i = 0; i < 3; i++) { const a = s.t * 5 + i * 2.1; ball(Math.cos(a) * 1.2, -6.1 + Math.sin(a) * .3, .13, GOLD, .05); } g.restore();
};

const HIGH = { bale: 1.45, stone: .85, palm: 2.6, hen: .95, weed: 1.1, van: 1.9, cat: 1.15, dog: 1.15, crab: .8, ball: 1, coco: .8, roll: 1.05 }, FILL = { bale: '#ffe07a', stone: '#a9a4b3', palm: '', weed: '#d9b36a', van: PAPER, cat: '#ff9a4a', dog: '#b98a5e', crab: '#e9604f', coco: '#8a5a3c', roll: '#a9a4b3' };
const thing = o => { const px = PX(o.x, o.y), py = PY(o.x, o.y), k = u * deep(o.y), w = Math.max(1.8, u * .06); if (o.wait > 0) return;
  if (FREE[o.t] || o.t === 'van') { const [art, fill, h] = o.t === 'beast' ? [o.art, o.fill, o.h] : [{ hen: 'rooster' }[o.t] || o.t, o.t === 'hen' ? ['#fffdf4', '#e9604f', '#ffd23e'][Math.floor(o.hop) % 3] : FILL[o.t], HIGH[o.t]], hop = o.t === 'van' ? 0 : Math.abs(Math.sin(s.t * (o.t === 'hen' || o.t === 'dog' ? 16 : 7) + (o.hop || o.x))) * k * (o.t === 'hen' ? .2 : .08); shade(px, py, k * h * .42); g.save(); g.translate(px, py - hop); if (TALL ? o.vy < 0 && !(o.hunt > 0 && Math.abs(o.vy) < .5) : 0) g.scale(-1, 1); sprite(art, 0, 0, k * h, fill, w); g.restore(); if (o.t === 'cat') { g.font = `600 ${u * .4}px Jost, sans-serif`; g.textAlign = 'center'; stroke2('+10', px, py - k * 1.45); } }
  else if (o.t === 'weed' || o.t === 'ball' || o.t === 'coco' || o.t === 'roll') { const h = HIGH[o.t] * k; if (o.t !== 'weed') { const y = o.t === 'roll' ? 0 : Math.abs(Math.sin(s.t * 6 + o.hop)) * k * .5; shade(px, py, h * .4); g.save(); g.translate(px, py - y - h / 2); g.rotate(s.t * 5 * Math.sign(o.vy)); sprite(o.t === 'roll' ? 'stone' : 'ball', 0, h / 2, h, o.t === 'ball' ? ['#e9604f', '#4a78e0', '#ffd23e'][Math.floor(o.hop) % 3] : FILL[o.t], w); g.restore(); return; } const y = Math.abs(Math.sin(s.t * 5 + o.hop)) * k * .55; shade(px, py, k * .4); g.save(); g.translate(px, py - y - k * .5); g.rotate(s.t * 6 * Math.sign(o.vy)); sprite('bale', 0, k * .5, k, FILL.weed, w); g.restore(); }
  else if (GOOD[o.t]) { const lift = k * (.35 + .1 * Math.sin(s.t * 5 + o.x)); shade(px, py, k * .28); sprite(o.t, px, py - lift, k * { marsh: .55, gold: .8, water: 1.15, banana: .62 }[o.t], { marsh: '#ffd3e0', gold: '#ffc928', water: '#6aa0f0', banana: '#ffe14d' }[o.t], w); if (o.t === 'gold') { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + s.t * 2; g.moveTo(px + Math.cos(a) * k * .72, py - lift - k * .4 + Math.sin(a) * k * .72); g.lineTo(px + Math.cos(a) * k * .92, py - lift - k * .4 + Math.sin(a) * k * .92); } stroke(2.4, '#fffdf4'); } } else { shade(px, py, k * R[o.t]); sprite(o.t, px, py, k * HIGH[o.t], FILL[o.t], w); } };
const rider = () => { const k = u * deep(s.y) * (TALL ? .6 : .62), px = PX(s.x, s.y), py = PY(s.x, s.y), sway = s.stun > 0 ? Math.sin(s.t * 40) * .16 : 0; shade(px, py, k * (TALL ? .95 : 1.5));
  if (s.boost > 0) { g.beginPath(); for (let i = 0; i < 4; i++) { const a = (s.t * 9 + i) % 1; if (TALL) { const x = px + (i - 1.5) * k * .55; g.moveTo(x, py - k * 3.2); g.lineTo(x, py - k * (4.2 + a)); } else { const y = py - k * (.5 + i * .7); g.moveTo(px - k * (1.8 + i % 2 * .4), y); g.lineTo(px - k * (3 + a), y); } } stroke(4, '#ffe14d'); }
  g.save(); g.translate(px, py); g.rotate(TALL ? clamp(-s.vy * .04, -.35, .35) + sway : clamp(s.vy * .035, -.3, .3) + sway); g.scale(k, -k); MISHA.on(g, () => TALL ? MISHA.front(s.x * 1.6, INK, s.vy * .15) : MISHA.rider(-s.x * 1.6, INK)); g.restore(); };
const ears = (z, L, E) => { // колосья и стерня на куске поля
  const nose = s.x - s.gap, tall = new Path2D(), low = new Path2D(), d = TALL ? .72 : .62; let c = 0; for (let cx = Math.floor(L / d); cx < E / d; cx++) for (let q = 0; q < (F + (TALL ? .5 : 1.5)) / d; q++) { const x = (cx + hash(cx, q) * .8) * d, y = (q + (TALL ? 0 : .7) + hash(q, cx) * .5) * d; let mown = false; if (x < nose) { while (c < s.cut.length - 1 && s.cut[c][0] < x) c++; while (c > 0 && s.cut[c][0] > x) c--; mown = Math.abs(y - s.cut[c][1]) < BAND; } const px = PX(x, y), py = PY(x, y);
    if (mown) { low.moveTo(px, py); low.lineTo(px + 1, py - u * .1); } else { const w = Math.sin(x * .7 + s.t * 2.4 + y) * u * .07, h = u * .3; tall.moveTo(px, py); tall.lineTo(px + w, py - h); for (const q2 of [.45, .72]) { const k = w * q2; tall.moveTo(px + k - u * .085, py - h * (q2 + .26)); tall.lineTo(px + k, py - h * q2); tall.lineTo(px + k + u * .085, py - h * (q2 + .26)); } } }
  g.strokeStyle = z.ear; g.lineWidth = Math.max(1.3, u * .038); g.globalAlpha = .75; g.stroke(tall); g.globalAlpha = .45; g.stroke(low); g.globalAlpha = 1; };
const mow = z => { if (s.cut.length < 2) return; g.beginPath(); for (const [x, y] of s.cut) g.lineTo(PX(x, y - BAND), PY(x, y - BAND)); for (let j = s.cut.length - 1; j >= 0; j--) { const [x, y] = s.cut[j]; g.lineTo(PX(x, y + BAND), PY(x, y + BAND)); } g.closePath(); g.fillStyle = z.cut; g.fill(); };

const draw = () => {
  g.save(); if (s.shake > 0) g.translate(rnd(-1, 1) * s.shake * 16, rnd(-1, 1) * s.shake * 16); const L = s.x - tail() - 1, E = s.x + ahead() + 1.5;
  for (let i = 0; i < ZONES.length; i++) { // полосы местности: на компьютере слева направо, на телефоне сверху вниз
    const z = ZONES[i], a = Math.max(L, i ? i * ZL : -99), b = Math.min(E, i < ZONES.length - 1 ? (i + 1) * ZL : LEN + 1.5); if (a >= b) continue; const p0 = X(a), p1 = X(b); g.save(); g.beginPath(); if (TALL) g.rect(-20, p0, W + 40, p1 - p0); else g.rect(p0, -20, p1 - p0, H + 40); g.clip();
    if (TALL) { g.fillStyle = z.crop; g.fillRect(-20, p0, W + 40, p1 - p0); } else { g.fillStyle = z.sky; g.fillRect(p0, -20, p1 - p0, top0 + 20); g.fillStyle = z.crop; g.fillRect(p0, top0, p1 - p0, H - top0 + 20); }
    mow(z); ears(z, a, b); if (!TALL) for (let j = Math.floor(a * .35 / 5) - 1; j < b * .35 / 5 + 16; j++) { const px = X(s.x) + (j * 5 - s.x * .35) * u; if (px < p0 - 160 || px > p1 + 160) continue; sprite(z.back[Math.abs(j) % z.back.length], px, top0 + 1, u * (1.3 + hash(j, 3) * .7), z.back[Math.abs(j) % z.back.length] === 'poles' || z.back[Math.abs(j) % z.back.length] === 'palm' ? '' : z.cut, 1.8, 'rgba(21,18,28,.6)'); } g.restore();
  }
  if (E > LEN) { const a = X(LEN + 1.5), b = X(LEN + 4.2); if (TALL) { g.fillStyle = '#ffe9bd'; g.fillRect(-20, a, W + 40, H); g.fillStyle = '#5c9df5'; g.fillRect(-20, b, W + 40, H); sprite('palm', W * .2, b - 6, u * 2.6, ''); sprite('palm', W * .84, b - 2, u * 2.3, ''); sprite('boat', W * .62, b + u * 2.2, u * .9, PAPER); }
    else { g.fillStyle = '#ffcf9d'; g.fillRect(a, -20, W, top0 + 20); g.fillStyle = '#ffe9bd'; g.fillRect(a, top0, W, H); g.fillStyle = '#5c9df5'; g.fillRect(b, top0, W, H); sprite('palm', X(LEN + 2.4), Y(3), u * 3, ''); sprite('palm', X(LEN + 3), Y(9), u * 3.2, ''); sprite('boat', X(LEN + 6), Y(4), u * .9, PAPER); } }
  if (!TALL) { g.beginPath(); g.moveTo(-20, top0); g.lineTo(W + 20, top0); stroke(3); }
  for (const f of s.forks) { const n = Math.ceil((f.b - f.a) * 2), side = q => { for (let i = 0; i <= n; i++) { const k = q < 0 ? i : n - i, x = f.a + (f.b - f.a) * k / n, e = Math.min(1, Math.sin(Math.PI * k / n) * 5), y = F / 2 + q * RIVER * e * (1 + .12 * Math.sin(x * 2.1)); g.lineTo(PX(x, y), PY(x, y)); } }; g.beginPath(); side(-1); side(1); g.closePath(); g.fillStyle = '#5c9df5'; g.fill(); stroke(Math.max(2.4, u * .07));
    g.beginPath(); for (let x = f.a + 1.5; x < f.b - 1.2; x += 1.5) { const q = F / 2 + .2 * Math.sin(x * 5), px = PX(x, q), py = PY(x, q) + Math.sin(s.t * 3 + x) * u * .05, w = u * .2; g.moveTo(px - w, py); g.quadraticCurveTo(px - w / 2, py - w * .8, px, py); g.quadraticCurveTo(px + w / 2, py + w * .8, px + w, py); } stroke(Math.max(2, u * .06), '#fffdf4');
    for (const q of [-1, 1]) { const y = F / 2 + q * F / 4, x = f.a - .6, px = PX(x, y), py = PY(x, y), rich = q === f.rich, text = rich ? 'Ништяки' : 'Тихо', fs = clamp(u * .5, 16, 24), bw = fs * (rich ? 5.4 : 3.6); g.beginPath(); g.moveTo(px, py); g.lineTo(px, py - fs * 2.2); stroke(4); box(px - bw / 2, py - fs * 3.6, bw, fs * 1.8, 8, rich ? '#ffd3e0' : PAPER, 3); g.font = `600 ${fs}px Jost, Futura, sans-serif`; g.textAlign = 'center'; g.fillStyle = INK; g.fillText(text, px, py - fs * 2.35); } }
  g.beginPath(); for (const [x, y] of s.trail) g.lineTo(PX(x, y), PY(x, y)); stroke(Math.max(3, u * .1)); // его линия
  const at = o => TALL ? o.x : o.y, rows = [...s.things.map(o => [at(o), () => thing(o)]), [at(s), rider], [TALL ? s.x - s.gap : s.cy + .4, () => TALL ? combineFront(PX(0, s.cy), X(s.x - s.gap), u) : combine(X(s.x - s.gap), Y(s.cy + .4), u * deep(s.cy) * .92)]].sort((a, b) => a[0] - b[0]); for (const q of rows) q[1]();
  for (const b of s.bits) { g.fillStyle = b.c; g.fillRect(PX(b.x, b.y), PY(b.x, b.y) - b.z * u, u * .1, u * .1); }
  for (let i = 0; i < ZONES.length; i++) if (ZONES[i].dark) { // ночь: видно только вокруг Миши
    const a = X(Math.max(L, i * ZL)), b = X(Math.min(E, (i + 1) * ZL)); if (b <= a) continue; const cx = PX(s.x + 1.4, s.y), cy = PY(s.x + 1.4, s.y), q = g.createRadialGradient(cx, cy, u * 1.8, cx, cy, u * 5.6); q.addColorStop(0, 'rgba(12,14,46,0)'); q.addColorStop(1, 'rgba(12,14,46,.9)'); g.fillStyle = q; TALL ? g.fillRect(-20, a, W + 40, b - a) : g.fillRect(a, top0, b - a, H); }
  if (Math.floor(s.t * 8) % 2) for (const v of s.warns) { const e = v.side < 0 ? 26 : TALL ? W - 26 : H - 30, p = X(v.x), px = TALL ? e : p, py = TALL ? p : v.side < 0 ? top0 + 26 : e; ball(px, py, 17, '#d8322c', 3); g.fillStyle = PAPER; g.font = '600 24px Jost, sans-serif'; g.textAlign = 'center'; g.fillText('!', px, py + 8); }
  g.textAlign = 'center'; g.lineJoin = 'round'; for (const w of s.words) { const a = Math.max(0, s.t - w.t); g.globalAlpha = clamp(3 - a * 3, 0, 1); g.font = `600 ${clamp(u * .55, 18, 30)}px Jost, Futura, sans-serif`; const px = w.place ? W / 2 : clamp(TALL ? w.y * u + (w.text.length > 2 ? 0 : 0) : X(w.x), 90, W - 90), py = w.place ? (TALL ? H * .3 : Y(1.3)) : (TALL ? X(w.x) - u * 1.6 : Y(w.y)) - a * u * 1.1; stroke2(w.text, px, py); g.globalAlpha = 1; } g.restore();
  if (st !== 'play') return; const p = s.x / LEN, [x0, y0, x1, y1] = TALL ? [W - 13, 86, W - 13, H - 24] : [18, top0 - 14, W - 18, top0 - 14], qx = x0 + (x1 - x0) * p, qy = y0 + (y1 - y0) * p; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); stroke(8, 'rgba(255,253,244,.8)'); g.beginPath(); g.moveTo(x0, y0); g.lineTo(qx, qy); stroke(5); g.beginPath(); g.arc(qx, qy, 7, 0, 7); g.fillStyle = '#dfa02a'; g.fill(); stroke(3); // пройденный путь
};
const stroke2 = (text, x, y) => { g.strokeStyle = PAPER; g.lineWidth = 6; g.strokeText(text, x, y); g.fillStyle = INK; g.fillText(text, x, y); };

// ---------- ход игры ----------
// попытки и топ. Пока TOP в data.js пустой, видны только свои заезды; с адресом сервера (top_server.py) топ общий и попытки считает он
const keep = (k, v) => { try { if (v !== undefined) localStorage.setItem(k, JSON.stringify(v)); return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, clock = v => `${Math.floor(v / 60)}:${String(Math.round(v) % 60).padStart(2, '0')}`;
const TRIES = 3, free = () => location.hash === '#proverka', day = () => new Date().toLocaleDateString('sv'), used = () => { const a = keep('misha-tries'); return a?.d === day() ? a.n : 0; }, left = () => free() ? TRIES : Math.max(0, TRIES - used()); // #proverka – играть без счёта, для себя
const device = keep('misha-device') || keep('misha-device', Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('')) || '', api = async (path, body) => { const q = await fetch(TOP + path, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), a = await q.json(); if (!q.ok) throw a; return a; };
let runs = keep('misha-runs') || [], mine = null, run = null, common = null, by = 'loot';
const table = () => {
  const list = (common ? common[by] : runs.filter(q => by === 'loot' || q.won).sort((a, b) => by === 'loot' ? b.loot - a.loot || a.t - b.t : a.t - b.t || b.loot - a.loot)), me = q => common ? q.id === common.mine[by] : q === mine; let rows = list.slice(0, 3); const k = list.findIndex(me); if (k > 2) rows.push(list[k]);
  $('byLoot').setAttribute('aria-pressed', by === 'loot'); $('byTime').setAttribute('aria-pressed', by === 'time'); $('gwhose').textContent = common ? 'Общий топ' : 'Твои заезды. Общий топ откроется позже';
  $('glist').replaceChildren(...rows.map(q => { const li = document.createElement('li'), n = document.createElement('b'), v = document.createElement('span'); li.value = list.indexOf(q) + 1; if (me(q)) li.className = 'me'; n.textContent = q.n || 'Без ника'; v.textContent = by === 'loot' ? `${q.loot}, ${q.won ? 'до моря' : q.km + ' км'}` : `${clock(q.t)}, ${q.loot} шт.`; li.append(n, v); return li; }));
  if (!rows.length) { const li = document.createElement('li'); li.textContent = 'Пока никто не доехал до моря'; li.className = 'none'; $('glist').append(li); }
};
const refresh = async () => { if (!TOP) return; try { common = await api('/top?device=' + device); } catch { common = null; } if (st === 'over') table(); };
const size = () => { W = cv.clientWidth; H = cv.clientHeight; const r = Math.min(2, devicePixelRatio || 1); cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); if (TALL) { top0 = 0; u = clamp(W / 10.4, 30, 52); F = W / u; mx = Math.min(H * .47, u * 8.6); } else { top0 = Math.round(H * .26); u = (H - top0 - 14) / F; mx = Math.min(W * .44, u * 11.4); } }; // mx – где на экране Миша: от левого края или от верха
const show = (state, text) => {
  st = state; const n = left(); cellar.classList.toggle('playing', state === 'play'); cellar.classList.toggle('over', state === 'over'); $('gmsg').textContent = text; $('gscore').textContent = ''; $('gtable').hidden = state !== 'over'; if (state === 'over') table();
  $('go').disabled = !n; $('go').textContent = state === 'idle' ? 'Поехали' : 'Ещё раз'; $('gleft').textContent = n ? `Попыток на сегодня: ${n} из ${TRIES}` : 'Новые попытки будут завтра. Не хочешь ждать – возьми открытку сейчас.'; $('gbuy').hidden = n > 0;
};
const reset = () => { size(); s = start(); show('idle', `Веди Мишу ${matchMedia('(pointer:coarse)').matches ? 'пальцем' : 'мышкой или стрелками'} ${TALL ? 'влево и вправо' : 'вверх и вниз'}. Замани комбайн на тюк, и он застрянет. На развилках решай: ништяки или тишина.`); };
const km = () => Math.round(s.x / LEN * 970), end = won => {
  track(won ? 'game_win' : 'game_over', { км: km(), секунды: Math.round(s.t), ништяки: s.loot, заманили: s.lured }); const n = keep('misha-nick') || ''; mine = { n, t: Math.round(s.t * 10) / 10, loot: s.loot, km: km(), won }; $('gname').value = n; by = 'loot';
  if (!free()) { runs.push(mine); runs = runs.sort((a, b) => b.loot - a.loot).slice(0, 60); keep('misha-runs', runs); if (TOP && run) api('/finish', { run, nick: n, loot: mine.loot, sec: mine.t, km: mine.km, won }).catch(() => { }).then(refresh); }
  show('over', won ? `Доехали до моря за ${clock(s.t)}! Ништяков ${s.loot}.` : `Комбайн догнал, до моря оставалось ${970 - km()} км. Ништяков ${s.loot}.`); };
const go = async () => {
  if (!left()) return; run = null; if (TOP && !free()) try { run = (await api('/start', { device })).run; } catch (e) { if (e?.left === 0) { keep('misha-tries', { d: day(), n: TRIES }); return show(st, $('gmsg').textContent); } } // сервер молчит – едем без зачёта в общий топ
  if (!free()) keep('misha-tries', { d: day(), n: used() + 1 }); reset(); show('play', ''); shown = ''; cellar.scrollIntoView(); $('go').blur(); };
const tick = now => {
  requestAnimationFrame(tick); const dt = Math.min(.04, (now - last) / 1000 || 0), b = cellar.getBoundingClientRect(); last = now; if (b.top > innerHeight - 40 || b.bottom < 40) { if (st === 'play') reset(); return; }
  if (st === 'play' || st === 'idle' && !matchMedia('(prefers-reduced-motion:reduce)').matches) step(dt);
  if (st === 'play') { const t = `Ништяков: ${s.loot}${mult() > 1 ? '  ×' + mult() : ''}\nДо моря ${970 - km()} км\nВремя ${clock(Math.floor(s.t))}`; if (t !== shown) $('gscore').textContent = shown = t; } draw();
};
const aim = e => { if (st === 'play') s.ty = TALL ? clamp(e.clientX / u, .9, F - .9) : clamp((e.clientY - cv.getBoundingClientRect().top - top0) / u, .9, F - .4); };
cv.addEventListener('pointerdown', e => { if (st === 'play') { e.preventDefault(); aim(e); } }); cv.addEventListener('pointermove', aim);
for (const n of ['touchmove', 'wheel']) cellar.addEventListener(n, e => { if (st === 'play') e.preventDefault(); }, { passive: false }); // во время заезда страница не уезжает
addEventListener('keydown', e => { const k = { ArrowUp: -1, KeyW: -1, ArrowLeft: -1, ArrowDown: 1, KeyS: 1, ArrowRight: 1 }[e.code]; if (st === 'play' && k) { e.preventDefault(); keys = k; } else if (st === 'play' && /^(Space|Page|Home|End)/.test(e.code)) e.preventDefault(); }); addEventListener('keyup', () => keys = 0);
addEventListener('resize', () => { if (cv.clientWidth !== W || Math.abs(cv.clientHeight - H) > 1) size(); });
$('go').addEventListener('click', go); for (const [id, k] of [['byLoot', 'loot'], ['byTime', 'time']]) $(id).addEventListener('click', () => { by = k; table(); });
$('gname').addEventListener('input', e => { if (!mine) return; mine.n = e.target.value.trim(); keep('misha-nick', mine.n); if (!free()) keep('misha-runs', runs); table(); });
$('gname').addEventListener('change', () => { if (TOP && run && mine) api('/nick', { run, device, nick: mine.n }).then(refresh).catch(() => { }); }); $('home').addEventListener('click', () => { reset(); MISHA.goTo(0); });
const more = document.createElement('button'); more.textContent = 'Поиграть'; more.addEventListener('click', () => cellar.scrollIntoView({ behavior: 'smooth' })); $('endL').append(more);
reset(); refresh(); addEventListener('hashchange', () => st === 'idle' && reset()); requestAnimationFrame(tick);
window.COMBINE = (ctx, px, py, k, t) => { const g0 = g, s0 = s; g = ctx; s = { half: .5, gap: 1, choke: 0, t, spin: t * 7, x: t * 3 }; combine(px, py, k); g = g0; s = s0; }; // он же стоит у дороги на 30-м дне
window.GAME = { get s() { return s; }, get st() { return st; }, get F() { return F; }, LEN, go, step, pilot }; // для проверки баланса
}

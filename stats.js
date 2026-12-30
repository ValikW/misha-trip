// Аналитика: Яндекс Метрика. Пока METRIKA в data.js равна 0, ничего не грузится и не отправляется.
// Имена целей для счётчика (тип «JavaScript-событие»): road, map_open, map_next, map_world, side_open, reel, round_sound, social, support, card_open, card_want, card_copy, order_copy, gift_write, game_start, game_win, game_over
{
window.track = (goal, params) => { if (METRIKA) ym(METRIKA, 'reachGoal', goal, params); };
if (METRIKA) {
  window.ym = function () { (ym.a = ym.a || []).push(arguments); }; ym.l = Date.now(); const s = document.createElement('script'); s.async = true; s.src = 'https://mc.yandex.ru/metrika/tag.js'; document.head.append(s);
  ym(METRIKA, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: false }); // запись экрана выключена: в форме открытки вводят адрес
  document.getElementById('note').append(' Посещения считает Яндекс Метрика.');
}
const BUTTONS = { up: 'map_open', next: 'map_next', globe: 'map_world', side: 'side_open', go: 'game_start', orderGo: 'card_want', orderCopy: 'order_copy', orderIg: 'gift_write' };
addEventListener('click', e => { // на фазе погружения, до того как кнопка сменит состояние
  const el = e.target.closest?.('a, button'); if (!el) return; const at = el.closest('#give') ? 'поддержать' : el.closest('#otkrytka') ? 'открытка' : el.closest('#end, .last') ? 'конец дороги' : el.id === 'peek' ? 'карта' : el.closest('header') ? 'шапка' : 'дорога';
  if (el.getAttribute('aria-pressed') === 'true') return;
  if (BUTTONS[el.id]) track(BUTTONS[el.id]); else if (el.classList.contains('help')) track('support', { место: at }); else if (el.classList.contains('want')) track('card_open', { место: el.closest('.body > .offer, #hero') ? 'первый экран' : el.closest('.offer') ? 'середина дороги' : at }); else if (el.closest('.pay')) track('card_copy', { банк: el.parentNode.querySelector('b').textContent });
  else if (el.getAttribute('aria-label')?.startsWith('Послушать')) track('round_sound', { кружочек: el.getAttribute('aria-label') }); else if (el.href?.includes('/reel/')) track('reel', { место: at, день: [...HALTS, ...BOARDS].find(b => el.href === b.url)?.day }); else if (el.href) track('social', { место: at, сеть: el.firstChild.textContent });
}, true);
let deep = 0; if (document.getElementById('road')) addEventListener('scroll', () => { const p = scrollY / (document.getElementById('road').offsetHeight - innerHeight), q = Math.min(4, Math.floor(p * 4 + .02)); while (deep < q) track('road', { проехал: ++deep * 25 + '%' }); }, { passive: true });
}

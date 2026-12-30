// Поддержка и открытка: все реквизиты с копированием, живая подпись на открытке и готовое сообщение Мише. Прямой адрес: #otkrytka
{
const $ = id => document.getElementById(id), F = ['name', 'addr', 'msg'], KEY = 'misha-otkrytka'; let bank = '';
const val = id => $(id).value.trim(), rub = `${CARD} ₽`;
for (const e of document.querySelectorAll('.price')) e.textContent = e.textContent.replace('1000 ₽', rub);
$('orderIg').href = IG;
const show = (id, text, sample) => { $(id).textContent = text || sample; $(id).classList.toggle('sample', !text); };
const draw = () => {
  const first = val('name').split(/\s+/)[0]; show('bMsg', val('msg') || first && `Привет, ${first}! Я доехал.`, 'Привет, Аня! Я доехал.'); show('bName', val('name'), 'Аня Иванова'); show('bAddr', val('addr'), '420000, Казань, ул. Баумана, 1');
  $('text').textContent = [`Миша, привет! Хочу открытку из Таиланда.`, `Перевод: ${rub}${bank && ', ' + bank}, скрин прикладываю.`, `Кому: ${val('name') || '…'}`, `Куда: ${val('addr') || '…'}`, val('msg') && `Напиши: ${val('msg')}`].filter(Boolean).join('\n');
  try { sessionStorage.setItem(KEY, JSON.stringify(F.map(val))); } catch { } // черновик живёт, пока открыта вкладка: пока человек ходит в банк
};
// если браузер не даёт копировать, выделяем текст, чтобы скопировали рукой
const copy = async (text, el, b, was) => {
  let ok = false; try { await navigator.clipboard.writeText(text); ok = true; } catch { const r = document.createRange(), s = getSelection(); r.selectNodeContents(el); s.removeAllRanges(); s.addRange(r); try { ok = document.execCommand('copy'); } catch { } }
  b.textContent = ok ? 'Скопировано' : 'Выделено'; setTimeout(() => b.textContent = was, 2200); return ok;
};
for (const list of document.querySelectorAll('.pay')) for (const [name, num, rate] of PAY) {
  const row = document.createElement('div'), t = document.createElement('b'), n = document.createElement('span'), b = document.createElement('button'); t.textContent = name; n.textContent = /^\d{16}$/.test(num) ? num.replace(/(.{4})(?=.)/g, '$1 ') : num; if (rate) n.className = 'long';
  b.textContent = 'Скопировать'; b.setAttribute('aria-label', `Скопировать: ${name}`); b.addEventListener('click', () => { bank = name.split(',')[0]; draw(); copy(num, n, b, 'Скопировать'); }); row.append(t, n, b); list.append(row);
}
$('orderCopy').addEventListener('click', async () => {
  const miss = ['name', 'addr'].find(id => !val(id)); $('warn').textContent = ''; if (miss) { $('warn').textContent = miss === 'name' ? 'Впиши имя, кому открытка.' : 'Впиши адрес, иначе открытка не дойдёт.'; $(miss).focus(); return; }
  const ok = await copy($('text').textContent, $('text'), $('orderCopy'), 'Скопировать сообщение'); $('warn').textContent = ok ? 'Теперь открой Instagram и вставь сообщение Мише.' : 'Текст выделен, скопируй его и вставь Мише.';
});
try { JSON.parse(sessionStorage.getItem(KEY))?.forEach((v, i) => $(F[i]).value = v); } catch { }
for (const id of F) $(id).addEventListener('input', draw); draw();

const give = $('give'), help = document.querySelectorAll('.help');
for (const b of help) b.addEventListener('click', () => { give.showModal(); give.scrollTop = 0; });
$('giveX').addEventListener('click', () => give.close()); give.querySelector('.want').addEventListener('click', () => give.close()); give.addEventListener('click', e => { if (e.target === give) give.close(); });
}

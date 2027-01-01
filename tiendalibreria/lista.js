// Librería: lista para consultar por WhatsApp, buscador, menú y carrusel
const CLAVE = 'elece-libreria', TEL = '5493513537473', $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const filas = $$('.lst li'), wa = $('#wa'), extra = $('#extra'), nombre = li => li.querySelector('span').textContent;
let lista = {}; try { lista = JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch {}
function pintar() {
  const items = [];
  for (const li of filas) {
    const n = nombre(li), q = lista[n] || 0;
    li.querySelector('b').textContent = q; li.classList.toggle('si', q > 0);
    if (q) items.push(`${q} x ${n}`);
  }
  const otro = extra.value.trim();
  wa.href = `https://wa.me/${TEL}?text=${encodeURIComponent(['Hola Elecé, quiero consultar precio y disponibilidad de librería:', ...items.map(i => `• ${i}`), otro && `Además: ${otro}`].filter(Boolean).join('\n'))}`;
  $('#n').textContent = items.length;
  $('#elegidos').replaceChildren(...(items.length ? items : [otro ? 'Tu lista escrita va en el mensaje.' : 'Todavía no marcaste productos.']).map(t => Object.assign(document.createElement('li'), {textContent:t})));
  try { localStorage.setItem(CLAVE, JSON.stringify(lista)); } catch {}
}
$('main').addEventListener('click', e => {
  const b = e.target.closest('[data-q]'); if (!b) return;
  const n = nombre(b.closest('li'));
  lista[n] = Math.max(0, Math.min(99, (lista[n] || 0) + +b.dataset.q)); pintar();
});
extra.addEventListener('input', pintar);
$$('#verlista,[data-lista]').forEach(b => b.onclick = () => $('#milista').showModal());
$('#cerrar').onclick = () => $('#milista').close();

// Buscador: deja solo lo que coincide
const llano = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(), q = $('#q');
function buscar() {
  const t = llano(q.value.trim()); let hay = false;
  for (const li of filas) { li.hidden = t && !llano(`${nombre(li)} ${li.closest('section').querySelector('h2').textContent}`).includes(t); hay ||= !li.hidden; }
  $$('.sec').forEach(s => s.hidden = !s.querySelector('li:not([hidden])'));
  $('.carru').hidden = $('.cats').hidden = !!t; $('.nada').hidden = hay;
}
q.addEventListener('input', () => { buscar(); scrollTo(0, 0); });
// Producto elegido en el menú desplegable
$$('[data-ver]').forEach(b => b.onclick = () => {
  q.value = ''; buscar(); const li = filas.find(l => nombre(l) === b.dataset.ver); b.blur();
  li.scrollIntoView({behavior:'smooth', block:'center'}); li.classList.add('visto'); setTimeout(() => li.classList.remove('visto'), 2500);
});

// Carrusel: avanza solo hasta que la persona lo toca
const riel = $('.riel'), puntos = $$('.puntos button'); let i = 0, solo = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : setInterval(() => ir(i + 1), 7000);
function ir(n) {
  i = (n + puntos.length) % puntos.length; riel.style.transform = `translateX(${-100 * i}%)`;
  puntos.forEach((p, k) => p.toggleAttribute('aria-current', k === i));
  [...riel.children].forEach((s, k) => s.inert = k !== i);
}
const parar = () => { clearInterval(solo); solo = 0; };
$('.carru').addEventListener('pointerdown', parar); $('.carru').addEventListener('focusin', parar);
$('.ant').onclick = () => ir(i - 1); $('.sig').onclick = () => ir(i + 1); puntos.forEach((p, k) => p.onclick = () => { parar(); ir(k); });
ir(0);
pintar();

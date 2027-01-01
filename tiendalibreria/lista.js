// Librería: catálogo, ficha, buscador, lista para pedir por WhatsApp y carrusel
const CLAVE = 'elece-libreria-2', TEL = '5493513537473', TANDA = 48, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const wa = $('#wa'), extra = $('#extra'), q = $('#q');
const el = (tag, props = {}, ...hijos) => { const e = Object.assign(document.createElement(tag), props); e.append(...hijos); return e; };
const plata = n => '$' + n.toLocaleString('es-AR'), llano = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const foto = (p, i = 1) => p.nf ? `fotos/${encodeURIComponent(p.id)}-${i}.webp` : '';
let P = [], porId = new Map(), TEXTOS = null, lista = {}, tope = TANDA;
try { lista = JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch {}

// ---------- Mi lista ----------
const elegidos = () => Object.entries(lista).map(([k, c]) => { const i = k.lastIndexOf('|'), p = porId.get(k.slice(0, i)), v = p?.v[+k.slice(i + 1)]; return p && v && c > 0 ? {k, p, v, c} : null; }).filter(Boolean);
function cambiar(k, d) { lista[k] = Math.max(0, Math.min(999, (lista[k] || 0) + d)); if (!lista[k]) delete lista[k]; pintarLista(); }
function pintarLista() {
  const items = elegidos(), total = items.reduce((t, x) => t + x.v[1] * x.c, 0), otro = extra.value.trim(), nom = x => x.p.n + (x.v[0] ? ` (${x.v[0]})` : '');
  $('#n').textContent = items.reduce((t, x) => t + x.c, 0);
  $('#elegidos').replaceChildren(...items.map(x => el('li', {}, el('span', {textContent:nom(x)}), el('small', {textContent:plata(x.v[1] * x.c)}),
    el('div', {className:'cant'}, el('button', {type:'button', textContent:'−', ariaLabel:'Quitar uno', onclick:() => cambiar(x.k, -1)}), el('b', {textContent:x.c}), el('button', {type:'button', textContent:'+', ariaLabel:'Agregar uno', onclick:() => cambiar(x.k, 1)})))));
  if (!items.length) $('#elegidos').append(el('li', {textContent:otro ? 'Tu lista escrita va en el mensaje.' : 'Todavía no agregaste productos.'}));
  $('#total').textContent = items.length ? `Total estimado: ${plata(total)}` : '';
  wa.href = `https://wa.me/${TEL}?text=${encodeURIComponent(['Hola Elecé, quiero pedir de la librería:', ...items.map(x => `• ${x.c} x ${nom(x)}: ${plata(x.v[1] * x.c)}`), items.length && `Total estimado: ${plata(total)}`, otro && `Además: ${otro}`].filter(Boolean).join('\n'))}`;
  try { localStorage.setItem(CLAVE, JSON.stringify(lista)); } catch {}
}

// ---------- Catálogo ----------
function tarjeta(p) {
  const precios = p.v.map(v => v[1]), min = Math.min(...precios), hay = p.v.some(v => v[2]);
  const abrir = el('button', {type:'button', className:'abrir', onclick:() => ficha(p)},
    p.nf ? el('img', {src:foto(p), alt:'', loading:'lazy', width:600, height:600}) : el('i', {textContent:'Sin foto'}), el('span', {textContent:p.n}));
  const pie = el('button', {type:'button', className:'boton linea', textContent:p.v.length > 1 ? 'Ver opciones' : 'Agregar'});
  pie.onclick = () => { if (p.v.length > 1) return ficha(p); cambiar(`${p.id}|0`, 1); pie.textContent = `✓ En tu lista (${lista[`${p.id}|0`]})`; };
  return el('li', {}, abrir, el('strong', {textContent:(min < Math.max(...precios) ? 'Desde ' : '') + plata(min)}), el('small', {textContent:hay ? '' : 'Consultar stock'}), pie);
}
const rejilla = l => el('ul', {className:'lst'}, ...l.map(tarjeta));
function ruta() { const [c = '', s = ''] = location.hash.startsWith('#c=') ? location.hash.slice(3).split('/').map(decodeURIComponent) : []; return {c, s}; }
function pintar() {
  const {c, s} = ruta(), pal = llano(q.value.trim()).split(/\s+/).filter(Boolean), orden = +$('#orden').value, inicio = !c && !pal.length && !orden;
  let l = P.filter(p => pal.length ? pal.every(w => p.busca.includes(w)) : (!c || p.c === c) && (!s || p.s === s));
  if (pal.length) { const primero = p => llano(p.n).startsWith(pal[0]) ? 0 : 1; l = [...l].sort((a, b) => primero(a) - primero(b)); }
  if (orden) l = [...l].sort((a, b) => (a.v[0][1] - b.v[0][1]) * orden);
  $('.carru').hidden = $('.cats').hidden = !!(c || pal.length);
  $('#ptit').textContent = pal.length ? `${l.length} resultados` : s || c || 'Productos';
  $('#subs').replaceChildren(...(c && !pal.length ? ['', ...new Set(P.filter(p => p.c === c && p.s).map(p => p.s).sort((a, b) => a.localeCompare(b, 'es')))] : []).map(x => el('a', {href:`#c=${encodeURIComponent(c)}${x ? '/' + encodeURIComponent(x) : ''}`, textContent:x || 'Todo', ariaCurrent:x === s ? 'true' : null})));
  if ($('#subs').children.length < 2) $('#subs').replaceChildren();
  $$('#subs a:not([aria-current="true"])').forEach(a => a.removeAttribute('aria-current'));
  $('#grupos').replaceChildren(...(inicio ? ['Escolar', 'Oficina', 'Facultad', 'Artística'].flatMap(n => [el('h3', {textContent:n}), rejilla(P.filter(p => p.c === n).slice(0, 8)), el('p', {className:'mas'}, el('a', {className:'boton linea', href:`#c=${encodeURIComponent(n)}`, textContent:`Ver todo ${n.toLowerCase()}`}))]) : [rejilla(l.slice(0, tope))]));
  $('#mas').hidden = inicio || l.length <= tope; $('#nada').hidden = inicio || l.length > 0;
}
const bajarA = () => $('#productos').scrollIntoView();
addEventListener('hashchange', () => { if (!location.hash.startsWith('#c=')) return; q.value = ''; tope = TANDA; document.activeElement.blur(); pintar(); bajarA(); });
q.addEventListener('input', () => { tope = TANDA; pintar(); bajarA(); });
$('#orden').onchange = () => { tope = TANDA; pintar(); };
$('#mas').onclick = () => { tope += TANDA; pintar(); };
window.verProducto = t => { q.value = t; tope = TANDA; pintar(); bajarA(); };

// ---------- Ficha ----------
async function ficha(p) {
  const d = $('#ficha'), grande = el('img', {src:foto(p), alt:p.n, width:600, height:600}), precio = el('strong'), desc = el('p', {className:'desc'}), ok = el('button', {type:'button', className:'boton'});
  const sel = el('select', {ariaLabel:'Opción'}, ...p.v.map((v, i) => el('option', {value:i, textContent:`${v[0] || 'Única'}${v[2] ? '' : ' (consultar stock)'}`})));
  sel.value = Math.max(0, p.v.findIndex(v => v[2]));
  const poner = () => { precio.textContent = plata(p.v[sel.value][1]); const n = lista[`${p.id}|${sel.value}`]; ok.textContent = n ? `Agregar otro (${n} en tu lista)` : 'Agregar a mi lista'; };
  sel.onchange = poner; ok.onclick = () => { cambiar(`${p.id}|${sel.value}`, 1); poner(); };
  const minis = p.nf > 1 ? el('div', {className:'minis'}, ...Array.from({length:p.nf}, (_, i) => el('button', {type:'button', ariaLabel:`Foto ${i + 1}`, onclick:() => grande.src = foto(p, i + 1)}, el('img', {src:foto(p, i + 1), alt:''})))) : '';
  d.replaceChildren(el('button', {type:'button', className:'x', textContent:'×', ariaLabel:'Cerrar', onclick:() => d.close()}), el('div', {}, p.nf ? grande : '', minis),
    el('div', {}, el('h2', {id:'ft', textContent:p.n}), el('small', {textContent:p.m}), precio, p.v.length > 1 || p.v[0][0] ? sel : el('small', {textContent:p.v[0][2] ? '' : 'Consultar stock'}), ok, desc));
  poner(); d.showModal(); d.scrollTop = 0;
  try { TEXTOS ??= await (await fetch('textos.json?v=1')).json(); desc.textContent = TEXTOS[p.id] || ''; } catch {}
}
$('#ficha').addEventListener('click', e => { if (e.target.id === 'ficha') e.target.close(); });

// ---------- Lista y carrusel ----------
extra.addEventListener('input', pintarLista);
$$('#verlista,[data-lista]').forEach(b => b.onclick = () => { pintarLista(); $('#milista').showModal(); });
$('#cerrar').onclick = () => $('#milista').close();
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

fetch('datos.json?v=1').then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => {
  P = d.map(([id, n, m, c, s, nf, v]) => ({id, n, m, c, s, nf, v, busca:llano(`${n} ${m} ${s} ${c}`)}));
  porId = new Map(P.map(p => [p.id, p])); pintar(); pintarLista(); if (location.hash.startsWith('#c=')) bajarA();
}).catch(() => { $('#grupos').textContent = 'No se pudo cargar el catálogo. Probá recargar la página o escribinos por WhatsApp.'; $('#mas').hidden = true; });

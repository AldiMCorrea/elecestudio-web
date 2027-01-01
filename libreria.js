// Panel > Librería: costo, precio de venta y ganancia de cada producto. Todo queda en la tabla privada "libreria"
(() => {
  const TANDA = 60, sec = $('#libreria'), lista = $('#libl'), q = $('#libq'), cat = $('#libc'), solo = $('#libf');
  let P = null, tope = TANDA, cargando = false;
  const sku = p => `tiendalibreria/fotos/${encodeURIComponent(p.id)}-1.webp`;
  async function traerTodo() {
    let filas = [];
    for (let i = 0; ; i += 1000) { const { data, error } = await db.from('libreria').select('*').order('id').range(i, i + 999); if (error) throw error; filas.push(...data); if (data.length < 1000) return filas; }
  }
  async function cargar() {
    if (P || cargando) return; cargando = true; lista.textContent = 'Cargando productos…';
    try {
      if (DEMO) throw Error('demo');
      const [cat0, filas] = await Promise.all([fetch('tiendalibreria/datos.json?v=2').then(r => r.json()), traerTodo()]), m = new Map(filas.map(f => [f.id, f]));
      if (!filas.length) throw Error('vacia');
      P = cat0.map(([id, n, marca, c, s, nf]) => ({ id, n, marca, c, s, nf, ...m.get(id), busca: llano(`${n} ${marca} ${s}`), esta: m.has(id) }));
      cat.append(...[...new Set(P.map(p => p.c))].map(c => new Option(c, c))); pintar();
    } catch { lista.textContent = 'No se pudieron cargar los productos de librería. Probá de nuevo en un rato.'; }
    cargando = false;
  }
  const filtrados = () => {
    const pal = llano(q.value.trim()).split(/\s+/).filter(Boolean);
    return P.filter(p => (!cat.value || p.c === cat.value) && pal.every(w => p.busca.includes(w)) && (solo.value !== 'sin' || !p.precio) && (solo.value !== 'con' || p.precio) && (solo.value !== 'perdida' || (p.precio && p.costo && p.precio <= p.costo)));
  };
  function ganancia(p) {
    if (!p.costo || !p.precio) return 'Cargá costo y precio';
    const g = p.precio - p.costo; return `${g < 0 ? 'Perdés' : 'Ganás'} ${plata(Math.abs(g))} (${Math.round(g / p.costo * 100)}% sobre el costo)`;
  }
  // Sugerido: costo + el porcentaje elegido; sin costo cargado, el precio de referencia
  const margen = $('#libm'), redondo = n => Math.round(n / 10) * 10 || 10;
  try { margen.value = localStorage.getItem('elece-margen') || 70; } catch { margen.value = 70; }
  const sugerido = p => p.costo && +margen.value > 0 ? redondo(p.costo * (1 + +margen.value / 100)) : p.referencia || 0;
  function aviso(p) {
    const s = sugerido(p); if (!s) return '';
    const porque = p.costo ? `costo + ${+margen.value}%${p.referencia && s > Math.max(p.referencia, p.referencia_max || 0) ? ', más caro que la referencia' : ''}` : 'igual a la referencia';
    return `Precio sugerido: ${plata(s)} (${porque})${p.precio === s ? '' : ' <button type="button" class="b linea usar">Usar</button>'}`;
  }
  const campo = (p, k, t) => `<label>${t}<input type="number" min="1" step="1" inputmode="numeric" data-k="${k}" value="${p[k] ?? ''}"></label>`;
  function pintar() {
    const l = filtrados();
    $('#libn').textContent = `${l.length} productos · ${P.filter(p => p.precio).length} con precio cargado`;
    lista.innerHTML = l.slice(0, tope).map(p => `<div class="lib" data-id="${esc(p.id)}">${p.nf ? `<img src="${esc(sku(p))}" alt="" loading="lazy">` : '<i></i>'}<div><strong>${esc(p.n)}</strong><small>${esc([p.c, p.s, p.marca].filter(Boolean).join(' · '))}</small>${p.referencia ? `<small>Precio de referencia: ${plata(p.referencia)}${p.referencia_max > p.referencia ? ` a ${plata(p.referencia_max)}` : ''}</small>` : ''}<em${p.precio && p.costo && p.precio <= p.costo ? ' class="mal"' : ''}>${ganancia(p)}</em><small class="sug">${aviso(p)}</small></div>${campo(p, 'costo', 'Costo')}${campo(p, 'precio', 'Precio de venta')}</div>`).join('');
    $('#libmas').hidden = l.length <= tope;
  }
  const guardar = async (id, c) => { const { data, error } = await db.from('libreria').update(c).eq('id', id).select('id'); if (error || !data.length) throw Error('sin cambios'); };
  lista.onchange = async e => {
    const f = e.target.closest('.lib'), p = P.find(x => x.id === f.dataset.id), k = e.target.dataset.k, v = e.target.value === '' ? null : Math.round(+e.target.value);
    if (v !== null && !(v > 0 && v <= 50000000)) { avisar('Tiene que ser un número mayor que cero.'); e.target.value = p[k] ?? ''; return; }
    try { await guardar(p.id, { [k]: v }); p[k] = v; $('.sug', f).innerHTML = aviso(p); const em = $('em', f); em.textContent = ganancia(p); em.className = p.precio && p.costo && p.precio <= p.costo ? 'mal' : ''; avisar('Guardado.'); } catch { avisar('No se pudo guardar.'); e.target.value = p[k] ?? ''; }
  };
  lista.onclick = e => {
    if (!e.target.classList.contains('usar')) return;
    const f = e.target.closest('.lib'), i = $('[data-k="precio"]', f); i.value = sugerido(P.find(x => x.id === f.dataset.id)); i.dispatchEvent(new Event('change', { bubbles: true }));
  };
  margen.oninput = () => { try { localStorage.setItem('elece-margen', margen.value); } catch {} if (P) pintar(); };
  // Calcula el precio de venta de todo lo filtrado que tenga costo
  $('#libcalc').onclick = async e => {
    const m = +$('#libm').value, l = filtrados().filter(p => p.costo);
    if (!(m > 0 && m <= 1000)) return avisar('Poné el porcentaje de ganancia.');
    if (!l.length) return avisar('Primero cargá el costo de esos productos.');
    if (!confirm(`Se va a poner el precio de ${l.length} productos: costo + ${m}%. Reemplaza los precios que ya tengan. ¿Seguir?`)) return;
    e.target.disabled = true; let n = 0;
    try { for (const p of l) { const precio = redondo(p.costo * (1 + m / 100)); await guardar(p.id, { precio }); p.precio = precio; n++; } avisar(`Listo: ${n} precios calculados.`); } catch { avisar(`Se guardaron ${n}. El resto falló.`); }
    e.target.disabled = false; pintar();
  };
  q.oninput = cat.onchange = solo.onchange = () => { tope = TANDA; if (P) pintar(); };
  $('#libmas').onclick = () => { tope += TANDA; pintar(); };
  $('#tabs').addEventListener('click', e => { if (e.target.dataset.v === 'libreria') cargar(); });
})();

// Lista de librería: arma el mensaje de WhatsApp con lo marcado
const CLAVE = 'elece-libreria', TEL = '5493513537473';
const filas = [...document.querySelectorAll('.lst li')], wa = document.getElementById('wa'), extra = document.getElementById('extra');
let lista = {}; try { lista = JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch {}
function pintar() {
  const items = [];
  for (const li of filas) {
    const n = li.querySelector('span').textContent, q = lista[n] || 0;
    li.querySelector('b').textContent = q; li.classList.toggle('si', q > 0);
    if (q) items.push(`• ${q} x ${n}`);
  }
  const otro = extra.value.trim();
  const texto = ['Hola Elecé, quiero consultar precio y disponibilidad de librería:', ...items, otro && `Además: ${otro}`].filter(Boolean).join('\n');
  wa.href = `https://wa.me/${TEL}?text=${encodeURIComponent(texto)}`;
  wa.textContent = items.length ? `Consultar por WhatsApp (${items.length})` : 'Consultar por WhatsApp';
  try { localStorage.setItem(CLAVE, JSON.stringify(lista)); } catch {}
}
document.querySelector('main').addEventListener('click', e => {
  const b = e.target.closest('[data-q]'); if (!b) return;
  const n = b.closest('li').querySelector('span').textContent;
  lista[n] = Math.max(0, Math.min(99, (lista[n] || 0) + +b.dataset.q)); pintar();
});
extra.addEventListener('input', pintar);
pintar();

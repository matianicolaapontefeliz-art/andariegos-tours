// ====== EDITA AQUÍ ======
const WHATSAPP = "18294553850"; // número con código de país, sin + ni espacios
// ========================
const wa = t => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;
document.querySelectorAll('[data-wa]').forEach(a => a.href = wa(a.dataset.wa || 'Hola Andariegos Tours, quiero información.'));
document.querySelectorAll('.y').forEach(e => e.textContent = new Date().getFullYear());

// ---------- Encabezado: línea al bajar ----------
const cab = document.querySelector('.cabecera');
const marcar = () => cab && cab.classList.toggle('bajado', scrollY > 8);
addEventListener('scroll', marcar, { passive: true }); marcar();

// ---------- Buscador: arma el mensaje de WhatsApp con lo escogido ----------
document.querySelectorAll('form.buscador').forEach(f => f.addEventListener('submit', e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(f));
  const que = d.que && d.que !== 'cualquiera' ? d.que : 'una aventura';
  const cuando = d.cuando && d.cuando !== 'cualquiera' ? d.cuando : 'la próxima fecha disponible';
  window.open(wa(`Hola Andariegos Tours, busco ${que} para ${cuando}. Somos ${d.personas}.`), '_blank', 'noopener');
}));

// ---------- Filas de tarjetas con flechas ----------
document.querySelectorAll('[data-fila]').forEach(sec => {
  const fila = sec.querySelector('.fila'), prev = sec.querySelector('.prev'), next = sec.querySelector('.next');
  if (!fila || !prev || !next) return;
  const paso = () => fila.clientWidth * .9;
  const estado = () => { prev.disabled = fila.scrollLeft < 4; next.disabled = fila.scrollLeft + fila.clientWidth > fila.scrollWidth - 4; };
  prev.onclick = () => fila.scrollBy({ left: -paso(), behavior: 'smooth' });
  next.onclick = () => fila.scrollBy({ left: paso(), behavior: 'smooth' });
  fila.addEventListener('scroll', estado, { passive: true }); addEventListener('resize', estado); estado();
});

// ---------- Pestañas del índice ----------
document.querySelectorAll('.indice-tabs').forEach(lista => {
  const tabs = [...lista.querySelectorAll('[role=tab]')];
  const elegir = t => tabs.forEach(x => {
    const si = x === t; x.setAttribute('aria-selected', si); x.tabIndex = si ? 0 : -1;
    document.getElementById(x.getAttribute('aria-controls')).hidden = !si;
  });
  tabs.forEach((t, i) => {
    t.onclick = () => elegir(t);
    t.onkeydown = e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; elegir(n); n.focus(); } };
  });
});

// ---------- Cuenta regresiva (data-cuenta="AAAA-MM-DD") ----------
const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
document.querySelectorAll('[data-cuenta]').forEach(e => {
  const [a, m, d] = e.dataset.cuenta.split('-').map(Number);
  const dias = Math.round((new Date(a, m - 1, d) - hoy) / 864e5);
  e.textContent = dias > 1 ? `Faltan ${dias} días` : dias === 1 ? '¡Es mañana!' : dias === 0 ? '¡Salimos hoy!' : 'Viaje realizado';
});

// ---------- Caja de reserva: personas, total y mensaje ----------
document.querySelectorAll('[data-reserva]').forEach(caja => {
  const precio = Number(caja.dataset.precio), deposito = Number(caja.dataset.deposito), max = Number(caja.dataset.cupos) || 10;
  const viaje = caja.dataset.reserva;
  const out = caja.querySelector('output'), menos = caja.querySelector('.menos'), mas = caja.querySelector('.mas');
  const total = caja.querySelector('.total'), dep = caja.querySelector('.dep');
  const botones = document.querySelectorAll('[data-apartar]');
  const rd = n => 'RD$' + n.toLocaleString('en-US');
  let n = 1;
  const pintar = () => {
    out.value = out.textContent = n;
    menos.disabled = n <= 1; mas.disabled = n >= max;
    total.textContent = rd(n * precio); dep.textContent = rd(n * deposito);
    const p = n === 1 ? '1 persona' : `${n} personas`;
    botones.forEach(b => b.href = wa(`Hola Andariegos Tours, quiero apartar cupo para el viaje ${viaje}. Somos ${p}.`));
  };
  menos.onclick = () => { if (n > 1) { n--; pintar(); } };
  mas.onclick = () => { if (n < max) { n++; pintar(); } };
  pintar();
});

// ---------- Compartir el viaje ----------
document.querySelectorAll('[data-compartir]').forEach(b => b.addEventListener('click', async () => {
  const datos = { title: document.title, url: location.href };
  try {
    if (navigator.share) await navigator.share(datos);
    else { await navigator.clipboard.writeText(location.href); b.querySelector('span').textContent = '¡Enlace copiado!'; }
  } catch (e) { /* el usuario canceló */ }
}));

// ---------- Leer más ----------
document.querySelectorAll('.leer-mas').forEach(c => {
  const b = c.querySelector('.enlace');
  b.onclick = () => { const cerrado = c.toggleAttribute('data-cerrado'); b.textContent = cerrado ? 'Leer más' : 'Leer menos'; b.setAttribute('aria-expanded', !cerrado); };
});

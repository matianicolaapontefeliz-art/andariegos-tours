// ====== EDITA AQUÍ ======
const WHATSAPP = "18294553850"; // número con código de país, sin + ni espacios
// ========================
const wa = (t) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;
const hi = "Hola Andariegos Tours, quiero información.";
document.querySelectorAll('[data-wa]').forEach(a => a.href = wa(a.dataset.wa || hi));
document.querySelectorAll('.y').forEach(e => e.textContent = new Date().getFullYear());

// ---------- Menú del celular ----------
const menu = document.getElementById('menu');
const menuBtn = document.querySelector('.menu-btn');

function abrirMenu(abrir) {
  if (!menu || !menuBtn) return;
  menu.classList.toggle('open', abrir);
  menuBtn.setAttribute('aria-expanded', String(abrir));
  menuBtn.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
}

if (menuBtn) menuBtn.addEventListener('click', () => abrirMenu(!menu.classList.contains('open')));
document.querySelectorAll('#menu a').forEach(a => a.addEventListener('click', () => abrirMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') abrirMenu(false); });
window.addEventListener('resize', () => { if (window.innerWidth > 820) abrirMenu(false); });

// ---------- Encabezado: sombra al bajar ----------
const header = document.querySelector('header');
const marcarScroll = () => header && header.classList.toggle('bajado', window.scrollY > 12);
window.addEventListener('scroll', marcarScroll, { passive: true });
marcarScroll();

// ---------- Votación del próximo destino ----------
document.querySelectorAll('.opt').forEach(b => b.onclick = () => {
  document.querySelectorAll('.opt').forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
  b.classList.add('on');
  b.setAttribute('aria-pressed', 'true');
  document.getElementById('thanks').textContent = '¡Gracias! Tu voto: ' + b.dataset.v;
  window.open(wa(`Hola Andariegos Tours, para el próximo destino voto por: ${b.dataset.v}`), '_blank');
});

// ---------- Formulario de contacto → WhatsApp ----------
const form = document.getElementById('form');
if (form) form.onsubmit = e => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(form));
  window.open(wa(`Hola Andariegos Tours, soy ${f.nombre}. Me interesa: ${f.servicio}. Personas: ${f.personas || 'por definir'}. ${f.mensaje}`), '_blank');
};

// ---------- Cuenta regresiva del viaje (data-cuenta="AAAA-MM-DD") ----------
const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
document.querySelectorAll('[data-cuenta]').forEach(e => {
  const [a, m, d] = e.dataset.cuenta.split('-').map(Number);
  const dias = Math.round((new Date(a, m - 1, d) - hoy) / 864e5);
  e.textContent = dias > 1 ? `faltan ${dias} días` : dias === 1 ? '¡es mañana!' : dias === 0 ? '¡salimos hoy!' : 'viaje realizado';
});

// ---------- Botón de WhatsApp: en el celular aparece después de la portada ----------
const waFlot = document.querySelector('.wa');
const marcarWa = () => waFlot && waFlot.classList.toggle('lejos', window.scrollY < 520);
window.addEventListener('scroll', marcarWa, { passive: true });
marcarWa();

// ---------- La barajita del viaje se "pega" al apartar cupo ----------
document.querySelectorAll('.viaje [data-wa]').forEach(b => b.addEventListener('click', e => {
  const card = b.closest('.viaje');
  if (!card || e.metaKey || e.ctrlKey || e.shiftKey || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  e.preventDefault();
  card.classList.add('pegando');
  setTimeout(() => { card.classList.remove('pegando'); location.href = b.href; }, 240);
}));

// ---------- Portada: las fotos de los viajes van pasando solas ----------
(() => {
  const fotos = [...document.querySelectorAll('.hero-fotos .hero-foto')];
  const puntos = document.querySelector('.hero-puntos');
  if (fotos.length < 2 || !puntos) return;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* cada foto va entera, en su tamaño normal */
  const slides = fotos.map(img => {
    const slide = document.createElement('div'); slide.className = 'hero-slide';
    img.classList.remove('activa'); img.before(slide); slide.append(img);
    return slide;
  });
  const cargar = i => { const img = fotos[i]; if (img.dataset.src) { img.src = img.dataset.src; img.removeAttribute('data-src'); } };
  /* a los lados: columnas con más fotos de los viajes (miniaturas) que suben y bajan */
  const caja = document.querySelector('.hero-fotos');
  const armarMosaico = () => {
    const cols = innerWidth < 760 ? 4 : innerWidth < 1100 ? 6 : 8, porCol = 6;
    const nums = Array.from({ length: 84 }, (_, i) => String(i + 1).padStart(2, '0')).filter(n => !['52', '56', '61', '77', '78'].includes(n));
    let m = caja.querySelector('.hero-mosaico');
    if (m && +m.style.getPropertyValue('--cols') === cols) return;
    m?.remove(); m = document.createElement('div');
    m.className = 'hero-mosaico'; m.setAttribute('aria-hidden', 'true'); m.style.setProperty('--cols', cols);
    for (let c = 0; c < cols; c++) {
      const col = document.createElement('div'); col.className = 'col';
      col.style.setProperty('--dur', `${55 + (c * 7) % 25}s`);
      const fila = Array.from({ length: porCol }, (_, k) => nums[(c * 11 + k * 7) % nums.length]);
      [...fila, ...fila].forEach(n => { const im = new Image(); im.alt = ''; im.decoding = 'async'; im.src = `img/fotos/mini/foto-${n}.jpg`; col.append(im); });
      m.append(col);
    }
    caja.prepend(m);
  };
  armarMosaico();
  let ancho = innerWidth;
  window.addEventListener('resize', () => { if (Math.abs(innerWidth - ancho) > 50) { ancho = innerWidth; armarMosaico(); } }, { passive: true });
  let actual = 0, reloj = null;
  const botones = fotos.map((f, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', `Foto ${i + 1} de ${fotos.length}`);
    b.addEventListener('click', () => { mostrar(i); seguir(); });
    puntos.appendChild(b); return b;
  });
  function mostrar(i) {
    cargar(i);
    const img = fotos[i];
    const poner = () => {
      slides[actual].classList.remove('activa'); slides[i].classList.add('activa'); actual = i;
      botones.forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
      cargar((i + 1) % fotos.length); /* deja lista la siguiente */
    };
    img.complete && img.naturalWidth ? poner() : img.addEventListener('load', poner, { once: true });
  }
  function seguir() {
    clearInterval(reloj);
    if (!quieto) reloj = setInterval(() => { if (!document.hidden) mostrar((actual + 1) % fotos.length); }, 6000);
  }
  slides[0].classList.add('activa'); botones[0].setAttribute('aria-current', 'true');
  window.addEventListener('load', () => cargar(1), { once: true });
  seguir();
  /* la música de entrada usa esto para cambiar las fotos al ritmo */
  window.portada = { siguiente: () => mostrar((actual + 1) % fotos.length), pausar: () => clearInterval(reloj), seguir };
})();

// ---------- Amanecer en planos: cada capa de la cordillera se mueve a su ritmo ----------
const hero = document.querySelector('.hero');
const capas = [['.sol', .42], ['.p1', .34], ['.n1', .28], ['.p2', .24], ['.n2', .18], ['.p3', .14], ['.p4', .07]]
  .flatMap(([s, v]) => [...document.querySelectorAll('.hero ' + s)].map(el => [el, v]));
if (hero && capas.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let pendiente = false;
  const mover = () => {
    pendiente = false;
    const y = Math.min(window.scrollY, hero.offsetHeight);
    capas.forEach(([el, v]) => { el.style.transform = `translate3d(0, ${(y * v).toFixed(1)}px, 0)`; });
    document.querySelectorAll('.hero .neblina').forEach(n => { n.style.opacity = String(Math.max(0, 1 - y / 500)); });
  };
  window.addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(mover); } }, { passive: true });
  mover();
}

// ---------- Anuncio: videos de nuestras salidas, estilo comercial ----------
// Cada canal tiene su propio video (data-src). Si el archivo todavía no existe,
// se muestra su foto con el aviso "Video próximamente".
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;
const anuncio = document.querySelector('.anuncio-pantalla');
if (anuncio) {
  const video = anuncio.querySelector('.anuncio-video'), fondo = anuncio.querySelector('.anuncio-fondo');
  const foto = anuncio.querySelector('.anuncio-foto'), fotoFondo = anuncio.querySelector('.anuncio-foto-fondo');
  const titulo = anuncio.querySelector('.anuncio-titulo'), sub = anuncio.querySelector('.anuncio-sub');
  const reservar = anuncio.querySelector('.anuncio-reservar'), sonido = anuncio.querySelector('.anuncio-sonido');
  const barra = anuncio.querySelector('.anuncio-barra span'), chip = anuncio.querySelector('.anuncio-chip');
  const canales = [...document.querySelectorAll('.canal')];
  const mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  let actual = null, visible = false, probados = 0;

  const conVideo = () => canales.filter(c => c.dataset.ok === '1');
  const reproducir = () => { if (actual && actual.dataset.ok === '1' && visible && (!sinMovimiento || !video.muted)) { video.play().catch(() => {}); fondo.play().catch(() => {}); } };

  function elegir(c, porUsuario) {
    actual = c;
    canales.forEach(x => { x.setAttribute('aria-pressed', x === c); x.querySelector('.canal-barra span').style.width = '0'; });
    titulo.textContent = c.dataset.titulo; sub.textContent = c.dataset.sub;
    titulo.classList.remove('entra'); void titulo.offsetWidth; if (!sinMovimiento) titulo.classList.add('entra');
    reservar.href = wa(c.dataset.wa);
    barra.style.width = '0';
    if (c.dataset.ok === '1') {
      anuncio.dataset.estado = 'video'; chip.textContent = 'Video real del grupo';
      if (video.getAttribute('src') !== c.dataset.src) { video.poster = c.dataset.poster; video.src = c.dataset.src; fondo.src = c.dataset.src; }
      video.currentTime = 0; fondo.currentTime = 0;
      if (porUsuario) { visible = true; video.play().catch(() => {}); fondo.play().catch(() => {}); } else reproducir();
    } else {
      anuncio.dataset.estado = 'pronto'; chip.textContent = 'Muy pronto';
      video.pause(); fondo.pause();
      foto.src = c.dataset.poster; fotoFondo.src = c.dataset.poster; foto.alt = `${c.dataset.titulo}: video próximamente`;
    }
  }

  // ¿Qué videos existen? Se mira solo la información del archivo, no se descarga entero.
  canales.forEach(c => {
    const prueba = document.createElement('video');
    prueba.preload = 'metadata'; prueba.muted = true;
    const listo = ok => {
      if (c.dataset.ok) return;
      c.dataset.ok = ok ? '1' : '0';
      c.classList.toggle('pronto', !ok);
      c.querySelector('.canal-estado').textContent = ok ? mmss(prueba.duration || 0) : 'Video próximamente';
      prueba.removeAttribute('src'); prueba.load();
      if (++probados === canales.length && !actual) elegir(conVideo()[0] || canales[0]);
    };
    prueba.addEventListener('loadedmetadata', () => listo(true), { once: true });
    prueba.addEventListener('error', () => listo(false), { once: true });
    prueba.src = c.dataset.src;
  });

  canales.forEach(c => c.addEventListener('click', () => elegir(c, true)));

  // Barra de avance y paso al siguiente video al terminar
  video.addEventListener('timeupdate', () => {
    if (!video.duration || anuncio.dataset.estado !== 'video') return;
    const pct = (video.currentTime / video.duration * 100).toFixed(1) + '%';
    barra.style.width = pct; if (actual) actual.querySelector('.canal-barra span').style.width = pct;
    if (Math.abs(fondo.currentTime - video.currentTime) > .4) fondo.currentTime = video.currentTime;
  });
  video.addEventListener('ended', () => {
    const lista = conVideo(), i = lista.indexOf(actual);
    elegir(lista[(i + 1) % lista.length] || actual);
  });
  video.addEventListener('pause', () => fondo.pause());

  // Sonido
  sonido.addEventListener('click', () => {
    video.muted = !video.muted;
    sonido.setAttribute('aria-pressed', String(!video.muted));
    sonido.querySelector('span').textContent = video.muted ? 'Activar sonido' : 'Quitar sonido';
    if (!video.muted) { visible = true; video.play().catch(() => {}); fondo.play().catch(() => {}); }
  });

  // Se reproduce solo mientras se ve en pantalla
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) reproducir(); else { video.pause(); fondo.pause(); }
    }, { threshold: .35 }).observe(anuncio);
  } else { visible = true; }
}

// ---------- Buscador con pestañas: el próximo viaje y cada experiencia ----------
(() => {
  const tabs = [...document.querySelectorAll('.buscador-tabs [role="tab"]')];
  if (!tabs.length) return;
  const elegir = (t, foco) => {
    tabs.forEach(x => {
      const si = x === t; x.setAttribute('aria-selected', String(si)); x.tabIndex = si ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !si;
    });
    if (foco) t.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => elegir(t));
    t.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); elegir(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
})();

// ---------- Carrusel de experiencias con flechas ----------
document.querySelectorAll('.carrusel').forEach(c => {
  const pista = c.querySelector('.carrusel-pista'), prev = c.querySelector('.prev'), next = c.querySelector('.next');
  const paso = () => Math.max(260, pista.clientWidth * .8);
  const revisar = () => { prev.disabled = pista.scrollLeft < 8; next.disabled = pista.scrollLeft + pista.clientWidth > pista.scrollWidth - 8; };
  prev.addEventListener('click', () => pista.scrollBy({ left: -paso() }));
  next.addEventListener('click', () => pista.scrollBy({ left: paso() }));
  pista.addEventListener('scroll', revisar, { passive: true }); addEventListener('resize', revisar); revisar();
});

// ---------- Música de entrada: suena al tocar "Toca para entrar" y las fotos se mueven a su ritmo ----------
// ====== EDITA AQUÍ ======
const MUSICA = {
  archivo: 'audio/intro.mp3', // guarda la canción con este nombre en la carpeta "audio"
  desde: 0,       // segundo de la canción donde empieza a sonar
  duracion: 30,   // cuántos segundos suena antes de apagarse sola
  volumen: 0.8,   // de 0 a 1
  bpm: 75,        // golpes por minuto (se usa si el navegador no puede escuchar el ritmo)
  fotoCada: 4,    // cada cuántos golpes cambia la foto de la portada
};
// ========================
(() => {
  const html = document.documentElement, hero = document.querySelector('.hero'), boton = document.querySelector('.musica-btn');
  if (!html.classList.contains('con-intro') || !hero) return; /* solo al entrar a la web, como la animación */
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const audio = new Audio(); audio.preload = 'auto'; audio.src = MUSICA.archivo;
  let hay = null; /* null: todavía no se sabe si el archivo existe */
  audio.addEventListener('canplay', () => { hay = true; }, { once: true });
  audio.addEventListener('error', () => { hay = false; }, { once: true });

  let ctx = null, ganancia = null, analizador = null, datos = null, raf = 0, reloj = 0, apagado = null, sonando = false;
  const ponerVolumen = v => { if (ganancia) ganancia.gain.value = v; else audio.volume = Math.max(0, Math.min(1, v)); };
  const leerVolumen = () => ganancia ? ganancia.gain.value : audio.volume;
  const fundir = (hasta, seg, luego) => {
    const de = leerVolumen(), t0 = performance.now();
    const paso = ahora => { const k = Math.min(1, (ahora - t0) / (seg * 1000)); ponerVolumen(de + (hasta - de) * k); k < 1 ? requestAnimationFrame(paso) : luego && luego(); };
    requestAnimationFrame(paso);
  };

  /* cada golpe: la foto salta y brilla; cada pocos golpes cambia la foto */
  let golpes = 0;
  const golpe = () => {
    if (!sonando) return;
    if (!quieto) { hero.classList.add('latido'); setTimeout(() => hero.classList.remove('latido'), 150); }
    if (++golpes % MUSICA.fotoCada === 0 && window.portada) window.portada.siguiente();
  };

  /* escuchar el ritmo: sube la energía de los bajos = golpe */
  const historia = []; let ultimo = 0, ultimoDetectado = performance.now();
  const escuchar = () => {
    const ahora = performance.now();
    analizador.getByteFrequencyData(datos);
    let e = 0; for (let i = 1; i <= 8; i++) e += datos[i]; e /= 8;
    const media = historia.reduce((a, b) => a + b, 0) / (historia.length || 1);
    historia.push(e); if (historia.length > 50) historia.shift();
    if (e > 60 && e > media * 1.25 && ahora - ultimo > 300) { ultimo = ultimoDetectado = ahora; golpe(); }
    else if (ahora - ultimo > 60000 / MUSICA.bpm && ahora - ultimoDetectado > 2500) { ultimo = ahora; golpe(); } /* parte suave: sigue el tempo */
  };

  function empezar() {
    sonando = true; golpes = 0;
    if (window.portada) window.portada.pausar();
    hero.classList.add('al-ritmo');
    if (boton) boton.hidden = false;
    /* en una web publicada se escucha el ritmo de verdad; abriendo el archivo en la computadora se sigue el tempo */
    if (location.protocol.startsWith('http') && (window.AudioContext || window.webkitAudioContext)) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        const fuente = ctx.createMediaElementSource(audio);
        ganancia = ctx.createGain(); analizador = ctx.createAnalyser(); analizador.fftSize = 1024; analizador.smoothingTimeConstant = .2;
        datos = new Uint8Array(analizador.frequencyBinCount);
        fuente.connect(analizador); analizador.connect(ganancia); ganancia.connect(ctx.destination);
        ctx.resume(); raf = setInterval(escuchar, 20);
      } catch (e) { ctx = ganancia = analizador = null; }
    }
    if (!analizador) reloj = setInterval(golpe, 60000 / MUSICA.bpm);
    ponerVolumen(0);
    audio.currentTime = MUSICA.desde;
    audio.play().then(() => {
      fundir(MUSICA.volumen, 1.5);
      apagado = setTimeout(() => apagar(3.5), MUSICA.duracion * 1000);
    }).catch(() => apagar(0));
  }

  function apagar(seg) {
    if (!sonando) return; sonando = false;
    clearTimeout(apagado); clearInterval(reloj);
    if (boton) boton.hidden = true;
    const terminar = () => {
      audio.pause(); clearInterval(raf);
      hero.classList.remove('al-ritmo', 'latido');
      if (ctx) ctx.close();
      if (window.portada) window.portada.seguir();
    };
    seg ? fundir(0, seg, terminar) : terminar();
  }

  document.addEventListener('andariegos:entrar', () => { if (hay !== false) empezar(); }, { once: true });
  if (boton) boton.addEventListener('click', () => apagar(.8));
  document.addEventListener('visibilitychange', () => { if (document.hidden) apagar(0); });
})();

// ---------- Animación de entrada: de la nada, el logo aparece poco a poco y luego un texto ----------
(() => {
  const html = document.documentElement;
  if (!html.classList.contains('con-intro')) return;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TEXTO = 'Tu próxima aventura empieza aquí';
  const capa = document.createElement('div');
  capa.id = 'intro-logo'; capa.setAttribute('role', 'img'); capa.setAttribute('aria-label', 'Andariegos Tours. ' + TEXTO + '.');
  capa.innerHTML = '<canvas aria-hidden="true"></canvas><p class="intro-texto" aria-hidden="true"></p><button type="button" class="intro-entrar">Toca para entrar</button>';
  document.body.appendChild(capa); html.classList.remove('con-intro');
  document.body.style.overflow = 'hidden';
  const texto = capa.querySelector('.intro-texto');
  const entrar = capa.querySelector('.intro-entrar');
  texto.innerHTML = [...TEXTO].map((ch, i) => `<span style="--i:${i}">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
  const cv = capa.querySelector('canvas'), g = cv.getContext('2d');
  const logo = new Image();
  const SX = 6, SY = 0, SW = 568, SH = 298; /* parte de arriba de img/logo.png */
  let W = 0, H = 0, dpr = 1, fin = false, raf = 0, t0 = 0, celdas = null, mascara = null, capaLogo = null;
  const medir = () => {
    dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; celdas = null;
  };
  medir(); addEventListener('resize', medir);
  const tecla = e => { if (['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); salir(); } };
  function salir() {
    if (fin) return; fin = true;
    document.dispatchEvent(new Event('andariegos:entrar')); /* aquí empieza la música de entrada */
    capa.classList.add('fuera'); document.body.style.overflow = '';
    removeEventListener('keydown', tecla); removeEventListener('resize', medir);
    setTimeout(() => { cancelAnimationFrame(raf); capa.remove(); }, 900);
  }
  capa.addEventListener('click', salir); addEventListener('keydown', tecla);
  const lim = x => Math.min(1, Math.max(0, x));
  const suave = x => { x = lim(x); return x * x * (3 - 2 * x); };
  /* el logo se arma con pequeños cuadritos que van apareciendo, del centro hacia afuera */
  const preparar = (lw, lh) => {
    const T = Math.max(4, Math.round(lw / 110)), cols = Math.ceil(lw / T), filas = Math.ceil(lh / T);
    celdas = [];
    for (let y = 0; y < filas; y++) for (let x = 0; x < cols; x++) {
      const dx = (x + .5) / cols - .5, dy = ((y + .5) / filas - .5) * (lh / lw);
      celdas.push({ x: x * T, y: y * T, u: Math.min(1, Math.hypot(dx, dy) * 1.5) * .55 + Math.random() * .45 });
    }
    celdas.T = T;
    mascara = document.createElement('canvas'); mascara.width = Math.ceil(lw * dpr); mascara.height = Math.ceil(lh * dpr);
    capaLogo = document.createElement('canvas'); capaLogo.width = mascara.width; capaLogo.height = mascara.height;
  };
  function cuadro(ahora) {
    const t = (ahora - t0) / 1000;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.filter = 'none';
    g.fillStyle = '#050505'; g.fillRect(0, 0, W, H);
    const lw = Math.min(W * .84, 600, H * .5 * SW / SH), lh = lw * SH / SW, lx = (W - lw) / 2, ly = (H - lh) / 2 - H * .08;
    if (!celdas) preparar(lw, lh);
    const p = quieto ? lim(t / 1.2) : lim((t - .9) / 2.6); /* 0: nada · 1: logo completo */
    /* luz verde muy suave que nace detrás */
    const halo = g.createRadialGradient(W / 2, ly + lh * .45, 0, W / 2, ly + lh * .45, lw * .8);
    halo.addColorStop(0, `rgba(140, 210, 40, ${.12 * suave(p)})`); halo.addColorStop(1, 'rgba(140, 210, 40, 0)');
    g.fillStyle = halo; g.fillRect(0, 0, W, H);
    if (p > 0) {
      const esc = 1.06 - .06 * suave(p);
      g.save(); g.translate(W / 2, ly + lh / 2); g.scale(esc, esc); g.translate(-W / 2, -(ly + lh / 2));
      g.globalCompositeOperation = 'lighten';
      if (p < 1) {
        const m = mascara.getContext('2d'), c = capaLogo.getContext('2d'), T = celdas.T;
        m.setTransform(dpr, 0, 0, dpr, 0, 0); m.clearRect(0, 0, lw, lh); m.fillStyle = '#fff';
        for (const k of celdas) { const a = lim((p * 1.25 - k.u) / .25); if (a <= 0) continue; m.globalAlpha = a; m.fillRect(k.x, k.y, T + .6, T + .6); }
        c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, capaLogo.width, capaLogo.height);
        c.filter = `blur(${((1 - p) * 6 * dpr).toFixed(1)}px)`;
        c.drawImage(logo, SX, SY, SW, SH, 0, 0, capaLogo.width, capaLogo.height); c.filter = 'none';
        c.globalCompositeOperation = 'destination-in'; c.drawImage(mascara, 0, 0);
        g.drawImage(capaLogo, lx, ly, lw, lh);
      } else g.drawImage(logo, SX, SY, SW, SH, lx, ly, lw, lh);
      g.restore();
    }
    /* el texto aparece letra por letra cuando el logo ya está */
    const tt = quieto ? 1.2 : 3.6;
    if (t > tt && !texto.classList.contains('ver')) { texto.style.top = `${ly + lh + Math.min(56, H * .06)}px`; texto.classList.add('ver'); }
    /* debajo, el botón para entrar: la intro espera a que la persona lo toque */
    if (t > tt + (quieto ? 0 : 1.6) && !entrar.classList.contains('ver')) { entrar.style.top = `${ly + lh + Math.min(56, H * .06) + Math.min(110, H * .13)}px`; entrar.classList.add('ver'); }
    if (!fin) raf = requestAnimationFrame(cuadro);
  }
  const arrancar = () => { t0 = performance.now(); raf = requestAnimationFrame(cuadro); };
  logo.onload = arrancar; logo.onerror = salir; logo.src = 'img/logo.png';
})();

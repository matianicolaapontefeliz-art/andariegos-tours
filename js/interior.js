// =====================================================
// ANDARIEGOS TOURS — movimiento e interacción de las páginas interiores
// (se carga después de main.js, que ya define wa() para WhatsApp)
// =====================================================
(() => {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fino = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ---------- Título de la portada: cada palabra sube girando ----------
  document.querySelectorAll('.ph h1').forEach(h => {
    let n = 0;
    const partir = nodo => [...nodo.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(t => {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.append(t); return; }
          const s = document.createElement('span'); s.className = 'palabra'; s.style.setProperty('--n', n++); s.textContent = t; frag.append(s);
        });
        c.replaceWith(frag);
      } else if (c.nodeType === 1) { c.classList.add('palabra'); c.style.setProperty('--n', n++); }
    });
    partir(h);
  });

  // ---------- Portada con profundidad: la foto y el texto se mueven distinto ----------
  document.querySelectorAll('.ph').forEach(ph => {
    if (quieto || !fino) return;
    ph.addEventListener('pointermove', e => {
      const r = ph.getBoundingClientRect();
      ph.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5) * 2);
      ph.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5) * 2);
    });
    ph.addEventListener('pointerleave', () => { ph.style.setProperty('--px', 0); ph.style.setProperty('--py', 0); });
  });

  // ---------- Aparece girando al bajar ----------
  const vistos = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visto'); vistos.unobserve(e.target); }
  }), { threshold: .14, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.revela').forEach(el => vistos.observe(el));

  // ---------- Tarjetas que se inclinan siguiendo el ratón ----------
  if (!quieto && fino) document.querySelectorAll('.inclina').forEach(t => {
    const max = Number(t.dataset.inclina) || 8;
    t.addEventListener('pointermove', e => {
      const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      t.classList.add('activa');
      t.style.setProperty('--ry', `${(x - .5) * max * 2}deg`);
      t.style.setProperty('--rx', `${(.5 - y) * max * 2}deg`);
      t.style.setProperty('--mx', `${x * 100}%`); t.style.setProperty('--my', `${y * 100}%`);
    });
    t.addEventListener('pointerleave', () => { t.classList.remove('activa'); t.style.setProperty('--rx', '0deg'); t.style.setProperty('--ry', '0deg'); });
  });

  // ---------- Reloj que voltea hasta la salida (data-reloj="AAAA-MM-DDTHH:MM") ----------
  document.querySelectorAll('[data-reloj]').forEach(r => {
    const meta = new Date(r.dataset.reloj).getTime();
    const fichas = { d: r.querySelector('[data-u=d]'), h: r.querySelector('[data-u=h]'), m: r.querySelector('[data-u=m]'), s: r.querySelector('[data-u=s]') };
    const poner = (f, v) => {
      if (!f) return; v = String(v).padStart(2, '0');
      const sp = f.querySelector('span'); if (sp.textContent === v) return;
      sp.textContent = v;
      if (!quieto) { f.classList.remove('gira'); void f.offsetWidth; f.classList.add('gira'); }
    };
    const tic = () => {
      let t = Math.max(0, meta - Date.now()) / 1000;
      poner(fichas.d, Math.floor(t / 86400)); t %= 86400;
      poner(fichas.h, Math.floor(t / 3600)); t %= 3600;
      poner(fichas.m, Math.floor(t / 60)); poner(fichas.s, Math.floor(t % 60));
    };
    tic(); setInterval(tic, 1000);
  });

  // ---------- Filtros de salidas ----------
  document.querySelectorAll('.filtros').forEach(g => {
    const botones = g.querySelectorAll('.filtro'), lista = document.querySelectorAll(g.dataset.lista + ' > *');
    botones.forEach(b => b.addEventListener('click', () => {
      botones.forEach(x => x.setAttribute('aria-pressed', x === b));
      lista.forEach(it => { it.hidden = !(b.dataset.tipo === 'todas' || it.dataset.tipo === b.dataset.tipo); if (!it.hidden) { it.classList.remove('visto'); requestAnimationFrame(() => requestAnimationFrame(() => it.classList.add('visto'))); } });
    }));
  });

  // ---------- Paquetes: voltear la tarjeta ----------
  document.querySelectorAll('.volteo').forEach(v => {
    const frente = v.querySelector('.frente'), atras = v.querySelector('.atras');
    const poner = si => {
      v.classList.toggle('volteada', si);
      frente.inert = si; atras.inert = !si;
      v.querySelectorAll('.voltear').forEach(b => b.setAttribute('aria-expanded', si));
    };
    poner(false);
    v.querySelectorAll('.voltear').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); poner(!v.classList.contains('volteada')); (v.classList.contains('volteada') ? atras : frente).querySelector('.voltear').focus({ preventScroll: true }); }));
    frente.addEventListener('click', () => poner(true));
  });

  // ---------- Arma tu paquete ----------
  const armador = document.querySelector('.armador');
  if (armador) {
    const pila = armador.querySelector('.resumen-pila'), salida = armador.querySelector('.personas output'), boton = armador.querySelector('[data-armar]');
    let personas = 2;
    const pintar = () => {
      const elegidas = [...armador.querySelectorAll('.pieza input:checked')].map(i => i.value);
      pila.innerHTML = elegidas.length ? elegidas.map(x => `<span>${x}</span>`).join('') : '<em>Escoge al menos una experiencia</em>';
      salida.textContent = personas;
      const lista = elegidas.length ? elegidas.join(' + ') : 'algo a mi medida';
      boton.href = wa(`Hola Andariegos Tours, quiero armar un paquete con: ${lista}. Somos ${personas} ${personas === 1 ? 'persona' : 'personas'}.`);
    };
    armador.addEventListener('change', pintar);
    armador.querySelector('.menos').onclick = () => { if (personas > 1) { personas--; pintar(); } };
    armador.querySelector('.mas').onclick = () => { if (personas < 60) { personas++; pintar(); } };
    pintar();
  }

  // ---------- Próximo destino: votar ----------
  const votos = document.querySelector('.votos');
  if (votos) {
    const gracias = document.querySelector('.voto-gracias');
    votos.querySelectorAll('.voto').forEach(b => b.addEventListener('click', () => {
      votos.querySelectorAll('.voto').forEach(x => x.setAttribute('aria-pressed', x === b));
      votos.classList.add('elegido');
      gracias.textContent = `¡Gracias! Tu voto: ${b.dataset.voto}. Envíalo por WhatsApp para que cuente.`;
      window.open(wa(`Hola Andariegos Tours, para el próximo destino voto por: ${b.dataset.voto}`), '_blank', 'noopener');
    }));
    const idea = document.querySelector('.idea');
    if (idea) idea.addEventListener('submit', e => {
      e.preventDefault();
      const t = idea.querySelector('input').value.trim(); if (!t) return;
      window.open(wa(`Hola Andariegos Tours, mi idea para el próximo destino: ${t}`), '_blank', 'noopener');
      gracias.textContent = '¡Gracias por tu idea!';
    });
  }

  // ---------- Nosotros: anillo de fotos en 3D (arrastra o usa las flechas) ----------
  document.querySelectorAll('.anillo-escena').forEach(esc => {
    const anillo = esc.querySelector('.anillo'), fotos = anillo.querySelectorAll('figure'), n = fotos.length;
    const paso = 360 / n;
    const ancho = () => anillo.offsetWidth;
    const radio = () => Math.round(ancho() / 2 / Math.tan(Math.PI / n)) + 30;
    const medir = () => { anillo.style.setProperty('--paso', paso + 'deg'); anillo.style.setProperty('--radio', radio() + 'px'); };
    fotos.forEach((f, i) => f.style.setProperty('--i', i));
    medir(); addEventListener('resize', medir);
    let giro = 0, vel = quieto ? 0 : -.08, arrastre = null, ultimo = 0, meta = null;
    const poner = () => anillo.style.transform = `translateZ(${-radio()}px) rotateY(${giro}deg)`;
    const cuadro = () => {
      if (meta !== null) { giro += (meta - giro) * .12; if (Math.abs(meta - giro) < .05) { giro = meta; meta = null; } }
      else if (!arrastre) { giro += vel; vel += ((quieto ? 0 : -.08) - vel) * .02; }
      poner(); requestAnimationFrame(cuadro);
    };
    esc.addEventListener('pointerdown', e => { arrastre = e.clientX; ultimo = e.clientX; meta = null; esc.setPointerCapture(e.pointerId); });
    esc.addEventListener('pointermove', e => { if (arrastre === null) return; const d = e.clientX - ultimo; giro += d * .25; vel = d * .25; ultimo = e.clientX; });
    const soltar = () => { arrastre = null; };
    esc.addEventListener('pointerup', soltar); esc.addEventListener('pointercancel', soltar);
    const sec = esc.parentElement;
    sec.querySelector('.anillo-prev')?.addEventListener('click', () => { meta = Math.round((meta ?? giro) / paso) * paso + paso; });
    sec.querySelector('.anillo-next')?.addEventListener('click', () => { meta = Math.round((meta ?? giro) / paso) * paso - paso; });
    poner(); requestAnimationFrame(cuadro);
  });

  // ---------- Comentarios ----------
  const form = document.getElementById('com-form');
  if (form) {
    const lista = document.getElementById('com-lista'), CLAVE = 'andariegos-comentarios';
    const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const tarjeta = (c, pendiente) => `<article class="comentario${pendiente ? ' pendiente' : ''}">
      <div class="com-cab"><span class="avatar" aria-hidden="true">${esc(c.nombre.trim()[0] || '?').toUpperCase()}</span><div><b>${esc(c.nombre)}</b><small>${esc(c.viaje)} · ${esc(c.fecha)}</small></div><span class="com-estrellas" aria-label="${c.estrellas} de 5 estrellas">${'★'.repeat(c.estrellas)}${'☆'.repeat(5 - c.estrellas)}</span></div>
      <p>${esc(c.texto)}</p>${pendiente ? '<span class="com-estado">Enviado · se publica cuando Andariegos lo apruebe</span>' : ''}</article>`;
    const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || []; } catch (e) { return []; } };
    const pintar = () => {
      lista.querySelectorAll('.pendiente').forEach(x => x.remove());
      const mios = leer();
      if (mios.length) lista.querySelector('.com-vacio')?.setAttribute('hidden', '');
      lista.insertAdjacentHTML('afterbegin', mios.map(c => tarjeta(c, true)).join(''));
    };
    form.addEventListener('submit', e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      const c = { nombre: d.nombre.trim(), viaje: d.viaje, estrellas: Number(d.estrellas || 5), texto: d.texto.trim(), fecha: new Date().toLocaleDateString('es-DO', { day: 'numeric', month: 'short', year: 'numeric' }) };
      if (!c.nombre || !c.texto) return;
      const mios = leer(); mios.unshift(c); try { localStorage.setItem(CLAVE, JSON.stringify(mios.slice(0, 10))); } catch (e) {}
      pintar(); form.reset();
      window.open(wa(`Hola Andariegos Tours, les dejo mi comentario para la web:\n\nNombre: ${c.nombre}\nViaje: ${c.viaje}\nEstrellas: ${c.estrellas} de 5\nComentario: ${c.texto}`), '_blank', 'noopener');
    });
    pintar();
  }
})();

// Pueblo Barrancas · demo liviana (experimento A)
import { montarMapas } from '../kit/mapa.js';

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const d = document.documentElement;
const celu = () => matchMedia('(max-width:767px)').matches;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const WA = '59897438404';
const usd = n => 'USD ' + n.toLocaleString('es-AR');
const ICO = {
  izq: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg>',
  der: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>',
};

/* ---------- máscara del fleco de paja (firma "quinchado") ---------- */
(function () {
  let pts = '';
  for (let i = 0; i <= 130; i++) { const x = 400 - i * 400 / 130; const y = 100 + (i % 2 ? 18 + Math.random() * 14 : 2 + Math.random() * 6); pts += ` L${x.toFixed(1)},${y.toFixed(1)}`; }
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 220' preserveAspectRatio='none'><path d='M0,0 H400 V100${pts} L0,100 Z' fill='black'/></svg>`;
  d.style.setProperty('--fleco', `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
})();

/* ---------- fotos del hero que se quinchan ---------- */
(function () {
  const box = $('[data-rot]'); const pics = $$('picture', box);
  const imgs = pics.map(p => $('img', p));
  const pos = () => imgs.forEach(i => { i.style.objectPosition = !celu() && i.dataset.posD ? i.dataset.posD : ''; });
  // en el celu, la posición inline original
  const orig = imgs.map(i => i.getAttribute('style'));
  const alts = imgs.map(i => i.alt);
  const fijar = () => imgs.forEach((i, k) => { if (celu()) i.setAttribute('style', orig[k]); else if (i.dataset.posD) i.style.objectPosition = i.dataset.posD; i.alt = celu() && i.dataset.altM ? i.dataset.altM : alts[k]; });
  fijar(); addEventListener('resize', fijar, { passive: true });
  if (reduce) return;
  let n = 0;
  const cargar = i => new Promise(ok => { if (i.complete && i.naturalWidth) ok(); else { i.loading = 'eager'; i.addEventListener('load', ok, { once: true }); i.addEventListener('error', ok, { once: true }); } });
  setTimeout(() => imgs.forEach(i => { i.loading = 'eager'; }), 3500);
  setInterval(async () => {
    if (document.hidden || scrollY > innerHeight) return;
    const k = (n + 1) % pics.length; await cargar(imgs[k]);
    pics.forEach(p => p.classList.remove('abajo')); pics[n].classList.remove('arriba'); pics[n].classList.add('abajo');
    const s = pics[k]; s.classList.remove('on'); s.classList.add('fleco-mask', 'arriba'); void s.offsetWidth; s.classList.add('on');
    n = k;
  }, 6500);
})();

/* ---------- intro ---------- */
function listo() { d.classList.add('listo'); }
if (d.classList.contains('con-intro')) {
  const intro = $('#intro'); const t0 = performance.now();
  const h = $('[data-rot] img');
  const foto = new Promise(ok => { if (h.complete) ok(); else { h.addEventListener('load', ok, { once: true }); h.addEventListener('error', ok, { once: true }); } });
  requestAnimationFrame(() => requestAnimationFrame(() => intro.classList.add('arma')));
  const armado = celu() ? 1250 : 1650;
  Promise.race([Promise.all([document.fonts ? document.fonts.ready : 0, foto]), new Promise(ok => setTimeout(ok, 2600))]).then(() => {
    setTimeout(() => {
      intro.classList.add('sube'); setTimeout(listo, 380);
      setTimeout(() => { d.classList.remove('con-intro'); intro.remove(); }, 1100);
    }, Math.max(0, armado - (performance.now() - t0)));
  });
} else { $('#intro')?.remove(); listo(); }

/* ---------- entradas al scroll ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { threshold: 0.18 });
$$('.rv,.rv-fleco').forEach((el, i) => { if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', i % 3); io.observe(el); });

/* ---------- botón fijo "Reservar directo" ---------- */
(function () {
  const f = $('[data-fijo]'); const res = $('#reservar'); const hero = $('.hero');
  let vRes = true, vHero = true, vWow = false, vLle = false; const pintar = () => f.classList.toggle('ver', !vRes && !vHero && !vWow && !(vLle && celu()) && !document.body.classList.contains('modal-on'));
  new IntersectionObserver(e => { vWow = e[0].isIntersecting; pintar(); }, { threshold: 0 }).observe($('#pueblo .escena-wrap'));
  new IntersectionObserver(e => { vLle = e[0].isIntersecting; pintar(); }, { threshold: 0 }).observe($('#llegar .datos'));
  new IntersectionObserver(e => { vRes = e[0].isIntersecting; pintar(); }, { threshold: 0.05 }).observe(res);
  new IntersectionObserver(e => { vHero = e[0].isIntersecting; pintar(); }, { threshold: 0.05 }).observe(hero);
  window.__pintarFijo = pintar;
})();

/* =================== TEMPORADAS Y TARIFAS =================== */
// Tarifas publicadas (placa "Tarifas 2026"), cabañas en base doble, USD por persona y por noche.
const TEMP = { media: { n: 'Media', usd: 105, min: 1 }, alta: { n: 'Alta', usd: 145, min: 3 }, full: { n: 'Full alta', usd: 175, min: 5 }, carnaval: { n: 'Carnaval', usd: 175, min: 5 } };
const CARNAVAL = { 2027: ['02-05', '02-09'], 2028: ['02-25', '02-29'] };
const md = f => String(f.getMonth() + 1).padStart(2, '0') + '-' + String(f.getDate()).padStart(2, '0');
function temporada(f) {
  const m = md(f), y = f.getFullYear();
  const c = CARNAVAL[y]; if (c && m >= c[0] && m <= c[1]) return 'carnaval';
  if (m >= '10-31' && m <= '12-04') return 'media';
  if (m >= '12-05' && m <= '12-25') return 'alta';
  if (m >= '12-26' || m <= '01-11') return 'full';
  if (m >= '01-12' && m <= '02-28') return 'alta';
  if (m >= '03-01' && m <= '03-31') return 'media';
  if (m === '02-29') return 'alta';
  return null; // cerrado
}
const sumar = (f, n) => { const x = new Date(f); x.setDate(x.getDate() + n); return x; };
const fmtDia = f => f.toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '');
const fmtLargo = f => f.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });

/* =================== UNIDADES =================== */
const UNID = {
  cab: { nombre: 'Cabañas', corto: 'Cabaña', k: 'Sobre pilotes', fotos: 9, pre: 'cab',
    desc: 'De madera y techo de paja, levantadas sobre pilotes entre el monte nativo, con deck, hamaca paraguaya y cama con mosquitero.',
    tags: ['Hasta 3 huéspedes', 'Cama extra USD 40', 'Deck y hamaca', 'Mascotas bienvenidas'] },
  gla: { nombre: 'Glamping', corto: 'Glamping', k: 'Sobre palafitos', fotos: 5, pre: 'gla',
    desc: 'Tiendas equipadas sobre palafitos de madera: arquitectura simple y de bajo impacto, con vista a las barrancas y al mar.',
    tags: ['Hasta 4 huéspedes', 'Deck propio', 'Entre el monte', 'Tarifa por WhatsApp'] },
};
const est = { u: 'cab', llega: null, sale: null, extra: false, perro: false };

/* =================== RESERVAS =================== */
const oyentesU = [];
function setUnidad(u) { est.u = u; oyentesU.forEach(f => f()); }
(function reservas() {
  // unidad
  const botones = $$('.unid button');
  const pintarU = () => {
    botones.forEach(b => b.setAttribute('aria-checked', b.dataset.u === est.u));
    $('[data-ver-det-t]').textContent = est.u === 'cab' ? 'Ver fotos y detalle de la cabaña' : 'Ver fotos y detalle del glamping';
    const ex = $('[data-extra]'); ex.disabled = est.u !== 'cab'; ex.closest('.chk').classList.toggle('off', est.u !== 'cab');
    ex.closest('.chk').querySelector('small').textContent = est.u === 'cab' ? 'USD 40 por noche' : 'Solo en las cabañas';
    if (est.u !== 'cab') { est.extra = false; ex.checked = false; }
    render();
  };
  oyentesU.push(pintarU);
  botones.forEach(b => b.addEventListener('click', () => setUnidad(b.dataset.u)));
  $('[data-ver-det]').addEventListener('click', e => { e.preventDefault(); irAUnidad(est.u); });

  // calendario
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const min = sumar(hoy, 1);
  const fin = new Date(2027, 2, 31);
  let mes = new Date(Math.max(+min, +new Date(2026, 9, 31))); mes = new Date(mes.getFullYear(), mes.getMonth(), 1);
  const mesMin = new Date(mes), mesMax = new Date(2027, 2, 1);
  const fmtMes = f => { const s = f.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' }).replace(' de ', ' '); return s; };
  const cont = $('[data-meses]');
  function htmlMes(m, clase) {
    const pri = (m.getDay() + 6) % 7, dias = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    let h = `<div class="mes ${clase}"><h3>${fmtMes(m)}</h3><div class="sem" aria-hidden="true"><span>lu</span><span>ma</span><span>mi</span><span>ju</span><span>vi</span><span>sá</span><span>do</span></div><div class="grilla">`;
    for (let k = 0; k < 42; k++) {
      const n = k - pri + 1;
      if (n < 1 || n > dias) { h += '<span></span>'; continue; }
      const f = new Date(m.getFullYear(), m.getMonth(), n);
      const t = temporada(f);
      const esSalida = est.llega && !est.sale && f > est.llega;
      const off = f < min || f > fin || (!t && !esSalida);
      let c = 'dia ' + (t ? (t === 'carnaval' ? 'full' : t) : '');
      if (est.llega && +f === +est.llega) c += ' llega';
      else if (est.sale && +f === +est.sale) c += ' sale';
      else if (est.llega && est.sale && f > est.llega && f < est.sale) c += ' en';
      const tt = t ? `${TEMP[t].n}, USD ${TEMP[t].usd}` : 'cerrado';
      h += `<button type="button" class="${c}" data-t="${+f}" ${off ? 'disabled' : ''} aria-label="${fmtLargo(f)}, ${tt}">${n}</button>`;
    }
    return h + '</div></div>';
  }
  function pintarCal() {
    const m2 = new Date(mes.getFullYear(), mes.getMonth() + 1, 1);
    cont.innerHTML = htmlMes(mes, 'm1') + (m2 <= new Date(2027, 2, 1) ? htmlMes(m2, 'm2') : '');
    $('[data-prev]').disabled = mes <= mesMin;
    $('[data-next]').disabled = celu() ? mes >= mesMax : new Date(mes.getFullYear(), mes.getMonth() + 1, 1) >= mesMax;
    $('[data-ayuda]').textContent = !est.llega ? 'Tocá el día que llegás' : !est.sale ? 'Ahora tocá el día que te vas' : 'Listo · tocá otro día para cambiar';
  }
  cont.addEventListener('click', e => {
    const b = e.target.closest('.dia'); if (!b || b.disabled) return;
    const f = new Date(+b.dataset.t);
    if (!est.llega || est.sale || f <= est.llega) { est.llega = f; est.sale = null; }
    else est.sale = f;
    pintarCal(); render();
    if (est.sale && celu()) setTimeout(() => $('.estadia').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }), 280);
  });
  $('[data-prev]').addEventListener('click', () => { mes = new Date(mes.getFullYear(), mes.getMonth() - 1, 1); pintarCal(); });
  $('[data-next]').addEventListener('click', () => { mes = new Date(mes.getFullYear(), mes.getMonth() + 1, 1); pintarCal(); });
  let anchoCelu = celu(); addEventListener('resize', () => { if (celu() !== anchoCelu) { anchoCelu = celu(); pintarCal(); } });

  $('[data-extra]').addEventListener('change', e => { est.extra = e.target.checked; render(); });
  $('[data-perro]').addEventListener('change', e => { est.perro = e.target.checked; render(); });

  // cuenta
  function cotizar() {
    if (!est.llega || !est.sale) return null;
    const noches = Math.round((est.sale - est.llega) / 864e5);
    const tramos = {}; let base = 0, minimo = 1, peor = null;
    for (let i = 0; i < noches; i++) {
      const t = temporada(sumar(est.llega, i)) || 'media';
      tramos[t] = (tramos[t] || 0) + 1; base += TEMP[t].usd * 2;
      if (TEMP[t].min > minimo) { minimo = TEMP[t].min; peor = t; }
    }
    const extra = est.extra ? 40 * noches : 0, perro = est.perro ? 10 * noches : 0;
    return { noches, tramos, base, extra, perro, total: base + extra + perro, minimo, peor };
  }
  function render() {
    const U = UNID[est.u];
    $('[data-r-unid]').textContent = est.u === 'cab' ? (est.extra ? 'Cabaña · 3 personas' : 'Cabaña · base doble') : 'Glamping';
    $('[data-r-llega]').textContent = est.llega ? fmtDia(est.llega) : 'Elegí el día';
    $('[data-r-sale]').textContent = est.sale ? fmtDia(est.sale) : '—';
    const c = cotizar(); const btn = $('[data-reservar]');
    if (!c) {
      $('[data-r-noches]').textContent = '—'; $('[data-r-total]').textContent = '—'; $('[data-r-aviso]').textContent = '';
      $('[data-r-desglose]').textContent = est.llega ? 'Ahora tocá el día que te vas.' : 'Tocá en el calendario el día que llegás y el día que te vas.';
      btn.disabled = true; return;
    }
    $('[data-r-noches]').textContent = c.noches;
    const falta = c.noches < c.minimo;
    if (est.u === 'cab') {
      const partes = Object.entries(c.tramos).map(([t, n]) => `${n} ${n === 1 ? 'noche' : 'noches'} ${TEMP[t].n.toLowerCase()} × USD ${TEMP[t].usd} × 2`);
      if (c.extra) partes.push(`cama extra ${usd(c.extra)}`);
      if (c.perro) partes.push(`perro ${usd(c.perro)}`);
      $('[data-r-desglose]').textContent = partes.join(' · ');
      $('[data-r-total]').textContent = usd(c.total);
    } else {
      $('[data-r-desglose]').textContent = `${c.noches} ${c.noches === 1 ? 'noche' : 'noches'} en temporada ${Object.keys(c.tramos).map(t => TEMP[t].n.toLowerCase()).join(' y ')}. La tarifa del glamping te la pasan por WhatsApp.` + (c.perro ? ` Perro: ${usd(c.perro)}.` : '');
      $('[data-r-total]').textContent = 'A consultar';
    }
    $('[data-r-aviso]').textContent = falta ? `En ${TEMP[c.peor].n.toLowerCase()} la estadía mínima es de ${c.minimo} noches: sumá ${c.minimo - c.noches} ${c.minimo - c.noches === 1 ? 'noche' : 'noches'} más.` : '';
    btn.disabled = falta;
    est.cot = c;
  }
  pintarCal(); pintarU();

  // popup
  const capa = $('[data-modal]'), form = $('form', capa);
  let yGuardado = 0;
  const abrir = () => {
    const c = est.cot; const U = UNID[est.u];
    $('[data-modal-res]').textContent = `${U.corto} · del ${fmtDia(est.llega)} al ${fmtDia(est.sale)} · ${c.noches} noches` + (est.u === 'cab' ? ` · ${usd(c.total)}` : '');
    capa.hidden = false; yGuardado = scrollY;
    document.body.style.cssText = `position:fixed;top:-${yGuardado}px;left:0;right:0;width:100%`; document.body.classList.add('modal-on'); window.__pintarFijo?.();
    requestAnimationFrame(() => capa.classList.add('on'));
    setTimeout(() => { if (!celu()) $('#mNombre').focus(); }, 300);
  };
  const cerrar = () => {
    capa.classList.remove('on'); document.body.classList.remove('modal-on');
    setTimeout(() => { capa.hidden = true; document.body.style.cssText = ''; d.style.scrollBehavior = 'auto'; scrollTo(0, yGuardado); d.style.scrollBehavior = ''; window.__pintarFijo?.(); }, 300);
  };
  $('[data-reservar]').addEventListener('click', abrir);
  $('[data-modal-x]').addEventListener('click', cerrar);
  capa.addEventListener('click', e => { if (e.target === capa) cerrar(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !capa.hidden) cerrar(); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const nombre = form.nombre.value.trim();
    if (!nombre) { $('[data-modal-err]').textContent = 'Poné tu nombre así saben a quién responder.'; form.nombre.focus(); return; }
    $('[data-modal-err]').textContent = '';
    const c = est.cot, U = UNID[est.u];
    const l = [`¡Hola! Soy ${nombre} y quiero reservar en Pueblo Barrancas:`,
      `• ${U.corto}${est.u === 'cab' ? (est.extra ? ' para 3 (con cama extra)' : ' en base doble') : ''}`,
      `• Llego el ${fmtLargo(est.llega)} y me voy el ${fmtLargo(est.sale)} (${c.noches} noches)`];
    if (est.perro) l.push('• Viajo con mi perro');
    if (est.u === 'cab') l.push(`• Total según la web: ${usd(c.total)}`); else l.push('• ¿Me pasan la tarifa del glamping para esas fechas?');
    if (form.nota.value.trim()) l.push(form.nota.value.trim());
    l.push('¿Tienen disponibilidad?');
    const a = document.createElement('a'); a.href = `https://wa.me/${WA}?text=${encodeURIComponent(l.join('\n'))}`; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
    cerrar();
  });
})();

/* =================== CARRUSEL (arrastre con dedo y mouse) =================== */
function carrusel(box, pista, n, alTocar) {
  let i = 0;
  const ir = k => { i = Math.max(0, Math.min(n - 1, k)); pista.style.transform = `translateX(${-i * 100}%)`; $$('.puntos i', box).forEach((p, j) => p.classList.toggle('on', j === i)); const c = $('.cont', box); if (c) c.textContent = `${i + 1} / ${n}`; };
  let x0 = null, y0 = 0, dx = 0, horiz = null, w = 1, id = null;
  box.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; x0 = e.clientX; y0 = e.clientY; dx = 0; horiz = null; w = box.clientWidth; id = e.pointerId; });
  box.addEventListener('pointermove', e => {
    if (x0 === null) return;
    const mx = e.clientX - x0, my = e.clientY - y0;
    if (horiz === null && (Math.abs(mx) > 6 || Math.abs(my) > 6)) { horiz = Math.abs(mx) > Math.abs(my); if (horiz) { box.setPointerCapture(id); box.classList.add('arrastra'); } }
    if (!horiz) return;
    dx = mx; pista.style.transform = `translateX(calc(${-i * 100}% + ${dx}px))`;
  });
  const fin = () => {
    if (x0 === null) return;
    box.classList.remove('arrastra');
    if (horiz) { if (Math.abs(dx) > w * 0.16) ir(i + (dx < 0 ? 1 : -1)); else ir(i); }
    else if (horiz === null && alTocar) alTocar(i);
    x0 = null;
  };
  box.addEventListener('pointerup', fin);
  box.addEventListener('pointercancel', () => { x0 = null; box.classList.remove('arrastra'); ir(i); });
  $('.fl.izq', box)?.addEventListener('click', e => { e.stopPropagation(); ir(i - 1); });
  $('.fl.der', box)?.addEventListener('click', e => { e.stopPropagation(); ir(i + 1); });
  ir(0);
  return { ir, get i() { return i; }, reset(nn) { n = nn; i = 0; pista.style.transition = 'none'; ir(0); void pista.offsetWidth; pista.style.transition = ''; } };
}
function imgCarga(im) { const ok = () => { im.classList.add('ok'); im.parentElement.parentElement.classList.remove('carga'); }; if (im.complete && im.naturalWidth) ok(); else im.addEventListener('load', ok, { once: true }); }

/* =================== UNIDADES =================== */
function irAUnidad(u) {
  const card = $(`.u-card[data-u="${u}"]`); card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  card.classList.add('brilla'); setTimeout(() => card.classList.remove('brilla'), 1800);
}
function irAReserva(u) { setUnidad(u); $('#reservar').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
(function unidades() {
  const cont = $('[data-unidades]');
  cont.innerHTML = Object.entries(UNID).map(([id, U]) => `
    <article class="u-card rv" data-u="${id}">
      <div class="u-fotos carga">
        <div class="pista">${Array.from({ length: U.fotos }, (_, k) => `<img src="img/u/${U.pre}-${k + 1}-t.webp" alt="${U.nombre}, foto ${k + 1}" width="720" height="540" loading="lazy" decoding="async" draggable="false">`).join('')}</div>
        <span class="cont"></span><div class="puntos">${'<i></i>'.repeat(U.fotos)}</div>
        <button class="fl izq" type="button" aria-label="Foto anterior">${ICO.izq}</button><button class="fl der" type="button" aria-label="Foto siguiente">${ICO.der}</button>
      </div>
      <div class="u-info">
        <p class="kicker"><span class="ola-linea"></span>${U.k}</p>
        <h3>${U.nombre}</h3>
        <p>${U.desc}</p>
        <ul class="u-tags">${U.tags.map(t => `<li>${t}</li>`).join('')}</ul>
        <div class="u-acc"><button class="sticker sticker--verde" type="button" data-fechas>Ver fechas</button><button class="btn-linea" type="button" data-todas>Ver las ${U.fotos} fotos</button></div>
      </div>
    </article>`).join('');
  $$('.u-card', cont).forEach(card => {
    const id = card.dataset.u, U = UNID[id];
    const box = $('.u-fotos', card);
    $$('img', box).forEach(imgCarga);
    const fotos = Array.from({ length: U.fotos }, (_, k) => `img/u/${U.pre}-${k + 1}.webp`);
    const car = carrusel(box, $('.pista', box), U.fotos, i => abrirVisor(U.nombre, fotos, i, id));
    $('[data-todas]', card).addEventListener('click', () => abrirVisor(U.nombre, fotos, car.i, id));
    $('[data-fechas]', card).addEventListener('click', () => irAReserva(id));
    io.observe(card);
  });
})();

/* =================== VISOR =================== */
const visor = $('[data-visor]'), vp = $('[data-vpista]');
let vFotos = [], vY = 0;
function abrirVisor(tit, fotos, i = 0, unidad = null) {
  vFotos = fotos;
  vp.innerHTML = fotos.map((f, k) => `<figure><img src="${f}" alt="${tit}, foto ${k + 1}" decoding="async" draggable="false"></figure>`).join('');
  $('[data-vtit]').textContent = tit;
  const r = $('[data-vreservar]'); r.hidden = !unidad; r.onclick = unidad ? e => { e.preventDefault(); cerrarVisor(); setTimeout(() => irAReserva(unidad), 60); } : null;
  visor.hidden = false; vY = scrollY; document.body.classList.add('modal-on'); window.__pintarFijo?.();
  document.body.style.cssText = `position:fixed;top:-${vY}px;left:0;right:0;width:100%`;
  requestAnimationFrame(() => { vp.scrollLeft = i * vp.clientWidth; contar(); });
  $('[data-vx]').focus();
}
const contar = () => { const i = Math.round(vp.scrollLeft / vp.clientWidth); $('[data-vcont]').textContent = `${i + 1} / ${vFotos.length}`; };
vp.addEventListener('scroll', () => requestAnimationFrame(contar), { passive: true });
function cerrarVisor() { sacarZoom(); visor.hidden = true; document.body.classList.remove('modal-on'); window.__pintarFijo?.(); document.body.style.cssText = ''; d.style.scrollBehavior = 'auto'; scrollTo(0, vY); d.style.scrollBehavior = ''; }
$('[data-vx]').addEventListener('click', cerrarVisor);
$('[data-vprev]').addEventListener('click', () => vp.scrollBy({ left: -vp.clientWidth, behavior: 'smooth' }));
$('[data-vnext]').addEventListener('click', () => vp.scrollBy({ left: vp.clientWidth, behavior: 'smooth' }));
visor.addEventListener('click', e => {
  if (e.target.tagName === 'IMG' && vp.contains(e.target)) { alternarZoom(e.target, e); return; }
  if (visor.classList.contains('zoom')) { sacarZoom(); return; }
  if (e.target === visor || e.target.tagName === 'FIGURE') cerrarVisor();
});
addEventListener('keydown', e => {
  if (visor.hidden) return;
  if (e.key === 'Escape') { visor.classList.contains('zoom') ? sacarZoom() : cerrarVisor(); return; }
  if (visor.classList.contains('zoom')) return;
  if (e.key === 'ArrowRight') $('[data-vnext]').click();
  if (e.key === 'ArrowLeft') $('[data-vprev]').click();
});
function origen(img, x, y) {
  const r = img.getBoundingClientRect(), s = img.closest('figure').classList.contains('z') ? 2.4 : 1;
  const bw = r.width / s, bh = r.height / s, l = r.left + (r.width - bw) / 2, t = r.top + (r.height - bh) / 2;
  img.style.transformOrigin = `${Math.max(0, Math.min(100, (x - l) / bw * 100))}% ${Math.max(0, Math.min(100, (y - t) / bh * 100))}%`;
}
function alternarZoom(img, e) { const f = img.closest('figure'); if (f.classList.contains('z')) { sacarZoom(); return; } origen(img, e.clientX, e.clientY); f.classList.add('z'); visor.classList.add('zoom'); $('[data-vayuda]').textContent = 'Mové para recorrer · tocá para alejar'; }
function sacarZoom() { $('figure.z', vp)?.classList.remove('z'); visor.classList.remove('zoom'); $('[data-vayuda]').textContent = 'Tocá la foto para acercar'; }
vp.addEventListener('pointermove', e => { if (!visor.classList.contains('zoom')) return; const img = $('figure.z img', vp); if (img) origen(img, e.clientX, e.clientY); });
vp.addEventListener('touchmove', e => { if (!visor.classList.contains('zoom')) return; e.preventDefault(); const img = $('figure.z img', vp), t = e.touches[0]; if (img && t) origen(img, t.clientX, t.clientY); }, { passive: false });
vp.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse' || visor.classList.contains('zoom')) return;
  e.preventDefault();
  const x0 = e.clientX, s0 = vp.scrollLeft, w = vp.clientWidth, i0 = Math.round(s0 / w);
  vp.style.scrollSnapType = 'none'; let movio = false;
  const m = ev => { const dx = ev.clientX - x0; if (Math.abs(dx) > 4) movio = true; vp.scrollLeft = s0 - dx; };
  const u = ev => {
    removeEventListener('pointermove', m); removeEventListener('pointerup', u);
    const dx = ev.clientX - x0, i = Math.max(0, Math.min(vFotos.length - 1, i0 + (dx < -60 ? 1 : dx > 60 ? -1 : 0)));
    vp.scrollTo({ left: i * w, behavior: 'smooth' }); setTimeout(() => { vp.style.scrollSnapType = ''; }, 420);
    if (movio) vp.addEventListener('click', ev2 => ev2.stopPropagation(), { capture: true, once: true });
  };
  addEventListener('pointermove', m); addEventListener('pointerup', u);
});

/* =================== WOW: el pueblo de perfil =================== */
(function pueblo() {
  const L = {
    huerta: { k: '01 · La huerta', t: 'Huerta orgánica', p: 'A disposición de los huéspedes y sin costo: elegís lo que necesitás y te lo llevan de la huerta a tu plato.', s: 'Sin costo', n: 3 },
    cabanas: { k: '02 · Las cabañas', t: 'Cabañas sobre pilotes', p: 'De madera y techo de paja, entre el monte nativo, con deck y hamaca. En base doble, con cama extra si la necesitás.', s: 'Desde USD 105', n: 4, ir: 'Ver fechas', u: 'cab' },
    glamping: { k: '03 · El glamping', t: 'Carpas en el monte', p: 'Tiendas sobre palafitos de madera, equipadas para una estadía cómoda y rodeada de naturaleza.', s: 'En el monte', n: 3, ir: 'Ver fechas', u: 'gla' },
    pileta: { k: '04 · La pileta', t: 'Pileta y deck al sol', p: 'La pileta redonda con reposeras entre palmeras. ¿Viajás con tu perro? También es bienvenido (USD 10 por día).', s: 'Incluida', n: 4 },
    resto: { k: '05 · El restó y el bar', t: 'Para comer y brindar', p: 'Platos con lo de la huerta, cerveza fría y tragos al atardecer, frente a la pileta.', s: 'En el pueblo', n: 4 },
    pasarelas: { k: '06 · Las pasarelas', t: 'Puentes entre el monte', p: 'Pasarelas de madera que unen el pueblo, construido respetando el paisaje y la vegetación nativa.', s: 'A pie', n: 4 },
    playa: { k: '07 · La playa', t: 'Al mar, caminando', p: 'Bajás desde tu cabaña por un camino de monte, sin cruzar ninguna calle. En la arena te espera Chiringo, el bar de playa.', s: 'Sin cruzar una calle', n: 4 },
  };
  const wrap = $('.escena-wrap'), esc = $('[data-escena]'), post = $('[data-postal]'), box = $('[data-pfotos]'), tira = $('[data-ptira]'), pts = $('[data-ppuntos]');
  let actual = null, car = null, arrastro = false;
  function llenar(k) {
    const X = k ? L[k] : { k: 'Pueblo Barrancas', t: 'Del monte al mar', p: 'Cabañas, glamping, huerta, pileta y playa propia, en un mismo lugar. Tocá un punto del pueblo para verlo.', s: '7 lugares', n: 1, ir: 'Ver fechas', u: 'cab' };
    tira.innerHTML = Array.from({ length: X.n }, (_, i) => `<img src="${k ? `img/p/p-${k}-${i}.webp` : 'img/p/p-intro.webp'}" alt="${X.t}" width="820" height="615" loading="lazy" decoding="async" draggable="false">`).join('');
    pts.innerHTML = '<i></i>'.repeat(X.n);
    $$('img', tira).forEach(im => { const ok = () => im.classList.add('ok'); im.complete && im.naturalWidth ? ok() : im.addEventListener('load', ok, { once: true }); });
    if (!car) car = carrusel(box, tira, X.n); else car.reset(X.n);
    $('[data-pk]').textContent = X.k; $('[data-pt]').textContent = X.t; $('[data-pp]').textContent = X.p; $('[data-ps]').textContent = X.s;
    const ir = $('[data-pir]'); ir.hidden = !X.ir; $('[data-pirt]').textContent = X.ir || ''; ir.onclick = X.u ? () => irAReserva(X.u) : null;
    $('[data-pcont]').hidden = X.n < 2; pts.hidden = X.n < 2; $$('.fl', box).forEach(f => f.hidden = X.n < 2);
  }
  function ubicar(k) {
    return;
    const sp = $(`.spot[data-k="${k}"]`); const r = esc.getBoundingClientRect(); const o = post.parentElement.getBoundingClientRect(); const b = $('.bola', sp).getBoundingClientRect();
    const W = post.offsetWidth, H = post.offsetHeight, cx = b.left + b.width / 2 - r.left;
    let x = cx + 56 + W < r.width - 12 ? cx + 56 : cx - 56 - W; x = Math.max(12, Math.min(r.width - W - 12, x));
    const y = Math.max(12, (r.height - H) / 2);
    post.style.left = (x + r.left - o.left) + 'px'; post.style.top = (y + r.top - o.top) + 'px';
  }
  function abrir(k) {
    wrap.classList.add('usada');
    if (actual === k && post.classList.contains('abierta')) return;
    actual = k; $$('.spot,.lugar').forEach(s => s.classList.toggle('activo', s.dataset.k === k));
    post.classList.remove('abierta'); llenar(k); ubicar(k);
    requestAnimationFrame(() => post.classList.add('abierta'));
    if (celu()) { const sp = $(`.spot[data-k="${k}"] .bola`).getBoundingClientRect(); const r = esc.getBoundingClientRect(); esc.scrollTo({ left: esc.scrollLeft + sp.left - r.left - r.width / 2 + sp.width / 2, behavior: reduce ? 'auto' : 'smooth' }); }
  }
  function cerrar() { post.classList.remove('abierta'); actual = null; $$('.spot,.lugar').forEach(s => s.classList.remove('activo')); }
  $$('.spot,.lugar').forEach(s => s.addEventListener('click', e => { if (arrastro) return; e.stopPropagation(); abrir(s.dataset.k); }));
  $$('.spot').forEach(s => { s.setAttribute('tabindex', '0'); s.setAttribute('role', 'button'); s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(s.dataset.k); } }); });
  $('[data-pcerrar]').addEventListener('click', cerrar);
  addEventListener('keydown', e => { if (e.key === 'Escape' && visor.hidden && $('[data-modal]').hidden) cerrar(); });
  esc.addEventListener('click', e => { if (!celu() && !arrastro && !e.target.closest('.spot,.lugar')) cerrar(); });
  addEventListener('resize', () => { if (actual) ubicar(actual); }, { passive: true });
  llenar(celu() ? null : 'cabanas');
  if (celu()) $('svg.panorama').setAttribute('viewBox', '0 160 1600 340');
  // arrastrar el panorama con el mouse (en el celu con el dedo es nativo)
  let x0 = null, s0 = 0;
  esc.addEventListener('pointerdown', e => { if (!celu() || e.pointerType !== 'mouse') return; x0 = e.clientX; s0 = esc.scrollLeft; arrastro = false; });
  addEventListener('pointermove', e => { if (x0 === null) return; const dx = e.clientX - x0; if (Math.abs(dx) > 5) arrastro = true; esc.scrollLeft = s0 - dx; });
  addEventListener('pointerup', () => { x0 = null; setTimeout(() => { arrastro = false; }, 0); });
  if (celu()) $('[data-invita-t]').textContent = 'Deslizá y tocá un lugar';
})();

/* =================== GALERÍA =================== */
(function galeria() {
  const G = [
    { id: 'pileta', n: 'La pileta', f: 7 }, { id: 'playa', n: 'La playa', f: 7 }, { id: 'monte', n: 'Monte y pasarelas', f: 6 },
    { id: 'resto', n: 'Restó y bar', f: 6 }, { id: 'huerta', n: 'La huerta', f: 4 }, { id: 'aire', n: 'Desde el aire', f: 5 },
  ];
  const chips = $('[data-chips]'), mos = $('[data-mosaico]'), ver = $('[data-gal-ver]');
  let act = 0;
  chips.innerHTML = G.map((g, i) => `<button class="chip" type="button" role="tab" aria-selected="${!i}" data-i="${i}">${g.n}<small>${g.f}</small></button>`).join('');
  const full = (g, k) => `img/g/${g.id}-${k}.webp`;
  function pintar(anim) {
    const g = G[act]; const n = celu() ? g.f : Math.min(5, g.f);
    mos.innerHTML = Array.from({ length: n }, (_, k) => `<button class="g-f" type="button" data-k="${k}" aria-label="${g.n}, foto ${k + 1}"><img src="img/g/${g.id}-${k + 1}-t.webp" alt="" width="600" height="750" loading="lazy" decoding="async">${!celu() && k === 4 && g.f > 5 ? `<span class="g-mas">+${g.f - 5} fotos</span>` : ''}</button>`).join('');
    $$('img', mos).forEach(im => { const ok = () => im.classList.add('ok'); im.complete && im.naturalWidth ? ok() : im.addEventListener('load', ok, { once: true }); });
    if (anim && !reduce) $$('.g-f', mos).forEach((b, k) => { b.classList.add('fleco-mask'); b.style.transitionDelay = k * 70 + 'ms'; requestAnimationFrame(() => requestAnimationFrame(() => b.classList.add('on'))); });
    ver.textContent = `Ver las ${g.f} fotos`; mos.scrollLeft = 0;
    $$('.chip', chips).forEach((b, i) => b.setAttribute('aria-selected', i === act));
  }
  const abrir = k => { const g = G[act]; abrirVisor(g.n, Array.from({ length: g.f }, (_, i) => full(g, i + 1)), k); };
  chips.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b || +b.dataset.i === act) return; act = +b.dataset.i; pintar(true); });
  mos.addEventListener('click', e => { if (movido) return; const f = e.target.closest('.g-f'); if (f) abrir(+f.dataset.k); });
  ver.addEventListener('click', () => abrir(0));
  // arrastre con mouse en la fila del celu / tablet
  let movido = false;
  mos.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || mos.scrollWidth <= mos.clientWidth) return;
    const x0 = e.clientX, s0 = mos.scrollLeft; movido = false; mos.style.scrollSnapType = 'none';
    const m = ev => { const dx = ev.clientX - x0; if (Math.abs(dx) > 4) movido = true; mos.scrollLeft = s0 - dx; };
    const u = () => { mos.style.scrollSnapType = ''; removeEventListener('pointermove', m); removeEventListener('pointerup', u); setTimeout(() => { movido = false; }, 0); };
    addEventListener('pointermove', m); addEventListener('pointerup', u);
  });
  let anc = celu(); addEventListener('resize', () => { if (celu() !== anc) { anc = celu(); pintar(); } });
  pintar();
})();

/* =================== MAPA =================== */
montarMapas();

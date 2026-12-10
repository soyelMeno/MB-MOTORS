/* =========================================================
   CONFIGURACIÓN — edite aquí precios, textos e imágenes.
   Para cambiar una imagen, sustituya la ruta (src) o coloque
   su archivo en /images con el mismo nombre.
   ========================================================= */
const CONFIG = {
  cliente: 'MB MOTORS',
  whatsapp: '529931753531',   // 52 + número a 10 dígitos
  iva: 0.16,
  anticipo: 0.60,

  imagenes: {
    // Diseño propuesto: el orden debe coincidir con los botones Día / Noche
    diseno: [
      { src: 'images/diseno-dia.jpg', label: 'De día' },
      { src: 'images/diseno-noche.jpg', label: 'De noche' },
    ],
  },

  opciones: [
    {
      id: 'a',
      titulo: 'Letrero a 1 cara',
      caras: 1,
      espejo: true,
      precio: 25000,
      instalacion: 4000,
      badge: '',
      descripcion: 'El diseño completo con acabado espejo, visible en un sentido de circulación.',
      imagenes: [
        { src: 'images/opcion-a.jpg', label: '' },
      ],
    },
    {
      id: 'b',
      titulo: 'Letrero a 2 caras',
      caras: 2,
      espejo: true,
      precio: 33500,
      instalacion: 4000,
      badge: 'Máxima visibilidad',
      descripcion: 'Su marca a la vista en ambos sentidos de la calle, con el acabado más premium.',
      imagenes: [
        { src: 'images/opcion-b.jpg', label: '' },
      ],
    },
    {
      id: 'c',
      titulo: '1 cara sin chapa espejo',
      caras: 1,
      espejo: false,
      precio: 23000,
      instalacion: 4000,
      badge: '',
      descripcion: 'La misma estructura y letras luminosas, sin la chapa en acabado espejo.',
      imagenes: [
        { src: 'images/opcion-c.jpg', label: '' },
      ],
    },
    {
      id: 'd',
      titulo: '2 caras sin chapa espejo',
      caras: 2,
      espejo: false,
      precio: 29000,
      instalacion: 4000,
      badge: '',
      descripcion: 'Doble cara para captar ambos sentidos, sin la chapa en acabado espejo.',
      imagenes: [
        { src: 'images/opcion-d.jpg', label: '' },
      ],
    },
  ],
};

/* =========================================================
   Utilidades
   ========================================================= */
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 2 });
const fmt = (n) => money.format(n);
const round2 = (n) => Math.round(n * 100) / 100;

/** Asigna una imagen; si no existe, muestra un placeholder con la ruta esperada. */
function setImg(img, src, alt) {
  const box = img.parentElement;
  box.classList.remove('is-missing');
  img.hidden = false;
  if (alt !== undefined) img.alt = alt;
  img.onerror = () => {
    img.hidden = true;
    box.classList.add('is-missing');
    box.dataset.missing = src;
  };
  img.src = src;
}

function calc(op, conInstalacion) {
  const letrero = op.precio;
  const instalacion = conInstalacion ? op.instalacion : 0;
  const subtotal = letrero + instalacion;
  const iva = round2(subtotal * CONFIG.iva);
  const total = round2(subtotal + iva);
  const anticipo = round2(total * CONFIG.anticipo);
  return { letrero, instalacion, subtotal, iva, total, anticipo, resto: round2(total - anticipo) };
}

const waLink = (text) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;

/* =========================================================
   Estado
   ========================================================= */
const state = { selected: 'a', instalacion: true };
const getOp = (id) => CONFIG.opciones.find((o) => o.id === id);

/* =========================================================
   Render de tarjetas
   ========================================================= */
function featureList(op) {
  const items = [
    { t: 'Estructura metálica forrada en ACM rojo brillante', on: true },
    { t: 'Letras volumétricas luminosas de acrílico', on: true },
    { t: 'Chapa de ACM en acabado espejo', on: op.espejo },
    { t: op.caras === 2 ? 'Iluminado a 2 caras' : 'Iluminado a 1 cara', on: true },
  ];
  return items.map((i) => `<li class="${i.on ? '' : 'is-off'}">${i.t}</li>`).join('');
}

function cardHTML(op) {
  const L = op.id.toUpperCase();
  const multi = op.imagenes.length > 1;
  const thumbs = multi
    ? `<div class="opt__thumbs">${op.imagenes.map((im, i) => `
        <button type="button" class="opt__thumb${i === 0 ? ' is-active' : ''}" data-i="${i}" aria-label="Ver ${im.label}">
          <img data-src="${im.src}" alt="">
        </button>`).join('')}</div>`
    : '';

  return `
  <article class="opt reveal" data-id="${op.id}" role="radio" aria-checked="false" tabindex="0">
    ${op.badge ? `<span class="opt__badge">${op.badge}</span>` : ''}
    <span class="opt__check" aria-hidden="true">✓</span>
    <div class="opt__gallery">
      <div class="frame opt__main" data-i="0">
        <img data-src="${op.imagenes[0].src}" alt="Opción ${L}: ${op.titulo}">
        <span class="opt__view">${op.imagenes[0].label || ''}</span>
      </div>
      ${thumbs}
    </div>
    <div class="opt__body">
      <div class="opt__head"><span class="opt__letter">${L}</span><h3>${op.titulo}</h3></div>
      <div class="opt__tags">
        <span class="tag">${op.caras === 1 ? '1 cara' : '2 caras'}</span>
        <span class="tag${op.espejo ? ' tag--chrome' : ''}">${op.espejo ? 'Chapa espejo' : 'Sin chapa espejo'}</span>
      </div>
      <p class="opt__desc">${op.descripcion}</p>
      <ul class="opt__list">${featureList(op)}</ul>
      <div class="opt__price">
        <strong>${fmt(op.precio)}</strong>
        <span>+ ${fmt(op.instalacion)} instalación · más IVA</span>
      </div>
      <button type="button" class="btn btn--primary btn--block opt__select">Elegir opción ${L}</button>
    </div>
  </article>`;
}

function renderOptions() {
  const wrap = $('#options');
  wrap.innerHTML = CONFIG.opciones.map(cardHTML).join('');

  $$('.opt', wrap).forEach((card) => {
    const op = getOp(card.dataset.id);
    $$('img[data-src]', card).forEach((img) => setImg(img, img.dataset.src));

    // Seleccionar
    card.addEventListener('click', () => select(op.id));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(op.id); }
    });

    // Miniaturas: cambian la imagen principal
    const mainImg = $('.opt__main img', card);
    const mainBox = $('.opt__main', card);
    const viewLabel = $('.opt__view', card);
    $$('.opt__thumb', card).forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const i = Number(btn.dataset.i);
        $$('.opt__thumb', card).forEach((b) => b.classList.toggle('is-active', b === btn));
        setImg(mainImg, op.imagenes[i].src);
        viewLabel.textContent = op.imagenes[i].label || '';
        mainBox.dataset.i = i;
      });
    });

    // Imagen principal: abre el visor
    mainBox.addEventListener('click', (e) => {
      e.stopPropagation();
      openLightbox(
        op.imagenes.map((im) => ({
          src: im.src,
          cap: [`Opción ${op.id.toUpperCase()}`, op.titulo, im.label].filter(Boolean).join(' · '),
        })),
        Number(mainBox.dataset.i || 0)
      );
    });
  });
}

/* =========================================================
   Comparativo
   ========================================================= */
function renderCompare() {
  const body = $('#compare-body');
  body.innerHTML = CONFIG.opciones.map((op) => {
    const r = calc(op, state.instalacion);
    return `<tr data-id="${op.id}" class="${op.id === state.selected ? 'is-selected' : ''}">
      <td><strong>${op.id.toUpperCase()}</strong></td>
      <td>${op.caras}</td>
      <td>${op.espejo ? 'Sí' : 'No'}</td>
      <td class="num">${fmt(r.total)}</td>
    </tr>`;
  }).join('');
  $$('tr', body).forEach((tr) => tr.addEventListener('click', () => select(tr.dataset.id)));
  $('#compare-note').textContent = state.instalacion
    ? 'Totales con instalación e IVA incluidos.'
    : 'Totales sin instalación, con IVA incluido.';
}

/* =========================================================
   Selección y resumen
   ========================================================= */
function select(id) {
  state.selected = id;
  const op = getOp(id);

  $$('.opt').forEach((c) => {
    const on = c.dataset.id === id;
    c.classList.toggle('is-selected', on);
    c.setAttribute('aria-checked', on);
  });

  $$('.seg__btn[data-caras]').forEach((b) => b.classList.toggle('is-active', Number(b.dataset.caras) === op.caras));
  $$('.seg__btn[data-espejo]').forEach((b) => b.classList.toggle('is-active', (b.dataset.espejo === '1') === op.espejo));

  updateSummary();
}

function updateSummary() {
  const op = getOp(state.selected);
  const r = calc(op, state.instalacion);
  const L = op.id.toUpperCase();

  setImg($('#sum-img'), op.imagenes[0].src, op.titulo);
  $('#sum-letter').textContent = `Opción ${L}`;
  $('#sum-title').textContent = op.titulo;
  $('#sum-letrero').textContent = fmt(r.letrero);
  $('#sum-inst').textContent = state.instalacion ? fmt(r.instalacion) : 'No incluida';
  $('#sum-inst').closest('.row').classList.toggle('is-muted', !state.instalacion);
  $('#sum-sub').textContent = fmt(r.subtotal);
  $('#sum-iva').textContent = fmt(r.iva);
  $('#sum-total').textContent = fmt(r.total);
  $('#sum-anticipo').textContent = fmt(r.anticipo);
  $('#sum-resto').textContent = fmt(r.resto);

  $('#bar-option').textContent = `Opción ${L} · Total c/IVA`;
  $('#bar-total').textContent = fmt(r.total);

  const msg = [
    `Hola AC Letreros, les escribo de ${CONFIG.cliente}.`,
    `Me interesa la Opción ${L}: ${op.titulo}.`,
    '',
    `Letrero: ${fmt(r.letrero)}`,
    `Instalación: ${state.instalacion ? fmt(r.instalacion) : 'No incluida'}`,
    `Subtotal: ${fmt(r.subtotal)}`,
    `IVA (16%): ${fmt(r.iva)}`,
    `Total: ${fmt(r.total)}`,
    `Anticipo 60%: ${fmt(r.anticipo)}`,
    '',
    '¿Cómo procedemos?',
  ].join('\n');
  $$('.js-wa-quote').forEach((a) => { a.href = waLink(msg); });

  renderCompare();
}

/* =========================================================
   Configurador
   ========================================================= */
function initConfigurator() {
  $$('.seg__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cur = getOp(state.selected);
      const caras = btn.dataset.caras ? Number(btn.dataset.caras) : cur.caras;
      const espejo = btn.dataset.espejo ? btn.dataset.espejo === '1' : cur.espejo;
      const match = CONFIG.opciones.find((o) => o.caras === caras && o.espejo === espejo);
      if (match) select(match.id);
    });
  });

  $('#chk-inst').addEventListener('change', (e) => {
    state.instalacion = e.target.checked;
    updateSummary();
  });
}

/* =========================================================
   Visor de imágenes
   ========================================================= */
const lb = { items: [], i: 0 };

function openLightbox(items, index = 0) {
  lb.items = items;
  lb.i = index;
  const box = $('#lightbox');
  box.hidden = false;
  document.body.style.overflow = 'hidden';
  const multi = items.length > 1;
  $('.lightbox__nav--prev', box).hidden = !multi;
  $('.lightbox__nav--next', box).hidden = !multi;
  showLightbox();
}
function showLightbox() {
  const it = lb.items[lb.i];
  $('#lb-img').src = it.src;
  $('#lb-img').alt = it.cap;
  $('#lb-cap').textContent = it.cap;
}
function closeLightbox() {
  $('#lightbox').hidden = true;
  document.body.style.overflow = '';
}
function stepLightbox(d) {
  lb.i = (lb.i + d + lb.items.length) % lb.items.length;
  showLightbox();
}
function initLightbox() {
  const box = $('#lightbox');
  $('.lightbox__close', box).addEventListener('click', closeLightbox);
  $('.lightbox__nav--prev', box).addEventListener('click', () => stepLightbox(-1));
  $('.lightbox__nav--next', box).addEventListener('click', () => stepLightbox(1));
  box.addEventListener('click', (e) => { if (e.target === box) closeLightbox(); });
  document.addEventListener('keydown', (e) => {
    if (box.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft' && lb.items.length > 1) stepLightbox(-1);
    if (e.key === 'ArrowRight' && lb.items.length > 1) stepLightbox(1);
  });

  // Swipe en móvil
  let x0 = null;
  box.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', (e) => {
    if (x0 === null || lb.items.length < 2) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) stepLightbox(dx < 0 ? 1 : -1);
    x0 = null;
  });
}

/* =========================================================
   Animaciones y barra fija
   ========================================================= */
function initReveal() {
  const els = $$('.reveal');
  if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  els.forEach((el) => io.observe(el));
}

function initStickyBar() {
  const bar = $('#sticky-bar');
  const resumen = $('#resumen');
  const hero = $('.hero');
  if (!('IntersectionObserver' in window)) return;
  let inResumen = false, inHero = true;
  const sync = () => bar.classList.toggle('is-hidden', inResumen || inHero);
  new IntersectionObserver(([e]) => { inResumen = e.isIntersecting; sync(); }, { threshold: 0.15 }).observe(resumen);
  new IntersectionObserver(([e]) => { inHero = e.isIntersecting; sync(); }, { threshold: 0.3 }).observe(hero);
}

/* =========================================================
   Inicio
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  // Imagen del diseño principal
  const diseno = CONFIG.imagenes.diseno;
  const disenoImg = $('#img-diseno');
  const vistaBtns = $$('.daynight__btn');
  let vista = 0;
  const showVista = (i) => {
    vista = i;
    setImg(disenoImg, diseno[i].src);
    vistaBtns.forEach((b, j) => {
      b.classList.toggle('is-active', j === i);
      b.setAttribute('aria-selected', j === i);
    });
  };
  vistaBtns.forEach((b, j) => b.addEventListener('click', (e) => { e.stopPropagation(); showVista(j); }));
  diseno.forEach((d) => { new Image().src = d.src; }); // precarga para cambio instantáneo
  showVista(0);
  disenoImg.addEventListener('click', () =>
    openLightbox(
      diseno.map((d) => ({ src: d.src, cap: `Diseño propuesto · ${CONFIG.cliente} · ${d.label}` })),
      vista
    )
  );

  // Enlaces generales de WhatsApp
  $$('.js-wa-general').forEach((a) => {
    a.href = waLink(`Hola AC Letreros, tengo una duda sobre la propuesta del letrero de ${CONFIG.cliente}.`);
  });

  $('#year').textContent = new Date().getFullYear();

  renderOptions();
  initConfigurator();
  initLightbox();
  select(state.selected);
  initReveal();
  initStickyBar();
});

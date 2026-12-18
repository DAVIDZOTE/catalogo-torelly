/* =====================================================================
   TORELLY · CATÁLOGO — app.js
   ---------------------------------------------------------------------
   ✏️ Lo que normalmente vas a cambiar está en CONFIG (justo abajo):
      - número de WhatsApp
      - enlaces de redes sociales
      - enlace a la página web principal
      - moneda y formato de precios
   ✏️ Los PRODUCTOS y PRECIOS se cambian en productos.json
   ===================================================================== */

const CONFIG = {
  // ✏️ WHATSAPP: número con código de país, solo dígitos (ej. Colombia 57 + número)
  whatsapp: "573338102962",

  // ✏️ MENSAJE inicial del botón flotante de WhatsApp
  mensajeGeneral: "Hola Torelly 👋 Vi el catálogo y quiero más información.",

  // ✏️ PÁGINA WEB PRINCIPAL: pon aquí el enlace cuando la web esté publicada
  webPrincipal: "#",

  // ✏️ REDES SOCIALES: cambia los enlaces. Para ocultar una red, bórrala de la lista.
  //    Íconos disponibles: instagram, tiktok, facebook, whatsapp, web
  redes: [
    { nombre: "Instagram", icono: "instagram", url: "https://www.instagram.com/torelly_style" },
    // { nombre: "TikTok",   icono: "tiktok",   url: "https://tiktok.com/@TU_USUARIO" },
    // { nombre: "Facebook", icono: "facebook", url: "https://facebook.com/TU_PAGINA" },
    { nombre: "WhatsApp",  icono: "whatsapp",  url: "WHATSAPP" } // "WHATSAPP" usa el número de arriba
  ],

  // ✏️ MONEDA Y FORMATO DE PRECIO (es-CO + COP → $ 349.900)
  locale: "es-CO",
  moneda: "COP",

  // Archivo de productos
  archivoProductos: "productos.json"
};

/* ---------------------------------------------------------------------
   Utilidades
   --------------------------------------------------------------------- */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const formatoPrecio = new Intl.NumberFormat(CONFIG.locale, {
  style: "currency", currency: CONFIG.moneda, maximumFractionDigits: 0
});
// ✏️ Texto cuando un producto no tiene precio (precio: null en productos.json)
const SIN_PRECIO = "Consultar precio";
const precio = (n) => (n ? formatoPrecio.format(n) : SIN_PRECIO);

// Quita tildes y pasa a minúsculas para que "cafe" encuentre "Café"
const normalizar = (txt) => String(txt).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const escapar = (txt) => String(txt).replace(/[&<>"']/g, (c) => (
  { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
));

const linkWhatsapp = (mensaje) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(mensaje)}`;

/* ---------------------------------------------------------------------
   Carga de productos: productos.json con respaldo directo
   --------------------------------------------------------------------- */
async function cargarProductos() {
  try {
    const res = await fetch(CONFIG.archivoProductos, { cache: "no-cache" });
    if (!res.ok) throw new Error(res.status);
    const datos = await res.json();
    return datos.productos || datos;
  } catch (err) {
    // Al abrir index.html con doble clic el navegador bloquea fetch: usamos el respaldo
    if (window.PRODUCTOS_RESPALDO) return window.PRODUCTOS_RESPALDO;
    console.error("No se pudieron cargar los productos", err);
    return [];
  }
}

/* ---------------------------------------------------------------------
   Estado del catálogo
   --------------------------------------------------------------------- */
const estado = { productos: [], categoria: "Todos", busqueda: "" };

const grilla = $("#grilla");
const filtros = $("#filtros");
const buscador = $("#buscador");
const contador = $("#contador");
const vacio = $("#vacio");

function plantillaTarjeta(p, i) {
  const oferta = p.precio && p.precioAntes > p.precio;
  // Una o varias etiquetas: "Nuevo" o ["Más vendido", "Nuevo"]
  const lista = [].concat(p.etiqueta || []);
  const etiqueta = lista.length
    ? `<span class="card__tags">${lista.map((t) =>
        `<span class="card__tag ${/oferta/i.test(t) ? "card__tag--oferta" : ""}">${escapar(t)}</span>`).join("")}</span>`
    : "";
  return `
    <article class="card" style="--d:${(i % 4) * 70}ms" data-id="${escapar(p.id)}">
      <div class="card__media">
        ${etiqueta}
        <img src="${escapar(p.imagen)}" alt="${escapar(p.nombre)}" loading="lazy" decoding="async" width="400" height="400">
        <span class="card__quick" aria-hidden="true">Vista rápida</span>
      </div>
      <div class="card__body">
        <span class="card__cat">${escapar(p.categoria)}</span>
        <h3 class="card__name">${escapar(p.nombre)}</h3>
        <p class="price ${oferta ? "price--sale" : ""} ${p.precio ? "" : "price--ask"}">
          ${precio(p.precio)} ${oferta ? `<s>${precio(p.precioAntes)}</s>` : ""}
        </p>
      </div>
      <button class="card__hit" type="button" data-abrir="${escapar(p.id)}"
        aria-label="Vista rápida de ${escapar(p.nombre)}, ${precio(p.precio)}"></button>
    </article>`;
}

function pintarFiltros() {
  const conteo = estado.productos.reduce((acc, p) => {
    acc[p.categoria] = (acc[p.categoria] || 0) + 1;
    return acc;
  }, {});
  const categorias = ["Todos", ...Object.keys(conteo)];
  filtros.innerHTML = categorias.map((c) => `
    <button class="chip" type="button" data-cat="${escapar(c)}" aria-pressed="${c === estado.categoria}">
      ${escapar(c)}<span>${c === "Todos" ? estado.productos.length : conteo[c]}</span>
    </button>`).join("");
}

function filtrar() {
  const q = normalizar(estado.busqueda.trim());
  return estado.productos.filter((p) => {
    const enCategoria = estado.categoria === "Todos" || p.categoria === estado.categoria;
    if (!enCategoria) return false;
    if (!q) return true;
    const texto = normalizar([p.nombre, p.codigo, p.categoria, p.descripcion, ...[].concat(p.etiqueta || []), ...(p.colores || [])].join(" "));
    return q.split(/\s+/).every((palabra) => texto.includes(palabra));
  });
}

function pintarGrilla() {
  const lista = filtrar();
  grilla.innerHTML = lista.map(plantillaTarjeta).join("");
  vacio.hidden = lista.length > 0;
  contador.textContent = `${lista.length} ${lista.length === 1 ? "modelo" : "modelos"}`;
  $$(".card", grilla).forEach((el) => observador.observe(el));
}

/* ---------------------------------------------------------------------
   Animaciones al hacer scroll (IntersectionObserver)
   --------------------------------------------------------------------- */
const observador = new IntersectionObserver((entradas) => {
  entradas.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add("is-visible");
      observador.unobserve(e.target);
    }
  });
}, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

function activarReveal() {
  $$(".reveal").forEach((el, i) => {
    if (!el.style.getPropertyValue("--d")) el.style.setProperty("--d", `${(i % 3) * 90}ms`);
    observador.observe(el);
  });
}

/* ---------------------------------------------------------------------
   Vista rápida (modal)
   --------------------------------------------------------------------- */
const modal = $("#modal");
let productoActual = null;
let tallaElegida = null;
let ultimoFoco = null;

function mensajeProducto() {
  const p = productoActual;
  const talla = tallaElegida ? `, talla ${tallaElegida}` : "";
  const valor = p.precio ? ` – ${precio(p.precio)}` : "";
  return `Hola Torelly 👋 Me interesa la *${p.nombre}* (${p.categoria})${valor}${talla}. ¿Está disponible?`;
}

function abrirModal(id) {
  const p = estado.productos.find((x) => x.id === id);
  if (!p) return;
  productoActual = p;
  tallaElegida = null;
  ultimoFoco = document.activeElement;

  const oferta = p.precio && p.precioAntes > p.precio;
  const fotos = p.galeria?.length ? p.galeria : [p.imagen];
  const verFoto = (i) => {
    $("#modal-img").src = fotos[i];
    $("#modal-img").alt = `${p.nombre}, foto ${i + 1} de ${fotos.length}`;
    $$(".thumb", modal).forEach((b, k) => b.setAttribute("aria-current", String(k === i)));
  };
  $("#modal-thumbs").innerHTML = fotos.length > 1 ? fotos.map((f, i) =>
    `<button class="thumb" type="button" data-foto="${i}" aria-label="Ver foto ${i + 1}"><img src="${escapar(f)}" alt="" loading="lazy" width="64" height="64"></button>`
  ).join("") : "";
  $("#modal-thumbs").onclick = (e) => { const b = e.target.closest("[data-foto]"); if (b) verFoto(+b.dataset.foto); };
  verFoto(0);
  $("#modal-cat").textContent = p.categoria;
  $("#modal-nombre").textContent = p.nombre;
  $("#modal-precio").className = `price price--lg ${oferta ? "price--sale" : ""} ${p.precio ? "" : "price--ask"}`;
  $("#modal-precio").innerHTML = `${precio(p.precio)} ${oferta ? `<s>${precio(p.precioAntes)}</s>` : ""}`;
  $("#modal-desc").textContent = p.descripcion || "";
  $("#modal-color").textContent = p.colores?.length ? `${p.colores.length > 1 ? "Colores" : "Color"}: ${p.colores.join(", ")}` : "";
  $("#modal-tallas").innerHTML = (p.tallas || []).map((t) =>
    `<button class="size" type="button" role="radio" aria-checked="false" data-talla="${escapar(t)}">${escapar(t)}</button>`
  ).join("");
  $("#modal-tallas").closest(".modal__group").hidden = !(p.tallas || []).length;
  $("#modal-wa").href = linkWhatsapp(mensajeProducto());

  modal.hidden = false;
  document.body.classList.add("no-scroll");
  requestAnimationFrame(() => requestAnimationFrame(() => modal.classList.add("is-open")));
  $(".modal__close", modal).focus({ preventScroll: true });
}

function cerrarModal() {
  modal.classList.remove("is-open");
  document.body.classList.remove("no-scroll");
  setTimeout(() => { modal.hidden = true; }, reduceMotion ? 0 : 380);
  ultimoFoco?.focus({ preventScroll: true });
}

modal.addEventListener("click", (e) => {
  if (e.target.closest("[data-cerrar]")) return cerrarModal();
  const btn = e.target.closest("[data-talla]");
  if (btn) {
    $$(".size", modal).forEach((b) => b.setAttribute("aria-checked", String(b === btn)));
    tallaElegida = btn.dataset.talla;
    $("#modal-wa").href = linkWhatsapp(mensajeProducto());
  }
});

document.addEventListener("keydown", (e) => {
  if (modal.hidden) return;
  if (e.key === "Escape") cerrarModal();
  // Mantiene el foco dentro de la vista rápida
  if (e.key === "Tab") {
    const focos = $$("button, a[href]", modal).filter((el) => el.offsetParent !== null);
    const [primero, ultimo] = [focos[0], focos[focos.length - 1]];
    if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
  }
});

/* ---------------------------------------------------------------------
   Eventos del catálogo
   --------------------------------------------------------------------- */
grilla.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-abrir]");
  if (btn) abrirModal(btn.dataset.abrir);
});

filtros.addEventListener("click", (e) => {
  const chip = e.target.closest("[data-cat]");
  if (!chip) return;
  estado.categoria = chip.dataset.cat;
  $$(".chip", filtros).forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
  pintarGrilla();
});

buscador.addEventListener("input", () => {
  estado.busqueda = buscador.value;
  pintarGrilla();
});

$("#limpiar").addEventListener("click", () => {
  estado.busqueda = "";
  estado.categoria = "Todos";
  buscador.value = "";
  pintarFiltros();
  pintarGrilla();
});

/* ---------------------------------------------------------------------
   Redes sociales, enlaces y encabezado
   --------------------------------------------------------------------- */
function pintarRedes() {
  $$("[data-redes]").forEach((cont) => {
    const conNombre = cont.hasAttribute("data-con-nombre");
    cont.innerHTML = CONFIG.redes.map((r) => {
      const url = r.url === "WHATSAPP" ? linkWhatsapp(CONFIG.mensajeGeneral) : r.url;
      return `<a class="social__${escapar(r.icono)}" href="${escapar(url)}" target="_blank" rel="noopener" aria-label="${escapar(r.nombre)}">
        <svg aria-hidden="true"><use href="#i-${escapar(r.icono)}"/></svg>${conNombre ? `<span>${escapar(r.nombre)}</span>` : ""}
      </a>`;
    }).join("");
  });
  // Botones grandes de contacto y botones flotantes
  const wa = linkWhatsapp(CONFIG.mensajeGeneral);
  const ig = CONFIG.redes.find((r) => r.icono === "instagram");
  $("#wa-float").href = wa;
  $("#cta-wa").href = wa;
  $("#hero-wa").href = wa;
  const n = CONFIG.whatsapp.replace(/^57/, "");
  $("#cta-wa-num").textContent = `+57 ${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`;
  if (ig) {
    $("#ig-float").href = ig.url;
    $("#cta-ig").href = ig.url;
    $("#hero-ig").href = ig.url;
    $("#cta-ig-user").textContent = "@" + ig.url.replace(/\/+$/, "").split("/").pop();
  } else {
    $("#ig-float").hidden = true;
    $("#cta-ig").hidden = true;
    $("#hero-ig").hidden = true;
  }
  $$("[data-web-principal]").forEach((a) => {
    a.href = CONFIG.webPrincipal;
    if (CONFIG.webPrincipal === "#") { // se oculta hasta que pongas el enlace
      a.hidden = true;
      const col = a.closest(".footer__col");
      if (col) col.hidden = true;
    }
  });
  $("#anio").textContent = new Date().getFullYear();
}

const topbar = $("#topbar");
const alHacerScroll = () => topbar.classList.toggle("is-scrolled", scrollY > 20);
addEventListener("scroll", alHacerScroll, { passive: true });

/* ---------------------------------------------------------------------
   Portada: toro de partículas (canvas liviano)
   Las partículas empiezan como una nube y se ordenan formando el logo,
   igual que en la página principal. Se pausa cuando no está en pantalla.
   --------------------------------------------------------------------- */
// ✏️ FORMA DEL LOGO para las partículas (misma figura que img/marca/logo-torelly.svg, en un cuadro de 100x100)
const LOGO_PATH = "M14 6C12 20 18 31 32 35L30 44L10 50L32 56L38 80C40 90 44 95 50 95C56 95 60 90 62 80L68 56L90 50L70 44L68 35C82 31 88 20 86 6C82 18 74 25 64 27L36 27C26 25 18 18 14 6ZM50 32L54.5 48L50 68L45.5 48ZM33 49L44 50.5L37.5 57ZM67 49L56 50.5L62.5 57ZM44.5 84a2.6 2.6 0 1 0 0.01 0ZM55.5 84a2.6 2.6 0 1 0 0.01 0Z";

function iniciarPortada() {
  const canvas = $("#hero-canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const muestra = (() => {
    // Dibuja el logo en un lienzo oculto y toma puntos del relleno y del borde
    const S = 220, off = document.createElement("canvas");
    off.width = off.height = S;
    const o = off.getContext("2d", { willReadFrequently: true });
    const forma = new Path2D(LOGO_PATH);
    o.scale(S / 100, S / 100);
    o.fill(forma, "evenodd");
    const relleno = o.getImageData(0, 0, S, S).data;
    o.setTransform(1, 0, 0, 1, 0, 0);
    o.clearRect(0, 0, S, S);
    o.scale(S / 100, S / 100);
    o.lineWidth = 1.6;
    o.stroke(forma);
    const borde = o.getImageData(0, 0, S, S).data;
    const pr = [], pb = [];
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const k = (y * S + x) * 4 + 3;
      if (borde[k] > 100) pb.push([x / S, y / S]);
      else if (relleno[k] > 100) pr.push([x / S, y / S]);
    }
    return { pr, pb };
  })();

  let W, H, dpr, particulas = [], estrellas = [], t0 = performance.now(), activo = true, raf;
  const raton = { x: -9999, y: -9999 };

  function preparar() {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const movil = W < 700;
    const N = movil ? 2200 : 4200;                   // cantidad de partículas
    const tam = Math.min(H * 0.56, W * 0.82, 540);   // tamaño del toro
    const cy = H * 0.39, ox = W / 2 - tam / 2, oy = cy - tam / 2;
    const rnd = (a) => a[(Math.random() * a.length) | 0];

    particulas = Array.from({ length: N }, (_, i) => {
      const [u, v] = i % 2 ? rnd(muestra.pb) : rnd(muestra.pr); // 50 % en el borde = contorno brillante
      const ang = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * tam * 0.55;
      return {
        tx: ox + u * tam + (Math.random() - .5) * 2.4, ty: oy + v * tam + (Math.random() - .5) * 2.4,
        sx: W / 2 + Math.cos(ang) * r * 1.2, sy: cy + Math.sin(ang) * r * 0.85,
        x: 0, y: 0, dx: 0, dy: 0,
        s: Math.random() < .8 ? 1.2 : 2,
        a: .45 + Math.random() * .55,
        f: Math.random() * Math.PI * 2,
        d: Math.random() * 0.5                       // retraso individual del armado
      };
    });
    estrellas = Array.from({ length: movil ? 60 : 140 }, () => ({
      x: Math.random() * W, y: Math.random() * H, a: Math.random() * .5 + .1, s: Math.random() < .9 ? 1 : 1.6
    }));
  }

  const suave = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3));

  function dibujar(ahora) {
    const t = (ahora - t0) / 1000;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#f3ead8";
    for (const e of estrellas) { ctx.globalAlpha = e.a; ctx.fillRect(e.x, e.y, e.s, e.s); }

    ctx.globalCompositeOperation = "lighter";
    for (const p of particulas) {
      const k = suave((t - 0.3 - p.d) / 2.2);          // de nube a toro en ~2.5 s
      let x = p.sx + (p.tx - p.sx) * k + Math.sin(t * .8 + p.f) * (1.2 + (1 - k) * 6);
      let y = p.sy + (p.ty - p.sy) * k + Math.cos(t * .7 + p.f) * (1.2 + (1 - k) * 6);
      // Interacción: las partículas se apartan del cursor
      const vx = x - raton.x, vy = y - raton.y, d2 = vx * vx + vy * vy;
      if (d2 < 6400) { const fu = (1 - d2 / 6400) * 2.2; p.dx += vx * fu * .02; p.dy += vy * fu * .02; }
      p.dx *= .9; p.dy *= .9;
      x += p.dx * 6; y += p.dy * 6;
      ctx.globalAlpha = p.a * (.75 + .25 * Math.sin(t * 2 + p.f));
      ctx.fillRect(x, y, p.s, p.s);
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    if (activo && !reduceMotion) raf = requestAnimationFrame(dibujar);
  }

  preparar();
  if (reduceMotion) { t0 = performance.now() - 10000; dibujar(performance.now()); }
  else raf = requestAnimationFrame(dibujar);

  // Pausa la animación cuando la portada no se ve o la pestaña está oculta (ahorra batería)
  new IntersectionObserver(([e]) => {
    const antes = activo;
    activo = e.isIntersecting && !document.hidden;
    if (activo && !antes && !reduceMotion) raf = requestAnimationFrame(dibujar);
  }).observe(canvas);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { activo = false; cancelAnimationFrame(raf); }
    else if (!activo && canvas.getBoundingClientRect().bottom > 0 && !reduceMotion) { activo = true; raf = requestAnimationFrame(dibujar); }
  });

  let ancho = innerWidth;
  addEventListener("resize", () => {
    if (Math.abs(innerWidth - ancho) < 60 && innerWidth < 700) return; // evita reinicios al mover la barra del móvil
    ancho = innerWidth;
    const transcurrido = performance.now() - t0;
    preparar();
    t0 = performance.now() - Math.max(transcurrido, 3000);
    if (reduceMotion) dibujar(performance.now());
  });
  const hero = canvas.parentElement;
  hero.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    raton.x = e.clientX - r.left; raton.y = e.clientY - r.top;
  });
  hero.addEventListener("pointerleave", () => { raton.x = raton.y = -9999; });
}

/* ---------------------------------------------------------------------
   Arranque
   --------------------------------------------------------------------- */
(async function iniciar() {
  pintarRedes();
  alHacerScroll();
  activarReveal();

  // Esqueletos instantáneos mientras llegan los productos
  grilla.innerHTML = Array.from({ length: 8 }, () =>
    `<div class="card card--skeleton is-visible" aria-hidden="true"><div class="card__media"></div><div class="card__body"></div></div>`
  ).join("");

  estado.productos = await cargarProductos();
  pintarFiltros();
  pintarGrilla();

  iniciarPortada();
})();

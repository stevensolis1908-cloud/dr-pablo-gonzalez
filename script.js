window.__app = true;
document.documentElement.classList.add("js");

const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* =========================
   MENÚ MÓVIL
   ========================= */
const menuBtn = document.getElementById("menuBtn");
const navMenu = document.getElementById("navMenu");

function alternarMenu(abrir) {
    if (!menuBtn || !navMenu) return;
    navMenu.classList.toggle("activo", abrir);
    menuBtn.classList.toggle("abierto", abrir);
    menuBtn.setAttribute("aria-expanded", String(abrir));
    menuBtn.setAttribute("aria-label", abrir ? "Cerrar menú" : "Abrir menú");
}

if (menuBtn && navMenu) {
    menuBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        alternarMenu(!navMenu.classList.contains("activo"));
    });

    navMenu.querySelectorAll("a").forEach((enlace) => {
        enlace.addEventListener("click", () => alternarMenu(false));
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && navMenu.classList.contains("activo")) {
            alternarMenu(false);
            menuBtn.focus();
        }
    });

    document.addEventListener("click", (e) => {
        if (
            navMenu.classList.contains("activo") &&
            !navMenu.contains(e.target) &&
            !menuBtn.contains(e.target)
        ) {
            alternarMenu(false);
        }
    });
}

/* =========================
   SCROLL: SOMBRA DEL ENCABEZADO + ENLACE ACTIVO
   (un solo listener, agrupado por frame)
   ========================= */
const header = document.getElementById("header");
const enlacesNav = [...document.querySelectorAll("nav a[href^='#']:not(.btn)")];
const seccionesNav = enlacesNav
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

function actualizarHeader() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 10);
}

function actualizarEnlaceActivo() {
    if (!seccionesNav.length) return;
    const referencia = window.scrollY + 140;
    let actualId = "";

    seccionesNav.forEach((sec) => {
        if (sec.offsetTop <= referencia) actualId = sec.id;
    });

    enlacesNav.forEach((enlace) => {
        const coincide = Boolean(actualId) && enlace.getAttribute("href") === `#${actualId}`;
        enlace.classList.toggle("activa", coincide);
        if (coincide) {
            enlace.setAttribute("aria-current", "true");
        } else {
            enlace.removeAttribute("aria-current");
        }
    });
}

let pendiente = false;
function alHacerScroll() {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => {
        actualizarHeader();
        actualizarEnlaceActivo();
        pendiente = false;
    });
}

window.addEventListener("scroll", alHacerScroll, { passive: true });
actualizarHeader();
actualizarEnlaceActivo();

/* =========================
   APARICIÓN SUAVE
   ========================= */
const elementos = document.querySelectorAll(".reveal");

elementos.forEach((el) => {
    if (!el.parentElement) return;
    const hermanos = [...el.parentElement.children].filter((h) => h.classList.contains("reveal"));
    el.style.setProperty("--retraso", `${Math.min(hermanos.indexOf(el) * 0.08, 0.32)}s`);
});

function revelar(el) {
    el.classList.add("visible");
    // Cuando termina la entrada se quita el retraso, para que el hover responda al instante
    setTimeout(() => el.classList.add("listo"), reducirMovimiento ? 0 : 1100);
}

if ("IntersectionObserver" in window && !reducirMovimiento) {
    const observador = new IntersectionObserver((entradas) => {
        entradas.forEach((entrada) => {
            if (entrada.isIntersecting) {
                revelar(entrada.target);
                observador.unobserve(entrada.target);
            }
        });
    }, { threshold: 0.08, rootMargin: "0px 0px -20px 0px" });

    elementos.forEach((el) => observador.observe(el));
} else {
    elementos.forEach(revelar);
}

/* =========================
   CONTADORES DE ESTADÍSTICAS
   El valor final ya está escrito en el HTML; aquí solo se anima.
   ========================= */
const formato = new Intl.NumberFormat("es-NI");
const contadores = [...document.querySelectorAll("[data-contar]")];

function textoFinal(el) {
    return formato.format(Number(el.dataset.contar)) + (el.dataset.sufijo || "");
}

function animarContador(el) {
    if (el.dataset.animado === "1") return;
    el.dataset.animado = "1";

    const meta = Number(el.dataset.contar);
    const sufijo = el.dataset.sufijo || "";
    const duracion = 1500;
    const inicio = performance.now();

    (function paso(ahora) {
        const t = Math.min((ahora - inicio) / duracion, 1);
        const suave = 1 - Math.pow(1 - t, 3);
        el.textContent = formato.format(Math.round(meta * suave)) + sufijo;
        if (t < 1) {
            requestAnimationFrame(paso);
        } else {
            el.textContent = textoFinal(el);
        }
    })(inicio);
}

if ("IntersectionObserver" in window && !reducirMovimiento) {
    const obsContadores = new IntersectionObserver((entradas) => {
        entradas.forEach((e) => {
            if (e.isIntersecting) {
                animarContador(e.target);
                obsContadores.unobserve(e.target);
            }
        });
    }, { threshold: 0.35 });

    contadores.forEach((c) => {
        c.textContent = "0" + (c.dataset.sufijo || "");
        obsContadores.observe(c);
    });
} else {
    contadores.forEach((c) => { c.textContent = textoFinal(c); });
}

/* =========================
   COPIAR TELÉFONO / DIRECCIÓN
   ========================= */
const estadoCopia = document.getElementById("estadoCopia");

async function copiarTexto(texto) {
    if (navigator.clipboard && window.isSecureContext) {
        try {
            await navigator.clipboard.writeText(texto);
            return true;
        } catch (_) { /* se intenta el método alternativo */ }
    }

    const previo = document.activeElement;
    const area = document.createElement("textarea");
    area.value = texto;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;top:0;left:0;opacity:0;";
    document.body.appendChild(area);
    area.select();

    let ok = false;
    try { ok = document.execCommand("copy"); } catch (_) { ok = false; }

    area.remove();
    if (previo && previo.focus) previo.focus({ preventScroll: true });
    return ok;
}

document.querySelectorAll("[data-copiar]").forEach((btn) => {
    const txt = btn.querySelector(".copiar-txt");
    if (!txt) return;
    const original = txt.textContent;
    let temporizador;

    btn.addEventListener("click", async () => {
        const ok = await copiarTexto(btn.dataset.copiar);
        clearTimeout(temporizador);

        btn.classList.toggle("copiado", ok);
        txt.textContent = ok ? "✓ Copiado" : "No se pudo copiar";
        if (estadoCopia) {
            estadoCopia.textContent = ok
                ? `${btn.dataset.nombre || "Texto"} copiado`
                : "No se pudo copiar";
        }

        temporizador = setTimeout(() => {
            btn.classList.remove("copiado");
            txt.textContent = original;
            if (estadoCopia) estadoCopia.textContent = "";
        }, 2200);
    });
});

/* =========================
   AÑO AUTOMÁTICO
   ========================= */
const anio = document.getElementById("anio");
if (anio) {
    anio.textContent = String(new Date().getFullYear());
}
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
   SOMBRA DEL ENCABEZADO AL HACER SCROLL
   ========================= */
const header = document.getElementById("header");
const actualizarHeader = () => {
    if (header) header.classList.toggle("scrolled", window.scrollY > 10);
};
window.addEventListener("scroll", actualizarHeader, { passive: true });
actualizarHeader();

/* =========================
   ENLACE ACTIVO POR SECCIÓN
   ========================= */
const enlacesNav = [...document.querySelectorAll("nav a[href^='#']:not(.btn)")];
const seccionesNav = enlacesNav
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

function actualizarEnlaceActivo() {
    if (!seccionesNav.length) return;
    const referencia = window.scrollY + 140;
    let actualId = "";

    seccionesNav.forEach((sec) => {
        if (sec.offsetTop <= referencia) {
            actualId = sec.id;
        }
    });

    enlacesNav.forEach((enlace) => {
        const coincide = actualId && enlace.getAttribute("href") === `#${actualId}`;
        enlace.classList.toggle("activa", Boolean(coincide));
    });
}

window.addEventListener("scroll", actualizarEnlaceActivo, { passive: true });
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

function mostrarVisiblesEnViewport() {
    const limite = window.innerHeight * 0.95;
    elementos.forEach((el) => {
        if (!el.classList.contains("visible") && el.getBoundingClientRect().top < limite) {
            el.classList.add("visible");
        }
    });
}

if ("IntersectionObserver" in window && !reducirMovimiento) {
    const observador = new IntersectionObserver((entradas) => {
        entradas.forEach((entrada) => {
            if (entrada.isIntersecting) {
                entrada.target.classList.add("visible");
                observador.unobserve(entrada.target);
            }
        });
    }, { threshold: 0.08, rootMargin: "0px 0px -20px 0px" });

    elementos.forEach((el) => observador.observe(el));
    window.addEventListener("scroll", mostrarVisiblesEnViewport, { passive: true });
    requestAnimationFrame(mostrarVisiblesEnViewport);
} else {
    elementos.forEach((el) => el.classList.add("visible"));
}

/* =========================
   CONTADORES DE ESTADÍSTICAS
   ========================= */
const formato = new Intl.NumberFormat("es-NI");

function animarContador(el) {
    if (el.dataset.animado === "1") return;
    el.dataset.animado = "1";

    const meta = Number(el.dataset.contar);
    const sufijo = el.dataset.sufijo || "";
    if (reducirMovimiento) {
        el.textContent = formato.format(meta) + sufijo;
        return;
    }

    const duracion = 1500;
    const inicio = performance.now();
    (function paso(ahora) {
        const t = Math.min((ahora - inicio) / duracion, 1);
        const suave = 1 - Math.pow(1 - t, 3);
        el.textContent = formato.format(Math.round(meta * suave)) + sufijo;
        if (t < 1) requestAnimationFrame(paso);
    })(inicio);
}

const contadores = document.querySelectorAll("[data-contar]");
if ("IntersectionObserver" in window) {
    const obsContadores = new IntersectionObserver((entradas) => {
        entradas.forEach((e) => {
            if (e.isIntersecting) {
                animarContador(e.target);
                obsContadores.unobserve(e.target);
            }
        });
    }, { threshold: 0.35 });

    contadores.forEach((c) => obsContadores.observe(c));
} else {
    contadores.forEach(animarContador);
}

/* =========================
   AÑO AUTOMÁTICO
   ========================= */
const anio = document.getElementById("anio");
if (anio) {
    anio.textContent = String(new Date().getFullYear());
}

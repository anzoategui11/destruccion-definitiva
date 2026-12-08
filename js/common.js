// Header y footer compartidos por todas las páginas.
const NAV_LINKS = [
  { href: "index.html", label: "Inicio" },
  { href: "biblioteca.html", label: "Biblioteca" },
  { href: "fanarts.html", label: "Fanarts" },
  { href: "universo.html", label: "Universo" },
  { href: "publicar.html", label: "Publicar / editar" },
];

function qs(name) {
  return new URLSearchParams(location.search).get(name);
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

(function renderChrome() {
  const page = document.body.dataset.page; // coincide con el href activo
  const header = document.getElementById("site-header");
  if (header) {
    header.className = "site-header";
    header.innerHTML = `
      <div class="container">
        <a class="logo" href="index.html">${esc(SITE.name)} <span>${esc(SITE.subtitle)}</span></a>
        <button class="nav-toggle" aria-label="Menú">☰</button>
        <nav class="nav">
          ${NAV_LINKS.map((l) => `<a href="${l.href}" class="${l.href === page ? "active" : ""}">${l.label}</a>`).join("")}
        </nav>
      </div>`;
    header.querySelector(".nav-toggle").onclick = () => header.querySelector(".nav").classList.toggle("open");
  }
  const footer = document.getElementById("site-footer");
  if (footer) {
    footer.className = "site-footer";
    footer.innerHTML = `<div class="container">© ${new Date().getFullYear()} ${esc(SITE.name + SITE.subtitle)} · Todos los derechos reservados</div>`;
  }
})();

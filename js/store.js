// ============================================================
//  Cómics publicados desde "Publicar / editar".
//  Se guardan en un repo aparte (destruccion-definitiva-contenido), que
//  Cloudflare publica en SITE.contentUrl: content/comics.json + imágenes.
//  Estructura: cómic → temporadas (seasons) → capítulos (chapters) → páginas
// ============================================================

const seasonLabel = (s) => `Temporada ${s.num}`;
const chapterLabel = (ch) => `Capítulo ${ch.num}`;
const withTitle = (label, title) => (title ? `${label} · ${title}` : label);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

const comicUrl = (c, season) =>
  `comic.html?id=${encodeURIComponent(c.id)}${season ? `&t=${season.num}` : ""}`;
const chapterUrl = (c, ch) =>
  `lector.html?comic=${encodeURIComponent(c.id)}&t=${ch.season.num}&c=${ch.num}`;

// Las rutas publicadas ("content/...") apuntan al sitio de contenido.
const contentSrc = (path) => (path?.startsWith("content/") ? `${SITE.contentUrl}/${path}` : path);

// Deja un cómic (publicado o de data.js) listo para mostrar.
function prepareComic(c) {
  const cover = contentSrc(c.cover) || ph(600, 800, esc(c.title), 280);
  // Cómics publicados antes de que existieran las temporadas: `pages` directo.
  const seasons = c.seasons ||
    (c.pages?.length ? [{ num: 1, title: "", chapters: [{ num: 1, title: "", pages: c.pages, updated: c.updated }] }] : []);
  const comic = {
    id: c.id,
    title: c.title,
    author: c.author || "",
    genres: c.genres || (c.tag ? [c.tag] : []),
    universe: c.universe,
    cover,
    description: c.description || "",
  };
  // Las temporadas sin capítulos solo se ven en el panel de publicación.
  comic.seasons = seasons.filter((s) => s.chapters.length).map((s) => {
    const season = { num: s.num, title: s.title || "" };
    season.chapters = s.chapters.map((ch) => {
      const pages = ch.pages.map(contentSrc);
      return {
        num: ch.num,
        title: ch.title || "",
        date: ch.date || ch.updated || "",
        thumb: ch.thumb || pages[0] || cover,
        pages,
        season,
      };
    });
    return season;
  });
  // Todos los capítulos seguidos, para pasar de una temporada a la siguiente.
  comic.chapters = comic.seasons.flatMap((s) => s.chapters);
  return comic;
}

// Lee una lista del sitio de contenido. Un 404 significa que todavía no se publicó nada.
const fetchList = (file) => fetch(`${SITE.contentUrl}/content/${file}`, { cache: "no-cache" })
  .then((r) => (r.ok ? r.json() : r.status === 404 ? [] : Promise.reject(new Error(`HTTP ${r.status}`))));

let publishedCache;
async function getPublished() {
  return (publishedCache ||= fetchList("comics.json")
    .catch((e) => { console.error("No se pudieron cargar los cómics publicados:", e); return []; }));
}

// Todos los cómics: primero los publicados, luego los agregados a mano en data.js.
async function getComics() {
  return [...(await getPublished()), ...COMICS].map(prepareComic);
}

// Tarjeta de portada usada en Inicio y Biblioteca.
// Con `showSeasons` agrega un acceso directo a cada temporada.
function comicCard(c, { showSeasons = false } = {}) {
  const sub = c.chapters.length
    ? `${plural(c.seasons.length, "temporada", "temporadas")} · ${plural(c.chapters.length, "capítulo", "capítulos")}`
    : "Próximamente";
  const chips = showSeasons && c.seasons.length
    ? `<div class="season-chips">${c.seasons.map((s) =>
        `<a href="${comicUrl(c, s)}" title="${esc(withTitle(seasonLabel(s), s.title))}">${seasonLabel(s)}</a>`).join("")}</div>`
    : "";
  return `
    <article class="card">
      <a href="${comicUrl(c)}">
        <img src="${esc(c.cover)}" alt="${esc(c.title)}" loading="lazy">
        <div class="info">
          <span class="tag">${esc(c.genres[0] || "CÓMIC")}</span>
          <h3>${esc(c.title)}</h3>
          <p>${sub}</p>
        </div>
      </a>${chips}
    </article>`;
}

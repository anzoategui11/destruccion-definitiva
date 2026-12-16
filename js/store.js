// ============================================================
//  Cómics publicados desde "Publicar / editar".
//  Se guardan en el repo de GitHub (content/comics.json + imágenes)
//  y el sitio los lee como archivos normales.
// ============================================================

// Convierte un cómic del repo al mismo formato que los de data.js.
function publishedToComic(c) {
  const cover = c.cover || ph(600, 800, c.title, 280);
  const pages = c.pages || [];
  return {
    id: c.id,
    title: c.title,
    author: "",
    genres: c.tag ? [c.tag] : [],
    cover,
    description: c.description || "",
    uploaded: true,
    pageCount: pages.length,
    episodes: pages.length
      ? [{ num: 1, title: "Cómic completo", date: c.updated || "", thumb: cover, pages }]
      : [],
  };
}

let publishedCache;
async function getPublished() {
  return (publishedCache ||= fetch("content/comics.json", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => []));
}

// Todos los cómics: primero los publicados, luego los de ejemplo de data.js.
async function getComics() {
  return [...(await getPublished()).map(publishedToComic), ...COMICS];
}

// Tarjeta de portada usada en Inicio y Biblioteca.
function comicCard(c) {
  const tag = c.genres[0] || "CÓMIC";
  const sub = c.episodes.length
    ? (c.uploaded ? "Abrir cómic →" : `${c.episodes.length} cap. · Abrir cómic →`)
    : "Próximamente";
  return `
    <a class="card" href="comic.html?id=${encodeURIComponent(c.id)}">
      <img src="${c.cover}" alt="${esc(c.title)}" loading="lazy">
      <div class="info">
        <span class="tag">${esc(tag)}</span>
        <h3>${esc(c.title)}</h3>
        <p>${esc(sub)}</p>
      </div>
    </a>`;
}

// ============================================================
//  Almacenamiento local (IndexedDB) de los cómics subidos desde
//  "Publicar / editar". Solo existe en este navegador/dispositivo;
//  para publicarlos en internet hará falta un servidor.
// ============================================================
const Store = (() => {
  const DB_NAME = "dd_origenes_db", DB_VERSION = 2;
  let dbPromise;

  function db() {
    return (dbPromise ||= new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const d = req.result;
        if (!d.objectStoreNames.contains("comics")) d.createObjectStore("comics", { keyPath: "id" });
        if (!d.objectStoreNames.contains("chapters")) d.createObjectStore("chapters", { keyPath: "id" });
        if (!d.objectStoreNames.contains("pages")) {
          d.createObjectStore("pages", { keyPath: "id" }).createIndex("comicId", "comicId", { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    }));
  }

  const done = (tx) => new Promise((res, rej) => {
    tx.oncomplete = () => res();
    tx.onerror = tx.onabort = () => rej(tx.error);
  });

  async function all(name) {
    const d = await db();
    return new Promise((res, rej) => {
      const r = d.transaction(name).objectStore(name).getAll();
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }

  async function get(name, id) {
    const d = await db();
    return new Promise((res, rej) => {
      const r = d.transaction(name).objectStore(name).get(id);
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }

  async function putMany(name, records) {
    const tx = (await db()).transaction(name, "readwrite");
    records.forEach((r) => tx.objectStore(name).put(r));
    return done(tx);
  }

  async function deleteMany(name, ids) {
    const tx = (await db()).transaction(name, "readwrite");
    ids.forEach((id) => tx.objectStore(name).delete(id));
    return done(tx);
  }

  async function pagesOf(comicId) {
    const d = await db();
    return new Promise((res, rej) => {
      const r = d.transaction("pages").objectStore("pages").index("comicId").getAll(comicId);
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }

  return { all, get, put: (name, v) => putMany(name, [v]), putMany, deleteMany, pagesOf };
})();

const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random());

// Convierte un cómic guardado al mismo formato que los de data.js.
// Las páginas no se cargan aquí (pages: null); el lector las pide con getUploadedPages().
function storedToComic(c) {
  const cover = c.cover || ph(600, 800, c.title, 280);
  return {
    id: c.id,
    title: c.title,
    author: "",
    genres: c.tag ? [c.tag] : [],
    cover,
    description: c.description || "",
    uploaded: true,
    pageCount: c.pageCount || 0,
    episodes: c.pageCount
      ? [{ num: 1, title: "Cómic completo", date: c.updated || "", thumb: cover, pages: null }]
      : [],
  };
}

// Todos los cómics: primero los subidos, luego los definidos en data.js.
async function getComics() {
  let stored = [];
  try { stored = await Store.all("comics"); } catch (e) { console.warn("IndexedDB no disponible", e); }
  return [...stored.map(storedToComic), ...COMICS];
}

// Páginas del cómic subido, en orden, como URLs listas para <img>.
async function getUploadedPages(comicId) {
  const c = await Store.get("comics", comicId);
  if (!c) return [];
  const pages = (await Store.pagesOf(comicId))
    .filter((p) => p.revision === c.activeRevision)
    .sort((a, b) => a.order - b.order);
  return pages.map((p) => URL.createObjectURL(p.blob));
}

// Tarjeta de portada usada en Inicio y Biblioteca.
function comicCard(c) {
  const tag = c.genres[0] || "CÓMIC";
  const sub = c.episodes.length
    ? (c.uploaded ? "Abrir cómic →" : `${c.episodes.length} cap. · Abrir cómic →`)
    : "Próximamente";
  return `
    <a class="card" href="comic.html?id=${c.id}">
      <img src="${c.cover}" alt="${esc(c.title)}" loading="lazy">
      <div class="info">
        <span class="tag">${esc(tag)}</span>
        <h3>${esc(c.title)}</h3>
        <p>${esc(sub)}</p>
      </div>
    </a>`;
}

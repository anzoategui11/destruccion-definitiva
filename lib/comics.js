// Estructura de un cómic en content/comics.json:
//   { id, title, tag, description, cover, updated, updatedBy,
//     seasons: [{ num, title, chapters: [{ num, title, pages: [rutas], updated }] }] }

// Los cómics publicados antes de que existieran las temporadas tenían `pages`
// directamente: se convierten en Temporada 1 · Capítulo 1.
export function normalizeComic(c) {
  const { pages, ...rest } = c;
  if (Array.isArray(c.seasons)) return rest;
  return {
    ...rest,
    seasons: pages?.length
      ? [{ num: 1, title: "", chapters: [{ num: 1, title: "", pages, updated: c.updated || "" }] }]
      : [],
  };
}

// Error que se le muestra tal cual al usuario.
export const fail = (message, userStatus = 400) => Object.assign(new Error(message), { userStatus });

export const today = () => new Date().toISOString().slice(0, 10);
export const byNum = (a, b) => a.num - b.num;
export const cleanTitle = (t) => String(t || "").trim().slice(0, 200);
export const touch = (comic, user) => Object.assign(comic, { updated: today(), updatedBy: user });

export function seasonNum(v) {
  const n = v === "" || v == null ? NaN : Number(v);
  if (!Number.isInteger(n) || n < 0 || n > 999) throw fail("El número de temporada tiene que ser un entero entre 0 y 999.");
  return n;
}

// Los capítulos admiten un decimal, para especiales como 10.5
export function chapterNum(v) {
  const n = v === "" || v == null ? NaN : Number(v);
  if (!Number.isFinite(n) || n < 0 || n > 9999 || Math.round(n * 10) / 10 !== n) {
    throw fail("El número de capítulo tiene que estar entre 0 y 9999 (se permite un decimal, p. ej. 10.5).");
  }
  return n;
}

export function findComic(comics, id) {
  const c = comics.find((x) => x.id === id);
  if (!c) throw fail("Ese cómic ya no existe.", 404);
  return c;
}
export function findSeason(comic, num) {
  const s = comic.seasons.find((x) => x.num === num);
  if (!s) throw fail(`La temporada ${num} no existe.`, 404);
  return s;
}
export function findChapter(season, num) {
  const ch = season.chapters.find((x) => x.num === num);
  if (!ch) throw fail(`El capítulo ${num} no existe en la temporada ${season.num}.`, 404);
  return ch;
}

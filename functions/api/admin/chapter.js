// POST   /api/admin/chapter  { comicId, original?: { season, num }, season, num, title, pages?: [{ sha, ext }] }
//        Crea un capítulo (con sus páginas en orden de lectura) o edita el `original`.
//        Al editar, `pages` es opcional: si viene, reemplaza todas las páginas del capítulo.
// DELETE /api/admin/chapter?comic=...&season=...&chapter=...
import { json } from "../../../lib/auth.js";
import { github, addFile, removeFile, isSha, IMAGE_EXT, newRev } from "../../../lib/github.js";
import {
  byNum, chapterNum, cleanTitle, fail, findChapter, findComic, findSeason, seasonNum, today, touch,
} from "../../../lib/comics.js";

const MAX_PAGES = 2000;

export async function onRequestPost({ request, env, data }) {
  const body = (await request.json().catch(() => null)) || {};
  const season = seasonNum(body.season);
  const num = chapterNum(body.num);
  const title = cleanTitle(body.title);
  const original = body.original
    ? { season: seasonNum(body.original.season), num: chapterNum(body.original.num) }
    : null;
  const pages = Array.isArray(body.pages) ? body.pages : [];
  if (!original && !pages.length) throw fail("Seleccioná las páginas del capítulo.");
  if (pages.length > MAX_PAGES) throw fail(`Máximo ${MAX_PAGES} páginas por capítulo.`);
  if (pages.some((p) => !isSha(p?.sha) || !IMAGE_EXT.includes(String(p.ext).toLowerCase()))) {
    throw fail("Alguna página es inválida.");
  }

  const rev = newRev();
  const width = Math.max(3, String(pages.length).length);
  const message = `Publicar: temporada ${season}, capítulo ${num} de "${body.comicId}" (por @${data.user})`;
  const comics = await github(env).commit(message, (comics) => {
    const c = findComic(comics, body.comicId);
    const target = findSeason(c, season);
    const from = original && findSeason(c, original.season);
    const chapter = original ? findChapter(from, original.num) : { pages: [] };
    if (target.chapters.some((x) => x !== chapter && x.num === num)) {
      throw fail(`Ya existe el capítulo ${num} en la temporada ${season}.`, 409);
    }

    const entries = [];
    Object.assign(chapter, { num, title });
    if (pages.length) {
      const paths = pages.map((p, i) =>
        `content/comics/${c.id}/${rev}/${String(i + 1).padStart(width, "0")}.${p.ext.toLowerCase()}`);
      entries.push(...chapter.pages.map(removeFile), ...paths.map((path, i) => addFile(path, pages[i].sha)));
      Object.assign(chapter, { pages: paths, updated: today() });
    }
    if (from) from.chapters = from.chapters.filter((x) => x !== chapter);
    target.chapters.push(chapter);
    target.chapters.sort(byNum);
    touch(c, data.user);
    return { comics, entries };
  });
  return json({ season, num, comics });
}

export async function onRequestDelete({ request, env, data }) {
  const q = new URL(request.url).searchParams;
  const id = q.get("comic");
  const season = seasonNum(q.get("season"));
  const num = chapterNum(q.get("chapter"));
  const message = `Publicar: eliminar temporada ${season}, capítulo ${num} de "${id}" (por @${data.user})`;
  const comics = await github(env).commit(message, (comics) => {
    const c = findComic(comics, id);
    const s = findSeason(c, season);
    const chapter = findChapter(s, num);
    s.chapters = s.chapters.filter((x) => x !== chapter);
    touch(c, data.user);
    return { comics, entries: chapter.pages.map(removeFile) };
  });
  return json({ comics });
}

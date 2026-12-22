// POST   /api/admin/season  { comicId, original?, num, title } → crea una temporada o edita la `original`
// DELETE /api/admin/season?comic=...&season=...                → elimina la temporada con sus capítulos
import { json } from "../../../lib/auth.js";
import { github, removeFile } from "../../../lib/github.js";
import { byNum, cleanTitle, fail, findComic, findSeason, seasonNum, touch } from "../../../lib/comics.js";

export async function onRequestPost({ request, env, data }) {
  const body = (await request.json().catch(() => null)) || {};
  const num = seasonNum(body.num);
  const title = cleanTitle(body.title);
  const original = body.original == null ? null : seasonNum(body.original);

  const comics = await github(env).commit(`Publicar: temporada ${num} de "${body.comicId}" (por @${data.user})`, (comics) => {
    const c = findComic(comics, body.comicId);
    const season = original === null ? null : findSeason(c, original);
    if (c.seasons.some((s) => s !== season && s.num === num)) throw fail(`Ya existe la temporada ${num}.`, 409);
    if (season) Object.assign(season, { num, title });
    else c.seasons.push({ num, title, chapters: [] });
    c.seasons.sort(byNum);
    touch(c, data.user);
    return { comics };
  });
  return json({ num, comics });
}

export async function onRequestDelete({ request, env, data }) {
  const q = new URL(request.url).searchParams;
  const id = q.get("comic");
  const num = seasonNum(q.get("season"));
  const comics = await github(env).commit(`Publicar: eliminar temporada ${num} de "${id}" (por @${data.user})`, (comics) => {
    const c = findComic(comics, id);
    const season = findSeason(c, num);
    c.seasons = c.seasons.filter((s) => s !== season);
    touch(c, data.user);
    return { comics, entries: season.chapters.flatMap((ch) => ch.pages).map(removeFile) };
  });
  return json({ comics });
}

// POST   /api/admin/comic   { id?, title, tag, description, cover?: { sha, ext } } → crea o edita la ficha
// DELETE /api/admin/comic?id=...                                                → elimina el cómic y sus imágenes
import { json } from "../../../lib/auth.js";
import { github, addFile, removeFile, isSha, IMAGE_EXT, newRev } from "../../../lib/github.js";
import { findComic, touch } from "../../../lib/comics.js";

const slugify = (s) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

export async function onRequestPost({ request, env, data }) {
  const body = await request.json().catch(() => null);
  const title = String(body?.title || "").trim().slice(0, 200);
  if (!title) return json({ error: "Escribí el título del cómic." }, 400);
  const tag = String(body.tag || "").trim().slice(0, 60);
  const description = String(body.description || "").trim().slice(0, 4000);
  const cover = body.cover;
  if (cover && (!isSha(cover.sha) || !IMAGE_EXT.includes(String(cover.ext).toLowerCase()))) {
    return json({ error: "Portada inválida." }, 400);
  }

  const id = body.id || `${slugify(title) || "comic"}-${crypto.randomUUID().slice(0, 6)}`;
  if (!/^[a-z0-9-]{1,60}$/.test(id)) return json({ error: "Identificador inválido." }, 400);

  const comics = await github(env).commit(`Publicar: ficha de "${title}" (por @${data.user})`, (comics) => {
    const entries = [];
    if (!body.id) comics.unshift({ id, cover: "", seasons: [] });
    const c = findComic(comics, id);
    touch(Object.assign(c, { title, tag, description }), data.user);
    if (cover) {
      const path = `content/comics/${id}/cover-${newRev()}.${cover.ext.toLowerCase()}`;
      if (c.cover) entries.push(removeFile(c.cover));
      entries.push(addFile(path, cover.sha));
      c.cover = path;
    }
    return { comics, entries };
  });
  return json({ id, comics });
}

export async function onRequestDelete({ request, env, data }) {
  const id = new URL(request.url).searchParams.get("id");
  let title = id;
  const comics = await github(env).commit(`Publicar: eliminar "${id}" (por @${data.user})`, (comics) => {
    const c = findComic(comics, id);
    title = c.title;
    const entries = [...(c.cover ? [c.cover] : []), ...c.seasons.flatMap((s) => s.chapters.flatMap((ch) => ch.pages))].map(removeFile);
    return { comics: comics.filter((x) => x.id !== id), entries };
  });
  return json({ deleted: title, comics });
}

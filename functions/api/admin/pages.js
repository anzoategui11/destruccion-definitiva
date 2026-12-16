// POST /api/admin/pages  { id, pages: [{ sha, ext }, ...] }  (en orden de lectura)
// Reemplaza todas las páginas del cómic en un solo commit.
import { json } from "../../../lib/auth.js";
import { github, addFile, removeFile, isSha, IMAGE_EXT, newRev } from "../../../lib/github.js";

const MAX_PAGES = 2000;

export async function onRequestPost({ request, env, data }) {
  const body = await request.json().catch(() => null);
  const pages = Array.isArray(body?.pages) ? body.pages : [];
  if (!pages.length) return json({ error: "No hay páginas." }, 400);
  if (pages.length > MAX_PAGES) return json({ error: `Máximo ${MAX_PAGES} páginas.` }, 400);
  if (pages.some((p) => !isSha(p.sha) || !IMAGE_EXT.includes(String(p.ext).toLowerCase()))) {
    return json({ error: "Alguna página es inválida." }, 400);
  }

  const id = String(body.id || "");
  const rev = newRev();
  const width = Math.max(3, String(pages.length).length);
  const comics = await github(env).commit(`Publicar: ${pages.length} páginas para "${id}" (por @${data.user})`, (comics) => {
    const c = comics.find((x) => x.id === id);
    if (!c) throw Object.assign(new Error("Primero creá y guardá la ficha del cómic."), { userStatus: 404 });
    const newPaths = pages.map((p, i) => `content/comics/${id}/${rev}/${String(i + 1).padStart(width, "0")}.${p.ext.toLowerCase()}`);
    const entries = [...c.pages.map(removeFile), ...pages.map((p, i) => addFile(newPaths[i], p.sha))];
    Object.assign(c, { pages: newPaths, updated: new Date().toISOString().slice(0, 10), updatedBy: data.user });
    return { comics, entries };
  });
  return json({ id, count: pages.length, comics });
}

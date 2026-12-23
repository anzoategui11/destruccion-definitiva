// Fanarts: content/fanarts.json → [{ id, src, author, title, updated, updatedBy }], el más nuevo primero.
// GET    /api/admin/fanarts                                      → lista actual, leída directo del repo
// POST   /api/admin/fanarts  { author, title?, images: [{ sha, ext }] } → agrega una o varias imágenes
// PUT    /api/admin/fanarts  { id, author, title? }              → corrige los datos
// DELETE /api/admin/fanarts?id=...                               → elimina la imagen
import { json } from "../../../lib/auth.js";
import { github, addFile, removeFile, isSha, IMAGE_EXT, newRev, FANARTS_PATH } from "../../../lib/github.js";
import { fail, today, cleanTitle } from "../../../lib/comics.js";

const MAX_IMAGES = 50;

function readFields(body) {
  const author = String(body?.author || "").trim().slice(0, 100);
  if (!author) throw fail("Escribí el nombre del artista.");
  return { author, title: cleanTitle(body.title) };
}

function findFanart(list, id) {
  const f = list.find((x) => x.id === id);
  if (!f) throw fail("Ese fanart ya no existe.", 404);
  return f;
}

export async function onRequestGet({ env }) {
  return json({ fanarts: await github(env).readList(FANARTS_PATH) });
}

export async function onRequestPost({ request, env, data }) {
  const body = await request.json().catch(() => null);
  const fields = readFields(body);
  const images = body.images;
  if (!Array.isArray(images) || !images.length) throw fail("Seleccioná al menos una imagen.");
  if (images.length > MAX_IMAGES) throw fail(`Se pueden subir hasta ${MAX_IMAGES} fanarts por vez.`);
  if (!images.every((i) => isSha(i?.sha) && IMAGE_EXT.includes(String(i.ext).toLowerCase()))) throw fail("Imagen inválida.");

  const added = images.map((i) => {
    const id = `${newRev()}-${crypto.randomUUID().slice(0, 8)}`;
    return { id, src: `content/fanarts/${id}.${i.ext.toLowerCase()}`, ...fields, updated: today(), updatedBy: data.user };
  });
  const fanarts = await github(env).commitList(
    FANARTS_PATH,
    `Publicar: ${images.length} fanart(s) de "${fields.author}" (por @${data.user})`,
    (list) => ({ list: [...added, ...list], entries: added.map((f, i) => addFile(f.src, images[i].sha)) }),
  );
  return json({ added: added.map((f) => f.id), fanarts });
}

export async function onRequestPut({ request, env, data }) {
  const body = await request.json().catch(() => null);
  const fields = readFields(body);
  const fanarts = await github(env).commitList(FANARTS_PATH, `Publicar: editar fanart "${body.id}" (por @${data.user})`, (list) => {
    Object.assign(findFanart(list, body.id), fields, { updated: today(), updatedBy: data.user });
    return { list };
  });
  return json({ fanarts });
}

export async function onRequestDelete({ request, env, data }) {
  const id = new URL(request.url).searchParams.get("id");
  const fanarts = await github(env).commitList(FANARTS_PATH, `Publicar: eliminar fanart "${id}" (por @${data.user})`, (list) => {
    const f = findFanart(list, id);
    return { list: list.filter((x) => x !== f), entries: [removeFile(f.src)] };
  });
  return json({ fanarts });
}

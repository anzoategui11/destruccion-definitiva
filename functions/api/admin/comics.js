// GET /api/admin/comics → lista actual de cómics leída directo del repo
// (más nueva que la del sitio publicado, que tarda 1–2 min en actualizarse).
import { json } from "../../../lib/auth.js";
import { github } from "../../../lib/github.js";

export async function onRequestGet({ env, data }) {
  const comics = await github(env).readComics();
  return json({ comics, user: data.user });
}
